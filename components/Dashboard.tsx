'use client';

import { useEffect, useState } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { Wallet, TrendingUp } from 'lucide-react';
import Card from './ui/Card';
import { solanaService } from '@/lib/solana';
import { formatAmount } from '@/lib/utils';

export default function Dashboard() {
  const { publicKey, connected } = useWallet();
  const { connection } = useConnection();
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchBalance = async () => {
      if (publicKey && connected) {
        setLoading(true);
        try {
          const bal = await solanaService.getBalance(publicKey);
          setBalance(bal);
        } catch (error) {
          console.error('Error fetching balance:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchBalance();
  }, [publicKey, connected]);

  if (!connected) {
    return (
      <Card className="text-center py-12">
        <Wallet className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome to Crypto Wallet Platform</h2>
        <p className="text-gray-600 mb-6">Connect your wallet to get started</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-primary-100 p-3 rounded-lg">
            <Wallet className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Wallet Balance</p>
            <p className="text-3xl font-bold text-gray-800">
              {loading ? '...' : `${formatAmount(balance)} SOL`}
            </p>
          </div>
        </div>
        <div className="border-t pt-4">
          <p className="text-xs text-gray-500">
            Network: {process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'mainnet-beta'}
          </p>
        </div>
      </Card>

      <Card>
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-green-100 p-3 rounded-lg">
            <TrendingUp className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Platform Features</p>
            <p className="text-lg font-semibold text-gray-800">All Active</p>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Transfers</span>
            <span className="text-green-600 font-medium">✓ Active</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Token Swaps</span>
            <span className="text-green-600 font-medium">✓ Active</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Transaction Tracking</span>
            <span className="text-green-600 font-medium">✓ Active</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
