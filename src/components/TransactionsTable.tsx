"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Transaction } from "@/lib/statement";

interface TransactionsTableProps {
  transactions: Transaction[];
}

export function TransactionsTable({ transactions }: TransactionsTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("uk-UA", {
      style: "currency",
      currency: "UAH",
      minimumFractionDigits: 2,
    }).format(Math.abs(amount));
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T00:00:00");
    return new Intl.DateTimeFormat("uk-UA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  };

  return (
    <div className="mb-8 bg-white dark:bg-slate-950 rounded-lg shadow-sm overflow-hidden border border-gray-200 dark:border-slate-800">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Дата</TableHead>
            <TableHead>Контрагент</TableHead>
            <TableHead>Призначення</TableHead>
            <TableHead className="text-right">Сума</TableHead>
            <TableHead className="text-center">Тип</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((tx, idx) => (
            <TableRow key={idx}>
              <TableCell>{formatDate(tx.date)}</TableCell>
              <TableCell className="font-medium">{tx.counterparty}</TableCell>
              <TableCell className="text-gray-600">{tx.description}</TableCell>
              <TableCell
                className={`text-right font-semibold ${
                  tx.amount > 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {tx.amount > 0 ? "+" : "-"}
                {formatCurrency(tx.amount)}
              </TableCell>
              <TableCell className="text-center">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    tx.amount > 0
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {tx.amount > 0 ? "Дохід" : "Витрата"}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
