'use client';

import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { ArrowDownUp } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from './ui/Button';
import Card from './ui/Card';
import { swapService } from '@/lib/swap';
import { useTransactionStore } from '@/store/transactionStore';

// Popular Solana tokens
const TOKENS = [
  { symbol: 'SOL', mint: 'So11111111111111111111111111111111111111112', decimals: 9 },
  { symbol: 'USDC', mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', decimals: 6 },
  { symbol: 'USDT', mint: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB', decimals: 6 },
];

export default function SwapForm() {
  const { publicKey, signTransaction } = useWallet();
  const addTransaction = useTransactionStore((state) => state.addTransaction);
  
  const [inputToken, setInputToken] = useState(TOKENS[0]);
  const [outputToken, setOutputToken] = useState(TOKENS[1]);
  const [amount, setAmount] = useState('');
  const [slippage, setSlippage] = useState('0.5');
  const [quote, setQuote] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);

  const handleGetQuote = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setQuoteLoading(true);

    try {
      const amountInSmallestUnit = parseFloat(amount) * Math.pow(10, inputToken.decimals);
      const slippageBps = parseFloat(slippage) * 100;

      const response = await fetch('/api/swap/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputMint: inputToken.mint,
          outputMint: outputToken.mint,
          amount: amountInSmallestUnit,
          slippageBps,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get quote');
      }

      const data = await response.json();
      setQuote(data.quote);
      toast.success('Quote fetched successfully');
    } catch (error: any) {
      console.error('Quote error:', error);
      toast.error(error.message || 'Failed to get quote');
    } finally {
      setQuoteLoading(false);
    }
  };

  const handleSwap = async () => {
    if (!publicKey || !signTransaction) {
      toast.error('Please connect your wallet');
      return;
    }

    if (!quote) {
      toast.error('Please get a quote first');
      return;
    }

    setLoading(true);

    try {
      // Get swap transaction
      const swapTransaction = await swapService.getSwapTransaction(quote, publicKey);
      
      if (!swapTransaction) {
        throw new Error('Failed to create swap transaction');
      }

      // Sign transaction
      const signedTransaction = await signTransaction(swapTransaction);

      // Execute swap
      const signature = await swapService.executeSwap(signedTransaction);

      if (!signature) {
        throw new Error('Swap execution failed');
      }

      // Add to transaction store
      const txRecord = {
        id: signature,
        signature,
        type: 'swap' as const,
        status: 'pending' as const,
        from: publicKey.toBase58(),
        amount: parseFloat(amount),
        token: inputToken.symbol,
        fromToken: inputToken.symbol,
        toToken: outputToken.symbol,
        fromAmount: parseFloat(amount),
        toAmount: parseFloat(quote.outAmount) / Math.pow(10, outputToken.decimals),
        slippage: parseFloat(slippage),
        timestamp: Date.now(),
      };
      
      addTransaction(txRecord);

      // Track transaction
      await fetch('/api/transactions/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(txRecord),
      });

      toast.success(`Swap successful! Signature: ${signature.slice(0, 8)}...`);
      
      // Reset form
      setAmount('');
      setQuote(null);
      
    } catch (error: any) {
      console.error('Swap error:', error);
      toast.error(error.message || 'Swap failed');
    } finally {
      setLoading(false);
    }
  };

  const swapTokens = () => {
    const temp = inputToken;
    setInputToken(outputToken);
    setOutputToken(temp);
    setQuote(null);
  };

  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Swap Tokens</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            From
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.001"
              min="0"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <select
              value={inputToken.symbol}
              onChange={(e) => setInputToken(TOKENS.find(t => t.symbol === e.target.value)!)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              {TOKENS.map(token => (
                <option key={token.symbol} value={token.symbol}>{token.symbol}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-center">
          <button
            onClick={swapTokens}
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <ArrowDownUp className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            To
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={quote ? (parseFloat(quote.outAmount) / Math.pow(10, outputToken.decimals)).toFixed(6) : '0.00'}
              readOnly
              placeholder="0.00"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
            />
            <select
              value={outputToken.symbol}
              onChange={(e) => setOutputToken(TOKENS.find(t => t.symbol === e.target.value)!)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              {TOKENS.map(token => (
                <option key={token.symbol} value={token.symbol}>{token.symbol}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Slippage Tolerance (%)
          </label>
          <input
            type="number"
            value={slippage}
            onChange={(e) => setSlippage(e.target.value)}
            step="0.1"
            min="0.1"
            max="50"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleGetQuote}
            variant="outline"
            className="flex-1"
            loading={quoteLoading}
            disabled={!amount || quoteLoading}
          >
            Get Quote
          </Button>
          
          <Button
            onClick={handleSwap}
            variant="primary"
            className="flex-1"
            loading={loading}
            disabled={!publicKey || !quote || loading}
          >
            Swap
          </Button>
        </div>
      </div>
    </Card>
  );
}
