import { z } from "zod";

// Schema for a single transaction
export const TransactionSchema = z.object({
  date: z.string().date("Невірний формат дати (очікується YYYY-MM-DD)"),
  counterparty: z.string().min(1, "Контрагент не може бути пустим"),
  description: z.string().min(1, "Призначення не може бути пустим"),
  amount: z.coerce.number().int("Сума повинна бути числом"),
});

export type Transaction = z.infer<typeof TransactionSchema>;

export interface StatementSummary {
  totalIncome: number;
  totalExpense: number;
  netResult: number;
  transactionCount: number;
  top5Counterparties: Array<{
    counterparty: string;
    totalAmount: number;
    count: number;
  }>;
}

/**
 * Parse and validate a row from CSV
 */
export function parseTransaction(row: Record<string, string>): {
  success: boolean;
  data?: Transaction;
  error?: string;
} {
  try {
    const parsed = TransactionSchema.parse({
      date: row.date,
      counterparty: row.counterparty,
      description: row.description,
      amount: row.amount,
    });
    return { success: true, data: parsed };
  } catch (err) {
    if (err instanceof z.ZodError) {
      const messages = err.errors.map((e) => `${e.path.join(".")}: ${e.message}`);
      return { success: false, error: messages.join("; ") };
    }
    return { success: false, error: "Невідома помилка валідації" };
  }
}

/**
 * Calculate summary statistics for transactions
 */
export function calculateSummary(transactions: Transaction[]): StatementSummary {
  let totalIncome = 0;
  let totalExpense = 0;

  // Map to track counterparties and their expenses
  const counterpartyMap = new Map<
    string,
    { totalAmount: number; count: number }
  >();

  for (const tx of transactions) {
    if (tx.amount > 0) {
      totalIncome += tx.amount;
    } else {
      totalExpense += Math.abs(tx.amount);
      // Track only expenses for top counterparties
      const current = counterpartyMap.get(tx.counterparty) || {
        totalAmount: 0,
        count: 0,
      };
      counterpartyMap.set(tx.counterparty, {
        totalAmount: current.totalAmount + Math.abs(tx.amount),
        count: current.count + 1,
      });
    }
  }

  // Sort and get top 5
  const top5Counterparties = Array.from(counterpartyMap.entries())
    .map(([counterparty, { totalAmount, count }]) => ({
      counterparty,
      totalAmount,
      count,
    }))
    .sort((a, b) => b.totalAmount - a.totalAmount)
    .slice(0, 5);

  return {
    totalIncome,
    totalExpense,
    netResult: totalIncome - totalExpense,
    transactionCount: transactions.length,
    top5Counterparties,
  };
}

/**
 * Apply filters to transactions
 */
export function filterTransactions(
  transactions: Transaction[],
  type: "all" | "income" | "expense",
  searchTerm: string
): Transaction[] {
  let filtered = transactions;

  // Apply type filter
  if (type === "income") {
    filtered = filtered.filter((tx) => tx.amount > 0);
  } else if (type === "expense") {
    filtered = filtered.filter((tx) => tx.amount < 0);
  }

  // Apply search filter (case-insensitive)
  if (searchTerm.trim()) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter(
      (tx) =>
        tx.counterparty.toLowerCase().includes(term) ||
        tx.description.toLowerCase().includes(term)
    );
  }

  return filtered;
}

/**
 * Export transactions to CSV format
 */
export function exportTransactionsToCSV(
  transactions: Transaction[],
  filename: string = "statement.csv"
): void {
  const headers = ["date", "counterparty", "description", "amount"];
  
  // Create CSV content
  const csvContent = [
    headers.join(","),
    ...transactions.map((tx) =>
      [
        tx.date,
        `"${tx.counterparty.replace(/"/g, '""')}"`, // Escape quotes
        `"${tx.description.replace(/"/g, '""')}"`,
        tx.amount,
      ].join(",")
    ),
  ].join("\n");

  // Create blob and download
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
