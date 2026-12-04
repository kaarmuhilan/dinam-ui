import './environment';
import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

export async function mount(children: ReactNode) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => root.render(children));
  return { container, async unmount() { await act(async () => root.unmount()); container.remove(); } };
}
export async function click(node: Element) {
  await act(async () => (node as HTMLElement).click());
}
export async function key(node: Element, value: string, shiftKey = false) {
  await act(async () => { node.dispatchEvent(new window.KeyboardEvent('keydown', { key: value, shiftKey, bubbles: true, cancelable: true })); });
}
export async function settle() { await act(async () => { await new Promise(resolve => setTimeout(resolve, 40)); }); }
/** Polls until the check passes or the timeout runs out; for UI that closes with a transition. */
export async function until(check: () => boolean, timeout = 2000) {
  const end = Date.now() + timeout;
  while (!check() && Date.now() < end) await settle();
  return check();
}
