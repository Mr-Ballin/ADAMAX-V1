import { useEffect, useState } from "react";

import { Button } from "@heroui/react";
import { Input } from "@heroui/react";
import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, useDisclosure } from "@heroui/react";
import { Select, SelectItem } from "@heroui/react";

import { Action } from "../../types/action";

export default function Cip68(props: { onMint: Action; onUpdate: Action; imageUrl?: string }) {
  const { onMint, onUpdate, imageUrl } = props;
  
  console.log("Cip68 component rendered with:", { onMint: !!onMint, onUpdate: !!onUpdate, imageUrl });

  function MintButton() {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const [selectedNumberSection, setSelectedNumberSection] = useState("");
    const [drawNumber, setDrawNumber] = useState("");
    const [label, setTokenLabel] = useState(222);
    const [qty, setTokenQty] = useState(1);
    
    // Fixed image URL for all minting
    const fixedImageUrl = imageUrl || "https://harlequin-faithful-grouse-730.mypinata.cloud/ipfs/bafybeigbmnem5jkbctwxh7blmrgr7hjguac6ukcjcjx76dlns5vxu577nq";

    useEffect(() => {
      if (label == 222) setTokenQty(1);
    }, [label]);

    return (
      <>
        <Button 
          onPress={() => {
            console.log("Mint button pressed, opening modal...");
            onOpen();
          }} 
          className="bg-gradient-to-tr from-blue-500 to-purple-500 text-white shadow-lg" 
          radius="full"
        >
          Mint
        </Button>

                          {isOpen && (
           <div 
             style={{
               position: 'fixed',
               top: 0,
               left: 0,
               right: 0,
               bottom: 0,
               backgroundColor: 'rgba(0, 0, 0, 0.8)',
               display: 'flex',
               alignItems: 'center',
               justifyContent: 'center',
               zIndex: 10000
             }}
             onClick={() => {
               console.log("Backdrop clicked, closing modal");
               onOpenChange();
             }}
           >
             <div 
               style={{
                 background: 'white',
                 padding: '2rem',
                 borderRadius: '12px',
                 minWidth: '400px',
                 maxWidth: '500px',
                 color: 'black'
               }}
               onClick={(e) => e.stopPropagation()}
             >
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                 <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>Mint Token</h2>
                 <button 
                   onClick={() => {
                     console.log("Close button clicked");
                     onOpenChange();
                   }}
                   style={{
                     background: 'none',
                     border: 'none',
                     fontSize: '1.5rem',
                     cursor: 'pointer',
                     color: '#666'
                   }}
                 >
                   ×
                 </button>
               </div>
               
               <div style={{ marginBottom: '1rem' }}>
                 <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Selected Number Section:</label>
                 <input 
                   type="text"
                   placeholder="Enter selected number section"
                   style={{
                     width: '100%',
                     padding: '0.5rem',
                     border: '1px solid #ccc',
                     borderRadius: '4px',
                     marginBottom: '1rem'
                   }}
                   onChange={(e) => {
                     console.log("Selected number section input changed:", e.target.value);
                     setSelectedNumberSection(e.target.value);
                   }}
                   onFocus={() => console.log("Selected number section input focused")}
                 />
                 
                 <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Draw Number:</label>
                 <input 
                   type="text"
                   placeholder="Enter draw number"
                   style={{
                     width: '100%',
                     padding: '0.5rem',
                     border: '1px solid #ccc',
                     borderRadius: '4px',
                     marginBottom: '1rem'
                   }}
                   onChange={(e) => {
                     console.log("Draw number input changed:", e.target.value);
                     setDrawNumber(e.target.value);
                   }}
                   onFocus={() => console.log("Draw number input focused")}
                 />
                 
                 <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Image URL (Fixed):</label>
                 <input 
                   type="text"
                   value={fixedImageUrl}
                   disabled
                   style={{
                     width: '100%',
                     padding: '0.5rem',
                     border: '1px solid #ccc',
                     borderRadius: '4px',
                     marginBottom: '1rem',
                     backgroundColor: '#f5f5f5',
                     color: '#666'
                   }}
                 />
                 
                 <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Token Type:</label>
                 <select 
                   value={label}
                   style={{
                     width: '100%',
                     padding: '0.5rem',
                     border: '1px solid #ccc',
                     borderRadius: '4px',
                     marginBottom: '1rem'
                   }}
                   onChange={(e) => {
                     const value = parseInt(e.target.value);
                     console.log("Token type selected:", value);
                     setTokenLabel(value);
                   }}
                   onFocus={() => console.log("Select focused")}
                 >
                   <option value={222}>NFT (Lottery Ticket)</option>
                   <option value={333}>FT (Fungible Token)</option>
                   <option value={444}>RFT (Reference Token)</option>
                 </select>
                 
                 <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Quantity:</label>
                 <input 
                   type="number"
                   placeholder="1"
                   disabled={label === 222}
                   value={qty}
                   style={{
                     width: '100%',
                     padding: '0.5rem',
                     border: '1px solid #ccc',
                     borderRadius: '4px',
                     marginBottom: '1rem',
                     opacity: label === 222 ? 0.5 : 1
                   }}
                   onChange={(e) => {
                     const value = parseInt(e.target.value);
                     console.log("Quantity input changed:", value);
                     setTokenQty(value);
                   }}
                   onFocus={() => console.log("Quantity input focused")}
                 />
               </div>
               
               <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                 <button 
                   onClick={() => {
                     console.log("Cancel button clicked");
                     onOpenChange();
                   }}
                   style={{
                     padding: '0.5rem 1rem',
                     border: '1px solid #ccc',
                     borderRadius: '4px',
                     background: 'white',
                     cursor: 'pointer'
                   }}
                 >
                   Cancel
                 </button>
                 <button 
                   onClick={() => {
                     console.log("Submit button clicked");
                     
                     // Create a combined name from the two fields
                     const name = `${selectedNumberSection}-${drawNumber}`;
                     console.log("Mint parameters:", { name, image: fixedImageUrl, label, qty });
                     
                     // Validate inputs
                     if (!selectedNumberSection || selectedNumberSection.trim() === "") {
                       console.error("Selected number section is required");
                       alert("Please enter a selected number section");
                       return;
                     }
                     if (!drawNumber || drawNumber.trim() === "") {
                       console.error("Draw number is required");
                       alert("Please enter a draw number");
                       return;
                     }
                     
                     onMint({ name, image: fixedImageUrl, label, qty })
                       .then((result: any) => {
                         console.log("Mint successful:", result);
                         onOpenChange();
                       })
                       .catch((error: any) => {
                         console.error("Mint error:", error);
                         alert(`Mint failed: ${error}`);
                       });
                   }}
                   style={{
                     padding: '0.5rem 1rem',
                     border: 'none',
                     borderRadius: '4px',
                     background: 'linear-gradient(to right, #3b82f6, #1d4ed8)',
                     color: 'white',
                     cursor: 'pointer',
                     fontWeight: 'bold'
                   }}
                 >
                   Submit
                 </button>
               </div>
             </div>
           </div>
         )}
      </>
    );
  }

  function UpdateButton() {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const [name, setTokenName] = useState("");
    const [image, setTokenImageURL] = useState("");

    return (
      <>
        <Button 
          onPress={onOpen} 
          className="bg-gradient-to-tr from-blue-500 to-purple-500 text-white shadow-lg" 
          radius="full"
        >
          Update
        </Button>

        <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="top-center">
          <ModalContent>
            {(onClose: () => void) => (
              <>
                <ModalHeader className="flex flex-col gap-1">Update</ModalHeader>
                <ModalBody>
                  <Input label="Name" placeholder="Enter token name" variant="bordered" onValueChange={setTokenName} />
                  <Input label="Image URL" placeholder="Enter token image URL" variant="bordered" onValueChange={setTokenImageURL} />
                </ModalBody>
                <ModalFooter>
                  <Button
                    onPress={() => {
                      console.log("Update button clicked");
                      console.log("Update parameters:", { name, image });
                      onUpdate({ name, image })
                        .then((result: any) => {
                          console.log("Update successful:", result);
                          onClose();
                        })
                        .catch((error: any) => {
                          console.error("Update error:", error);
                          // You might want to show an error message to the user here
                        });
                    }}
                    className="bg-gradient-to-tr from-blue-500 to-purple-500 text-white shadow-lg"
                    radius="full"
                  >
                    Submit
                  </Button>
                </ModalFooter>
              </>
            )}
          </ModalContent>
        </Modal>
      </>
    );
  }

  return (
    <div className="flex flex-wrap gap-2 mb-2">
      <MintButton />
      <UpdateButton />
    </div>
  );
}