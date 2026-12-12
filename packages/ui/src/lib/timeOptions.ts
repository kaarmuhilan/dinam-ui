import { toClock } from './time';

export function timeOptions(step: number, min?: string, max?: string) {
  const first = min || max ? 0 : 180;
  return Array.from({ length: Math.ceil((1440 - first) / step) }, (_, i) => first + i * step);
}
export function timeAllowed(n: number, min?: string, max?: string) {
  return n >= (toClock(min ?? null) ?? 0) && n <= (toClock(max ?? null) ?? 1439);
}
export function timeOptionId(id: string, n: number) {
  return `${id}-opt-${String(Math.floor(n / 60)).padStart(2, '0')}${String(n % 60).padStart(2, '0')}`;
}

