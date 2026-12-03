import { DefineBudget } from '../application/define-budget';
import { ListExpenses } from '../application/list-expenses';
import { MonthlySummary } from '../application/monthly-summary';
import { Clock } from '../application/ports';
import { RegisterExpense } from '../application/register-expense';
import { DomainError } from '../domain/errors';
import { toIsoDate } from '../domain/expense';
import { Presenter } from './presenter';

export interface CommandResult {
  output: string;
  ok: boolean;
}

export interface UseCases {
  defineBudget: DefineBudget;
  registerExpense: RegisterExpense;
  listExpenses: ListExpenses;
  monthlySummary: MonthlySummary;
}

const toNumber = (text: string): number => Number(text.replace(',', '.'));

export class ExpenseController {
  constructor(
    private readonly useCases: UseCases,
    private readonly presenter: Presenter,
    private readonly clock: Clock,
  ) {}

  defineBudget(category: string, amount: string): CommandResult {
    return this.run(() =>
      this.presenter.budgetDefined(
        this.useCases.defineBudget.execute({ category, monthlyAmount: toNumber(amount) }),
      ),
    );
  }

  registerExpense(
    amount: string,
    category: string,
    date: string,
    description: string,
  ): CommandResult {
    return this.run(() =>
      this.presenter.expenseRegistered(
        this.useCases.registerExpense.execute({
          amount: toNumber(amount),
          category,
          date,
          description,
        }),
      ),
    );
  }

  listExpenses(month: string | undefined, category: string | undefined): CommandResult {
    return this.run(() =>
      this.presenter.expenseList(
        this.useCases.listExpenses.execute({ month: month ?? this.currentMonth(), category }),
      ),
    );
  }

  monthlySummary(month: string | undefined): CommandResult {
    return this.run(() =>
      this.presenter.monthlySummary(
        this.useCases.monthlySummary.execute({ month: month ?? this.currentMonth() }),
      ),
    );
  }

  private currentMonth(): string {
    return toIsoDate(this.clock.now()).slice(0, 7);
  }

  private run(action: () => string): CommandResult {
    try {
      return { output: action(), ok: true };
    } catch (error) {
      if (error instanceof DomainError) {
        return { output: this.presenter.error(error.message), ok: false };
      }
      throw error;
    }
  }
}
