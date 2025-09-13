
import { useEffect, useState } from "react";
import { Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import { Wallet } from "../types/cardano";

export default function WalletConnectors(props: { 
  onConnectWallet: (wallet: Wallet) => Promise<void>;
  isDropdown?: boolean;
  onCloseDropdown?: () => void;
}) {
  const { onConnectWallet, isDropdown = false, onCloseDropdown } = props;

  const [wallets, setWallets] = useState<Wallet[]>([]);

  useEffect(() => {
    const tempWallets: Wallet[] = [];
    for (const c in window.cardano) {
      const wallet = window.cardano[c];
      if (!wallet?.apiVersion || !wallet?.name) continue;
      tempWallets.push(wallet);
    }
    tempWallets.sort((a, b) => (a?.name ?? '').localeCompare(b?.name ?? ''));
    setWallets(tempWallets);
  }, []);

  ///////////////////////////////////////////////////////////////////////////////////

  if (!wallets) return <span className="uppercase">Browsing Cardano Wallets</span>;

  if (!wallets.length) return <span className="uppercase">No Cardano Wallet</span>;

  // If it's a dropdown, render the dropdown UI
  if (isDropdown) {
    return (
      <DropdownMenu>
        {wallets.map((wallet) => (
          <DropdownItem 
            key={wallet.name}
            onPress={() => onConnectWallet(wallet)}
          >
            <div className="flex items-center gap-2">
              {wallet.icon && <img src={wallet.icon} alt={wallet.name} className="w-6 h-6" />}
              <span>{wallet.name}</span>
            </div>
          </DropdownItem>
        ))}
      </DropdownMenu>
    );
  }

  // Default button layout for non-dropdown usage
  return (
    <div className="flex flex-wrap gap-2">
      {wallets.map((wallet, w) => (
        <Button
          key={`wallet.${w}`}
          onPress={() => onConnectWallet(wallet)}
          className="bg-gradient-to-tr from-pink-500 to-yellow-500 text-white shadow-lg capitalize"
          radius="full"
        >
          {wallet.name}
        </Button>
      ))}
    </div>
  );
}
