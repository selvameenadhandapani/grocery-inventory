import { addDays, isValid, startOfDay } from 'date-fns';

export const toStartOfDay = (d: Date) => startOfDay(d);

export const computeNextPurchase = (lastBought: Date | null | undefined, daysLast: number): Date => {
  if (!lastBought || !isValid(lastBought) || daysLast <= 0) {
    return toStartOfDay(new Date()); // Immediate
  }
  return toStartOfDay(addDays(lastBought, daysLast));
};

export const inNextNDays = (d: Date, n: number): boolean => {
  const start = toStartOfDay(new Date());
  const end = toStartOfDay(addDays(new Date(), n));
  return d >= start && d <= end;
};