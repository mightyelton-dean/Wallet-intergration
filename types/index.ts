export interface Transaction {
  id: string;
  signature: string;
  type: 'transfer' | 'swap';
  status: 'pending' | 'confirmed' | 'failed';
  from: string;
  to?: string;
  amount: number;
  token: string;
  tokenMint?: string;
  timestamp: number;
  fee?: number;
  blockTime?: number;
  error?: string;
  // Swap specific
  fromToken?: string;
  toToken?: string;
  fromAmount?: number;
  toAmount?: number;
  slippage?: number;
}

export interface WalletInfo {
  address: string;
  balance: number;
  connected: boolean;
  publicKey: string;
}

export interface TokenBalance {
  mint: string;
  symbol: string;
  name: string;
  balance: number;
  decimals: number;
  uiAmount: number;
  logoURI?: string;
}

export interface SwapQuote {
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  otherAmountThreshold: string;
  swapMode: string;
  slippageBps: number;
  priceImpactPct: number;
  routePlan: any[];
}

export interface TransferRequest {
  recipientAddress: string;
  amount: number;
  token?: string;
  memo?: string;
}

export interface SwapRequest {
  inputMint: string;
  outputMint: string;
  amount: number;
  slippageBps: number;
}
