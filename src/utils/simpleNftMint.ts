import { 
  LucidEvolution, 
  fromText, 
  toUnit, 
  mintingPolicyToId, 
  applyDoubleCborEncoding, 
  Data, 
  Constr, 
  validatorToAddress 
} from "@lucid-evolution/lucid";
import { network } from "../config/lucid";
import plutusJson from "../../plutus.json";

// Simple NFT minting function
export async function mintSimpleNft(
  lucid: LucidEvolution,
  selectedNumbers: string,
  drawNumber: string,
  imageUrl: string,
  label: number = 222
) {
  try {
    console.log("Starting simple NFT mint process...");
    
    // Get the compiled NFT validator script
    const nftScript = applyDoubleCborEncoding(plutusJson.validators[2].compiledCode); // contract_nft.contract_nft.mint
    
    // Create minting policy
    const mintingPolicy = { 
      type: "PlutusV3" as const, 
      script: nftScript 
    };
    
    // Calculate policy ID
    const policyID = mintingPolicyToId(mintingPolicy);
    console.log("Policy ID:", policyID);

    // Create asset name with NFT label prefix (000643b0)
    const nftLabel = "000643b0"; // Required NFT label for contract_nft validator
    const customName = fromText("ADAMAX");
    const assetName = nftLabel + customName; // Concatenate NFT label with custom name
    const nftUnit = toUnit(policyID, assetName);
    console.log("NFT unit:", nftUnit);

    // Create CIP-68 metadata with proper structure for wallet display
    const metadata = new Map([
      [fromText("name"), Data.fromJson("ADAMAX Lottery Ticket")],
      [fromText("description"), Data.fromJson(`Lottery ticket for draw ${drawNumber} with numbers: ${selectedNumbers}`)],
      [fromText("image"), Data.fromJson(imageUrl)],
      [fromText("V"), Data.fromJson(selectedNumbers)],
      [fromText("D"), Data.fromJson(drawNumber)],
      [fromText("attributes"), Data.fromJson([
        { "trait_type": "Numbers", "value": selectedNumbers },
        { "trait_type": "Draw", "value": drawNumber },
        { "trait_type": "Type", "value": "Lottery Ticket" }
      ])]
    ]);
    
    const version = BigInt(1);
    const extra = Data.fromJson([]);
    const cip68 = new Constr(0, [metadata, version, extra]);

    // Create datum
    const datum = Data.to(cip68);
    const redeemer = Data.void();

    // Build transaction
    let tx = lucid.newTx();

    // Get user's address
    const userAddress = await lucid.wallet().address();
    console.log("User address:", userAddress);

    // Mint the NFT
    tx = tx.mintAssets({ [nftUnit]: 1n }, redeemer);

    // Send NFT to user's address with inline datum (contract_nft validator allows any address)
    tx = tx.pay.ToContract(userAddress, { kind: "inline", value: datum }, { [nftUnit]: 1n });

    // Add fee payment (10 ADA) - validator expects this payment
    const feeAddress = "addr_test1qpp8tejz3g8m44g23kqh9w6alvwyukfeuxp39aac2tm6xa8nsy9wgpcls7fszah6acrhcs8cw9mhmdzjzyt9ydz3a9mq78eamp";
    tx = tx.pay.ToAddress(feeAddress, { lovelace: 10_000_000n });

    // Add minimal transaction metadata for wallet display
    // Use only essential fields that fit within Cardano's 64-character limit
    const transactionMetadata = {
      "721": {
        [policyID]: {
          [assetName]: {
            "name": "Ticket",
            "V": selectedNumbers,
            "D": drawNumber
          }
        }
      }
    };
    tx = tx.attachMetadata(721, transactionMetadata);

    // Attach minting policy
    tx = tx.attach.MintingPolicy(mintingPolicy);

    // Complete and sign transaction
    const completedTx = await tx.complete();
    const txSigned = await completedTx.sign.withWallet().complete();
    const txHash = await txSigned.submit();

    console.log("NFT minted successfully:", txHash);
    return txHash;

  } catch (error) {
    console.error("Error minting NFT:", error);
    throw error;
  }
}
