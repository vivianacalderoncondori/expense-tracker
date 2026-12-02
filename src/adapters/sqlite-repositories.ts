import type Database from 'better-sqlite3';
import { BudgetRepository, ExpenseRepository } from '../application/ports';
import { Budget } from '../domain/budget';
import { Expense } from '../domain/expense';

interface ExpenseRow {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

interface BudgetRow {
  category: string;
  monthly_amount: number;
}

export class SqliteExpenseRepository implements ExpenseRepository {
  constructor(private readonly db: Database.Database) {}

  add(expense: Expense): void {
    this.db
      .prepare(
        'INSERT INTO expenses (id, amount, category, date, description) VALUES (?, ?, ?, ?, ?)',
      )
      .run(expense.id, expense.amount, expense.category, expense.date, expense.description);
  }

  listByMonth(month: string, category?: string): Expense[] {
    const base = 'SELECT id, amount, category, date, description FROM expenses';
    const rows = (
      category === undefined
        ? this.db.prepare(`${base} WHERE substr(date, 1, 7) = ?`).all(month)
        : this.db
            .prepare(`${base} WHERE substr(date, 1, 7) = ? AND category = ?`)
            .all(month, category)
    ) as ExpenseRow[];
    return rows.map((row) => Expense.restore(row));
  }
}

export class SqliteBudgetRepository implements BudgetRepository {
  constructor(private readonly db: Database.Database) {}

  save(budget: Budget): void {
    this.db
      .prepare(
        `INSERT INTO budgets (category, monthly_amount) VALUES (?, ?)
         ON CONFLICT(category) DO UPDATE SET monthly_amount = excluded.monthly_amount`,
      )
      .run(budget.category, budget.monthlyAmount);
  }

  findByCategory(category: string): Budget | undefined {
    const row = this.db
      .prepare('SELECT category, monthly_amount FROM budgets WHERE category = ?')
      .get(category) as BudgetRow | undefined;
    return row === undefined ? undefined : Budget.create(row.category, row.monthly_amount);
  }
}
