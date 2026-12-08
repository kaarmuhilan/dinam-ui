import type { MutableRefObject } from "react";

// A modal owns one lock until its DOM leaves, including the exit animation.
const layers: {
  panel: HTMLElement;
  opener: MutableRefObject<HTMLElement | null>;
}[] = [];

export function acquireModal(
  panel: HTMLElement,
  opener: MutableRefObject<HTMLElement | null>,
) {
  const layer = { panel, opener };
  document.documentElement.setAttribute("data-ui-modal", "");
  layers.push(layer);
  return () => {
    const index = layers.indexOf(layer);
    if (index === -1) return;
    const wasTop = index === layers.length - 1;
    layers.splice(index, 1);
    for (const other of layers) {
      if (panel.contains(other.opener.current))
        other.opener.current = opener.current;
    }
    if (!layers.length)
      document.documentElement.removeAttribute("data-ui-modal");
    if (!wasTop) return;
    const top = layers[layers.length - 1]?.panel;
    if (opener.current?.isConnected && (!top || top.contains(opener.current))) {
      opener.current.focus({ preventScroll: true });
    } else {
      top
        ?.querySelector<HTMLElement>("button:not(:disabled)")
        ?.focus({ preventScroll: true });
    }
  };
}
