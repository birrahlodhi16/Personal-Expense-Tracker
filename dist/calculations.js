export const calculateIncome = (transactions) => transactions.filter(({ type }) => type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);
export const calculateExpenses = (transactions) => transactions.filter(({ type }) => type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);
export const calculateBalance = (transactions) => calculateIncome(transactions) - calculateExpenses(transactions);
