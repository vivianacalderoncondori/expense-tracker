import { describe, expect, it } from 'vitest';
import { JsonPresenter } from '../src/adapters/json-presenter';
import { TextPresenter } from '../src/adapters/text-presenter';
import { RegisterExpenseOutput } from '../src/application/dto';

const OWNER = 'Viviana Judith Calderón Condori';

const registered: RegisterExpenseOutput = {
  id: '1',
  amount: 390,
  category: 'Alimentación',
  date: '2026-12-01',
  description: 'Compras',
  monthTotal: 390,
  budget: 500,
  alert: 'CERCA DEL LÍMITE',
};

describe('TextPresenter', () => {
  const presenter = new TextPresenter(OWNER);

  it('shows the full name in the header', () => {
    expect(presenter.expenseRegistered(registered)).toContain(OWNER);
  });

  it('shows the CERCA DEL LÍMITE alert with the 78% threshold', () => {
    const text = presenter.expenseRegistered(registered);
    expect(text).toContain('ALERTA CERCA DEL LÍMITE');
    expect(text).toContain('78 %');
  });

  it('shows the EXCEDIDO alert', () => {
    const text = presenter.expenseRegistered({ ...registered, monthTotal: 501, alert: 'EXCEDIDO' });
    expect(text).toContain('ALERTA EXCEDIDO');
  });

  it('shows no alert when there is none', () => {
    const text = presenter.expenseRegistered({ ...registered, monthTotal: 100, alert: null });
    expect(text).not.toContain('ALERTA');
  });

  it('shows a clear error message', () => {
    const text = presenter.error('El monto debe ser mayor que cero.');
    expect(text).toContain('Error: El monto debe ser mayor que cero.');
    expect(text).toContain(OWNER);
  });
});

describe('JsonPresenter', () => {
  const presenter = new JsonPresenter(OWNER);

  it('returns valid JSON with the owner and the data', () => {
    const parsed = JSON.parse(presenter.expenseRegistered(registered));
    expect(parsed.owner).toBe(OWNER);
    expect(parsed.ok).toBe(true);
    expect(parsed.data.alert).toBe('CERCA DEL LÍMITE');
    expect(parsed.data.monthTotal).toBe(390);
  });

  it('returns errors with ok false', () => {
    const parsed = JSON.parse(presenter.error('Fecha futura'));
    expect(parsed.ok).toBe(false);
    expect(parsed.error).toBe('Fecha futura');
  });
});
