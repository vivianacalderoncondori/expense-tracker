import { randomUUID } from 'node:crypto';
import { ExpenseController } from '../adapters/expense-controller';
import {
  InMemoryBudgetRepository,
  InMemoryExpenseRepository,
} from '../adapters/in-memory-repositories';
import { JsonPresenter } from '../adapters/json-presenter';
import { OutputFormat } from '../adapters/presenter';
import { SqliteBudgetRepository, SqliteExpenseRepository } from '../adapters/sqlite-repositories';
import { TextPresenter } from '../adapters/text-presenter';
import { DefineBudget } from '../application/define-budget';
import { ListExpenses } from '../application/list-expenses';
import { MonthlySummary } from '../application/monthly-summary';
import { BudgetRepository, Clock, ExpenseRepository, IdGenerator } from '../application/ports';
import { RegisterExpense } from '../application/register-expense';
import { openDatabase } from './database';

export const OWNER_NAME = 'Viviana Judith Calderón Condori';
const DEFAULT_DB_PATH = 'data/expenses.db';

export class ConfigError extends Error {}

export interface CliOptions {
  format?: string;
  storage?: string;
  db?: string;
}

export interface AppOptions {
  format: OutputFormat;
  storage: 'sqlite' | 'memory';
  dbPath: string;
}

export interface App {
  controller: ExpenseController;
  close(): void;
}

export function resolveOptions(cli: CliOptions): AppOptions {
  const format = cli.format ?? process.env.EXPENSE_FORMAT ?? 'text';
  const storage = cli.storage ?? process.env.EXPENSE_STORAGE ?? 'sqlite';
  const dbPath = cli.db ?? process.env.EXPENSE_DB_PATH ?? DEFAULT_DB_PATH;

  if (format !== 'text' && format !== 'json') {
    throw new ConfigError(`Formato no válido: "${format}". Usa "text" o "json".`);
  }
  if (storage !== 'sqlite' && storage !== 'memory') {
    throw new ConfigError(`Almacenamiento no válido: "${storage}". Usa "sqlite" o "memory".`);
  }
  return { format, storage, dbPath };
}

export function compose(options: AppOptions): App {
  const clock: Clock = { now: () => new Date() };
  const ids: IdGenerator = { next: () => randomUUID().slice(0, 8) };

  let expenses: ExpenseRepository;
  let budgets: BudgetRepository;
  let close: () => void = () => undefined;

  if (options.storage === 'memory') {
    expenses = new InMemoryExpenseRepository();
    budgets = new InMemoryBudgetRepository();
  } else {
    const db = openDatabase(options.dbPath);
    expenses = new SqliteExpenseRepository(db);
    budgets = new SqliteBudgetRepository(db);
    close = () => db.close();
  }

  const presenter =
    options.format === 'json' ? new JsonPresenter(OWNER_NAME) : new TextPresenter(OWNER_NAME);

  const controller = new ExpenseController(
    {
      defineBudget: new DefineBudget(budgets),
      registerExpense: new RegisterExpense(expenses, budgets, clock, ids),
      listExpenses: new ListExpenses(expenses),
      monthlySummary: new MonthlySummary(expenses, budgets),
    },
    presenter,
    clock,
  );

  return { controller, close };
}
