import type { Transaction } from "./types.js";

export const calculateIncome = (transactions: Transaction[]): number =>
  transactions.filter(({ type }) => type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

export const calculateExpenses = (transactions: Transaction[]): number =>
  transactions.filter(({ type }) => type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

export const calculateBalance = (transactions: Transaction[]): number =>
  calculateIncome(transactions) - calculateExpenses(transactions);