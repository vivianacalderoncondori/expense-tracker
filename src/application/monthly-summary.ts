import { evaluateBudgetStatus } from '../domain/budget-status';
import { CATEGORIES } from '../domain/business-rules';
import { parseMonth } from '../domain/month';
import { MonthlySummaryInput, MonthlySummaryOutput } from './dto';
import { BudgetRepository, ExpenseRepository } from './ports';

const round2 = (n: number): number => Math.round(n * 100) / 100;

export class MonthlySummary {
  constructor(
    private readonly expenses: ExpenseRepository,
    private readonly budgets: BudgetRepository,
  ) {}

  execute(input: MonthlySummaryInput): MonthlySummaryOutput {
    const month = parseMonth(input.month);
    const rows = CATEGORIES.map((category) => {
      const spent = round2(
        this.expenses.listByMonth(month, category).reduce((sum, e) => sum + e.amount, 0),
      );
      const budget = this.budgets.findByCategory(category)?.monthlyAmount;
      return {
        category,
        spent,
        budget: budget ?? null,
        remaining: budget === undefined ? null : round2(budget - spent),
        status: evaluateBudgetStatus(spent, budget),
      };
    });
    return { month, rows };
  }
}
