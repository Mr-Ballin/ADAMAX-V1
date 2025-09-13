// Network configuration for Cardano Preview network
export const NETWORK_CONFIG = {
  preview: {
    name: 'Preview',
    networkId: 0,
    chainId: 0,
    endpoint: 'https://preview.cardano-testnet.iohk.io',
    explorer: 'https://preview.cardanoscan.io',
    faucet: 'https://docs.cardano.org/cardano-testnet/tools/faucet/',
    protocolParameters: {
      minFeeA: 44,
      minFeeB: 155381,
      maxTxSize: 16384,
      maxValSize: 5000,
      keyDeposit: 2000000,
      poolDeposit: 500000000,
      priceMem: 0.0577,
      priceStep: 0.0000721,
      maxTxExUnits: {
        mem: 14000000,
        steps: 10000000000,
      },
      maxBlockExUnits: {
        mem: 62000000,
        steps: 20000000000,
      },
      maxValueSize: 5000,
      collateralPercent: 150,
      maxCollateralInputs: 3,
    },
  },
  preprod: {
    name: 'Preprod',
    networkId: 0,
    chainId: 1,
    endpoint: 'https://preprod.cardano-testnet.iohk.io',
    explorer: 'https://preprod.cardanoscan.io',
    faucet: 'https://docs.cardano.org/cardano-testnet/tools/faucet/',
    protocolParameters: {
      minFeeA: 44,
      minFeeB: 155381,
      maxTxSize: 16384,
      maxValSize: 5000,
      keyDeposit: 2000000,
      poolDeposit: 500000000,
      priceMem: 0.0577,
      priceStep: 0.0000721,
      maxTxExUnits: {
        mem: 14000000,
        steps: 10000000000,
      },
      maxBlockExUnits: {
        mem: 62000000,
        steps: 20000000000,
      },
      maxValueSize: 5000,
      collateralPercent: 150,
      maxCollateralInputs: 3,
    },
  },
  mainnet: {
    name: 'Mainnet',
    networkId: 1,
    chainId: 764824073,
    endpoint: 'https://cardano-mainnet.blockfrost.io',
    explorer: 'https://cardanoscan.io',
    protocolParameters: {
      minFeeA: 44,
      minFeeB: 155381,
      maxTxSize: 16384,
      maxValSize: 5000,
      keyDeposit: 2000000,
      poolDeposit: 500000000,
      priceMem: 0.0577,
      priceStep: 0.0000721,
      maxTxExUnits: {
        mem: 14000000,
        steps: 10000000000,
      },
      maxBlockExUnits: {
        mem: 62000000,
        steps: 20000000000,
      },
      maxValueSize: 5000,
      collateralPercent: 150,
      maxCollateralInputs: 3,
    },
  },
};

// Default network for development
export const DEFAULT_NETWORK = 'preview';

// Get current network configuration
export function getNetworkConfig(network: string = DEFAULT_NETWORK) {
  return NETWORK_CONFIG[network as keyof typeof NETWORK_CONFIG] || NETWORK_CONFIG.preview;
}

// Environment variables for API keys
export const API_KEYS = {
  blockfrost: process.env.NEXT_PUBLIC_BLOCKFROST_API_KEY || '',
  cardanoscan: process.env.NEXT_PUBLIC_CARDANOSCAN_API_KEY || '',
};

// Lottery contract addresses (to be updated after deployment)
export const CONTRACT_ADDRESSES = {
  lotteryMintingValidator: process.env.NEXT_PUBLIC_LOTTERY_MINTING_VALIDATOR || '',
  lotteryClaimingValidator: process.env.NEXT_PUBLIC_LOTTERY_CLAIMING_VALIDATOR || '',
  lotteryPolicyId: process.env.NEXT_PUBLIC_LOTTERY_POLICY_ID || '',
};

// Lottery configuration
export const LOTTERY_CONFIG = {
  currentDraw: 1,
  ticketPrices: {
    standard: 10, // ADA
    premium: 15,  // ADA
  },
  numberRange: 49,
  maxNumbers: {
    standard: 6,
    premium: 7,
  },
  minMatches: 2,
  prizeStructure: {
    standard: {
      jackpot: 500,      // All 6 match
      secondPrize: 50,   // 5/6 match
      thirdPrize: 5,     // 4/6 match
      fourthPrize: 0.5,  // 3/6 match
    },
    premium: {
      jackpot: 1000,     // All 7 match
      secondPrize: 100,  // 6/7 match
      thirdPrize: 10,    // 5/7 match
      fourthPrize: 1,    // 4/7 match
      fifthPrize: 0.1,   // 3/7 match
    },
  },
};
