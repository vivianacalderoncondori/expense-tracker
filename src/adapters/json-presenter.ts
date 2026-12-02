import {
  DefineBudgetOutput,
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
} from '../application/dto';
import { Presenter } from './presenter';

export class JsonPresenter implements Presenter {
  constructor(private readonly owner: string) {}

  private success(data: unknown): string {
    return JSON.stringify({ owner: this.owner, ok: true, data }, null, 2);
  }

  budgetDefined(output: DefineBudgetOutput): string {
    return this.success(output);
  }

  expenseRegistered(output: RegisterExpenseOutput): string {
    return this.success(output);
  }

  expenseList(output: ListExpensesOutput): string {
    return this.success(output);
  }

  monthlySummary(output: MonthlySummaryOutput): string {
    return this.success(output);
  }

  error(message: string): string {
    return JSON.stringify({ owner: this.owner, ok: false, error: message }, null, 2);
  }
}
