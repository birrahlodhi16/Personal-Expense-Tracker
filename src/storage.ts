import type { Transaction } from "./types.js";

const STORAGE_KEY: string = "pocketplan_transactions";

export const loadTransactions = (): Transaction[] => {
  try {
    const saved: string | null = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Transaction[]) : [];
  } catch {
    return [];
  }
};

export const saveTransactions = (transactions: Transaction[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
};