import { LucidEvolution, fromText, Data, Constr, validatorToAddress, mintingPolicyToId } from "@lucid-evolution/lucid";
import { network } from "../config/lucid";
import { mintSimpleNft } from "./simpleNftMint";
import plutusJson from "../../plutus.json";
import { applyDoubleCborEncoding } from "@lucid-evolution/lucid";

// Extract the CIP-68 minting script from plutus.json
const Script = {
  Cip68: applyDoubleCborEncoding(plutusJson.validators[2].compiledCode), // contract_nft.contract_nft.mint
};

export interface LotteryTicket {
  assetName: string;
  policyId: string;
  unit: string;
  quantity: number;
  numbers: number[];
  drawNumber: string;
  ticketType: 'Standard' | 'Premium';
  metadata: any;
}

export interface DrawInfo {
  drawNumber: string;
  winningNumbers: number[];
  totalPrizePool: number;
  isActive: boolean;
}

// Calculate the policy ID (same as in minting)
export function getLotteryPolicyId(): string {
  // This function is deprecated - use the policy ID from the minting function instead
  console.warn("getLotteryPolicyId is deprecated. Use the policy ID from mintSimpleNft instead.");
  return "";
}

// Parse ticket metadata to extract numbers and draw info
export function parseTicketMetadata(metadata: any): { numbers: number[], drawNumber: string, ticketType: 'Standard' | 'Premium' } {
  try {
    // Return empty data if metadata is null or invalid
    if (!metadata) {
      return { numbers: [], drawNumber: '', ticketType: 'Standard' };
    }
    
    // The metadata structure is now a Map with ByteArray keys and Data values
    // We need to handle both the new Map format and fallback to old format
    let name = '';
    let numbersStr = '';
    let drawNumber = '';
    
    if (metadata instanceof Map) {
      // New format: Map with ByteArray keys
      name = metadata.get(fromText("Name"))?.toString() || '';
      numbersStr = metadata.get(fromText("V"))?.toString() || '';
      drawNumber = metadata.get(fromText("D"))?.toString() || '';
    } else if (typeof metadata === 'object') {
      // Handle hex-encoded metadata from CIP-68 datum
      // The keys are hex-encoded byte arrays
      const hexToText = (hex: string) => {
        try {
          return Buffer.from(hex, 'hex').toString('utf8');
        } catch {
          return hex;
        }
      };
      
      // Look for hex-encoded keys: "56" = "V", "44" = "D", "6e616d65" = "name"
      for (const [key, value] of Object.entries(metadata)) {
        const decodedKey = hexToText(key);
        const decodedValue = typeof value === 'string' ? hexToText(value) : value;
        
        if (decodedKey === 'V') {
          numbersStr = String(decodedValue);
        } else if (decodedKey === 'D') {
          drawNumber = String(decodedValue);
        } else if (decodedKey === 'name') {
          name = String(decodedValue);
        }
      }
      
      // Fallback to old format: plain object
      if (!numbersStr && !drawNumber) {
        name = metadata.Name || '';
        numbersStr = metadata.V || '';
        drawNumber = metadata.D || '';
      }
    }
    
    // Parse numbers from string like "1-5-12-23-31-42"
    const numbers = numbersStr.split('-').map((n: string) => parseInt(n.trim())).filter((n: number) => !isNaN(n));
    
    // Determine ticket type from asset name (Standard-Premium prefix)
    const ticketType = name.includes('Premium') ? 'Premium' : 'Standard';
    
    return { numbers, drawNumber, ticketType };
  } catch (error) {
    console.error('Error parsing ticket metadata:', error);
    return { numbers: [], drawNumber: '', ticketType: 'Standard' };
  }
}

