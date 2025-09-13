"use client";

import { useState, useEffect } from "react";
import { Button } from "@heroui/react";
import Header from "../components/Header";
import LotteryTicketComponent from "../components/LotteryTicketComponent";
import LotteryResultsComponent from "../components/LotteryResultsComponent";
import Dashboard from "../components/Dashboard";
import ClaimFunds from "../components/ClaimFunds";
import { useRouter } from "next/navigation";
import { useWallet } from "./providers";
import { Lucid, Koios } from "@lucid-evolution/lucid";
import { network, provider } from "../config/lucid";

export default function Home() {
  const router = useRouter();
  const { walletState } = useWallet();
  const [currentJackpot, setCurrentJackpot] = useState("25,000");
  const [nextDraw, setNextDraw] = useState("");
  const [showDashboard, setShowDashboard] = useState(false);
  const [lotteryTicketData, setLotteryTicketData] = useState<{
    selectedNumbers: number[];
    isPremium: boolean;
    ticketQuantity: number;
  } | undefined>(undefined);
  const [actionResult, setActionResult] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [lucidInstance, setLucidInstance] = useState<any>(null);

  useEffect(() => {
    // Calculate next draw time (24 hours from now)
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    setNextDraw(tomorrow.toLocaleDateString() + " at " + tomorrow.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}));
  }, []);

  useEffect(() => {
    const createLucidInstance = async () => {
      console.log("createLucidInstance called", {
        isConnected: walletState.isConnected,
        hasWallet: !!walletState.wallet,
        hasLucidInstance: !!lucidInstance
      });
      
      if (walletState.isConnected && walletState.wallet && !lucidInstance) {
        try {
          console.log("Creating Lucid instance...");
          const koiosProvider = new Koios(provider);
          const lucid = await Lucid(koiosProvider, network);
          lucid.selectWallet.fromAPI(walletState.wallet);
          console.log("Lucid instance created successfully");
          setLucidInstance(lucid);
        } catch (error) {
          console.error("Failed to create Lucid instance:", error);
        }
      }
    };

    createLucidInstance();
  }, [walletState.isConnected, walletState.wallet, lucidInstance]);

  const handleBuyTickets = (ticketData: {
    selectedNumbers: number[];
    isPremium: boolean;
    ticketQuantity: number;
  }) => {
    // Always set quantity to 1 since we only mint 1 RFT
    const ticketDataWithFixedQuantity = {
      ...ticketData,
      ticketQuantity: 1
    };
    setLotteryTicketData(ticketDataWithFixedQuantity);
    setShowDashboard(true);
  };

  // Direct minting function for one-click ticket purchase
  const handleDirectMint = async (mintData: {
    name: string;
    image: string;
    label: 222 | 333 | 444;
    qty: number;
  }) => {
    if (!lucidInstance || !walletState.address) {
      throw new Error("Wallet not connected");
    }

    try {
      console.log("Starting direct mint process...");
      console.log("Mint data received:", mintData);
      
      // Extract selected numbers from the name
      const nameParts = mintData.name.split('-');
      const selectedNumbers = nameParts.slice(1).join('-'); // Remove "Standard" or "Premium" prefix
      const drawNumber = "Draw001"; // You can make this dynamic later
      
      console.log("Extracted selected numbers:", selectedNumbers);
      console.log("Draw number:", drawNumber);

      // Import and use the simple NFT minting function
      const { mintSimpleNft } = await import("../utils/simpleNftMint");
      
      const txHash = await mintSimpleNft(
        lucidInstance,
        selectedNumbers,
        drawNumber,
        mintData.image,
        mintData.label
      );

      console.log("NFT minted successfully:", txHash);
      return txHash;
    } catch (error) {
      console.error("Direct mint error:", error);
      throw error;
    }
  };

  const handleActionResult = (result: string) => {
    setActionResult(result);
    // Hide dashboard after successful transaction
    setTimeout(() => {
      setShowDashboard(false);
      setLotteryTicketData(undefined);
    }, 3000);
  };

  const handleError = (error: any) => {
    setError(error.toString());
    // Hide dashboard after error
    setTimeout(() => {
      setShowDashboard(false);
      setLotteryTicketData(undefined);
    }, 3000);
  };

  // Check if wallet is connected before showing dashboard
  const canShowDashboard = walletState.isConnected && walletState.address;

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #000000 0%, #111827 100%)' }}>
      <Header />
      
      {/* Dashboard Modal */}
      {showDashboard && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.9)',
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
            maxWidth: '800px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            backdropFilter: 'blur(8px)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem'
            }}>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: 'bold',
                color: 'white',
                margin: 0
              }}>
                Mint Lottery Ticket
              </h2>
              <button
                onClick={() => setShowDashboard(false)}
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

            {/* Action Result Display */}
            {actionResult && (
              <div style={{
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid #10b981',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <p style={{ color: '#10b981', margin: 0 }}>
                  ✅ Transaction successful! Hash: {actionResult}
                </p>
              </div>
            )}

            {error && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid #ef4444',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1rem'
              }}>
                <p style={{ color: '#ef4444', margin: 0 }}>
                  ❌ Error: {error}
                </p>
              </div>
            )}

            {canShowDashboard && lucidInstance ? (
              <>
                {console.log("Rendering Dashboard with lucid instance")}
                <Dashboard
                  lucid={lucidInstance}
                  address={walletState.address!}
                  setActionResult={handleActionResult}
                  onError={handleError}
                />
              </>
            ) : (
              <>
                {console.log("Not rendering Dashboard", { canShowDashboard, hasLucidInstance: !!lucidInstance })}
                <div style={{
                  textAlign: 'center',
                  padding: '2rem',
                  color: '#d1d5db'
                }}>
                  <p>Please connect your wallet to mint lottery tickets.</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Hero Section */}
      <main style={{ paddingTop: '80px' }}>
        <div style={{ 
          maxWidth: '1400px', 
          margin: '0 auto', 
          padding: '0 20px',
          display: 'flex',
          alignItems: 'center',
          minHeight: '80vh',
          gap: '3rem'
        }}
        className="responsive-layout"
        >
          <style jsx>{`
            @media (max-width: 1024px) {
              .responsive-layout {
                flex-direction: column !important;
                gap: 2rem !important;
                text-align: center !important;
              }
              .responsive-layout > div:first-child,
              .responsive-layout > div:last-child {
                flex-direction: row !important;
                justify-content: center !important;
                flex: none !important;
              }
            }
            @media (max-width: 768px) {
              .responsive-layout > div:first-child,
              .responsive-layout > div:last-child {
                flex-direction: column !important;
                align-items: center !important;
              }
            }
          `}</style>
          {/* Left Stats Column */}
          <div style={{ 
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem',
            flex: '0 0 200px'
          }}>
            <div style={{ 
              border: '1px solid #374151',
              borderRadius: '12px',
              padding: '1.5rem',
              background: 'rgba(17, 24, 39, 0.3)',
              textAlign: 'center'
            }}>
              <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#60a5fa', marginBottom: '0.5rem' }}>
                52/Year
              </h3>
              <p style={{ color: '#d1d5db', fontSize: '1rem' }}>Weekly Draws</p>
            </div>
            <div style={{ 
              border: '1px solid #374151',
              borderRadius: '12px',
              padding: '1.5rem',
              background: 'rgba(17, 24, 39, 0.3)',
              textAlign: 'center'
            }}>
              <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#60a5fa', marginBottom: '0.5rem' }}>
                100%
              </h3>
              <p style={{ color: '#d1d5db', fontSize: '1rem' }}>Transparent</p>
            </div>
            <div style={{ 
              border: '1px solid #374151',
              borderRadius: '12px',
              padding: '1.5rem',
              background: 'rgba(17, 24, 39, 0.3)',
              textAlign: 'center'
            }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981', marginBottom: '0.5rem' }}>
                Guaranteed Draws
              </h3>
              <p style={{ color: '#d1d5db', fontSize: '0.9rem' }}>1 Guaranteed Prize Winner Every Week</p>
            </div>
          </div>

          {/* Center Content */}
          <div style={{ 
            flex: '1',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {/* Main Headline */}
            <h1 style={{ 
              fontSize: 'clamp(2rem, 6vw, 3.5rem)', 
              fontWeight: 'bold', 
              marginBottom: '1.5rem',
              lineHeight: '1.1',
              textAlign: 'center'
            }}>
              <div style={{ color: 'white', marginBottom: '0.5rem' }}>Win Big on</div>
              <div style={{ color: '#60a5fa' }}>Cardano</div>
            </h1>

            <p style={{ 
              fontSize: 'clamp(1rem, 2vw, 1.25rem)', 
              color: '#d1d5db', 
              marginBottom: '2rem',
              maxWidth: '600px',
              lineHeight: '1.6',
              textAlign: 'center'
            }}>
              The premier decentralized lottery on Cardano blockchain.{' '}
              <span style={{ color: '#60a5fa', fontWeight: '600' }}>
                Transparent, secure, and instant payouts.
              </span>
            </p>

            {/* Jackpot Display */}
            <div style={{ marginBottom: '2rem', width: '100%', maxWidth: '500px' }}>
              <div style={{ 
                border: '1px solid #374151',
                borderRadius: '16px',
                padding: '2rem',
                background: 'linear-gradient(to right, rgba(17, 24, 39, 0.5), rgba(31, 41, 55, 0.5))',
                backdropFilter: 'blur(8px)',
                textAlign: 'center'
              }}>
                <p style={{ color: '#9ca3af', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                  Current Jackpot
                </p>
                <p style={{ 
                  fontSize: 'clamp(2.5rem, 6vw, 4rem)', 
                  fontWeight: 'bold', 
                  color: '#60a5fa', 
                  marginBottom: '1rem',
                  lineHeight: '1.1'
                }}>
                  ₳{currentJackpot}
                </p>
                <p style={{ color: '#d1d5db', fontSize: '1rem' }}>
                  Next Draw: <span style={{ color: '#60a5fa' }}>{nextDraw}</span>
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ 
              display: 'flex', 
              gap: '1.5rem',
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap'
            }}>
              <Button
                size="lg"
                onClick={() => router.push('/HIW')}
                style={{
                  background: 'linear-gradient(to right, #3b82f6, #1d4ed8)',
                  color: 'white',
                  fontWeight: '600',
                  padding: '14px 28px',
                  fontSize: '1rem',
                  borderRadius: '12px',
                  minWidth: '180px',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.25)',
                  border: 'none',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  (e.target as HTMLElement).style.background = 'linear-gradient(to right, #1d4ed8, #1e40af)';
                  (e.target as HTMLElement).style.boxShadow = '0 6px 20px 0 rgba(59, 130, 246, 0.4)';
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLElement).style.background = 'linear-gradient(to right, #3b82f6, #1d4ed8)';
                  (e.target as HTMLElement).style.boxShadow = '0 4px 14px 0 rgba(59, 130, 246, 0.25)';
                }}
              >
                How It Works
              </Button>
            </div>
          </div>

          {/* Right Stats Column */}
          <div style={{ 
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem',
            flex: '0 0 200px'
          }}>
            <div style={{ 
              border: '1px solid #374151',
              borderRadius: '12px',
              padding: '1.5rem',
              background: 'rgba(17, 24, 39, 0.3)',
              textAlign: 'center'
            }}>
              <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#60a5fa', marginBottom: '0.5rem' }}>
                Instant
              </h3>
              <p style={{ color: '#d1d5db', fontSize: '1rem' }}>Claimable Payouts</p>
            </div>
            <div style={{ 
              border: '1px solid #374151',
              borderRadius: '12px',
              padding: '1.5rem',
              background: 'rgba(17, 24, 39, 0.3)',
              textAlign: 'center'
            }}>
              <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#60a5fa', marginBottom: '0.5rem' }}>
                Verifiable
              </h3>
              <p style={{ color: '#d1d5db', fontSize: '1rem' }}>Randomized Draws</p>
            </div>
            <div style={{ 
              border: '1px solid #374151',
              borderRadius: '12px',
              padding: '1.5rem',
              background: 'rgba(17, 24, 39, 0.3)',
              textAlign: 'center'
            }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fbbf24', marginBottom: '0.5rem' }}>
                Premium Tickets
              </h3>
              <p style={{ color: '#d1d5db', fontSize: '0.9rem' }}>Multiply Your Chances by Over 600%</p>
            </div>
          </div>
        </div>
      </main>

      {/* Lottery Ticket Component Section */}
      <section style={{ 
        padding: '4rem 0',
        background: 'rgba(0, 0, 0, 0.3)',
        marginTop: '2rem'
      }}>
        <LotteryTicketComponent 
          currentJackpot={currentJackpot}
          pricePerTicket={10}
          onBuyTickets={handleBuyTickets}
          onDirectMint={handleDirectMint}
          fixedImageUrl="https://harlequin-faithful-grouse-730.mypinata.cloud/ipfs/bafybeigbmnem5jkbctwxh7blmrgr7hjguac6ukcjcjx76dlns5vxu577nq"
        />
      </section>

      {/* Lottery Results Component Section */}
      <section style={{ 
        padding: '4rem 0',
        background: 'rgba(17, 24, 39, 0.2)',
        marginTop: '2rem'
      }}>
        <LotteryResultsComponent />
      </section>

      {/* Claim Funds Component Section */}
      <section style={{ 
        padding: '4rem 0',
        background: 'rgba(0, 0, 0, 0.4)',
        marginTop: '2rem'
      }}>
        <ClaimFunds />
      </section>
    </div>
  );
}