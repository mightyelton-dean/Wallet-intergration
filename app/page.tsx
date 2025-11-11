'use client';

import Dashboard from '@/components/Dashboard';
import TransferForm from '@/components/TransferForm';
import SwapForm from '@/components/SwapForm';
import TransactionHistory from '@/components/TransactionHistory';
import WalletButton from '@/components/WalletButton';
import { Shield } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 p-2 rounded-lg">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Crypto Wallet Platform</h1>
                <p className="text-sm text-gray-500">Secure • Fast • Reliable</p>
              </div>
            </div>
            <WalletButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Dashboard */}
          <Dashboard />

          {/* Transfer and Swap Forms */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TransferForm />
            <SwapForm />
          </div>

          {/* Transaction History */}
          <TransactionHistory />
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500">
            <p>🔒 All transactions are secured and tracked on the Solana blockchain</p>
            <p className="mt-2">Built with Next.js, Solana Web3.js, and Jupiter Swap API</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
