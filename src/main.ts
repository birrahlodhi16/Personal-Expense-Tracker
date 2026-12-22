import type { Transaction, TransactionType, TransactionFormData } from "./types.js";
import { loadTransactions, saveTransactions } from "./storage.js";
import { addTransaction, editTransaction, deleteTransaction, filterTransactions } from "./transactions.js";
import { calculateIncome, calculateExpenses, calculateBalance } from "./calculations.js";

let transactions: Transaction[] = loadTransactions();
const getElement = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing element: ${id}`);
  return element as T;
};

const form = getElement<HTMLFormElement>("transactionForm");
const titleInput = getElement<HTMLInputElement>("title");
const amountInput = getElement<HTMLInputElement>("amount");
const typeInput = getElement<HTMLSelectElement>("type");
const categoryInput = getElement<HTMLSelectElement>("category");
const dateInput = getElement<HTMLInputElement>("date");
const idInput = getElement<HTMLInputElement>("transactionId");
const errorElement = getElement<HTMLParagraphElement>("formError");
const listElement = getElement<HTMLTableSectionElement>("transactionList");
const searchInput = getElement<HTMLInputElement>("searchInput");
const typeFilter = getElement<HTMLSelectElement>("typeFilter");
const categoryFilter = getElement<HTMLSelectElement>("categoryFilter");
const sortOrder = getElement<HTMLSelectElement>("sortOrder");

const incomeCategories: string[] = ["Salary", "Freelancing", "Business", "Other Income"];
const expenseCategories: string[] = ["Food", "Shopping", "Transport", "Bills", "Education", "Entertainment", "Other Expenses"];
const money = (value: number): string =>
  `Rs. ${new Intl.NumberFormat("en-PK", { maximumFractionDigits: 2 }).format(value)}`;
const formatDate = (value: string): string =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-PK", { day: "2-digit", month: "short", year: "numeric" });

const updateCategoryOptions = (): void => {
  const current: string = categoryInput.value;
  const categories: string[] = typeInput.value === "income" ? incomeCategories : expenseCategories;
  categoryInput.innerHTML = categories.map((item: string) => `<option value="${item}">${item}</option>`).join("");
  if (categories.includes(current)) categoryInput.value = current;
};

const updateCategoryFilter = (): void => {
  const current: string = categoryFilter.value;
  const categories: string[] = [...new Set(transactions.map(({ category }) => category))].sort();
  categoryFilter.innerHTML = `<option value="all">All categories</option>` +
    categories.map((item: string) => `<option value="${item}">${item}</option>`).join("");
  if (categories.includes(current)) categoryFilter.value = current;
};

const renderDashboard = (): void => {
  const income: number = calculateIncome(transactions);
  const expenses: number = calculateExpenses(transactions);
  const balance: number = income - expenses;
  getElement("totalBalance").textContent = money(balance);
  getElement("totalIncome").textContent = money(income);
  getElement("totalExpenses").textContent = money(expenses);
  getElement("totalTransactions").textContent = String(transactions.length);
  getElement("chartBalance").textContent = money(balance);
  getElement("chartIncome").textContent = money(income);
  getElement("chartExpenses").textContent = money(expenses);
  const total: number = income + expenses;
  const incomePercent: number = total === 0 ? 50 : (income / total) * 100;
  getElement("donutChart").style.background =
    `conic-gradient(
    #A78BFA 0% ${incomePercent}%,
    #38BDF8 ${incomePercent}% 100%
  )`;
  getElement("insightText").textContent = total === 0
    ? "Add your first transaction to start tracking your money."
    : balance >= 0 ? "Nice work — your recorded income is higher than your expenses."
      : "Your recorded expenses are higher than your income. Review your spending.";
};

const renderTransactions = (): void => {
  updateCategoryFilter();
  const visible: Transaction[] = filterTransactions(
    transactions, searchInput.value, typeFilter.value, categoryFilter.value, sortOrder.value
  );
  listElement.innerHTML = visible.map((transaction: Transaction) => {
    const { id, title, amount, type, category, date } = transaction;
    const isIncome: boolean = type === "income";
    return `<tr>
      <td>${escapeHTML(title)}</td><td>${escapeHTML(category)}</td><td>${formatDate(date)}</td>
      <td><span class="type-pill ${type}">${isIncome ? "Income" : "Expense"}</span></td>
      <td class="amount-cell ${isIncome ? "amount-positive" : "amount-negative"}">${isIncome ? "+" : "−"} ${money(amount)}</td>
      <td class="actions-cell"><button class="action-button" data-action="edit" data-id="${id}" type="button">Edit</button><button class="action-button delete" data-action="delete" data-id="${id}" type="button">Delete</button></td>
    </tr>`;
  }).join("");
  getElement("emptyState").classList.toggle("visible", visible.length === 0);
  getElement("recordCount").textContent = `${visible.length} ${visible.length === 1 ? "record" : "records"}`;
};

const escapeHTML = (value: string): string =>
  value.replace(/[&<>"']/g, (character: string) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[character] ?? character));

const render = (): void => {
  renderDashboard();
  renderTransactions();
};

const persistAndRender = (): void => {
  saveTransactions(transactions);
  render();
};

const resetForm = (): void => {
  form.reset();
  idInput.value = "";
  dateInput.value = new Date().toISOString().slice(0, 10);
  getElement("formHeading").textContent = "Add a transaction";
  getElement("submitButton").textContent = "＋ Add transaction";
  getElement("cancelEdit").classList.add("hidden");
  errorElement.textContent = "";
  updateCategoryOptions();
};

form.addEventListener("submit", (event: SubmitEvent): void => {
  event.preventDefault();
  const title: string = titleInput.value.trim();
  const amount: number = Number(amountInput.value);
  const type: TransactionType = typeInput.value as TransactionType;
  const category: string = categoryInput.value;
  const date: string = dateInput.value;

  if (!title || title.length > 60) { errorElement.textContent = "Please enter a title (up to 60 characters)."; titleInput.focus(); return; }
  if (!Number.isFinite(amount) || amount <= 0) { errorElement.textContent = "Amount must be greater than zero."; amountInput.focus(); return; }
  if (!date) { errorElement.textContent = "Please choose a date."; dateInput.focus(); return; }

  const data: TransactionFormData = { title, amount, type, category, date };
  transactions = idInput.value
    ? editTransaction(transactions, idInput.value, data)
    : addTransaction(transactions, data);
  persistAndRender();
  resetForm();
});

typeInput.addEventListener("change", updateCategoryOptions);
getElement<HTMLButtonElement>("cancelEdit").addEventListener("click", resetForm);
searchInput.addEventListener("input", renderTransactions);
typeFilter.addEventListener("change", renderTransactions);
categoryFilter.addEventListener("change", renderTransactions);
sortOrder.addEventListener("change", renderTransactions);

listElement.addEventListener("click", (event: MouseEvent): void => {
  const target = event.target as HTMLElement;
  const button = target.closest<HTMLButtonElement>("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (!id || !action) return;
  if (action === "delete") {
    const transaction = transactions.find((item: Transaction) => item.id === id);
    if (transaction && window.confirm(`Delete "${transaction.title}"?`)) {
      transactions = deleteTransaction(transactions, id);
      if (idInput.value === id) resetForm();
      persistAndRender();
    }
  } else if (action === "edit") {
    const transaction = transactions.find((item: Transaction) => item.id === id);
    if (!transaction) return;
    idInput.value = transaction.id;
    titleInput.value = transaction.title;
    amountInput.value = String(transaction.amount);
    typeInput.value = transaction.type;
    updateCategoryOptions();
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;
    getElement("formHeading").textContent = "Edit transaction";
    getElement("submitButton").textContent = "Save changes";
    getElement("cancelEdit").classList.remove("hidden");
    errorElement.textContent = "";
    getElement("add-transaction").scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

getElement("todayLabel").textContent = new Date().toLocaleDateString("en-PK", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
dateInput.value = new Date().toISOString().slice(0, 10);
updateCategoryOptions();
render();