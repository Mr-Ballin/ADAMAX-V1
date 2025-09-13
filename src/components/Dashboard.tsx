import { Accordion, AccordionItem, Button } from "@heroui/react";

import { ActionGroup } from "../types/action";
import Cip68 from "./actions/E_Cip68";

import {
  Address,
  LucidEvolution,
  TxSignBuilder,
} from "@lucid-evolution/lucid";
import { useState } from "react";

export default function Dashboard(props: {
  lucid: LucidEvolution;
  address: Address;
  setActionResult: (result: string) => void;
  onError: (error: any) => void;
}) {
  const { lucid, address, setActionResult, onError } = props;
  const [result, setResult] = useState<string | null>(null);

  async function submitTx(tx: TxSignBuilder) {
    try {
      console.log("Starting transaction signing...");
      const txSigned = await tx.sign.withWallet().complete();
      console.log("Transaction signed successfully");
      
      console.log("Submitting transaction...");
      const txHash = await txSigned.submit();
      console.log("Transaction submitted successfully:", txHash);

      return txHash;
    } catch (error) {
      console.error("Transaction error:", error);
      throw error;
    }
  }

  const actions: Record<string, ActionGroup> = {
    Cip68: {
      mint: async ({ name, image, label, qty }: { name: string; image: string; label: 222 | 333 | 444; qty: number }) => {
        try {
          console.log("Starting CIP-68 mint process...");
          
          if (name.length > 32) throw "Asset Name is too long!";
          if (image.length > 200) throw "Asset Image URL is too long!";

          // Parse the name format "selectedNumbers-drawNumber"
          const nameParts = name.split('-');
          const selectedNumbers = nameParts.slice(0, -1).join('-'); // Everything except last part
          const drawNumber = nameParts[nameParts.length - 1]; // Last part
          
          console.log("Extracted selected numbers:", selectedNumbers);
          console.log("Draw number:", drawNumber);

          // Import and use the simple NFT minting function
          const { mintSimpleNft } = await import("../utils/simpleNftMint");
          
          const txHash = await mintSimpleNft(
            lucid,
            selectedNumbers,
            drawNumber,
            image,
            label
          );

          console.log("NFT minted successfully:", txHash);
          setResult(txHash);
          setActionResult(txHash);
        } catch (error) {
          console.error("Error in mint function:", error);
          onError(error);
        }
      },

      update: async ({ name, image }: { name: string; image: string }) => {
        try {
          console.log("Update function called - this feature is not yet implemented in the new system");
          throw new Error("Update functionality is not yet implemented. Please mint a new NFT instead.");
        } catch (error) {
          onError(error);
        }
      },
    },
  };

  return (
    <div className="flex flex-col gap-2">
      <span>{address}</span>

      <Accordion variant="splitted">
        {/* CIP-68 */}
        <AccordionItem key="5" aria-label="Accordion 5" title="CIP-68">
          <Cip68 onMint={actions.Cip68.mint} onUpdate={actions.Cip68.update} imageUrl={undefined} />
        </AccordionItem>
      </Accordion>

      {/* Transaction Result Display */}
      {result && (
        <div className="mt-4 p-4 bg-white/5 rounded-lg text-sm text-white/80 flex items-center justify-between">
          <div className="break-all pr-4">{result}</div>
          <Button
            className="bg-gradient-to-tr from-blue-500 to-purple-500 text-white shadow-lg ml-2 px-3 py-1 text-sm"
            onClick={() => {
              navigator.clipboard.writeText(result);
              const originalText = result;
              setResult("Copied!");
              setTimeout(() => setResult(originalText), 1000);
            }}
          >
            Copy
          </Button>
        </div>
      )}
    </div>
  );
}