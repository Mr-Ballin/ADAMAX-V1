"use client";

import { useState, useEffect } from "react";
import { Button } from "@heroui/react";
import { useWallet } from "../app/providers";
import { Lucid, Koios } from "@lucid-evolution/lucid";
import { network, provider } from "../config/lucid";
import { 
  getUserLotteryTickets, 
  calculateMatchingNumbers, 
  calculatePrizeAmount, 
  getPrizePercentage,
  mockDraws,
  type LotteryTicket,
  type DrawInfo 
} from "../utils/lotteryUtils";

interface TicketInfo {
  assetName: string;
  numbers: number[];
  drawNumber: string;
  matchingCount: number;
  prizePool: number;
  estimatedWinnings: number;
  unit: string;
  policyId: string;
}

export default function ClaimFunds() {
  const { walletState } = useWallet();
  const [lucidInstance, setLucidInstance] = useState<any>(null);
  
  const [selectedDraw, setSelectedDraw] = useState<string>("");
  const [draws, setDraws] = useState<DrawInfo[]>([]);
  const [userTickets, setUserTickets] = useState<TicketInfo[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);
  const [totalWinnings, setTotalWinnings] = useState(0);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  // Create Lucid instance when wallet is connected
  useEffect(() => {
    const createLucidInstance = async () => {
      if (walletState.isConnected && walletState.wallet && !lucidInstance) {
        try {
          const koiosProvider = new Koios(provider);
          const lucid = await Lucid(koiosProvider, network);
          lucid.selectWallet.fromAPI(walletState.wallet);
          setLucidInstance(lucid);
        } catch (error) {
          console.error("Failed to create Lucid instance:", error);
        }
      }
    };

    createLucidInstance();
  }, [walletState.isConnected, walletState.wallet, lucidInstance]);

  useEffect(() => {
    setDraws(mockDraws);
    if (mockDraws.length > 0) {
      setSelectedDraw(mockDraws[0].drawNumber);
    }
  }, []);

  const checkMyTickets = async () => {
    if (!walletState.isConnected || !walletState.wallet || !lucidInstance || !walletState.address) {
      setError("Please connect your wallet first");
      return;
    }

    setIsChecking(true);
    setError("");
    setSuccess("");
    setUserTickets([]);
    setTotalWinnings(0);

    try {
      console.log("Checking tickets for address:", walletState.address);
      
      // Query real lottery tickets from blockchain
      const lotteryTickets = await getUserLotteryTickets(lucidInstance, walletState.address);
      console.log("Found lottery tickets:", lotteryTickets);

      // Get the selected draw info
      const selectedDrawInfo = draws.find(draw => draw.drawNumber === selectedDraw);
      if (!selectedDrawInfo) {
        setError("Selected draw not found");
        return;
      }

      // Convert lottery tickets to ticket info and calculate winnings
      const ticketInfos: TicketInfo[] = lotteryTickets
        .filter(ticket => ticket.drawNumber === selectedDraw)
        .map(ticket => {
          const matchingCount = calculateMatchingNumbers(ticket.numbers, selectedDrawInfo.winningNumbers);
          const prizePercentage = getPrizePercentage(matchingCount);
          const estimatedWinnings = calculatePrizeAmount(selectedDrawInfo.totalPrizePool, matchingCount, 1); // Assuming 1 winner for now
          
          return {
            assetName: ticket.assetName,
            numbers: ticket.numbers,
            drawNumber: ticket.drawNumber,
            matchingCount: matchingCount,
            prizePool: prizePercentage,
            estimatedWinnings: estimatedWinnings,
            unit: ticket.unit,
            policyId: ticket.policyId
          };
        });

      setUserTickets(ticketInfos);
      
      const total = ticketInfos.reduce((sum, ticket) => sum + ticket.estimatedWinnings, 0);
      setTotalWinnings(total);

      if (ticketInfos.length === 0) {
        setSuccess("No tickets found for this draw number");
      } else {
        setSuccess(`Found ${ticketInfos.length} ticket(s) with potential winnings of ${(total / 1000000).toFixed(2)} ADA`);
      }

    } catch (err) {
      console.error("Error checking tickets:", err);
      setError(`Error checking tickets: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsChecking(false);
    }
  };

  const claimFunds = async () => {
    if (!walletState.isConnected || !walletState.wallet || !lucidInstance || userTickets.length === 0 || !walletState.address) {
      setError("Please ensure wallet is connected and tickets are checked");
      return;
    }

    setIsClaiming(true);
    setError("");
    setSuccess("");

    try {
      console.log("Starting claim process for tickets:", userTickets);
      
      // Import required Lucid functions
      const { 
        applyDoubleCborEncoding, 
        Data, 
        validatorToAddress
      } = await import("@lucid-evolution/lucid");

      // Import plutus.json to get the compiled CIP-68 script
      const plutusJson = await import("../../plutus.json");
      
      // Use the claim validator script
      const claimValidatorScript = applyDoubleCborEncoding(plutusJson.default.validators[0].compiledCode);

      // Create spending validator
      const spendingValidator = { 
        type: "PlutusV3" as const, 
        script: claimValidatorScript 
      };
      
      // Get validator address
      const validatorAddress = validatorToAddress(network, spendingValidator);
      console.log("Claim validator address:", validatorAddress);

      // Create claim redeemer
      const claimRedeemer = Data.fromJson({
        user_address: walletState.address,
        prize_amount: totalWinnings
      });

      // Get UTXOs containing the user's lottery tokens
      const userUtxos = await lucidInstance.utxosAt(walletState.address);
      const ticketUtxos = userUtxos.filter((utxo: any) => 
        userTickets.some(ticket => utxo.assets[ticket.unit] > 0)
      );

      console.log("Found ticket UTXOs:", ticketUtxos);

      if (ticketUtxos.length === 0) {
        throw new Error("No ticket UTXOs found in wallet");
      }

      // Build the claim transaction
      let tx = lucidInstance.newTx()
        .collectFrom(ticketUtxos, claimRedeemer)
        .attach.SpendingValidator(spendingValidator)
        .pay.ToAddress(walletState.address, { lovelace: BigInt(totalWinnings) });

      // Complete and sign the transaction
      const completedTx = await tx.complete();
      const txSigned = await completedTx.sign.withWallet().complete();
      const txHash = await txSigned.submit();

      console.log("Claim transaction submitted:", txHash);

      setSuccess(`Successfully claimed ${(totalWinnings / 1000000).toFixed(2)} ADA! Transaction: ${txHash}`);
      
      // Clear tickets after successful claim
      setUserTickets([]);
      setTotalWinnings(0);

    } catch (err) {
      console.error("Error claiming funds:", err);
      setError(`Error claiming funds: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsClaiming(false);
    }
  };

  const getPrizePoolLabel = (pool: number) => {
    switch (pool) {
      case 70: return "Jackpot (6 Numbers)";
      case 15: return "5 Numbers";
      case 10: return "4 Numbers";
      case 5: return "3 Numbers";
      default: return "No Prize";
    }
  };

  const getPrizePoolColor = (pool: number) => {
    switch (pool) {
      case 70: return "text-yellow-400";
      case 15: return "text-blue-400";
      case 10: return "text-green-400";
      case 5: return "text-purple-400";
      default: return "text-gray-400";
    }
  };

  if (!walletState.isConnected) {
    return (
      <div className="flex justify-center items-center min-h-[400px] p-4">
        <div className="bg-gray-800 rounded-xl p-8 border border-gray-700 shadow-2xl max-w-md w-full">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-4">Wallet Not Connected</h2>
            <p className="text-gray-400 mb-6">Please connect your wallet to check and claim your lottery winnings.</p>
            <Button
              style={{
                background: 'linear-gradient(to right, #3b82f6, #1d4ed8)',
                color: 'white',
                fontWeight: 'bold',
                padding: '16px 32px',
                fontSize: '1.1rem',
                borderRadius: '12px'
              }}
            >
              Connect Wallet
            </Button>
          </div>
        </div>
      </div>
    );
  }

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
          Claim Your Winnings
        </h1>
        <p style={{ 
          fontSize: '0.9rem', 
          color: '#d1d5db',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          Check your lottery tickets and claim your prizes
        </p>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
        gap: '1rem',
        alignItems: 'stretch'
      }}>
        {/* Left Box - Main Claiming Functions */}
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
            Select Draw and Check Tickets
          </h2>

          {/* Draw Selection */}
          <div style={{ 
            marginBottom: '0.8rem',
            padding: '0.6rem',
            background: 'rgba(59, 130, 246, 0.1)',
            borderRadius: '6px',
            border: '1px solid rgba(59, 130, 246, 0.3)'
          }}>
            <p style={{ color: '#60a5fa', marginBottom: '0.5rem', fontWeight: '600' }}>
              Available Draws:
            </p>
            <div style={{ 
              display: 'flex', 
              gap: '0.6rem', 
              marginBottom: '0.8rem',
              flexWrap: 'wrap'
            }}>
              {draws.map((draw) => (
                <Button
                  key={draw.drawNumber}
                  onClick={() => setSelectedDraw(draw.drawNumber)}
                  style={{
                    background: selectedDraw === draw.drawNumber 
                      ? 'linear-gradient(to right, #10b981, #059669)'
                      : 'transparent',
                    color: selectedDraw === draw.drawNumber ? 'white' : '#10b981',
                    fontWeight: '600',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: selectedDraw === draw.drawNumber ? 'none' : '2px solid #10b981',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer'
                  }}
                >
                  {draw.drawNumber}
                </Button>
              ))}
            </div>
            
            {selectedDraw && (
              <div style={{ 
                padding: '0.6rem',
                background: 'rgba(31, 41, 55, 0.5)',
                borderRadius: '6px'
              }}>
                <p style={{ color: '#60a5fa', marginBottom: '0.5rem', fontWeight: '600' }}>
                  Winning Numbers:
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                  {draws.find(d => d.drawNumber === selectedDraw)?.winningNumbers.map((num, index) => (
                    <span key={index} style={{ 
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
                  ))}
                </div>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  marginBottom: '0.5rem'
                }}>
                  <span style={{ color: '#d1d5db' }}>Total Prize Pool:</span>
                  <span style={{ color: '#60a5fa', fontWeight: 'bold', fontSize: '1.2rem' }}>
                    ₳{(draws.find(d => d.drawNumber === selectedDraw)?.totalPrizePool || 0) / 1000000}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Check Tickets Button */}
          <div style={{ marginBottom: '0.8rem', textAlign: 'center' }}>
            <Button
              onClick={checkMyTickets}
              disabled={isChecking || !selectedDraw}
              style={{
                background: selectedDraw && !isChecking
                  ? 'linear-gradient(to right, #3b82f6, #1d4ed8)'
                  : '#374151',
                color: 'white',
                fontWeight: '600',
                padding: '10px 24px',
                fontSize: '1rem',
                borderRadius: '8px',
                cursor: selectedDraw && !isChecking ? 'pointer' : 'not-allowed',
                opacity: selectedDraw && !isChecking ? 1 : 0.6,
                transition: 'all 0.2s ease',
                border: 'none',
                minWidth: '200px'
              }}
            >
              {isChecking ? "Checking Tickets..." : "Check My Tickets"}
            </Button>
          </div>

          {/* Error and Success Messages */}
          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid #ef4444',
              borderRadius: '8px',
              padding: '0.8rem',
              marginBottom: '0.8rem'
            }}>
              <p style={{ color: '#ef4444', margin: 0, fontSize: '0.9rem' }}>
                {error}
              </p>
            </div>
          )}
          
          {success && (
            <div style={{
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid #10b981',
              borderRadius: '8px',
              padding: '0.8rem',
              marginBottom: '0.8rem'
            }}>
              <p style={{ color: '#10b981', margin: 0, fontSize: '0.9rem' }}>
                {success}
              </p>
            </div>
          )}

          {/* User Tickets Display */}
          {userTickets.length > 0 && (
            <div style={{ 
              padding: '0.8rem',
              background: 'rgba(31, 41, 55, 0.5)',
              borderRadius: '6px',
              marginBottom: '0.8rem'
            }}>
              <h3 style={{ 
                fontSize: '1rem', 
                fontWeight: 'bold', 
                color: 'white',
                marginBottom: '0.6rem'
              }}>
                Your Winning Tickets:
              </h3>
              
              <div style={{ marginBottom: '0.8rem' }}>
                {userTickets.map((ticket, index) => (
                  <div key={index} style={{ 
                    padding: '0.6rem',
                    background: 'rgba(59, 130, 246, 0.1)',
                    borderRadius: '6px',
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                    marginBottom: '0.5rem'
                  }}>
                    <div style={{ marginBottom: '0.5rem' }}>
                      <h4 style={{ color: 'white', fontWeight: '600', marginBottom: '0.3rem' }}>
                        {ticket.assetName}
                      </h4>
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
                        {ticket.numbers.map((num, numIndex) => (
                          <span key={numIndex} style={{ 
                            background: '#374151',
                            color: 'white',
                            padding: '0.2rem 0.6rem',
                            borderRadius: '4px',
                            fontSize: '0.8rem',
                            fontWeight: 'bold'
                          }}>
                            {num}
                          </span>
                        ))}
                      </div>
                      <p style={{ color: '#d1d5db', fontSize: '0.8rem', margin: 0 }}>
                        Matching: {ticket.matchingCount}/6 numbers
                      </p>
                    </div>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span style={{ color: getPrizePoolColor(ticket.prizePool).replace('text-', ''), fontWeight: '600' }}>
                        {getPrizePoolLabel(ticket.prizePool)}
                      </span>
                      <span style={{ color: '#60a5fa', fontWeight: 'bold', fontSize: '1.1rem' }}>
                        ₳{(ticket.estimatedWinnings / 1000000).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Winnings */}
              <div style={{ 
                padding: '0.6rem',
                background: 'rgba(59, 130, 246, 0.1)',
                borderRadius: '6px',
                border: '1px solid #3b82f6',
                marginBottom: '0.8rem'
              }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{ color: 'white', fontWeight: 'bold', fontSize: '1.1rem' }}>Total Winnings:</span>
                  <span style={{ color: '#60a5fa', fontWeight: 'bold', fontSize: '1.3rem' }}>
                    ₳{(totalWinnings / 1000000).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Claim Button */}
              <Button
                disabled={isClaiming}
                onClick={claimFunds}
                style={{
                  width: '100%',
                  background: !isClaiming 
                    ? 'linear-gradient(to right, #3b82f6, #1d4ed8)'
                    : '#374151',
                  color: 'white',
                  fontWeight: '600',
                  padding: '10px',
                  fontSize: '1rem',
                  borderRadius: '8px',
                  cursor: !isClaiming ? 'pointer' : 'not-allowed',
                  opacity: !isClaiming ? 1 : 0.6,
                  transition: 'all 0.2s ease',
                  border: 'none'
                }}
              >
                {isClaiming ? "Processing Claim..." : "Claim My Winnings"}
              </Button>
              <p style={{ 
                fontSize: '0.8rem', 
                color: '#9ca3af', 
                textAlign: 'center',
                marginTop: '0.5rem',
                margin: '0.5rem 0 0 0'
              }}>
                You'll need to sign a transaction and pay network fees
              </p>
            </div>
          )}
        </div>

        {/* Right Box - How It Works */}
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
            How Claiming Works
          </h3>

          <div style={{ marginBottom: '0.8rem' }}>
            <div style={{ 
              marginBottom: '0.8rem',
              padding: '0.6rem',
              background: 'rgba(59, 130, 246, 0.1)',
              borderRadius: '6px',
              textAlign: 'center'
            }}>
              <div style={{
                background: '#3b82f6',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 0.5rem auto'
              }}>
                <span style={{ color: 'white', fontWeight: 'bold', fontSize: '0.9rem' }}>1</span>
              </div>
              <h4 style={{ color: 'white', fontWeight: '600', marginBottom: '0.3rem', fontSize: '0.9rem' }}>
                Check Tickets
              </h4>
              <p style={{ color: '#d1d5db', margin: 0, fontSize: '0.8rem' }}>
                Select a draw and check your wallet for matching tickets
              </p>
            </div>

            <div style={{ 
              marginBottom: '0.8rem',
              padding: '0.6rem',
              background: 'rgba(16, 185, 129, 0.1)',
              borderRadius: '6px',
              textAlign: 'center'
            }}>
              <div style={{
                background: '#10b981',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 0.5rem auto'
              }}>
                <span style={{ color: 'white', fontWeight: 'bold', fontSize: '0.9rem' }}>2</span>
              </div>
              <h4 style={{ color: 'white', fontWeight: '600', marginBottom: '0.3rem', fontSize: '0.9rem' }}>
                Validate Winnings
              </h4>
              <p style={{ color: '#d1d5db', margin: 0, fontSize: '0.8rem' }}>
                Our smart contract validates your tickets and calculates prizes
              </p>
            </div>

            <div style={{ 
              marginBottom: '0.8rem',
              padding: '0.6rem',
              background: 'rgba(251, 191, 36, 0.1)',
              borderRadius: '6px',
              textAlign: 'center'
            }}>
              <div style={{
                background: '#fbbf24',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 0.5rem auto'
              }}>
                <span style={{ color: 'white', fontWeight: 'bold', fontSize: '0.9rem' }}>3</span>
              </div>
              <h4 style={{ color: 'white', fontWeight: '600', marginBottom: '0.3rem', fontSize: '0.9rem' }}>
                Claim Funds
              </h4>
              <p style={{ color: '#d1d5db', margin: 0, fontSize: '0.8rem' }}>
                Sign the transaction to receive your winnings directly to your wallet
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
