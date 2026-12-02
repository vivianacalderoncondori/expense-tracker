import { BudgetStatus } from '../domain/budget-status';

export type AlertLevel = Exclude<BudgetStatus, 'OK' | 'SIN PRESUPUESTO'>;

export interface DefineBudgetInput {
  category: string;
  monthlyAmount: number;
}
export interface DefineBudgetOutput {
  category: string;
  monthlyAmount: number;
}

export interface RegisterExpenseInput {
  amount: number;
  category: string;
  date: string;
  description: string;
}
export interface ExpenseDto {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}
export interface RegisterExpenseOutput extends ExpenseDto {
  monthTotal: number;
  budget: number | null;
  alert: AlertLevel | null;
}

export interface ListExpensesInput {
  month: string;
  category?: string;
}
export interface ListExpensesOutput {
  month: string;
  category: string | null;
  expenses: ExpenseDto[];
  total: number;
}

export interface MonthlySummaryInput {
  month: string;
}
export interface SummaryRow {
  category: string;
  spent: number;
  budget: number | null;
  remaining: number | null;
  status: BudgetStatus;
}
export interface MonthlySummaryOutput {
  month: string;
  rows: SummaryRow[];
}
