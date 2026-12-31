import { demoTransactions } from "./demoTransactions";

const STORAGE_KEY = "foodrescue-demo-transactions";

export function getDemoTransactions() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);

    return saved ? JSON.parse(saved) : demoTransactions;
  } catch {
    return demoTransactions;
  }
}

export function saveDemoTransactions(transactions) {
  sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(transactions)
  );
}