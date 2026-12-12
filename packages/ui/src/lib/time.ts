export function parseTime(input: string, { morningHours = false }: { morningHours?: boolean } = {}) {
  const text = input.toLowerCase().replace(/\s/g, '');
  if (text === 'noon' || text === 'midnight') return { minutes: text === 'noon' ? 720 : 0, assumedPm: false };
  const match = /^(\d{1,2})(?:[:.]?(\d{2}))?(am?|pm?)?$/.exec(text);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2] || 0);
  if (minute > 59 || hour > 23 || (match[3] && (hour < 1 || hour > 12))) return null;
  const assumedPm = !morningHours && !match[3] && hour >= 1 && hour <= 5 && !/^0/.test(text);
  if (match[3]) hour = (hour % 12) + (match[3][0] === 'p' ? 12 : 0);
  else if (assumedPm) hour += 12;
  return { minutes: hour * 60 + minute, assumedPm };
}
export function clockTime(minutes: number | null) {
  if (minutes === null) return '';
  return String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
}
export function displayTime(minutes: number | null) {
  if (minutes === null) return '';
  return (
    (Math.floor(minutes / 60) % 12 || 12) +
    ':' +
    String(minutes % 60).padStart(2, '0') +
    (minutes >= 720 ? ' pm' : ' am')
  );
}

/** Convert a stored 24-hour clock value to minutes without ambiguous-hour parsing. */
export function toClock(value: string | null): number | null {
  if (!value || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}
/** Convert minutes to a stored 24-hour clock value. */
export function fromClock(minutes: number | null): string | null {
  return minutes !== null && Number.isInteger(minutes) && minutes >= 0 && minutes < 1440
    ? clockTime(minutes) : null;
}