// Query user's lottery tickets from blockchain
export async function getUserLotteryTickets(lucid: LucidEvolution, userAddress: string): Promise<LotteryTicket[]> {
  try {
    console.log('Querying lottery tickets for address:', userAddress);
    
    // Get the NFT policy ID from the contract_nft validator
    const nftScript = applyDoubleCborEncoding(plutusJson.validators[2].compiledCode); // contract_nft.contract_nft.mint
    const mintingPolicy = { 
      type: "PlutusV3" as const, 
      script: nftScript 
    };
    const policyId = mintingPolicyToId(mintingPolicy);
    console.log('Using NFT policy ID:', policyId);
    
    // Get all UTXOs at user address
    const utxos = await lucid.utxosAt(userAddress);
    console.log('Found UTXOs:', utxos.length);
    
    const lotteryTickets: LotteryTicket[] = [];
    
    for (const utxo of utxos) {
      // Check if this UTXO contains our lottery NFT tokens
      const assets = utxo.assets;
      
      for (const [unit, quantity] of Object.entries(assets)) {
        // Check if this is a lottery NFT token (contains our policy ID and NFT label)
        if (unit.startsWith(policyId) && quantity > 0) {
          // Extract asset name from unit
          const assetName = unit.replace(policyId, '');
          
          // Check if this is an NFT token (starts with 000643b0)
          const isNftToken = assetName.startsWith('000643b0');
          
          if (isNftToken) {
            console.log('Found lottery NFT token:', { unit, quantity, assetName });
            
            // For each quantity, create a separate ticket entry
            for (let i = 0; i < quantity; i++) {
            
            // Try to get metadata from the NFT's datum
            let metadata = null;
            try {
              // Check if this UTXO has a datum (inline datum)
              if (utxo.datum) {
                console.log('Found NFT UTXO with datum');
                
                // Parse the datum to extract metadata
                const datum = Data.from(utxo.datum);
                console.log('NFT datum:', datum);
                
                // The datum should be a Cip68 structure
                if (datum instanceof Constr && datum.index === 0) {
                  const [metadataMap, version, extra] = datum.fields;
                  
                  if (metadataMap instanceof Map) {
                    // Convert Map to object for easier handling
                    const metadataObj: any = {};
                    for (const [key, value] of metadataMap.entries()) {
                      const keyStr = key.toString();
                      metadataObj[keyStr] = value;
                    }
                    
                    console.log('Extracted metadata:', metadataObj);
                    metadata = metadataObj;
                  }
                }
              } else {
                console.log('No datum found in NFT UTXO, skipping token');
                metadata = null; // Don't show tickets without real metadata
              }
            } catch (error) {
              console.error('Error getting metadata for token:', error);
              metadata = null; // Don't show tickets with errors
            }
            
            // Only add tickets with valid metadata and numbers
            if (metadata) {
              const parsed = parseTicketMetadata(metadata);
              
              // Only add if we have valid numbers (not empty array)
              if (parsed.numbers.length > 0) {
                lotteryTickets.push({
                  assetName: assetName,
                  policyId: policyId,
                  unit: unit,
                  quantity: 1, // Each entry represents 1 ticket
                  numbers: parsed.numbers,
                  drawNumber: parsed.drawNumber,
                  ticketType: parsed.ticketType,
                  metadata: metadata
                });
              } else {
                console.log('Skipping token due to invalid numbers:', assetName);
              }
            } else {
              console.log('Skipping token due to missing metadata:', assetName);
            }
            }
          }
        }
      }
    }
    
    console.log('Found lottery tickets:', lotteryTickets);
    return lotteryTickets;
    
  } catch (error) {
    console.error('Error querying lottery tickets:', error);
    return [];
  }
}

// Calculate matching numbers between user ticket and winning numbers
export function calculateMatchingNumbers(userNumbers: number[], winningNumbers: number[]): number {
  return userNumbers.filter(num => winningNumbers.includes(num)).length;
}

// Calculate prize percentage based on matching numbers
export function getPrizePercentage(matchingCount: number): number {
  switch (matchingCount) {
    case 6: return 70; // Jackpot
    case 5: return 15;
    case 4: return 10;
    case 3: return 5;
    default: return 0;
  }
}

// Calculate individual prize amount
export function calculatePrizeAmount(totalPrizePool: number, matchingCount: number, totalWinners: number): number {
  const percentage = getPrizePercentage(matchingCount);
  if (percentage === 0 || totalWinners === 0) return 0;
  
  const poolPrize = (totalPrizePool * percentage) / 100;
  return poolPrize / totalWinners;
}

// Mock draw data (replace with real data later)
export const mockDraws: DrawInfo[] = [
  {
    drawNumber: "Draw001",
    winningNumbers: [7, 23, 31, 42, 45, 49],
    totalPrizePool: 10000000000, // 10,000 ADA in lovelace
    isActive: true
  },
  {
    drawNumber: "Draw002", 
    winningNumbers: [3, 11, 19, 28, 37, 44],
    totalPrizePool: 8500000000, // 8,500 ADA in lovelace
    isActive: true
  }
];
