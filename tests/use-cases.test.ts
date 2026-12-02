import { describe, expect, it } from 'vitest';
import {
  InMemoryBudgetRepository,
  InMemoryExpenseRepository,
} from '../src/adapters/in-memory-repositories';
import { DefineBudget } from '../src/application/define-budget';
import { ListExpenses } from '../src/application/list-expenses';
import { MonthlySummary } from '../src/application/monthly-summary';
import { RegisterExpense } from '../src/application/register-expense';

function setup() {
  const expenses = new InMemoryExpenseRepository();
  const budgets = new InMemoryBudgetRepository();
  let counter = 0;
  const clock = { now: () => new Date(2026, 11, 2) };
  const ids = { next: () => String(++counter) };
  return {
    defineBudget: new DefineBudget(budgets),
    register: new RegisterExpense(expenses, budgets, clock, ids),
    list: new ListExpenses(expenses),
    summary: new MonthlySummary(expenses, budgets),
  };
}

const expense = (amount: number, category = 'Alimentación', date = '2026-12-01') => ({
  amount,
  category,
  date,
  description: 'Test',
});

describe('DefineBudget', () => {
  it('stores a budget and allows modifying it', () => {
    const { defineBudget, register } = setup();
    defineBudget.execute({ category: 'Alimentación', monthlyAmount: 500 });
    defineBudget.execute({ category: 'Alimentación', monthlyAmount: 800 });
    expect(register.execute(expense(100)).budget).toBe(800);
  });

  it('rejects a budget of zero', () => {
    const { defineBudget } = setup();
    expect(() => defineBudget.execute({ category: 'Salud', monthlyAmount: 0 })).toThrow(
      /mayor que cero/,
    );
  });
});

describe('RegisterExpense', () => {
  it('registers without alert when the category has no budget', () => {
    const { register } = setup();
    const result = register.execute(expense(50, 'Ocio'));
    expect(result.alert).toBeNull();
    expect(result.budget).toBeNull();
    expect(result.monthTotal).toBe(50);
  });

  it('gives no alert below the 78% threshold', () => {
    const { defineBudget, register } = setup();
    defineBudget.execute({ category: 'Alimentación', monthlyAmount: 500 });
    expect(register.execute(expense(389)).alert).toBeNull();
  });

  it('alerts CERCA DEL LÍMITE exactly at 78%', () => {
    const { defineBudget, register } = setup();
    defineBudget.execute({ category: 'Alimentación', monthlyAmount: 500 });
    expect(register.execute(expense(390)).alert).toBe('CERCA DEL LÍMITE');
  });

  it('alerts EXCEDIDO above 100% and still saves the expense', () => {
    const { defineBudget, register, list } = setup();
    defineBudget.execute({ category: 'Alimentación', monthlyAmount: 500 });
    register.execute(expense(400));
    const result = register.execute(expense(101));
    expect(result.alert).toBe('EXCEDIDO');
    expect(result.monthTotal).toBe(501);
    expect(list.execute({ month: '2026-12' }).expenses).toHaveLength(2);
  });

  it('only accumulates expenses of the expense date month', () => {
    const { defineBudget, register } = setup();
    defineBudget.execute({ category: 'Alimentación', monthlyAmount: 500 });
    register.execute(expense(450, 'Alimentación', '2026-11-15'));
    const result = register.execute(expense(100));
    expect(result.monthTotal).toBe(100);
    expect(result.alert).toBeNull();
  });

  it('does not save a rejected expense', () => {
    const { register, list } = setup();
    expect(() => register.execute(expense(50, 'Alimentación', '2026-12-03'))).toThrow(/futura/);
    expect(list.execute({ month: '2026-12' }).expenses).toHaveLength(0);
  });
});

describe('ListExpenses', () => {
  it('lists a month and filters by category', () => {
    const { register, list } = setup();
    register.execute(expense(40, 'Alimentación'));
    register.execute(expense(60, 'Transporte'));
    register.execute(expense(25, 'Alimentación', '2026-11-30'));
    expect(list.execute({ month: '2026-12' }).total).toBe(100);
    const filtered = list.execute({ month: '2026-12', category: 'Transporte' });
    expect(filtered.expenses).toHaveLength(1);
    expect(filtered.total).toBe(60);
  });

  it('rejects an invalid month', () => {
    const { list } = setup();
    expect(() => list.execute({ month: '2026-13' })).toThrow(/mes no es válido/);
  });
});

describe('MonthlySummary', () => {
  it('returns spent, budget, remaining and status per category', () => {
    const { defineBudget, register, summary } = setup();
    defineBudget.execute({ category: 'Alimentación', monthlyAmount: 500 });
    defineBudget.execute({ category: 'Educación', monthlyAmount: 100 });
    defineBudget.execute({ category: 'Salud', monthlyAmount: 200 });
    register.execute(expense(390, 'Alimentación'));
    register.execute(expense(150, 'Educación'));
    register.execute(expense(30, 'Transporte'));

    const rows = summary.execute({ month: '2026-12' }).rows;
    const row = (c: string) => rows.find((r) => r.category === c);

    expect(rows).toHaveLength(5);
    expect(row('Alimentación')).toMatchObject({
      spent: 390,
      remaining: 110,
      status: 'CERCA DEL LÍMITE',
    });
    expect(row('Educación')).toMatchObject({ spent: 150, remaining: -50, status: 'EXCEDIDO' });
    expect(row('Salud')).toMatchObject({ spent: 0, remaining: 200, status: 'OK' });
    expect(row('Transporte')).toMatchObject({ spent: 30, budget: null, status: 'SIN PRESUPUESTO' });
    expect(row('Ocio')).toMatchObject({ spent: 0, status: 'SIN PRESUPUESTO' });
  });
});
