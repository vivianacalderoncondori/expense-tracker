import { BudgetRepository, ExpenseRepository } from '../application/ports';
import { Budget } from '../domain/budget';
import { Expense } from '../domain/expense';

export class InMemoryExpenseRepository implements ExpenseRepository {
  private readonly items: Expense[] = [];

  add(expense: Expense): void {
    this.items.push(expense);
  }

  listByMonth(month: string, category?: string): Expense[] {
    return this.items.filter(
      (e) => e.month === month && (category === undefined || e.category === category),
    );
  }
}

export class InMemoryBudgetRepository implements BudgetRepository {
  private readonly items = new Map<string, Budget>();

  save(budget: Budget): void {
    this.items.set(budget.category, budget);
  }

  findByCategory(category: string): Budget | undefined {
    return this.items.get(category);
  }
}
