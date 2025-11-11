import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatAddress(address: string, length = 4): string {
  if (!address) return '';
  return `${address.slice(0, length)}...${address.slice(-length)}`;
}

export function formatAmount(amount: number, decimals = 4): string {
  return amount.toFixed(decimals);
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}
