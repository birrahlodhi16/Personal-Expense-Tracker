export const addTransaction = (transactions, data) => {
    const newTransaction = { id: crypto.randomUUID(), ...data };
    return [...transactions, newTransaction];
};
export const editTransaction = (transactions, id, data) => transactions.map((transaction) => transaction.id === id ? { ...transaction, ...data } : transaction);
export const deleteTransaction = (transactions, id) => transactions.filter(({ id: itemId }) => itemId !== id);
export const filterTransactions = (transactions, search, type, category, sortOrder) => {
    const query = search.trim().toLowerCase();
    const filtered = transactions.filter((transaction) => {
        const matchesTitle = transaction.title.toLowerCase().includes(query);
        const matchesType = type === "all" || transaction.type === type;
        const matchesCategory = category === "all" || transaction.category === category;
        return matchesTitle && matchesType && matchesCategory;
    });
    return [...filtered].sort((a, b) => sortOrder === "oldest"
        ? a.date.localeCompare(b.date)
        : b.date.localeCompare(a.date));
};
