import { BUDGET_STATUS, evaluateBudgetStatus } from '../domain/budget-status';
import { Expense } from '../domain/expense';
import { RegisterExpenseInput, RegisterExpenseOutput } from './dto';
import { BudgetRepository, Clock, ExpenseRepository, IdGenerator } from './ports';

const round2 = (n: number): number => Math.round(n * 100) / 100;

export class RegisterExpense {
  constructor(
    private readonly expenses: ExpenseRepository,
    private readonly budgets: BudgetRepository,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  execute(input: RegisterExpenseInput): RegisterExpenseOutput {
    const expense = Expense.create({ id: this.ids.next(), ...input }, this.clock.now());

    const previous = this.expenses
      .listByMonth(expense.month, expense.category)
      .reduce((sum, e) => sum + e.amount, 0);
    const monthTotal = round2(previous + expense.amount);

    const budget = this.budgets.findByCategory(expense.category)?.monthlyAmount;
    const status = evaluateBudgetStatus(monthTotal, budget);
    const alert =
      status === BUDGET_STATUS.EXCEEDED || status === BUDGET_STATUS.NEAR_LIMIT ? status : null;

    this.expenses.add(expense);

    return {
      id: expense.id,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      description: expense.description,
      monthTotal,
      budget: budget ?? null,
      alert,
    };
  }
}
