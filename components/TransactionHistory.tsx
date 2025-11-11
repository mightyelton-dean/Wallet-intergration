'use client';

import { useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Clock, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import Card from './ui/Card';
import { useTransactionStore } from '@/store/transactionStore';
import { formatAddress, formatAmount, formatDate } from '@/lib/utils';

export default function TransactionHistory() {
  const { publicKey } = useWallet();
  const transactions = useTransactionStore((state) => state.transactions);
  const [userTransactions, setUserTransactions] = useState<any[]>([]);

  useEffect(() => {
    if (publicKey) {
      const userTxs = transactions.filter(
        (tx) => tx.from === publicKey.toBase58() || tx.to === publicKey.toBase58()
      );
      setUserTransactions(userTxs);
    }
  }, [publicKey, transactions]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-500 animate-pulse" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      confirmed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      pending: 'bg-yellow-100 text-yellow-800',
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (!publicKey) {
    return (
      <Card>
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Transaction History</h2>
        <p className="text-gray-500 text-center py-8">Connect your wallet to view transactions</p>
      </Card>
    );
  }

  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Transaction History</h2>
      
      {userTransactions.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No transactions yet</p>
      ) : (
        <div className="space-y-3">
          {userTransactions.map((tx) => (
            <div
              key={tx.id}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  {getStatusIcon(tx.status)}
                  <div>
                    <p className="font-semibold text-gray-800">
                      {tx.type === 'swap' ? 'Token Swap' : 'Transfer'}
                    </p>
                    <p className="text-sm text-gray-500">{formatDate(tx.timestamp)}</p>
                  </div>
                </div>
                {getStatusBadge(tx.status)}
              </div>

              <div className="space-y-1 text-sm">
                {tx.type === 'swap' ? (
                  <>
                    <p className="text-gray-600">
                      Swap: {formatAmount(tx.fromAmount || 0)} {tx.fromToken} → {formatAmount(tx.toAmount || 0)} {tx.toToken}
                    </p>
                    {tx.slippage && (
                      <p className="text-gray-500">Slippage: {tx.slippage}%</p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="text-gray-600">
                      Amount: {formatAmount(tx.amount)} {tx.token}
                    </p>
                    {tx.to && (
                      <p className="text-gray-500">To: {formatAddress(tx.to)}</p>
                    )}
                  </>
                )}
                
                <div className="flex items-center gap-2 text-primary-600 hover:text-primary-700 mt-2">
                  <a
                    href={`https://solscan.io/tx/${tx.signature}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1"
                  >
                    View on Solscan
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
