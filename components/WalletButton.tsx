'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { formatAddress } from '@/lib/utils';
import Button from './ui/Button';

export default function WalletButton() {
  const { publicKey, connected } = useWallet();

  if (connected && publicKey) {
    return (
      <div className="flex items-center gap-2">
        <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
          Connected: {formatAddress(publicKey.toBase58())}
        </div>
        <WalletMultiButton className="!bg-primary-600 hover:!bg-primary-700" />
      </div>
    );
  }

  return <WalletMultiButton className="!bg-primary-600 hover:!bg-primary-700" />;
}
