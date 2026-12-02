import { InvalidMonthError } from './errors';

export function parseMonth(value: string): string {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    throw new InvalidMonthError('El mes no es válido. Usa el formato AAAA-MM (ej. 2026-12).');
  }
  return value;
}
