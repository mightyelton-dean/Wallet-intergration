# Crypto Wallet Platform

A professional, secure platform for Phantom wallet and other Solana wallet users to connect their wallets, make transfers, swap tokens, and track all transactions with comprehensive security features.

## 🚀 Features

- **Multi-Wallet Support**: Connect with Phantom wallet and other Solana wallets
- **Secure Transfers**: Send SOL with built-in validation and security checks
- **Token Swaps**: Swap Solana tokens using Jupiter Swap API with real-time quotes
- **Transaction Tracking**: Complete history of all transfers and swaps
- **Security Features**:
  - Rate limiting to prevent abuse
  - Input validation with Zod schemas
  - Transaction signature verification
  - Suspicious activity detection
  - Maximum transaction limits
- **Real-time Updates**: Live balance updates and transaction status monitoring
- **Professional UI**: Clean, modern interface built with Tailwind CSS

## 🛠️ Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Blockchain**: Solana Web3.js
- **Wallet Integration**: Solana Wallet Adapter (Phantom)
- **Swap API**: Jupiter Aggregator V6
- **State Management**: Zustand with persistence
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **Notifications**: React Hot Toast

## 📋 Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Phantom wallet browser extension (or other Solana wallet)

## 🔧 Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   - Copy `.env.example` to `.env.local`
   - Update the values if needed (default values work for mainnet)

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔒 Security Features

### Rate Limiting
- API endpoints are protected with rate limiting
- Default: 10 requests per minute for transfers, 20 for swaps

### Input Validation
- All user inputs are validated using Zod schemas
- Solana addresses are verified before transactions
- Amount limits are enforced

### Transaction Security
- All transactions require wallet signature
- Transactions are tracked with unique signatures
- Failed transactions are logged with error details

### Suspicious Activity Detection
- Maximum transaction amount limits
- Can be configured via environment variables

## 🎯 Usage

### Connecting Your Wallet
1. Click "Select Wallet" button in the header
2. Choose your wallet (Phantom recommended)
3. Approve the connection

### Making a Transfer
1. Enter recipient's Solana address
2. Enter amount in SOL
3. Click "Send Transfer"
4. Approve the transaction in your wallet
5. Transaction will appear in history

### Swapping Tokens
1. Select input and output tokens
2. Enter amount to swap
3. Set slippage tolerance (default 0.5%)
4. Click "Get Quote" to see exchange rate
5. Click "Swap" and approve in wallet

### Viewing Transaction History
- All transactions appear automatically in the history section
- Click "View on Solscan" to see blockchain details
- Status updates in real-time (pending → confirmed/failed)

## 📁 Project Structure

```
├── app/
│   ├── api/              # API routes
│   │   ├── swap/         # Swap quote endpoint
│   │   ├── transfer/     # Transfer validation
│   │   └── transactions/ # Transaction tracking
│   ├── layout.tsx        # Root layout with providers
│   ├── page.tsx          # Main page
│   └── globals.css       # Global styles
├── components/
│   ├── providers/        # Context providers
│   ├── ui/              # Reusable UI components
│   ├── Dashboard.tsx    # Balance dashboard
│   ├── TransferForm.tsx # Transfer interface
│   ├── SwapForm.tsx     # Swap interface
│   └── TransactionHistory.tsx
├── lib/
│   ├── security.ts      # Security utilities
│   ├── solana.ts        # Solana service
│   ├── swap.ts          # Swap service
│   └── utils.ts         # Helper functions
├── store/
│   └── transactionStore.ts # Transaction state
└── types/
    └── index.ts         # TypeScript types
```

## 🌐 Networks

The platform supports multiple Solana networks:
- **Mainnet-beta** (default): Production network
- **Devnet**: Development and testing
- **Testnet**: Testing network

Change the network by updating `NEXT_PUBLIC_SOLANA_NETWORK` in `.env.local`.

## 🔗 Supported Tokens

Default tokens for swapping:
- SOL (Solana)
- USDC (USD Coin)
- USDT (Tether)

More tokens can be added by updating the `TOKENS` array in `components/SwapForm.tsx`.

## 🚨 Important Notes

1. **Always test on devnet first** before using real funds
2. **Keep your private keys secure** - never share them
3. **Verify recipient addresses** before sending
4. **Check slippage settings** for swaps
5. **Transaction fees** are paid in addition to transfer amounts

## 📊 Transaction Tracking

All transactions are:
- Stored locally in browser storage (Zustand persist)
- Tracked via API endpoints
- Linked to Solscan for blockchain verification
- Categorized by type (transfer/swap)
- Timestamped with status updates

## 🔐 Environment Variables

```env
NEXT_PUBLIC_SOLANA_RPC_ENDPOINT    # RPC endpoint
NEXT_PUBLIC_SOLANA_NETWORK         # Network type
NEXT_PUBLIC_JUPITER_API_URL        # Jupiter API
RATE_LIMIT_REQUESTS                # Rate limit count
RATE_LIMIT_WINDOW_MS               # Rate limit window
NEXT_PUBLIC_MAX_TRANSACTION_AMOUNT # Max transfer amount
```

## 🐛 Troubleshooting

### Wallet won't connect
- Ensure Phantom extension is installed and unlocked
- Clear browser cache and try again
- Check if you're on the correct network

### Transaction fails
- Check wallet balance for sufficient funds
- Verify recipient address is valid
- Ensure network connection is stable

### Swap quote errors
- Verify token addresses are correct
- Check if liquidity exists for the pair
- Try adjusting slippage tolerance

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📧 Support

For support, please open an issue in the repository or contact the development team.

---

**Built with ❤️ for the Solana ecosystem**
