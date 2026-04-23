import { describe, it, expect } from "vitest";
import {
  parseTransaction,
  calculateSummary,
  filterTransactions,
  type Transaction,
} from "../src/lib/statement";

describe("statement.ts", () => {
  describe("parseTransaction", () => {
    it("should parse valid transaction", () => {
      const row = {
        date: "2025-01-15",
        counterparty: "ТОВ Альфа",
        description: "Оплата послуг",
        amount: "15000.00",
      };

      const result = parseTransaction(row);

      expect(result.success).toBe(true);
      expect(result.data?.amount).toBe(15000);
    });

    it("should fail with invalid date", () => {
      const row = {
        date: "15-01-2025",
        counterparty: "ТОВ Альфа",
        description: "Оплата",
        amount: "15000",
      };

      const result = parseTransaction(row);

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });

    it("should fail with invalid amount", () => {
      const row = {
        date: "2025-01-15",
        counterparty: "ТОВ Альфа",
        description: "Оплата",
        amount: "invalid",
      };

      const result = parseTransaction(row);

      expect(result.success).toBe(false);
    });
  });

  describe("calculateSummary", () => {
    it("should calculate correct summary", () => {
      const transactions: Transaction[] = [
        {
          date: "2025-01-15",
          counterparty: "ТОВ Альфа",
          description: "Дохід",
          amount: 10000,
        },
        {
          date: "2025-01-16",
          counterparty: "ФОП Петро",
          description: "Витрата",
          amount: -3000,
        },
        {
          date: "2025-01-17",
          counterparty: "ТОВ Бета",
          description: "Дохід",
          amount: 5000,
        },
        {
          date: "2025-01-18",
          counterparty: "ФОП Петро",
          description: "Витрата",
          amount: -2000,
        },
      ];

      const summary = calculateSummary(transactions);

      expect(summary.totalIncome).toBe(15000);
      expect(summary.totalExpense).toBe(5000);
      expect(summary.netResult).toBe(10000);
      expect(summary.transactionCount).toBe(4);
    });

    it("should identify top 5 counterparties by expense", () => {
      const transactions: Transaction[] = [
        {
          date: "2025-01-01",
          counterparty: "A",
          description: "Витрата",
          amount: -1000,
        },
        {
          date: "2025-01-02",
          counterparty: "A",
          description: "Витрата",
          amount: -500,
        },
        {
          date: "2025-01-03",
          counterparty: "B",
          description: "Витрата",
          amount: -2000,
        },
        {
          date: "2025-01-04",
          counterparty: "C",
          description: "Витрата",
          amount: -800,
        },
        {
          date: "2025-01-05",
          counterparty: "D",
          description: "Витрата",
          amount: -600,
        },
      ];

      const summary = calculateSummary(transactions);

      expect(summary.top5Counterparties.length).toBe(4);
      expect(summary.top5Counterparties[0].counterparty).toBe("B");
      expect(summary.top5Counterparties[0].totalAmount).toBe(2000);
      expect(summary.top5Counterparties[1].counterparty).toBe("A");
      expect(summary.top5Counterparties[1].totalAmount).toBe(1500);
    });

    it("should exclude income transactions from top counterparties", () => {
      const transactions: Transaction[] = [
        {
          date: "2025-01-01",
          counterparty: "A",
          description: "Дохід",
          amount: 10000,
        },
        {
          date: "2025-01-02",
          counterparty: "B",
          description: "Витрата",
          amount: -100,
        },
      ];

      const summary = calculateSummary(transactions);

      expect(summary.top5Counterparties).toHaveLength(1);
      expect(summary.top5Counterparties[0].counterparty).toBe("B");
    });
  });

  describe("filterTransactions", () => {
    const transactions: Transaction[] = [
      {
        date: "2025-01-15",
        counterparty: "ТОВ Альфа",
        description: "Дохід від послуг",
        amount: 10000,
      },
      {
        date: "2025-01-16",
        counterparty: "ФОП Петро",
        description: "Витрата на матеріали",
        amount: -3000,
      },
      {
        date: "2025-01-17",
        counterparty: "ТОВ Бета",
        description: "Витрата на обладнання",
        amount: -5000,
      },
    ];

    it("should filter by income type", () => {
      const result = filterTransactions(transactions, "income", "");

      expect(result).toHaveLength(1);
      expect(result[0].amount).toBe(10000);
    });

    it("should filter by expense type", () => {
      const result = filterTransactions(transactions, "expense", "");

      expect(result).toHaveLength(2);
      expect(result.every((tx) => tx.amount < 0)).toBe(true);
    });

    it("should search by counterparty (case-insensitive)", () => {
      const result = filterTransactions(transactions, "all", "Петро");

      expect(result).toHaveLength(1);
      expect(result[0].counterparty).toBe("ФОП Петро");
    });

    it("should search by description (case-insensitive)", () => {
      const result = filterTransactions(transactions, "all", "витрата");

      expect(result).toHaveLength(2);
    });

    it("should combine type and search filters", () => {
      const result = filterTransactions(transactions, "expense", "матеріали");

      expect(result).toHaveLength(1);
      expect(result[0].counterparty).toBe("ФОП Петро");
    });
  });
});
