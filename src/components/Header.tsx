"use client";

import { useState, useEffect, useRef } from "react";
import { Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import Link from "next/link";
import { Wallet } from "../types/cardano";
import { useWallet } from "../app/providers";
import { network, provider } from "../config/lucid";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showWalletDropdown, setShowWalletDropdown] = useState(false);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [isLucidLoading, setIsLucidLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { walletState, connectWallet, disconnectWallet } = useWallet();



  // Wallet discovery
  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') return;
    
    const tempWallets: Wallet[] = [];
    for (const c in window.cardano) {
      const wallet = window.cardano[c];
      if (!wallet?.apiVersion || !wallet?.name) continue;
      tempWallets.push(wallet);
    }
    tempWallets.sort((a, b) => (a?.name ?? '').localeCompare(b?.name ?? ''));
    setWallets(tempWallets);
  }, []);

  // Wallet connection function with retry logic for Eternl
  async function onConnectWallet(wallet: Wallet, retryCount = 0) {
    try {
      // Only run on client side
      if (typeof window === 'undefined') return;
      
      console.log(`Attempting to connect wallet: ${wallet.name} (attempt ${retryCount + 1})`);
      
      setIsLucidLoading(true);
      
      // Add delay for Eternl to initialize properly
      if (wallet.name.toLowerCase().includes('eternl')) {
        console.log("Eternl wallet detected, adding initialization delay...");
        await new Promise(resolve => setTimeout(resolve, 1000 + (retryCount * 500)));
      }
      
      console.log("Enabling wallet...");
      const enabledWallet = await wallet.enable();
      
      console.log("Creating Lucid instance...");
      const { Lucid, Koios } = await import("@lucid-evolution/lucid");
      const koiosProvider = new Koios(provider);
      const lucidInstance = await Lucid(koiosProvider, network);
      
      console.log("Lucid created, selecting wallet...");
      lucidInstance.selectWallet.fromAPI(enabledWallet);
      
      console.log("Getting wallet address...");
      const walletAddress = await lucidInstance.wallet().address();
      console.log("Wallet address:", walletAddress);
      
      await connectWallet(enabledWallet, walletAddress);
      setShowWalletDropdown(false);
      console.log("Wallet connected successfully!");
    } catch (error) {
      console.error("Failed to connect wallet:", error);
      
      // Handle Eternl-specific errors with retry logic
      if (wallet.name.toLowerCase().includes('eternl')) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        if ((errorMessage.includes('dom:receive no data domId') || errorMessage.includes('no data')) && retryCount < 2) {
          console.log(`Eternl connection failed, retrying... (${retryCount + 1}/3)`);
          setIsLucidLoading(false);
          // Retry after a short delay
          setTimeout(() => onConnectWallet(wallet, retryCount + 1), 2000);
          return;
        } else if (retryCount >= 2) {
          alert("Eternl wallet connection failed after 3 attempts. Please try:\n1. Refresh the page\n2. Restart the Eternl extension\n3. Try connecting again");
        } else {
          alert(`Eternl wallet error: ${errorMessage}`);
        }
      } else {
        // Show user-friendly error message for other wallets
        const errorMessage = error instanceof Error ? error.message : String(error);
        alert(`Failed to connect wallet: ${errorMessage}`);
      }
    } finally {
      setIsLucidLoading(false);
    }
  }

  // Handle disconnect
  const handleDisconnect = () => {
    disconnectWallet();
    setShowDisconnectModal(false);
  };

  // Handle click outside dropdown to close it
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowWalletDropdown(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);







  const formatAddress = (address: string) => {
    return address.slice(0, 7) + "...";
  };

  return (
    <header 
      className="fixed top-0 w-full z-50 border-b border-gray-800"
      style={{ 
        background: 'rgba(0, 0, 0, 0.9)', 
        backdropFilter: 'blur(12px)' 
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16" style={{ justifyContent: 'space-between', width: '100%' }}>
          {/* Logo - moved slightly right */}
          <div className="flex items-center" style={{ marginLeft: '2rem' }}>
            <div className="flex-shrink-0">
              <Link href="/" style={{ textDecoration: 'none' }}>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent cursor-pointer hover:from-blue-500 hover:to-blue-700 transition-all duration-200">
                  ADAMAX
                </h1>
              </Link>
            </div>
          </div>

          {/* Guaranteed Prize Pot Display */}
          <div className="hidden md:block" style={{ 
            marginLeft: '2rem',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)'
          }}>
            <span style={{ 
              color: '#10b981', 
              fontWeight: '600',
              fontSize: '0.9rem'
            }}>
              Guaranteed Prize Pot: ₳4,000
            </span>
          </div>

          {/* Treasury Funds Display */}
          <div className="hidden md:block" style={{ 
            marginLeft: '1rem',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            background: 'rgba(251, 191, 36, 0.1)',
            border: '1px solid rgba(251, 191, 36, 0.3)'
          }}>
            <span style={{ 
              color: '#fbbf24', 
              fontWeight: '600',
              fontSize: '0.9rem'
            }}>
              Funds Donated to Treasury: ₳13,000
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:block">
            <div style={{ 
              marginLeft: '2.5rem', 
              display: 'flex', 
              alignItems: 'baseline', 
              gap: '3rem' 
            }}>

              <Link 
                href="/HIW" 
                style={{ 
                  color: '#d1d5db', 
                  fontWeight: '500',
                  transition: 'color 0.2s ease',
                  textDecoration: 'none'
                }}
                onMouseEnter={(e) => (e.target as HTMLElement).style.color = '#60a5fa'}
                onMouseLeave={(e) => (e.target as HTMLElement).style.color = '#d1d5db'}
              >
                How It Works
              </Link>
            </div>
          </nav>

          {/* Connect Wallet Button with Dropdown - positioned at absolute far right */}
          <div className="hidden md:block relative" ref={dropdownRef} style={{ 
            position: 'absolute', 
            right: '1rem', 
            top: '50%', 
            transform: 'translateY(-50%)' 
          }}>
            {!walletState.address ? (
              <Dropdown>
                <DropdownTrigger>
                  <Button 
                    variant="bordered"
                    className="bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold px-6 py-3 rounded-lg min-w-[160px] text-sm"
                    disabled={isLucidLoading}
                    style={{
                      background: 'linear-gradient(to right, #3b82f6, #1d4ed8)',
                      color: 'white',
                      fontWeight: '600',
                      padding: '12px 24px',
                      fontSize: '1rem',
                      borderRadius: '12px',
                      minWidth: '180px',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.25)',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                    onMouseEnter={(e) => {
                      if (!isLucidLoading) {
                        (e.target as HTMLElement).style.background = 'linear-gradient(to right, #1d4ed8, #1e40af)';
                        (e.target as HTMLElement).style.boxShadow = '0 6px 20px 0 rgba(59, 130, 246, 0.4)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isLucidLoading) {
                        (e.target as HTMLElement).style.background = 'linear-gradient(to right, #3b82f6, #1d4ed8)';
                        (e.target as HTMLElement).style.boxShadow = '0 4px 14px 0 rgba(59, 130, 246, 0.25)';
                      }
                    }}
                  >
                    {isLucidLoading ? "Connecting..." : "Connect Wallet"}
                  </Button>
                </DropdownTrigger>
                <DropdownMenu>
                  {wallets.map((wallet) => (
                    <DropdownItem 
                      key={wallet.name}
                      onPress={() => onConnectWallet(wallet)}
                      isDisabled={isLucidLoading}
                    >
                      <div className="flex items-center gap-2">
                        {wallet.icon && <img src={wallet.icon} alt={wallet.name} className="w-6 h-6" />}
                        <span>{wallet.name}</span>
                      </div>
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>
            ) : (
              <Button
                onClick={() => setShowDisconnectModal(true)}
                className="bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold px-6 py-3 rounded-lg min-w-[160px] text-sm"
                style={{
                  background: 'linear-gradient(to right, #3b82f6, #1d4ed8)',
                  color: 'white',
                  fontWeight: '600',
                  padding: '12px 24px',
                  fontSize: '0.9rem',
                  borderRadius: '12px',
                  minWidth: '180px',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.25)',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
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
                {walletState.address?.slice(0, 8)}...{walletState.address?.slice(-8)}
              </Button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-400 hover:text-white focus:outline-none focus:text-white"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-900/95 rounded-lg mt-2">

              <Link href="/HIW" className="text-gray-300 hover:text-blue-400 block px-3 py-2 rounded-md font-medium">
                How It Works
              </Link>
              <div className="px-3 py-2 relative">
                {!walletState.address ? (
                  <Button
                    onClick={() => setShowWalletDropdown(!showWalletDropdown)}
                    className="w-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
                    disabled={isLucidLoading}
                    style={{
                      background: 'linear-gradient(to right, #3b82f6, #1d4ed8)',
                      color: 'white',
                      fontWeight: '600',
                      padding: '12px 24px',
                      fontSize: '1rem',
                      borderRadius: '12px',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.25)',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                    onMouseEnter={(e) => {
                      if (!isLucidLoading) {
                        (e.target as HTMLElement).style.background = 'linear-gradient(to right, #1d4ed8, #1e40af)';
                        (e.target as HTMLElement).style.boxShadow = '0 6px 20px 0 rgba(59, 130, 246, 0.4)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isLucidLoading) {
                        (e.target as HTMLElement).style.background = 'linear-gradient(to right, #3b82f6, #1d4ed8)';
                        (e.target as HTMLElement).style.boxShadow = '0 4px 14px 0 rgba(59, 130, 246, 0.25)';
                      }
                    }}
                  >
                    {isLucidLoading ? "Connecting..." : "Connect Wallet"}
                    {!isLucidLoading && (
                      <svg 
                        className={`w-4 h-4 transition-transform duration-200 ${showWalletDropdown ? 'rotate-180' : ''}`}
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={() => setShowDisconnectModal(true)}
                    className="w-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold py-3 rounded-lg flex items-center justify-center"
                    style={{
                      background: 'linear-gradient(to right, #3b82f6, #1d4ed8)',
                      color: 'white',
                      fontWeight: '600',
                      padding: '12px 24px',
                      fontSize: '0.9rem',
                      borderRadius: '12px',
                      transition: 'all 0.2s ease',
                      boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.25)',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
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
                    {walletState.address?.slice(0, 8)}...{walletState.address?.slice(-8)}
                  </Button>
                )}
                
                {/* Mobile Wallet Dropdown */}
                {showWalletDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-3 bg-gray-900/95 border border-gray-700/50 rounded-xl shadow-2xl backdrop-blur-xl z-50">
                    <div className="p-4 border-b border-gray-700/50">
                      <h3 className="text-white font-semibold text-base mb-1">Connect Wallet</h3>
                      <p className="text-gray-400 text-sm">Choose a wallet to connect</p>
                    </div>
                    <div className="p-4">
                      {wallets.map((wallet) => (
                        <button
                          key={wallet.name}
                          onClick={() => onConnectWallet(wallet)}
                          disabled={isLucidLoading}
                          className={`w-full flex items-center gap-3 p-3 text-left rounded-lg transition-colors ${
                            isLucidLoading 
                              ? 'text-gray-500 cursor-not-allowed' 
                              : 'text-white hover:bg-gray-800/50'
                          }`}
                        >
                          {wallet.icon && <img src={wallet.icon} alt={wallet.name} className="w-6 h-6" />}
                          <span>{wallet.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Disconnect Modal */}
        {showDisconnectModal && (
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
            zIndex: 9999,
            padding: '20px'
          }}>
            <div style={{
              background: 'rgba(17, 24, 39, 0.95)',
              border: '1px solid #374151',
              borderRadius: '16px',
              padding: '2rem',
              maxWidth: '400px',
              width: '100%',
              backdropFilter: 'blur(8px)',
              maxHeight: '80vh',
              overflow: 'auto',
              margin: 'auto'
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
                  color: 'white',
                  margin: 0
                }}>
                  Disconnect Wallet
                </h3>
                <button
                  onClick={() => setShowDisconnectModal(false)}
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
                <p style={{ color: '#d1d5db', marginBottom: '1rem' }}>
                  Are you sure you want to disconnect your wallet?
                </p>
                <div style={{
                  background: 'rgba(59, 130, 246, 0.1)',
                  border: '1px solid #3b82f6',
                  borderRadius: '8px',
                  padding: '1rem',
                  marginBottom: '1rem'
                }}>
                  <p style={{ color: '#60a5fa', margin: 0, fontSize: '0.9rem' }}>
                    <strong>Connected:</strong> Wallet
                  </p>
                  <p style={{ color: '#60a5fa', margin: 0, fontSize: '0.9rem' }}>
                    <strong>Address:</strong> {walletState.address && formatAddress(walletState.address)}
                  </p>
                </div>
              </div>

              <div style={{
                display: 'flex',
                gap: '1rem',
                justifyContent: 'center'
              }}>
                <Button
                  onClick={handleDisconnect}
                  style={{
                    background: 'linear-gradient(to right, #ef4444, #dc2626)',
                    color: 'white',
                    fontWeight: '600',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Disconnect
                </Button>
                <Button
                  onClick={() => setShowDisconnectModal(false)}
                  style={{
                    border: '2px solid #374151',
                    color: '#d1d5db',
                    fontWeight: '600',
                    padding: '12px 24px',
                    borderRadius: '8px',
                    background: 'transparent',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}