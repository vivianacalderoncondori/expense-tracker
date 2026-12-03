import { Command } from 'commander';
import { CommandResult, ExpenseController } from '../adapters/expense-controller';
import { compose, resolveOptions } from './composition';

const program = new Command();

program
  .name('expense-tracker')
  .description('Control de gastos personales con presupuesto mensual por categoría')
  .option('--format <format>', 'formato de salida: text o json (por defecto text)')
  .option('--storage <storage>', 'almacenamiento: sqlite o memory (por defecto sqlite)')
  .option('--db <path>', 'archivo SQLite (por defecto data/expenses.db)');

function execute(run: (controller: ExpenseController) => CommandResult): void {
  try {
    const app = compose(resolveOptions(program.opts()));
    try {
      const result = run(app.controller);
      console.log(result.output);
      if (!result.ok) process.exitCode = 1;
    } finally {
      app.close();
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

program
  .command('budget <category> <amount>')
  .description('Define o modifica el presupuesto mensual de una categoría')
  .action((category: string, amount: string) =>
    execute((controller) => controller.defineBudget(category, amount)),
  );

program
  .command('add <amount> <category> <date> <description>')
  .description('Registra un gasto (fecha AAAA-MM-DD)')
  .action((amount: string, category: string, date: string, description: string) =>
    execute((controller) => controller.registerExpense(amount, category, date, description)),
  );

program
  .command('list [month]')
  .description('Lista los gastos de un mes (AAAA-MM), con filtro opcional por categoría')
  .option('-c, --category <category>', 'filtra por categoría')
  .action((month: string | undefined, options: { category?: string }) =>
    execute((controller) => controller.listExpenses(month, options.category)),
  );

program
  .command('summary [month]')
  .description('Resumen mensual por categoría (AAAA-MM)')
  .action((month: string | undefined) => execute((controller) => controller.monthlySummary(month)));

program.parse();
