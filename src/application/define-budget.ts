import { Budget } from '../domain/budget';
import { DefineBudgetInput, DefineBudgetOutput } from './dto';
import { BudgetRepository } from './ports';

export class DefineBudget {
  constructor(private readonly budgets: BudgetRepository) {}

  execute(input: DefineBudgetInput): DefineBudgetOutput {
    const budget = Budget.create(input.category, input.monthlyAmount);
    this.budgets.save(budget);
    return { category: budget.category, monthlyAmount: budget.monthlyAmount };
  }
}
