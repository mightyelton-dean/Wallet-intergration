import { PublicKey } from '@solana/web3.js';
import { z } from 'zod';

// Rate limiting store (in-memory)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export function rateLimit(identifier: string, maxRequests = 10, windowMs = 60000): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime: now + windowMs,
    });
    return true;
  }

  if (record.count >= maxRequests) {
    return false;
  }

  record.count++;
  return true;
}

export function validateSolanaAddress(address: string): boolean {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
}

export const transferSchema = z.object({
  recipientAddress: z.string().refine(validateSolanaAddress, {
    message: 'Invalid Solana address',
  }),
  amount: z.number().positive().max(1000000),
  token: z.string().optional(),
  memo: z.string().max(500).optional(),
});

export const swapSchema = z.object({
  inputMint: z.string().refine(validateSolanaAddress, {
    message: 'Invalid input token address',
  }),
  outputMint: z.string().refine(validateSolanaAddress, {
    message: 'Invalid output token address',
  }),
  amount: z.number().positive(),
  slippageBps: z.number().min(0).max(10000),
});

export function sanitizeInput(input: string): string {
  return input.replace(/[<>\"']/g, '');
}

export function validateTransactionSignature(signature: string): boolean {
  return /^[1-9A-HJ-NP-Za-km-z]{87,88}$/.test(signature);
}

// Additional security checks
export function checkSuspiciousActivity(address: string, amount: number): {
  suspicious: boolean;
  reason?: string;
} {
  const maxAmount = Number(process.env.NEXT_PUBLIC_MAX_TRANSACTION_AMOUNT) || 1000;
  
  if (amount > maxAmount) {
    return { suspicious: true, reason: 'Amount exceeds maximum limit' };
  }
  
  return { suspicious: false };
}
