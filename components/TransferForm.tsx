'use client';

import { useState } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from './ui/Button';
import Card from './ui/Card';
import { solanaService } from '@/lib/solana';
import { useTransactionStore } from '@/store/transactionStore';

export default function TransferForm() {
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();
  const addTransaction = useTransactionStore((state) => state.addTransaction);
  
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!publicKey) {
      toast.error('Please connect your wallet');
      return;
    }

    if (!recipient || !amount) {
      toast.error('Please fill all fields');
      return;
    }

    setLoading(true);

    try {
      // Validate inputs via API
      const validationResponse = await fetch('/api/transfer/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientAddress: recipient,
          amount: parseFloat(amount),
        }),
      });

      if (!validationResponse.ok) {
        const error = await validationResponse.json();
        throw new Error(error.error || 'Validation failed');
      }

      // Create transaction
      const recipientPubkey = new PublicKey(recipient);
      const lamports = parseFloat(amount) * LAMPORTS_PER_SOL;
      
      const transaction = await solanaService.createTransferTransaction(
        publicKey,
        recipientPubkey,
        lamports
      );

      // Sign and send transaction
      const signature = await sendTransaction(transaction, connection);
      
      // Add to transaction store
      const txRecord = {
        id: signature,
        signature,
        type: 'transfer' as const,
        status: 'pending' as const,
        from: publicKey.toBase58(),
        to: recipient,
        amount: parseFloat(amount),
        token: 'SOL',
        timestamp: Date.now(),
      };
      
      addTransaction(txRecord);

      // Track transaction via API
      await fetch('/api/transactions/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(txRecord),
      });

      toast.success(`Transfer successful! Signature: ${signature.slice(0, 8)}...`);
      
      // Reset form
      setRecipient('');
      setAmount('');
      
      // Confirm transaction
      await solanaService.confirmTransaction(signature);
      
    } catch (error: any) {
      console.error('Transfer error:', error);
      toast.error(error.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Send SOL</h2>
      
      <form onSubmit={handleTransfer} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recipient Address
          </label>
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="Enter Solana address"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amount (SOL)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            step="0.001"
            min="0"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full flex items-center justify-center gap-2"
          loading={loading}
          disabled={!publicKey || loading}
        >
          {!loading && <ArrowRight className="w-5 h-5" />}
          Send Transfer
        </Button>
      </form>
    </Card>
  );
}
