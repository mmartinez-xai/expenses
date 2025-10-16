'use client';

import { useState, useEffect } from 'react';
import { Expense } from '@/types/expense';

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load expenses from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('expenses');
    if (stored) {
      try {
        setExpenses(JSON.parse(stored));
      } catch (error) {
        console.error('Failed to parse expenses from localStorage:', error);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save expenses to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('expenses', JSON.stringify(expenses));
    }
  }, [expenses, isLoaded]);

  const addExpense = (expense: Omit<Expense, 'id' | 'createdAt'>) => {
    const newExpense: Expense = {
      ...expense,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
    return newExpense;
  };

  const updateExpense = (id: string, updates: Partial<Expense>) => {
    setExpenses((prev) =>
      prev.map((expense) =>
        expense.id === id ? { ...expense, ...updates } : expense
      )
    );
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
  };

  const clearAllExpenses = () => {
    if (confirm('Are you sure you want to delete all expenses? This cannot be undone.')) {
      setExpenses([]);
    }
  };

  return {
    expenses,
    addExpense,
    updateExpense,
    deleteExpense,
    clearAllExpenses,
    isLoaded,
  };
}

