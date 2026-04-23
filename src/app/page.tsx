"use client";

import { useState, useCallback } from "react";
import Papa from "papaparse";
import { FileUpload } from "@/components/FileUpload";
import { StatsSummary } from "@/components/StatsSummary";
import { TransactionsTable } from "@/components/TransactionsTable";
import { FilterBar } from "@/components/FilterBar";
import { Top5Counterparties } from "@/components/Top5Counterparties";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  parseTransaction,
  calculateSummary,
  filterTransactions,
  type Transaction,
  type StatementSummary,
} from "@/lib/statement";

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<
    Transaction[]
  >([]);
  const [summary, setSummary] = useState<StatementSummary | null>(null);
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">(
    "all"
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [skippedRows, setSkippedRows] = useState(0);
  const [skipErrors, setSkipErrors] = useState<Array<{ row: number; error: string }>>([]);

  const handleFileUpload = useCallback((file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data as Array<Record<string, string>>;
        const validTransactions: Transaction[] = [];
        const errors: Array<{ row: number; error: string }> = [];

        rows.forEach((row, index) => {
          const parseResult = parseTransaction(row);
          if (parseResult.success && parseResult.data) {
            validTransactions.push(parseResult.data);
          } else {
            errors.push({
              row: index + 2, // +2 because of header and 1-based indexing
              error: parseResult.error || "Невідома помилка",
            });
          }
        });

        setTransactions(validTransactions);
        setSkippedRows(errors.length);
        setSkipErrors(errors);

        const newSummary = calculateSummary(validTransactions);
        setSummary(newSummary);

        const filtered = filterTransactions(validTransactions, "all", "");
        setFilteredTransactions(filtered);
        setFilterType("all");
        setSearchTerm("");
      },
      error: (error) => {
        alert(`Помилка парсингу CSV: ${error.message}`);
      },
    });
  }, []);

  const handleFilterChange = useCallback(
    (newType: "all" | "income" | "expense") => {
      setFilterType(newType);
      const filtered = filterTransactions(transactions, newType, searchTerm);
      setFilteredTransactions(filtered);
    },
    [transactions, searchTerm]
  );

  const handleSearchChange = useCallback(
    (term: string) => {
      setSearchTerm(term);
      const filtered = filterTransactions(transactions, filterType, term);
      setFilteredTransactions(filtered);
    },
    [transactions, filterType]
  );

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-950 dark:to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-slate-50 mb-2">Аналізатор банківської виписки</h1>
              <p className="text-lg text-gray-600 dark:text-slate-400">Завантажте CSV-файл з вашою виписткою та переглядайте статистику</p>
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* File Upload */}
        <FileUpload onFileUpload={handleFileUpload} />

        {/* Stats and Data */}
        {transactions.length > 0 ? (
          <>
            {/* Summary Stats */}
            {summary && <StatsSummary summary={summary} />}

            {/* Skipped Rows Warning */}
            {skippedRows > 0 && (
              <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  ⚠️ <strong>Пропущено {skippedRows} рядків</strong> з помилками
                  парсингу
                </p>
                {skipErrors.length > 0 && skipErrors.length <= 5 && (
                  <div className="mt-2 text-xs text-yellow-700 dark:text-yellow-300 space-y-1">
                    {skipErrors.map((err, idx) => (
                      <div key={idx}>
                        Рядок {err.row}: {err.error}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Filter Bar */}
            <FilterBar
              onFilterChange={handleFilterChange}
              onSearchChange={handleSearchChange}
              filterType={filterType}
              searchTerm={searchTerm}
              transactionCount={filteredTransactions.length}
              transactions={filteredTransactions}
            />

            {/* Transactions Table */}
            {filteredTransactions.length > 0 ? (
              <TransactionsTable transactions={filteredTransactions} />
            ) : (
              <div className="text-center py-12 bg-white dark:bg-slate-950 rounded-lg border border-gray-200 dark:border-slate-800">
                <p className="text-gray-500 dark:text-slate-400">
                  Немає транзакцій, які відповідають вашим фільтрам
                </p>
              </div>
            )}

            {/* Top 5 Counterparties */}
            {summary && summary.top5Counterparties.length > 0 && (
              <Top5Counterparties counterparties={summary.top5Counterparties} />
            )}
          </>
        ) : (
          <div className="text-center py-12 bg-white dark:bg-slate-950 rounded-lg border border-gray-200 dark:border-slate-800">
            <p className="text-gray-500 dark:text-slate-400">
              Завантажте CSV-файл, щоб почати
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
