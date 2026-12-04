const months = Array.from({ length: 12 }, (_, i) =>
  new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2020, i, 1)),
);
const weekdays = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export type DateRange = { from: string; to: string };
export function studioToday(timeZone = 'Asia/Kolkata', now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return [values.year, values.month, values.day].join('-');
}
function iso(date: Date) {
  return date.toISOString().slice(0, 10);
}
function utc(value: string) {
  return new Date(value + 'T00:00:00Z');
}
export function addDays(value: string, days: number) {
  const d = utc(value);
  d.setUTCDate(d.getUTCDate() + days);
  return iso(d);
}
export function addMonths(value: string, months: number) {
  const d = utc(value),
    day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return iso(d);
}
export function formatDate(
  value: string,
  options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' },
) {
  return value && Number.isFinite(+utc(value))
    ? new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(utc(value)).replace(/\bSept\b/, 'Sep')
    : '';
}
export function monthGrid(value: string, weekStartsOn = 0) {
  const first = value.slice(0, 7) + '-01';
  const start = addDays(first, -((utc(first).getUTCDay() - weekStartsOn + 7) % 7));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}
export function parseDate(input: string, today = studioToday()): { date?: string; error?: string } {
  const text = input.trim().toLowerCase().replace(/,/g, '').replace(/\s+/g, ' ');
  if (!text) return {};
  if (text === 'today') return { date: today };
  if (text === 'tomorrow' || text === 'tmrw') return { date: addDays(today, 1) };
  const week =
    /^(?:next |this )?(sun(?:day)?|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?)$/.exec(
      text,
    );
  if (week)
    return {
      date: addDays(today, (weekdays.indexOf(week[1].slice(0, 3)) - utc(today).getUTCDay() + 7) % 7 || 7),
    };
  const offset = /^in (\d{1,3}) (day|week|month)s?$/.exec(text);
  if (offset)
    return {
      date:
        offset[2] === 'month'
          ? addMonths(today, +offset[1])
          : addDays(today, +offset[1] * (offset[2] === 'week' ? 7 : 1)),
    };
  const standard = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const local = /^(\d{1,2})(?:[./ -]([a-z]+|\d{1,2})|([a-z]+))(?:[./ -](\d{4}|\d{2}))?$/.exec(text);
  const invalid = { error: 'Enter a date such as 14 Feb 2027.' };
  if (!local && !standard) return invalid;
  const day = Number(standard?.[3] ?? local?.[1]),
    token = standard?.[2] ?? local![2] ?? local![3];
  const month = /^\d+$/.test(token)
    ? +token
    : months.findIndex((m) => [m.toLowerCase(), m.slice(0, 3).toLowerCase()].includes(token)) + 1;
  const yearText = standard?.[1] ?? local?.[4];
  let year = yearText ? Number(yearText) + (yearText.length === 2 ? 2000 : 0) : +today.slice(0, 4);
  if (month < 1 || month > 12 || day < 1 || year < 1000) return invalid;
  if (!yearText && month * 100 + day < +today.slice(5, 7) * 100 + +today.slice(8)) year++;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day > last
    ? { error: months[month - 1] + ' has ' + last + ' days in ' + year + '.' }
    : { date: iso(new Date(Date.UTC(year, month - 1, day))) };
}
export function rangePresets(today: string, fiscalYearStart = 4) {
  const month = today.slice(0, 7) + '-01',
    current = utc(today);
  const fy = iso(
    new Date(
      Date.UTC(
        current.getUTCFullYear() - Number(current.getUTCMonth() + 1 < fiscalYearStart),
        fiscalYearStart - 1,
        1,
      ),
    ),
  );
  const quarter = addMonths(month, -((current.getUTCMonth() + 13 - fiscalYearStart) % 3));
  const period = (from: string, length: number) => ({ from, to: addDays(addMonths(from, length), -1) });
  return [
    { label: 'This month', value: period(month, 1) },
    { label: 'Last month', value: period(addMonths(month, -1), 1) },
    { label: 'Last 30 days', value: { from: addDays(today, -29), to: today } },
    { label: 'This quarter', value: period(quarter, 3) },
    { label: 'This FY', value: period(fy, 12) },
    { label: 'Last FY', value: period(addMonths(fy, -12), 12) },
  ];
}
