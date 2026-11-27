import type { KeyboardEvent } from 'react';

export function moveRadio(event: KeyboardEvent<HTMLElement>, vertical = true) {
  const direction = event.key === 'ArrowRight' || (vertical && event.key === 'ArrowDown') ? 1
    : event.key === 'ArrowLeft' || (vertical && event.key === 'ArrowUp') ? -1 : 0;
  if (!direction) return;
  const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')).filter(button => !button.disabled);
  if (!buttons.length) return;
  const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
  const next = buttons[(current + direction + buttons.length) % buttons.length];
  event.preventDefault(); next.focus(); next.click();
}
