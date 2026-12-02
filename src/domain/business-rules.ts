export const ALERT_THRESHOLD_PERCENT = 78;
export const MAX_EXPENSE_AMOUNT_BS = 900;

export const CATEGORIES = ['Alimentación', 'Transporte', 'Educación', 'Salud', 'Ocio'] as const;

export type Category = (typeof CATEGORIES)[number];
