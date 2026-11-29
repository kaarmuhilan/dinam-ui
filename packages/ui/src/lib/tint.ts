const tints = [
  ['#E3F0F0', '#084A4D'], ['#E8F1FB', '#1D5FA8'], ['#F1EDFB', '#5B3FA8'], ['#FBF1E1', '#8A5A12'],
  ['#E3F4EA', '#1E6B45'], ['#FCE7EF', '#9D2155'], ['#EEF0FE', '#3730A3'], ['#F6E9DF', '#8A4A1F'],
];

export function avatarStyle(name: string) {
  let hash = 0;

  for (const character of name) hash = (hash * 31 + character.charCodeAt(0)) % 997;

  const [background, color] = tints[hash % tints.length];

  return { background, color };
}

export function avatarInitials(name: string) {
  const words = name.replace('&', ' ').split(/\s+/).filter(Boolean);

  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
}
