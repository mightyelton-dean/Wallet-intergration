import { Connection, PublicKey, Transaction, VersionedTransaction } from '@solana/web3.js';
import { SwapQuote } from '@/types';

const JUPITER_API_URL = process.env.NEXT_PUBLIC_JUPITER_API_URL || 'https://quote-api.jup.ag/v6';

export class SwapService {
  private connection: Connection;

  constructor(endpoint?: string) {
    this.connection = new Connection(
      endpoint || process.env.NEXT_PUBLIC_SOLANA_RPC_ENDPOINT || 'https://api.mainnet-beta.solana.com',
      'confirmed'
    );
  }

  async getQuote(
    inputMint: string,
    outputMint: string,
    amount: number,
    slippageBps: number = 50
  ): Promise<SwapQuote | null> {
    try {
      const response = await fetch(
        `${JUPITER_API_URL}/quote?inputMint=${inputMint}&outputMint=${outputMint}&amount=${amount}&slippageBps=${slippageBps}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch quote');
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching swap quote:', error);
      return null;
    }
  }

  async getSwapTransaction(
    quote: SwapQuote,
    userPublicKey: PublicKey
  ): Promise<VersionedTransaction | null> {
    try {
      const response = await fetch(`${JUPITER_API_URL}/swap`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quoteResponse: quote,
          userPublicKey: userPublicKey.toString(),
          wrapAndUnwrapSol: true,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get swap transaction');
      }

      const { swapTransaction } = await response.json();
      
      // Deserialize the transaction
      const transactionBuf = Buffer.from(swapTransaction, 'base64');
      return VersionedTransaction.deserialize(transactionBuf);
    } catch (error) {
      console.error('Error getting swap transaction:', error);
      return null;
    }
  }

  async executeSwap(
    signedTransaction: VersionedTransaction
  ): Promise<string | null> {
    try {
      const signature = await this.connection.sendRawTransaction(
        signedTransaction.serialize(),
        {
          skipPreflight: false,
          maxRetries: 2,
        }
      );

      await this.connection.confirmTransaction(signature, 'confirmed');
      return signature;
    } catch (error) {
      console.error('Error executing swap:', error);
      return null;
    }
  }
}

export const swapService = new SwapService();
