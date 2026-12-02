import { ALERT_THRESHOLD_PERCENT } from './business-rules';

export const BUDGET_STATUS = {
  OK: 'OK',
  NEAR_LIMIT: 'CERCA DEL LÍMITE',
  EXCEEDED: 'EXCEDIDO',
  NO_BUDGET: 'SIN PRESUPUESTO',
} as const;

export type BudgetStatus = (typeof BUDGET_STATUS)[keyof typeof BUDGET_STATUS];

export function evaluateBudgetStatus(spent: number, budget: number | undefined): BudgetStatus {
  if (budget === undefined) return BUDGET_STATUS.NO_BUDGET;
  if (spent > budget) return BUDGET_STATUS.EXCEEDED;
  if (spent * 100 >= budget * ALERT_THRESHOLD_PERCENT) return BUDGET_STATUS.NEAR_LIMIT;
  return BUDGET_STATUS.OK;
}
