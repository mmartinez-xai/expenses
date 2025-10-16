'use client';

import { useMemo } from 'react';
import { Expense, CategorySummary } from '@/types/expense';

interface ReportsProps {
  expenses: Expense[];
}

export default function Reports({ expenses }: ReportsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Calculate total expenses
  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }, [expenses]);

  // Calculate category summaries
  const categorySummaries = useMemo((): CategorySummary[] => {
    const categoryMap = new Map<string, { total: number; count: number }>();

    expenses.forEach((expense) => {
      const existing = categoryMap.get(expense.category) || { total: 0, count: 0 };
      categoryMap.set(expense.category, {
        total: existing.total + expense.amount,
        count: existing.count + 1,
      });
    });

    return Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        total: data.total,
        count: data.count,
        percentage: totalExpenses > 0 ? (data.total / totalExpenses) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [expenses, totalExpenses]);

  // Calculate monthly summaries
  const monthlySummaries = useMemo(() => {
    const monthMap = new Map<string, { total: number; count: number }>();

    expenses.forEach((expense) => {
      const date = new Date(expense.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });

      const existing = monthMap.get(monthKey) || { total: 0, count: 0 };
      monthMap.set(monthKey, {
        total: existing.total + expense.amount,
        count: existing.count + 1,
      });
      monthMap.set(`${monthKey}-name`, { total: 0, count: 0 });
      (monthMap as any).set(`${monthKey}-name-value`, monthName);
    });

    return Array.from(monthMap.entries())
      .filter(([key]) => !key.includes('-name'))
      .map(([key, data]) => ({
        month: (monthMap as any).get(`${key}-name-value`) || key,
        total: data.total,
        count: data.count,
      }))
      .sort((a, b) => b.month.localeCompare(a.month))
      .slice(0, 6);
  }, [expenses]);

  // Get statistics
  const statistics = useMemo(() => {
    if (expenses.length === 0) {
      return {
        average: 0,
        highest: 0,
        lowest: 0,
        count: 0,
      };
    }

    const amounts = expenses.map((e) => e.amount);
    return {
      average: totalExpenses / expenses.length,
      highest: Math.max(...amounts),
      lowest: Math.min(...amounts),
      count: expenses.length,
    };
  }, [expenses, totalExpenses]);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
            Total Expenses
          </h3>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
            {formatCurrency(totalExpenses)}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
            Average Expense
          </h3>
          <p className="text-3xl font-bold text-green-600 dark:text-green-400">
            {formatCurrency(statistics.average)}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
            Highest Expense
          </h3>
          <p className="text-3xl font-bold text-red-600 dark:text-red-400">
            {formatCurrency(statistics.highest)}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
            Total Transactions
          </h3>
          <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
            {statistics.count}
          </p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">
          Expenses by Category
        </h2>
        
        {categorySummaries.length === 0 ? (
          <p className="text-center py-8 text-gray-500 dark:text-gray-400">
            No expenses to display
          </p>
        ) : (
          <div className="space-y-4">
            {categorySummaries.map((summary) => (
              <div key={summary.category}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-gray-800 dark:text-white">
                      {summary.category}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      ({summary.count} transaction{summary.count !== 1 ? 's' : ''})
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-900 dark:text-white">
                      {formatCurrency(summary.total)}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {summary.percentage.toFixed(1)}%
                    </div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${summary.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Monthly Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">
          Monthly Summary (Last 6 Months)
        </h2>
        
        {monthlySummaries.length === 0 ? (
          <p className="text-center py-8 text-gray-500 dark:text-gray-400">
            No expenses to display
          </p>
        ) : (
          <div className="space-y-4">
            {monthlySummaries.map((summary) => (
              <div
                key={summary.month}
                className="flex justify-between items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
              >
                <div>
                  <div className="font-semibold text-gray-800 dark:text-white">
                    {summary.month}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {summary.count} transaction{summary.count !== 1 ? 's' : ''}
                  </div>
                </div>
                <div className="text-xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(summary.total)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

