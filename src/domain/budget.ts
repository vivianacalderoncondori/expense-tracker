import { CATEGORIES, Category } from './business-rules';
import { InvalidBudgetError, UnknownCategoryError } from './errors';

export class Budget {
  private constructor(
    readonly category: Category,
    readonly monthlyAmount: number,
  ) {}

  static create(category: string, monthlyAmount: number): Budget {
    if (!(CATEGORIES as readonly string[]).includes(category)) {
      throw new UnknownCategoryError(
        `La categoría "${category}" no existe. Categorías válidas: ${CATEGORIES.join(', ')}.`,
      );
    }
    if (!Number.isFinite(monthlyAmount) || monthlyAmount <= 0) {
      throw new InvalidBudgetError('El presupuesto mensual debe ser mayor que cero.');
    }
    return new Budget(category as Category, monthlyAmount);
  }
}
