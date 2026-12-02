import { CATEGORIES } from '../domain/business-rules';
import { UnknownCategoryError } from '../domain/errors';
import { parseMonth } from '../domain/month';
import { ListExpensesInput, ListExpensesOutput } from './dto';
import { ExpenseRepository } from './ports';

export class ListExpenses {
  constructor(private readonly expenses: ExpenseRepository) {}

  execute(input: ListExpensesInput): ListExpensesOutput {
    const month = parseMonth(input.month);
    if (
      input.category !== undefined &&
      !(CATEGORIES as readonly string[]).includes(input.category)
    ) {
      throw new UnknownCategoryError(
        `La categoría "${input.category}" no existe. Categorías válidas: ${CATEGORIES.join(', ')}.`,
      );
    }
    const found = this.expenses
      .listByMonth(month, input.category)
      .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
    const total = Math.round(found.reduce((sum, e) => sum + e.amount, 0) * 100) / 100;

    return {
      month,
      category: input.category ?? null,
      expenses: found.map((e) => ({
        id: e.id,
        amount: e.amount,
        category: e.category,
        date: e.date,
        description: e.description,
      })),
      total,
    };
  }
}
