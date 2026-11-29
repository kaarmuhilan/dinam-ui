import { useSyncExternalStore } from 'react';
const query = '(max-width: 719px)';
function subscribe(onChange: () => void) {
  const media = window.matchMedia?.(query);
  if (!media) return () => {};
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}
export function useMobilePicker() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(query).matches ?? false,
    () => false,
  );
}
