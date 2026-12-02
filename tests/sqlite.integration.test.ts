import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  SqliteBudgetRepository,
  SqliteExpenseRepository,
} from '../src/adapters/sqlite-repositories';
import { RegisterExpense } from '../src/application/register-expense';
import { Budget } from '../src/domain/budget';
import { Expense } from '../src/domain/expense';
import { openDatabase } from '../src/infrastructure/database';

const TODAY = new Date(2026, 11, 2);

let dir: string;
let file: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'expense-tracker-'));
  file = join(dir, 'test.db');
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

const make = (id: string, amount: number, category: string, date: string) =>
  Expense.create({ id, amount, category, date, description: 'Test' }, TODAY);

describe('SQLite repositories (integration)', () => {
  it('keeps expenses after closing and reopening the database', () => {
    const first = openDatabase(file);
    new SqliteExpenseRepository(first).add(make('1', 50, 'Alimentación', '2026-12-01'));
    first.close();

    const second = openDatabase(file);
    const found = new SqliteExpenseRepository(second).listByMonth('2026-12');
    second.close();

    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      id: '1',
      amount: 50,
      category: 'Alimentación',
      date: '2026-12-01',
      description: 'Test',
    });
  });

  it('filters expenses by month and category', () => {
    const db = openDatabase(file);
    const repo = new SqliteExpenseRepository(db);
    repo.add(make('1', 40, 'Alimentación', '2026-12-01'));
    repo.add(make('2', 60, 'Transporte', '2026-12-02'));
    repo.add(make('3', 25, 'Alimentación', '2026-11-30'));
    const december = repo.listByMonth('2026-12');
    const food = repo.listByMonth('2026-12', 'Alimentación');
    db.close();

    expect(december).toHaveLength(2);
    expect(food).toHaveLength(1);
    expect(food[0].id).toBe('1');
  });

  it('keeps and updates a budget after reopening', () => {
    const first = openDatabase(file);
    const budgets = new SqliteBudgetRepository(first);
    budgets.save(Budget.create('Salud', 200));
    budgets.save(Budget.create('Salud', 350));
    first.close();

    const second = openDatabase(file);
    const repo = new SqliteBudgetRepository(second);
    const saved = repo.findByCategory('Salud');
    const missing = repo.findByCategory('Ocio');
    second.close();

    expect(saved?.monthlyAmount).toBe(350);
    expect(missing).toBeUndefined();
  });

  it('accumulates the month total across sessions using the real use case', () => {
    const clock = { now: () => TODAY };
    let counter = 0;
    const ids = { next: () => String(++counter) };
    const input = { category: 'Alimentación', date: '2026-12-01', description: 'Compras' };

    const first = openDatabase(file);
    new SqliteBudgetRepository(first).save(Budget.create('Alimentación', 500));
    new RegisterExpense(
      new SqliteExpenseRepository(first),
      new SqliteBudgetRepository(first),
      clock,
      ids,
    ).execute({ ...input, amount: 400 });
    first.close();

    const second = openDatabase(file);
    const result = new RegisterExpense(
      new SqliteExpenseRepository(second),
      new SqliteBudgetRepository(second),
      clock,
      ids,
    ).execute({ ...input, amount: 101 });
    second.close();

    expect(result.monthTotal).toBe(501);
    expect(result.alert).toBe('EXCEDIDO');
  });
});
