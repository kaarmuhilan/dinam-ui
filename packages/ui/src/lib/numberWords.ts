const small = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const scales = [
  [10000000, 'crore'],
  [100000, 'lakh'],
  [1000, 'thousand'],
  [100, 'hundred'],
] as const;
function spell(value: number): string {
  for (const [scale, word] of scales) {
    if (value >= scale)
      return (
        spell(Math.floor(value / scale)) + ' ' + word + (value % scale ? ' ' + spell(value % scale) : '')
      );
  }
  if (value < 20) return small[value];
  return tens[Math.floor(value / 10)] + (value % 10 ? '-' + small[value % 10] : '');
}
export function numberWords(rupees: number) {
  const paise = Math.round(rupees * 100) % 100;
  const words = spell(Math.floor(rupees)) + ' rupees' + (paise ? ' and ' + spell(paise) + ' paise' : '');
  return words[0].toUpperCase() + words.slice(1);
}
