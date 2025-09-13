import { LucidEvolution, WalletApi } from "@lucid-evolution/lucid";
import { Wallet } from "./cardano";

export interface WalletState {
  wallet: WalletApi | null;
  lucid: LucidEvolution | null;
  address: string | null;
  isConnected: boolean;
}

export interface WalletContextType {
  walletState: WalletState;
  connectWallet: (wallet: WalletApi, address: string) => Promise<void>;
  disconnectWallet: () => void;
}