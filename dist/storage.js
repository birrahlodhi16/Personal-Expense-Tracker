const STORAGE_KEY = "pocketplan_transactions";
export const loadTransactions = () => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    }
    catch {
        return [];
    }
};
export const saveTransactions = (transactions) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
};
