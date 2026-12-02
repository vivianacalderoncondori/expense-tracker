import {
  DefineBudgetOutput,
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
} from '../application/dto';
import { ALERT_THRESHOLD_PERCENT } from '../domain/business-rules';
import { Presenter } from './presenter';

const bs = (amount: number): string => `${amount.toFixed(2)} Bs`;

export class TextPresenter implements Presenter {
  constructor(private readonly owner: string) {}

  private header(title: string): string {
    return `=== Control de gastos personales — ${this.owner} ===\n${title}`;
  }

  budgetDefined(output: DefineBudgetOutput): string {
    return `${this.header('Presupuesto definido')}\n  ${output.category}: ${bs(output.monthlyAmount)} por mes`;
  }

  expenseRegistered(output: RegisterExpenseOutput): string {
    const lines = [
      this.header(`Gasto registrado (#${output.id})`),
      `  Categoría  : ${output.category}`,
      `  Monto      : ${bs(output.amount)}`,
      `  Fecha      : ${output.date}`,
      `  Descripción: ${output.description}`,
    ];
    if (output.budget === null) {
      lines.push(`  Acumulado del mes: ${bs(output.monthTotal)} (sin presupuesto definido)`);
    } else {
      const percent = ((output.monthTotal / output.budget) * 100).toFixed(1);
      lines.push(
        `  Acumulado del mes: ${bs(output.monthTotal)} de ${bs(output.budget)} (${percent} %)`,
      );
    }
    if (output.alert === 'EXCEDIDO') {
      lines.push('  ALERTA EXCEDIDO: superaste el 100 % del presupuesto.');
    } else if (output.alert === 'CERCA DEL LÍMITE') {
      lines.push(
        `  ALERTA CERCA DEL LÍMITE: alcanzaste el ${ALERT_THRESHOLD_PERCENT} % o más del presupuesto.`,
      );
    }
    return lines.join('\n');
  }

  expenseList(output: ListExpensesOutput): string {
    const title = `Gastos de ${output.month}${output.category ? ` — ${output.category}` : ''}`;
    if (output.expenses.length === 0) {
      return `${this.header(title)}\n  (no hay gastos registrados)`;
    }
    const rows = output.expenses.map(
      (e) => `  ${e.date}  ${e.category.padEnd(13)} ${bs(e.amount).padStart(11)}  ${e.description}`,
    );
    return [this.header(title), ...rows, `  Total: ${bs(output.total)}`].join('\n');
  }

  monthlySummary(output: MonthlySummaryOutput): string {
    const head = `  ${'Categoría'.padEnd(13)} ${'Gastado'.padStart(11)} ${'Presupuesto'.padStart(12)} ${'Restante'.padStart(11)}  Estado`;
    const rows = output.rows.map((r) => {
      const budget = r.budget === null ? '-' : bs(r.budget);
      const remaining = r.remaining === null ? '-' : bs(r.remaining);
      return `  ${r.category.padEnd(13)} ${bs(r.spent).padStart(11)} ${budget.padStart(12)} ${remaining.padStart(11)}  ${r.status}`;
    });
    return [this.header(`Resumen mensual ${output.month}`), head, ...rows].join('\n');
  }

  error(message: string): string {
    return `${this.header('No se pudo completar la operación')}\n  Error: ${message}`;
  }
}
