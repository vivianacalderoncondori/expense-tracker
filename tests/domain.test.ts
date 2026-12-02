import { describe, expect, it } from 'vitest';
import { Budget } from '../src/domain/budget';
import { BUDGET_STATUS, evaluateBudgetStatus } from '../src/domain/budget-status';
import { Expense } from '../src/domain/expense';

const TODAY = new Date(2026, 11, 2);

const validProps = {
  id: '1',
  amount: 50,
  category: 'Alimentación',
  date: '2026-12-01',
  description: 'Almuerzo',
};

describe('Expense', () => {
  it('creates a valid expense', () => {
    const expense = Expense.create(validProps, TODAY);
    expect(expense.amount).toBe(50);
    expect(expense.month).toBe('2026-12');
  });

  it('rejects an amount of zero', () => {
    expect(() => Expense.create({ ...validProps, amount: 0 }, TODAY)).toThrow(/mayor que cero/);
  });

  it('rejects a negative amount', () => {
    expect(() => Expense.create({ ...validProps, amount: -5 }, TODAY)).toThrow(/mayor que cero/);
  });

  it('accepts exactly the maximum amount (900 Bs)', () => {
    expect(Expense.create({ ...validProps, amount: 900 }, TODAY).amount).toBe(900);
  });

  it('rejects an amount above the maximum (900 Bs)', () => {
    expect(() => Expense.create({ ...validProps, amount: 900.01 }, TODAY)).toThrow(/900 Bs/);
  });

  it('rejects an unknown category', () => {
    expect(() => Expense.create({ ...validProps, category: 'Viajes' }, TODAY)).toThrow(/no existe/);
  });

  it('rejects a future date', () => {
    expect(() => Expense.create({ ...validProps, date: '2026-12-03' }, TODAY)).toThrow(/futura/);
  });

  it('accepts today as the date', () => {
    expect(Expense.create({ ...validProps, date: '2026-12-02' }, TODAY).date).toBe('2026-12-02');
  });

  it('rejects an invalid date', () => {
    expect(() => Expense.create({ ...validProps, date: '2026-02-30' }, TODAY)).toThrow(
      /no es válida/,
    );
  });
});

describe('Budget', () => {
  it('creates a valid budget', () => {
    expect(Budget.create('Transporte', 300).monthlyAmount).toBe(300);
  });

  it('rejects a budget of zero', () => {
    expect(() => Budget.create('Transporte', 0)).toThrow(/mayor que cero/);
  });

  it('rejects an unknown category', () => {
    expect(() => Budget.create('Viajes', 300)).toThrow(/no existe/);
  });
});

describe('evaluateBudgetStatus (threshold 78%)', () => {
  it('returns OK below the threshold', () => {
    expect(evaluateBudgetStatus(389, 500)).toBe(BUDGET_STATUS.OK);
  });

  it('returns CERCA DEL LÍMITE exactly at 78%', () => {
    expect(evaluateBudgetStatus(390, 500)).toBe(BUDGET_STATUS.NEAR_LIMIT);
  });

  it('returns CERCA DEL LÍMITE at exactly 100%', () => {
    expect(evaluateBudgetStatus(500, 500)).toBe(BUDGET_STATUS.NEAR_LIMIT);
  });

  it('returns EXCEDIDO above 100%', () => {
    expect(evaluateBudgetStatus(501, 500)).toBe(BUDGET_STATUS.EXCEEDED);
  });

  it('returns SIN PRESUPUESTO when there is no budget', () => {
    expect(evaluateBudgetStatus(100, undefined)).toBe(BUDGET_STATUS.NO_BUDGET);
  });
});
