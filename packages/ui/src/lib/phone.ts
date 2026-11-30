export const COUNTRIES = [
  { code: 'IN', name: 'India', dial: '91', flag: '🇮🇳', length: 10 },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    dial: '971',
    flag: '🇦🇪',
    length: 9,
  },
  { code: 'SG', name: 'Singapore', dial: '65', flag: '🇸🇬', length: 8 },
  { code: 'US', name: 'United States', dial: '1', flag: '🇺🇸', length: 10 },
  { code: 'GB', name: 'United Kingdom', dial: '44', flag: '🇬🇧', length: 10 },
] as const;
export type PhoneCountry = {
  code: string;
  name: string;
  dial: string;
  flag: string;
  length: number;
};
export function nationalDigits(input: string, country: PhoneCountry = COUNTRIES[0]) {
  let digits = input.replace(/\D/g, '');
  if (
    digits.startsWith(country.dial) &&
    (input.trimStart().startsWith('+') || digits.length === country.length + country.dial.length)
  )
    digits = digits.slice(country.dial.length);
  if (country.code === 'IN' || country.code === 'GB' || country.code === 'AE')
    digits = digits.replace(/^0/, '');
  return digits;
}
export function normalizePhone(input: string, country: PhoneCountry = COUNTRIES[0]) {
  const digits = nationalDigits(input, country);
  if (digits.length !== country.length || (country.code === 'IN' && !/^[6-9]/.test(digits))) return '';
  return '+' + country.dial + digits;
}

export function formatIndianPhone(input: string) {
  if (!normalizePhone(input)) return input;
  const digits = nationalDigits(input);
  return digits.slice(0, 5) + ' ' + digits.slice(5);
}
