import type { Transaction, TransactionFormData } from "./types.js";

export const addTransaction = (
  transactions: Transaction[],
  data: TransactionFormData
): Transaction[] => {
  const newTransaction: Transaction = { id: crypto.randomUUID(), ...data };
  return [...transactions, newTransaction];
};

export const editTransaction = (
  transactions: Transaction[],
  id: string,
  data: TransactionFormData
): Transaction[] =>
  transactions.map((transaction: Transaction) =>
    transaction.id === id ? { ...transaction, ...data } : transaction
  );

export const deleteTransaction = (
  transactions: Transaction[],
  id: string
): Transaction[] => transactions.filter(({ id: itemId }: Transaction) => itemId !== id);

export const filterTransactions = (
  transactions: Transaction[],
  search: string,
  type: string,
  category: string,
  sortOrder: string
): Transaction[] => {
  const query: string = search.trim().toLowerCase();
  const filtered: Transaction[] = transactions.filter((transaction: Transaction) => {
    const matchesTitle: boolean = transaction.title.toLowerCase().includes(query);
    const matchesType: boolean = type === "all" || transaction.type === type;
    const matchesCategory: boolean = category === "all" || transaction.category === category;
    return matchesTitle && matchesType && matchesCategory;
  });
  return [...filtered].sort((a, b) =>
    sortOrder === "oldest"
      ? a.date.localeCompare(b.date)
      : b.date.localeCompare(a.date)
  );
};