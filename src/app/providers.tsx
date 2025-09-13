"use client";

import type { ThemeProviderProps } from "next-themes";

import * as React from "react";
import { HeroUIProvider } from "@heroui/react";
import { useRouter } from "next/navigation";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { createContext, useContext, useState, ReactNode } from "react";
import { Wallet } from "../types/cardano";
import { WalletState, WalletContextType } from "../types";
import { WalletApi } from "@lucid-evolution/lucid";


export interface ProvidersProps {
  children: React.ReactNode;
  themeProps?: ThemeProviderProps;
}

declare module "@react-types/shared" {
  interface RouterConfig {
    routerOptions: NonNullable<Parameters<ReturnType<typeof useRouter>["push"]>[1]>;
  }
}

export function Providers({ children, themeProps }: ProvidersProps) {
  const router = useRouter();

  return (
    <HeroUIProvider navigate={router.push}>
      <NextThemesProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem={false}
        disableTransitionOnChange
        {...themeProps}
      >
        {children}
      </NextThemesProvider>
    </HeroUIProvider>
  );
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [walletState, setWalletState] = useState<WalletState>({
    wallet: null,
    lucid: null,
    address: null,
    isConnected: false,
  });

  const connectWallet = async (wallet: WalletApi, address: string) => {
    try {
      // Store wallet info without creating Lucid instance yet
      setWalletState({
        wallet,
        lucid: null, // Will be created when needed by Dashboard
        address,
        isConnected: true,
      });
      
      console.log("Wallet connected successfully");
      console.log("Address:", address);
    } catch (error) {
      console.error("Failed to connect wallet:", error);
      throw error;
    }
  };

  const disconnectWallet = () => {
    setWalletState({
      wallet: null,
      lucid: null,
      address: null,
      isConnected: false,
    });
    console.log("Wallet disconnected");
  };

  return (
    <WalletContext.Provider
      value={{
        walletState,
        connectWallet,
        disconnectWallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}