import { Budget } from '../domain/budget';
import { Expense } from '../domain/expense';

export interface ExpenseRepository {
  add(expense: Expense): void;
  listByMonth(month: string, category?: string): Expense[];
}

export interface BudgetRepository {
  save(budget: Budget): void;
  findByCategory(category: string): Budget | undefined;
}

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  next(): string;
}
