"use client";

import { useState } from "react";
import { Button } from "@heroui/react";
import { useWallet } from "../app/providers";

interface LotteryTicketComponentProps {
  currentJackpot?: string;
  pricePerTicket?: number;
  onBuyTickets?: (ticketData: {
    selectedNumbers: number[];
    isPremium: boolean;
    ticketQuantity: number;
  }) => void;
  // New prop for direct minting
  onDirectMint?: (mintData: {
    name: string;
    image: string;
    label: 222 | 333 | 444;
    qty: number;
  }) => Promise<any>;
  fixedImageUrl?: string;
}

export default function LotteryTicketComponent({ 
  currentJackpot = "25,000", 
  pricePerTicket = 10,
  onBuyTickets,
  onDirectMint,
  fixedImageUrl = "https://harlequin-faithful-grouse-730.mypinata.cloud/ipfs/bafybeigbmnem5jkbctwxh7blmrgr7hjguac6ukcjcjx76dlns5vxu577nq"
}: LotteryTicketComponentProps) {
  const { walletState } = useWallet();
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [isQuickPick, setIsQuickPick] = useState(false);
  const [isPremiumTicket, setIsPremiumTicket] = useState(false);
  const [showPremiumInfo, setShowPremiumInfo] = useState(false);
  const [isMinting, setIsMinting] = useState(false);

  const maxNumbers = isPremiumTicket ? 7 : 6;
  const numberRange = 49;
  const ticketPrice = 10; // Fixed 10 ADA fee for all tickets

  const handleNumberSelect = (number: number) => {
    if (selectedNumbers.includes(number)) {
      setSelectedNumbers(selectedNumbers.filter(n => n !== number));
    } else if (selectedNumbers.length < maxNumbers) {
      setSelectedNumbers([...selectedNumbers, number]);
    }
  };

  const handleQuickPick = () => {
    const numbers: number[] = [];
    while (numbers.length < maxNumbers) {
      const randomNum = Math.floor(Math.random() * numberRange) + 1;
      if (!numbers.includes(randomNum)) {
        numbers.push(randomNum);
      }
    }
    setSelectedNumbers(numbers.sort((a, b) => a - b));
    setIsQuickPick(true);
  };

  const clearSelection = () => {
    setSelectedNumbers([]);
    setIsQuickPick(false);
  };

  const handlePremiumToggle = () => {
    setIsPremiumTicket(!isPremiumTicket);
    setSelectedNumbers([]); // Clear selection when switching ticket types
    setIsQuickPick(false);
  };

  const handleBuyTickets = async () => {
    if (!walletState.isConnected) {
      alert("Please connect your wallet first to buy lottery tickets.");
      return;
    }
    
    if (selectedNumbers.length !== maxNumbers) {
      alert(`Please select exactly ${maxNumbers} numbers.`);
      return;
    }
    
    console.log("About to mint with selectedNumbers state:", selectedNumbers);
    console.log("SelectedNumbers length:", selectedNumbers.length);

    // If direct minting is available, use it
    if (onDirectMint) {
      try {
        setIsMinting(true);
        
        // Create the token name from selected numbers
        console.log("Selected numbers before processing:", selectedNumbers);
        const selectedNumbersStr = selectedNumbers.sort((a, b) => a - b).join('-');
        console.log("Selected numbers string:", selectedNumbersStr);
        const ticketType = isPremiumTicket ? 'Premium' : 'Standard';
        const name = `${ticketType}-${selectedNumbersStr}`;
        console.log("Final token name:", name);
        
        // Both standard and premium tickets mint as RFTs
        const label = 444; // Always RFT
        
        console.log("Direct minting with data:", {
          name,
          image: fixedImageUrl,
          label,
          qty: 1
        });

        const result = await onDirectMint({
          name,
          image: fixedImageUrl,
          label,
          qty: 1
        });

        console.log("Minting successful:", result);
        alert("🎉 Lottery tickets minted successfully! Check your wallet for the tokens.");
        
        // Clear selection after successful mint
        setSelectedNumbers([]);
        setIsQuickPick(false);
        
      } catch (error) {
        console.error("Minting failed:", error);
        alert(`❌ Minting failed: ${error}`);
      } finally {
        setIsMinting(false);
      }
    } else if (onBuyTickets) {
      // Fallback to original behavior
      onBuyTickets({
        selectedNumbers: selectedNumbers,
        isPremium: isPremiumTicket,
        ticketQuantity: 1
      });
    }
  };

  const totalCost = ticketPrice; // Fixed 10 ADA fee

  return (
    <div style={{ 
      maxWidth: '1200px', 
      margin: '0 auto', 
      padding: '0 20px'
    }}>
      {/* Page Header */}
      <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
        <h1 style={{ 
          fontSize: 'clamp(1.3rem, 3.5vw, 1.8rem)', 
          fontWeight: 'bold', 
          color: 'white',
          marginBottom: '0.5rem'
        }}>
          Buy Lottery Tickets
        </h1>
        <p style={{ 
          fontSize: '0.9rem', 
          color: '#d1d5db',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          Choose your lucky numbers or use Quick Pick for random selection
        </p>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
        gap: '1rem',
        alignItems: 'stretch'
      }}>
        {/* Number Selection Area */}
        <div style={{ 
          border: '1px solid #374151',
          borderRadius: '12px',
          padding: '0.8rem',
          background: 'rgba(17, 24, 39, 0.5)',
          backdropFilter: 'blur(8px)'
        }}>
          <h2 style={{ 
            fontSize: '1.1rem', 
            fontWeight: 'bold', 
            color: 'white',
            marginBottom: '0.6rem'
          }}>
            Select {maxNumbers} Numbers (1-{numberRange})
          </h2>

          {/* Selected Numbers Display */}
          <div style={{ 
            marginBottom: '0.8rem',
            padding: '0.6rem',
            background: 'rgba(59, 130, 246, 0.1)',
            borderRadius: '6px',
            border: '1px solid rgba(59, 130, 246, 0.3)'
          }}>
            <p style={{ color: '#60a5fa', marginBottom: '0.5rem', fontWeight: '600' }}>
              Your Numbers ({selectedNumbers.length}/{maxNumbers}):
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {selectedNumbers.length === 0 ? (
                <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>No numbers selected</span>
              ) : (
                selectedNumbers.map(num => (
                  <span key={num} style={{ 
                    background: '#60a5fa',
                    color: 'white',
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    minWidth: '40px',
                    textAlign: 'center'
                  }}>
                    {num}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ 
            display: 'flex', 
            gap: '0.6rem', 
            marginBottom: '0.8rem',
            flexWrap: 'wrap'
          }}>
            <Button
              onClick={handleQuickPick}
              style={{
                background: 'linear-gradient(to right, #10b981, #059669)',
                color: 'white',
                fontWeight: '600',
                padding: '8px 16px',
                borderRadius: '8px',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 14px 0 rgba(16, 185, 129, 0.25)',
                border: 'none',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.background = 'linear-gradient(to right, #059669, #047857)';
                (e.target as HTMLElement).style.boxShadow = '0 6px 20px 0 rgba(16, 185, 129, 0.4)';
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.background = 'linear-gradient(to right, #10b981, #059669)';
                (e.target as HTMLElement).style.boxShadow = '0 4px 14px 0 rgba(16, 185, 129, 0.25)';
              }}
            >
              Quick Pick
            </Button>
            <Button
              onClick={clearSelection}
              style={{
                border: '2px solid #ef4444',
                color: '#ef4444',
                fontWeight: '600',
                padding: '8px 16px',
                borderRadius: '8px',
                background: 'transparent',
                transition: 'all 0.2s ease',
                cursor: 'pointer',
                boxSizing: 'border-box',
                minWidth: 'fit-content'
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.background = 'linear-gradient(to right, #ef4444, #dc2626)';
                (e.target as HTMLElement).style.color = 'white';
                (e.target as HTMLElement).style.border = '2px solid transparent';
                (e.target as HTMLElement).style.boxShadow = '0 4px 14px 0 rgba(239, 68, 68, 0.25)';
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.background = 'transparent';
                (e.target as HTMLElement).style.color = '#ef4444';
                (e.target as HTMLElement).style.border = '2px solid #ef4444';
                (e.target as HTMLElement).style.boxShadow = 'none';
              }}
            >
              Clear All
            </Button>
          </div>

          {/* Number Grid */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '0.2rem'
          }}>
            {Array.from({ length: numberRange }, (_, i) => i + 1).map(number => (
              <button
                key={number}
                onClick={() => handleNumberSelect(number)}
                disabled={selectedNumbers.length >= maxNumbers && !selectedNumbers.includes(number)}
                style={{
                  padding: '0.4rem',
                  borderRadius: '8px',
                  border: selectedNumbers.includes(number) 
                    ? '2px solid #60a5fa' 
                    : '2px solid #374151',
                  background: selectedNumbers.includes(number) 
                    ? '#60a5fa' 
                    : 'rgba(17, 24, 39, 0.8)',
                  color: selectedNumbers.includes(number) ? 'white' : '#d1d5db',
                  fontWeight: selectedNumbers.includes(number) ? 'bold' : 'normal',
                  cursor: selectedNumbers.length >= maxNumbers && !selectedNumbers.includes(number) 
                    ? 'not-allowed' 
                    : 'pointer',
                  opacity: selectedNumbers.length >= maxNumbers && !selectedNumbers.includes(number) 
                    ? 0.5 
                    : 1,
                  transition: 'all 0.2s ease'
                }}
              >
                {number}
              </button>
            ))}
          </div>
        </div>

        {/* Ticket Summary & Purchase */}
        <div style={{ 
          border: '1px solid #374151',
          borderRadius: '12px',
          padding: '0.8rem',
          background: 'rgba(17, 24, 39, 0.5)',
          backdropFilter: 'blur(8px)',
          position: 'sticky',
          top: '90px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <h3 style={{ 
            fontSize: '1.1rem', 
            fontWeight: 'bold', 
            color: 'white',
            marginBottom: '0.6rem'
          }}>
            Ticket Summary
          </h3>

          {/* Premium Ticket Toggle */}
          <div style={{ 
            marginBottom: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <Button
              onClick={handlePremiumToggle}
              style={{
                background: isPremiumTicket 
                  ? 'linear-gradient(to right, #fbbf24, #f59e0b)'
                  : 'rgba(17, 24, 39, 0.8)',
                color: isPremiumTicket ? 'white' : '#d1d5db',
                fontWeight: 'bold',
                padding: '8px 16px',
                borderRadius: '8px',
                border: isPremiumTicket ? 'none' : '2px solid #374151',
                transition: 'all 0.2s ease'
              }}
            >
              {isPremiumTicket ? '⭐ Premium Ticket' : 'Premium Ticket'}
            </Button>
            <button
              onClick={() => setShowPremiumInfo(true)}
              style={{
                background: 'rgba(59, 130, 246, 0.2)',
                border: '1px solid #3b82f6',
                color: '#60a5fa',
                borderRadius: '50%',
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 'bold'
              }}
            >
              i
            </button>
          </div>

          {/* Current Jackpot */}
          <div style={{ 
            marginBottom: '0.8rem',
            padding: '0.6rem',
            background: 'rgba(59, 130, 246, 0.1)',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            <p style={{ color: '#9ca3af', marginBottom: '0.5rem' }}>Current Jackpot</p>
            <p style={{ 
              fontSize: '1.3rem', 
              fontWeight: 'bold', 
              color: '#60a5fa' 
            }}>
              ₳{currentJackpot}
            </p>
          </div>



          {/* Cost Breakdown */}
          <div style={{ 
            marginBottom: '0.8rem',
            padding: '0.6rem',
            background: 'rgba(31, 41, 55, 0.5)',
            borderRadius: '6px'
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              marginBottom: '0.5rem'
            }}>
              <span style={{ color: '#d1d5db' }}>Ticket Fee:</span>
              <span style={{ color: '#d1d5db' }}>₳{ticketPrice}</span>
            </div>
            <hr style={{ border: '1px solid #374151', margin: '0.5rem 0' }} />
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between'
            }}>
              <span style={{ color: 'white', fontWeight: 'bold' }}>Total:</span>
              <span style={{ color: '#60a5fa', fontWeight: 'bold', fontSize: '1.2rem' }}>
                ₳{totalCost}
              </span>
            </div>
          </div>

          {/* Spacer to push button to bottom */}
          <div style={{ flex: '1' }}></div>

          {/* Purchase Button */}
          <Button
            disabled={selectedNumbers.length !== maxNumbers || !walletState.isConnected || isMinting}
            onClick={handleBuyTickets}
            style={{
              width: '100%',
              background: selectedNumbers.length === maxNumbers 
                ? 'linear-gradient(to right, #3b82f6, #1d4ed8)'
                : '#374151',
              color: 'white',
              fontWeight: '600',
              padding: '10px',
              fontSize: '1rem',
              borderRadius: '8px',
              cursor: selectedNumbers.length === maxNumbers ? 'pointer' : 'not-allowed',
              opacity: selectedNumbers.length === maxNumbers ? 1 : 0.6,
              transition: 'all 0.2s ease',
              boxShadow: selectedNumbers.length === maxNumbers 
                ? '0 4px 14px 0 rgba(59, 130, 246, 0.25)'
                : 'none',
              border: 'none'
            }}
            onMouseEnter={(e) => {
              if (selectedNumbers.length === maxNumbers) {
                (e.target as HTMLElement).style.background = 'linear-gradient(to right, #1d4ed8, #1e40af)';
                (e.target as HTMLElement).style.boxShadow = '0 6px 20px 0 rgba(59, 130, 246, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedNumbers.length === maxNumbers) {
                (e.target as HTMLElement).style.background = 'linear-gradient(to right, #3b82f6, #1d4ed8)';
                (e.target as HTMLElement).style.boxShadow = '0 4px 14px 0 rgba(59, 130, 246, 0.25)';
              }
            }}
          >
            {!walletState.isConnected 
              ? 'Connect Wallet First'
              : isMinting
                ? 'Minting...'
                : selectedNumbers.length === maxNumbers 
                  ? 'Buy Tickets' 
                  : `Select ${maxNumbers - selectedNumbers.length} more numbers`
            }
          </Button>

          {selectedNumbers.length === maxNumbers && !walletState.isConnected && (
            <p style={{ 
              fontSize: '0.9rem', 
              color: '#ef4444', 
              textAlign: 'center',
              marginTop: '1rem'
            }}>
              ⚠️ Please connect your wallet to complete purchase
            </p>
          )}
        </div>
      </div>

      {/* Premium Ticket Info Modal */}
      {showPremiumInfo && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'rgba(17, 24, 39, 0.95)',
            border: '1px solid #374151',
            borderRadius: '16px',
            padding: '2rem',
            maxWidth: '500px',
            width: '100%',
            backdropFilter: 'blur(8px)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem'
            }}>
              <h3 style={{
                fontSize: '1.5rem',
                fontWeight: 'bold',
                color: '#fbbf24',
                margin: 0
              }}>
                ⭐ Premium Ticket
              </h3>
              <button
                onClick={() => setShowPremiumInfo(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#9ca3af',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  padding: '0.5rem'
                }}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{
                background: 'rgba(251, 191, 36, 0.1)',
                border: '1px solid #fbbf24',
                borderRadius: '12px',
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <h4 style={{
                  color: '#fbbf24',
                  fontWeight: 'bold',
                  marginBottom: '0.5rem'
                }}>
                  🎯 6x Better Odds
                </h4>
                <p style={{ color: '#d1d5db', margin: 0 }}>
                  Select 7 numbers instead of 6, but still only need to match 3, 4, 5, or 6 numbers to win!
                </p>
              </div>

              <div style={{
                background: 'rgba(59, 130, 246, 0.1)',
                border: '1px solid #3b82f6',
                borderRadius: '12px',
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <h4 style={{
                  color: '#60a5fa',
                  fontWeight: 'bold',
                  marginBottom: '0.5rem'
                }}>
                  💰 Same Prize Rates
                </h4>
                <p style={{ color: '#d1d5db', margin: 0 }}>
                  Win the same percentage of the prize pool - just with much better odds of winning!
                </p>
              </div>

              <div style={{
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid #10b981',
                borderRadius: '12px',
                padding: '1rem'
              }}>
                <h4 style={{
                  color: '#10b981',
                  fontWeight: 'bold',
                  marginBottom: '0.5rem'
                }}>
                  ⚡ Smart Value
                </h4>
                <p style={{ color: '#d1d5db', margin: 0 }}>
                  Pay 1.5x the price for 6x better odds - that's 4x more value for your money!
                </p>
              </div>
            </div>

            <div style={{
              display: 'flex',
              gap: '1rem',
              justifyContent: 'center'
            }}>
              <Button
                onClick={() => {
                  setIsPremiumTicket(true);
                  setShowPremiumInfo(false);
                }}
                style={{
                  background: 'linear-gradient(to right, #fbbf24, #f59e0b)',
                  color: 'white',
                  fontWeight: 'bold',
                  padding: '12px 24px',
                  borderRadius: '8px'
                }}
              >
                Get Premium Ticket
              </Button>
              <Button
                onClick={() => setShowPremiumInfo(false)}
                variant="bordered"
                style={{
                  border: '2px solid #374151',
                  color: '#d1d5db',
                  fontWeight: '600',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  background: 'transparent'
                }}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
