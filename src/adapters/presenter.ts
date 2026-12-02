import {
  DefineBudgetOutput,
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
} from '../application/dto';

export type OutputFormat = 'text' | 'json';

export interface Presenter {
  budgetDefined(output: DefineBudgetOutput): string;
  expenseRegistered(output: RegisterExpenseOutput): string;
  expenseList(output: ListExpensesOutput): string;
  monthlySummary(output: MonthlySummaryOutput): string;
  error(message: string): string;
}
