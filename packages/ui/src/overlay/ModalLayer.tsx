/** @jsxRuntime automatic */
import { useInsertionEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { acquireModal } from './modalFocus';
import './modal.css';

const focusable = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type LayerProps = {
  kind: 'dialog' | 'drawer' | 'confirm';
  open: boolean;
  onClose: () => void;
  panelClass: string;
  titleId: string;
  descriptionId?: string;
  children: ReactNode;
};

export function ModalLayer(props: LayerProps) {
  const { open, onClose, kind, panelClass, titleId } = props;
  const [retained, setRetained] = useState(false);
  const present = open || retained;
  const closing = present && !open;
  const lastOpen = useRef<LayerProps | null>(null);
  const { children, descriptionId } = open ? props : lastOpen.current ?? props;
  const opener = useRef<HTMLElement | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const ended = useRef(new Set<string>());
  // React commits descendant autoFocus in the layout phase. Record the opener
  // before that phase, including on a conditional mount or interrupted exit.
  useInsertionEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body && !panel.current?.contains(active)) {
      opener.current = active;
    }
  }, [open]);

  useLayoutEffect(() => {
    if (open) {
      lastOpen.current = props;
      setRetained(true);
    } else if (!present) {
      lastOpen.current = null;
      opener.current = null;
    }
  }, [open, present, props]);

  useLayoutEffect(() => {
    if (!present || !panel.current) return;
    return acquireModal(panel.current, opener);
  }, [present]);

  useLayoutEffect(() => {
    panel.current?.toggleAttribute('inert', closing);
  }, [closing]);

  useLayoutEffect(() => {
    if (!open) return;
    const element = root.current!;
    // Sibling dialogs can exchange sheets in the same React commit.
    const previous = kind === 'dialog' && document.querySelector<HTMLElement>('.ui-modal[data-kind="dialog"][data-closing="true"]');
    if (previous && window.matchMedia?.('(max-width: 719.98px)').matches) {
      previous.dataset.swap = 'out';
      element.dataset.swap = 'in';
    } else {
      delete element.dataset.swap;
    }
    if (!panel.current?.contains(document.activeElement)) {
      const target = panel.current?.querySelector<HTMLElement>('[data-ui-initial-focus]') ??
        panel.current?.querySelector<HTMLElement>(focusable);
      target?.focus({ preventScroll: true });
    }
  }, [open, kind]);

  useLayoutEffect(() => {
    ended.current.clear();
    if (!closing) return;
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const finish = () => setRetained(false);
    if (preference?.matches) { finish(); return; }
    const changed = () => { if (preference.matches) finish(); };
    preference?.addEventListener?.('change', changed);
    // Both exit tracks finish within 200 ms. Also release if CSS/events are unavailable.
    const timer = setTimeout(finish, 250);
    return () => {
      clearTimeout(timer);
      preference?.removeEventListener?.('change', changed);
    };
  }, [closing]);

  useLayoutEffect(() => {
    if (!open) return;
    function keydown(event: KeyboardEvent) {
      const dialogs = document.querySelectorAll('[aria-modal="true"]');
      if (dialogs[dialogs.length - 1] !== panel.current) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      } else if (event.key === 'Tab') {
        const items = panel.current!.querySelectorAll<HTMLElement>(focusable);
        const first = items[0], last = items[items.length - 1];
        const boundary = event.shiftKey ? first : last;
        if (document.activeElement === boundary || !panel.current!.contains(document.activeElement)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }
    }
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, [open, onClose]);

  if (!present) return null;
  const Panel = kind === 'drawer' ? 'aside' : 'div';
  return (
    <div ref={root} className={'ui-modal fixed inset-0 ' + (kind === 'confirm' ? 'z-[100]' : 'z-[90]')} data-kind={kind} data-closing={closing}
      onMouseDown={event => { if (!closing && event.target === event.currentTarget) onClose(); }}
      onClickCapture={event => { if (closing) { event.preventDefault(); event.stopPropagation(); } }}
      onAnimationEnd={event => {
        if (!closing) return;
        if (event.target === root.current && event.animationName === 'ui-backdrop-out') ended.current.add('backdrop');
        if (event.target === panel.current && ['ui-sheet-out', 'ui-dialog-out', 'ui-panel-out', 'ui-swap-out'].includes(event.animationName)) ended.current.add('panel');
        if (ended.current.has('panel') && (ended.current.has('backdrop') || root.current?.dataset.swap === 'out')) setRetained(false);
      }}>
      <Panel ref={panel} role={kind === 'confirm' ? 'alertdialog' : 'dialog'} aria-modal={open || undefined} aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className={'ui-modal-panel ' + panelClass}>
        {children}
      </Panel>
    </div>
  );
}
