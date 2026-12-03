# Expense Tracker

A personal expense tracker with monthly budgets per category, built with **Clean Architecture** in TypeScript. It lets you set a monthly budget for each category, register expenses, list them, and get a monthly summary with alerts when a budget is close to its limit or exceeded.

**Author:** Viviana Judith Calderón Condori
**University:** Universidad Autónoma Tomás Frías (UATF), Systems Engineering
**Course project:** Practice 1 – Clean Architecture

## Business rules

| Rule                       | Value                                            |
| -------------------------- | ------------------------------------------------ |
| Alert threshold            | 78 % of the category budget                      |
| Maximum amount per expense | 900 Bs                                           |
| Categories                 | Alimentación, Transporte, Educación, Salud, Ocio |
| Summary statuses           | OK, CERCA DEL LÍMITE, EXCEDIDO, SIN PRESUPUESTO  |

These values are defined once, in `src/domain/business-rules.ts`.

Other rules:

- An expense amount must be greater than zero and not exceed 900 Bs.
- The category must be one of the five above.
- The expense date cannot be in the future.
- When an expense is registered, the month total of its category (including the new expense) is compared with the budget. Above 100 % the response includes the alert `EXCEDIDO`; otherwise, at or above 78 % it includes `CERCA DEL LÍMITE`. The expense is always saved. A category without a budget produces no alert.
- A budget must be greater than zero (Bs) and applies to every month.

## Requirements

| Tool                               | Version used   |
| ---------------------------------- | -------------- |
| Node.js                            | v24.18.0       |
| npm                                | 11.16.0        |
| Git                                | 2.54.0         |
| TypeScript                         | 6.0.3          |
| Vitest                             | 5.1.2          |
| SQLite (via better-sqlite3 13.2.0) | 3.54.1         |
| Prettier                           | 3.10.1         |
| ESLint                             | 10.16.0        |
| dependency-cruiser                 | 18.9.0         |
| Editor                             | VS Code 1.95.1 |

Exact dependency versions are pinned in `package-lock.json`.

## Installation

```bash
git clone https://github.com/vivianacalderoncondori/expense-tracker.git
cd expense-tracker
npm ci
```

`better-sqlite3` and `esbuild` run install scripts. They are already allowed in the `allowScripts` section of `package.json`. If npm reports blocked scripts on your machine, run:

```bash
npm rebuild
```

## Configuration

No environment variables or secret files are required. By default the SQLite database is created automatically at `data/expenses.db` the first time you run the system. The `data/` folder and all `*.db` files are ignored by Git. Behaviour can be changed with the global options below.

## Usage

Show the help:

```bash
npm start -- --help
```

Global options (placed before the command):

| Option                | Description                     | Default            |
| --------------------- | ------------------------------- | ------------------ |
| `--format <format>`   | Output format: `text` or `json` | `text`             |
| `--storage <storage>` | Storage: `sqlite` or `memory`   | `sqlite`           |
| `--db <path>`         | SQLite database file            | `data/expenses.db` |

Commands:

| Command                                        | Use case                                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------------------- |
| `budget <category> <amount>`                   | Define or change the monthly budget of a category                             |
| `add <amount> <category> <date> <description>` | Register an expense (date as `YYYY-MM-DD`)                                    |
| `list [options] [month]`                       | List the expenses of a month (`YYYY-MM`), optionally filtered by category     |
| `summary [month]`                              | Monthly summary per category (`YYYY-MM`): spent, budget, remaining and status |

Use `npm start -- <command> --help` to see the options of each command.

Examples:

```bash
npm start -- budget Alimentación 500
npm start -- add 390 Alimentación 2026-12-01 "Groceries"
npm start -- summary 2026-12
npm start -- --format json summary 2026-12
```

The full name of the author is shown in the header of every report. With the default `sqlite` storage, data is kept after the program is closed and reopened. The `memory` storage is for testing and is lost when the program ends.

## Scripts

| Purpose                   | Command                |
| ------------------------- | ---------------------- |
| Run the system            | `npm start`            |
| Run all tests             | `npm test`             |
| Format the code           | `npm run format`       |
| Check formatting          | `npm run format:check` |
| Lint                      | `npm run lint`         |
| Type check                | `npm run typecheck`    |
| Check the dependency rule | `npm run deps:check`   |

## Project structure

```
expense-tracker/
├── src/
│   ├── domain/            # Entities, business rules, statuses and business errors
│   ├── application/       # Use cases, DTOs and repository interfaces (ports)
│   ├── adapters/          # Repositories, presenters (text and JSON), console controller
│   └── infrastructure/    # SQLite setup, composition root and entry point
├── tests/                 # Unit and integration tests
├── docs/                  # Documentation
├── .github/workflows/     # CI pipeline (GitHub Actions)
├── .dependency-cruiser.cjs
├── eslint.config.mjs
├── .prettierrc
└── package.json
```

## Layer diagram

```
┌──────────────────────────────────────────────────────┐
│ Infrastructure   SQLite, composition root, main.ts   │
│  ┌────────────────────────────────────────────────┐  │
│  │ Adapters   repositories, presenters, controller│  │
│  │  ┌──────────────────────────────────────────┐  │  │
│  │  │ Application   use cases, DTOs, ports     │  │  │
│  │  │  ┌────────────────────────────────────┐  │  │  │
│  │  │  │ Domain   entities and rules        │  │  │  │
│  │  │  └────────────────────────────────────┘  │  │  │
│  │  └──────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
        Dependencies point inwards only.
```

- **Domain** imports nothing from the other layers.
- **Application** imports only from domain. It reaches data through repository interfaces and exchanges simple DTOs.
- **Adapters** implement the repository interfaces (in-memory and SQLite), format output and translate console input.
- **Infrastructure** is the only place where dependencies are wired together (`composition.ts`).

The dependency rule is checked automatically with `npm run deps:check` (dependency-cruiser) and runs in CI.

## Testing and quality

- 47 automated tests with Vitest, covering the domain rules, the four use cases (with the in-memory repository), the presenters, the controller error messages, and an integration test of the SQLite repository that closes and reopens the database.
- Formatting (Prettier), linting (ESLint), type checking (TypeScript) and the dependency check run on every push through GitHub Actions (`.github/workflows/ci.yml`).

## Sources

- Robert C. Martin, _Clean Architecture: A Craftsman's Guide to Software Structure and Design_.
- Robert C. Martin, "The Clean Architecture" (blog post, 2012).
- TypeScript documentation: https://www.typescriptlang.org/docs/
- Vitest documentation: https://vitest.dev/
- better-sqlite3 documentation: https://github.com/WiseLibs/better-sqlite3
- Commander.js documentation: https://github.com/tj/commander.js
- Prettier documentation: https://prettier.io/docs/
- ESLint and typescript-eslint documentation: https://eslint.org/docs/ and https://typescript-eslint.io/
- dependency-cruiser documentation: https://github.com/sverweij/dependency-cruiser
- GitHub Actions documentation: https://docs.github.com/actions
