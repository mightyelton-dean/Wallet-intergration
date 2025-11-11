import {
  Connection,
  PublicKey,
  Transaction as SolanaTransaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
  sendAndConfirmTransaction,
  Keypair,
  ParsedAccountData,
} from '@solana/web3.js';
import { Transaction, TokenBalance } from '@/types';

export class SolanaService {
  private connection: Connection;

  constructor(endpoint?: string) {
    this.connection = new Connection(
      endpoint || process.env.NEXT_PUBLIC_SOLANA_RPC_ENDPOINT || 'https://api.mainnet-beta.solana.com',
      'confirmed'
    );
  }

  async getBalance(publicKey: PublicKey): Promise<number> {
    try {
      const balance = await this.connection.getBalance(publicKey);
      return balance / LAMPORTS_PER_SOL;
    } catch (error) {
      console.error('Error fetching balance:', error);
      throw new Error('Failed to fetch balance');
    }
  }

  async getTokenBalances(publicKey: PublicKey): Promise<TokenBalance[]> {
    try {
      const tokenAccounts = await this.connection.getParsedTokenAccountsByOwner(
        publicKey,
        { programId: new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA') }
      );

      return tokenAccounts.value.map((accountInfo) => {
        const parsedInfo = accountInfo.account.data as ParsedAccountData;
        const data = parsedInfo.parsed.info;
        
        return {
          mint: data.mint,
          symbol: data.tokenAmount.symbol || 'UNKNOWN',
          name: data.tokenAmount.name || 'Unknown Token',
          balance: data.tokenAmount.amount,
          decimals: data.tokenAmount.decimals,
          uiAmount: data.tokenAmount.uiAmount,
        };
      });
    } catch (error) {
      console.error('Error fetching token balances:', error);
      return [];
    }
  }

  async createTransferTransaction(
    fromPubkey: PublicKey,
    toPubkey: PublicKey,
    lamports: number
  ): Promise<SolanaTransaction> {
    const transaction = new SolanaTransaction().add(
      SystemProgram.transfer({
        fromPubkey,
        toPubkey,
        lamports,
      })
    );

    const { blockhash } = await this.connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = fromPubkey;

    return transaction;
  }

  async confirmTransaction(signature: string): Promise<boolean> {
    try {
      const confirmation = await this.connection.confirmTransaction(signature, 'confirmed');
      return !confirmation.value.err;
    } catch (error) {
      console.error('Error confirming transaction:', error);
      return false;
    }
  }

  async getTransactionDetails(signature: string): Promise<any> {
    try {
      return await this.connection.getParsedTransaction(signature, 'confirmed');
    } catch (error) {
      console.error('Error fetching transaction details:', error);
      return null;
    }
  }

  async getRecentTransactions(publicKey: PublicKey, limit = 10): Promise<Transaction[]> {
    try {
      const signatures = await this.connection.getSignaturesForAddress(publicKey, { limit });
      
      const transactions: Transaction[] = await Promise.all(
        signatures.map(async (sig) => {
          const tx = await this.getTransactionDetails(sig.signature);
          
          return {
            id: sig.signature,
            signature: sig.signature,
            type: 'transfer' as const,
            status: sig.err ? 'failed' : 'confirmed' as const,
            from: publicKey.toBase58(),
            amount: 0,
            token: 'SOL',
            timestamp: (sig.blockTime || 0) * 1000,
            blockTime: sig.blockTime || undefined,
            error: sig.err ? JSON.stringify(sig.err) : undefined,
          };
        })
      );

      return transactions;
    } catch (error) {
      console.error('Error fetching recent transactions:', error);
      return [];
    }
  }
}

export const solanaService = new SolanaService();
