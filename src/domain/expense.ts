import { CATEGORIES, Category, MAX_EXPENSE_AMOUNT_BS } from './business-rules';
import {
  AmountExceedsMaxError,
  FutureDateError,
  InvalidAmountError,
  InvalidDateError,
  UnknownCategoryError,
} from './errors';

export interface ExpenseProps {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
}

export function toIsoDate(d: Date): string {
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

export class Expense {
  private constructor(
    readonly id: string,
    readonly amount: number,
    readonly category: Category,
    readonly date: string,
    readonly description: string,
  ) {}

  get month(): string {
    return this.date.slice(0, 7);
  }

  static create(props: ExpenseProps, today: Date): Expense {
    if (!Number.isFinite(props.amount) || props.amount <= 0) {
      throw new InvalidAmountError('El monto debe ser mayor que cero.');
    }
    if (props.amount > MAX_EXPENSE_AMOUNT_BS) {
      throw new AmountExceedsMaxError(
        `El monto no puede superar el máximo por gasto (${MAX_EXPENSE_AMOUNT_BS} Bs).`,
      );
    }
    if (!(CATEGORIES as readonly string[]).includes(props.category)) {
      throw new UnknownCategoryError(
        `La categoría "${props.category}" no existe. Categorías válidas: ${CATEGORIES.join(', ')}.`,
      );
    }
    const parsed = new Date(`${props.date}T00:00:00`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(props.date) || toIsoDate(parsed) !== props.date) {
      throw new InvalidDateError('La fecha no es válida. Usa el formato AAAA-MM-DD.');
    }
    if (props.date > toIsoDate(today)) {
      throw new FutureDateError('La fecha del gasto no puede ser futura.');
    }
    return new Expense(
      props.id,
      props.amount,
      props.category as Category,
      props.date,
      props.description,
    );
  }

  static restore(props: ExpenseProps): Expense {
    return new Expense(
      props.id,
      props.amount,
      props.category as Category,
      props.date,
      props.description,
    );
  }
}
