import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Transaction } from '@/types';

interface TransactionState {
  transactions: Transaction[];
  addTransaction: (transaction: Transaction) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  getTransactionsByAddress: (address: string) => Transaction[];
  clearTransactions: () => void;
}

export const useTransactionStore = create<TransactionState>()(
  persist(
    (set, get) => ({
      transactions: [],
      
      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [transaction, ...state.transactions],
        })),
      
      updateTransaction: (id, updates) =>
        set((state) => ({
          transactions: state.transactions.map((tx) =>
            tx.id === id ? { ...tx, ...updates } : tx
          ),
        })),
      
      getTransactionsByAddress: (address) => {
        const state = get();
        return state.transactions.filter(
          (tx) => tx.from === address || tx.to === address
        );
      },
      
      clearTransactions: () => set({ transactions: [] }),
    }),
    {
      name: 'transaction-storage',
    }
  )
);
