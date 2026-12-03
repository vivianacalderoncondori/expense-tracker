import { describe, expect, it } from 'vitest';
import { ExpenseController } from '../src/adapters/expense-controller';
import {
  InMemoryBudgetRepository,
  InMemoryExpenseRepository,
} from '../src/adapters/in-memory-repositories';
import { JsonPresenter } from '../src/adapters/json-presenter';
import { TextPresenter } from '../src/adapters/text-presenter';
import { DefineBudget } from '../src/application/define-budget';
import { ListExpenses } from '../src/application/list-expenses';
import { MonthlySummary } from '../src/application/monthly-summary';
import { RegisterExpense } from '../src/application/register-expense';

const OWNER = 'Viviana Judith Calderón Condori';

function build(format: 'text' | 'json' = 'text'): ExpenseController {
  const expenses = new InMemoryExpenseRepository();
  const budgets = new InMemoryBudgetRepository();
  const clock = { now: () => new Date(2026, 11, 2) };
  let counter = 0;
  const ids = { next: () => String(++counter) };
  const presenter = format === 'json' ? new JsonPresenter(OWNER) : new TextPresenter(OWNER);
  return new ExpenseController(
    {
      defineBudget: new DefineBudget(budgets),
      registerExpense: new RegisterExpense(expenses, budgets, clock, ids),
      listExpenses: new ListExpenses(expenses),
      monthlySummary: new MonthlySummary(expenses, budgets),
    },
    presenter,
    clock,
  );
}

describe('ExpenseController', () => {
  it('registers a valid expense and shows the owner name', () => {
    const result = build().registerExpense('50', 'Alimentación', '2026-12-01', 'Almuerzo');
    expect(result.ok).toBe(true);
    expect(result.output).toContain(OWNER);
    expect(result.output).toContain('Gasto registrado');
  });

  it('rejects an amount of zero with a clear message', () => {
    const result = build().registerExpense('0', 'Alimentación', '2026-12-01', 'Nada');
    expect(result.ok).toBe(false);
    expect(result.output).toContain('El monto debe ser mayor que cero.');
  });

  it('rejects an amount above the maximum (900 Bs)', () => {
    const result = build().registerExpense('901', 'Alimentación', '2026-12-01', 'Mucho');
    expect(result.ok).toBe(false);
    expect(result.output).toContain('900 Bs');
  });

  it('rejects an unknown category', () => {
    const result = build().registerExpense('50', 'Viajes', '2026-12-01', 'Taxi');
    expect(result.ok).toBe(false);
    expect(result.output).toContain('no existe');
  });

  it('rejects a future date', () => {
    const result = build().registerExpense('50', 'Ocio', '2026-12-03', 'Cine');
    expect(result.ok).toBe(false);
    expect(result.output).toContain('no puede ser futura');
  });

  it('uses the current month when the month is omitted', () => {
    const result = build().monthlySummary(undefined);
    expect(result.ok).toBe(true);
    expect(result.output).toContain('Resumen mensual 2026-12');
  });

  it('returns errors as JSON with ok false', () => {
    const result = build('json').registerExpense('-5', 'Ocio', '2026-12-01', 'Cine');
    const parsed = JSON.parse(result.output);
    expect(result.ok).toBe(false);
    expect(parsed.ok).toBe(false);
    expect(parsed.owner).toBe(OWNER);
  });

  it('accepts a decimal comma in the amount', () => {
    const result = build('json').registerExpense('12,5', 'Ocio', '2026-12-01', 'Cine');
    expect(JSON.parse(result.output).data.amount).toBe(12.5);
  });
});
