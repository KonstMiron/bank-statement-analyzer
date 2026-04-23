"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download } from "lucide-react";
import { exportTransactionsToCSV, type Transaction } from "@/lib/statement";

interface FilterBarProps {
  onFilterChange: (type: "all" | "income" | "expense") => void;
  onSearchChange: (term: string) => void;
  filterType: "all" | "income" | "expense";
  searchTerm: string;
  transactionCount: number;
  transactions: Transaction[];
}

export function FilterBar({
  onFilterChange,
  onSearchChange,
  filterType,
  searchTerm,
  transactionCount,
  transactions,
}: FilterBarProps) {
  const handleExport = () => {
    const filename = `statement-${new Date().toISOString().split("T")[0]}.csv`;
    exportTransactionsToCSV(transactions, filename);
  };

  return (
    <div className="mb-6 bg-white rounded-lg shadow-sm p-6 dark:bg-slate-950">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        {/* Filter Buttons */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2 dark:text-slate-300">
            Фільтр за типом
          </label>
          <div className="flex gap-2">
            {(["all", "income", "expense"] as const).map((type) => (
              <Button
                key={type}
                onClick={() => onFilterChange(type)}
                variant={filterType === type ? "default" : "outline"}
                size="sm"
              >
                {type === "all"
                  ? "Усі"
                  : type === "income"
                    ? "Доходи"
                    : "Витрати"}
              </Button>
            ))}
          </div>
        </div>

        {/* Search Input */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2 dark:text-slate-300">
            Пошук по контрагенту або призначенню
          </label>
          <Input
            type="text"
            placeholder="Введіть текст для пошуку..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* Results Count and Export */}
      <div className="mt-4 flex justify-between items-center text-sm text-gray-600 dark:text-slate-400">
        <div>
          Показано <strong>{transactionCount}</strong> транзакцій
        </div>
        {transactionCount > 0 && (
          <Button
            onClick={handleExport}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Експорт CSV
          </Button>
        )}
      </div>
    </div>
  );
}
