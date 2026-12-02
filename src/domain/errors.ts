export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class InvalidAmountError extends DomainError {}
export class AmountExceedsMaxError extends DomainError {}
export class UnknownCategoryError extends DomainError {}
export class InvalidDateError extends DomainError {}
export class FutureDateError extends DomainError {}
export class InvalidBudgetError extends DomainError {}
export class InvalidMonthError extends DomainError {}
