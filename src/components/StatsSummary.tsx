"use client";

import { Card } from "@/components/ui/card";
import { StatementSummary } from "@/lib/statement";

interface StatsSummaryProps {
  summary: StatementSummary;
}

export function StatsSummary({ summary }: StatsSummaryProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("uk-UA", {
      style: "currency",
      currency: "UAH",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      {/* Total Income */}
      <Card className="border-l-4 border-l-green-500">
        <div className="p-6">
          <p className="text-sm font-medium text-gray-600 dark:text-slate-400 mb-1">Загальний дохід</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            {formatCurrency(summary.totalIncome)}
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-500 mt-2">
            Усього позитивних операцій
          </p>
        </div>
      </Card>

      {/* Total Expense */}
      <Card className="border-l-4 border-l-red-500">
        <div className="p-6">
          <p className="text-sm font-medium text-gray-600 dark:text-slate-400 mb-1">Загальна витрата</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">
            {formatCurrency(summary.totalExpense)}
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-500 mt-2">
            Усього негативних операцій
          </p>
        </div>
      </Card>

      {/* Net Result */}
      <Card className={`border-l-4 ${
          summary.netResult >= 0
            ? "border-l-blue-500"
            : "border-l-orange-500"
        }`}>
        <div className="p-6">
          <p className="text-sm font-medium text-gray-600 dark:text-slate-400 mb-1">Чистий результат</p>
          <p
            className={`text-2xl font-bold ${
              summary.netResult >= 0 
                ? "text-blue-600 dark:text-blue-400" 
                : "text-orange-600 dark:text-orange-400"
            }`}
          >
            {formatCurrency(summary.netResult)}
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-500 mt-2">
            {summary.netResult >= 0 ? "Позитивний" : "Негативний"} баланс
          </p>
        </div>
      </Card>

      {/* Transaction Count */}
      <Card className="border-l-4 border-l-gray-500">
        <div className="p-6">
          <p className="text-sm font-medium text-gray-600 dark:text-slate-400 mb-1">
            Кількість транзакцій
          </p>
          <p className="text-2xl font-bold text-gray-900 dark:text-slate-50">
            {summary.transactionCount}
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-500 mt-2">
            Всього операцій у файлі
          </p>
        </div>
      </Card>
    </div>
  );
}
