"use client";

import { Card } from "@/components/ui/card";

interface CounterpartyData {
  counterparty: string;
  totalAmount: number;
  count: number;
}

interface Top5CounterpartiesProps {
  counterparties: CounterpartyData[];
}

export function Top5Counterparties({
  counterparties,
}: Top5CounterpartiesProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("uk-UA", {
      style: "currency",
      currency: "UAH",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const maxAmount = Math.max(...counterparties.map((c) => c.totalAmount));

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-50 mb-6">
        Топ-5 контрагентів за витратами
      </h2>

      <div className="space-y-4">
        {counterparties.map((cp, idx) => {
          const percentage = (cp.totalAmount / maxAmount) * 100;

          return (
            <div key={idx} className="flex flex-col">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-slate-50">{idx + 1}. {cp.counterparty}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-500">
                    {cp.count} операцій
                  </p>
                </div>
                <p className="font-bold text-red-600 dark:text-red-400">
                  {formatCurrency(cp.totalAmount)}
                </p>
              </div>
              <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-red-500 dark:bg-red-600 h-full rounded-full transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
