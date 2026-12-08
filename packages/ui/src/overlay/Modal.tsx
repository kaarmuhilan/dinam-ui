/** @jsxRuntime automatic */
import { isValidElement, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { ModalLayer } from './ModalLayer';

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
};

export function Modal({ open, onClose, drawer, panelClass, title, description, children, footer }: ModalProps & { drawer?: boolean; panelClass: string }) {
  const titleId = useId();
  const descriptionId = useId();
  const inset = drawer ? ' sm:px-6' : '';
  const contentKey = isValidElement(children) ? children.key : null;
  const last = useRef({ open, contentKey });
  const replacement = open && last.current.open && contentKey !== last.current.contentKey;
  useLayoutEffect(() => { last.current = { open, contentKey }; }, [open, contentKey]);

  return (
    <ModalLayer kind={drawer ? 'drawer' : 'dialog'} open={open} onClose={onClose}
      titleId={titleId} descriptionId={description ? descriptionId : undefined}
      panelClass={'flex w-full flex-col border-admin-border bg-admin-surface shadow-2xl ' + panelClass}>
      <header className={'flex items-start gap-4 border-b border-admin-border px-5 py-4' + inset}>
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-lg font-semibold text-admin-text">{title}</h2>
          {description && <p id={descriptionId} className="mt-1 text-sm text-admin-subtle">{description}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label={drawer ? 'Close drawer' : 'Close dialog'} className="ui-icon-press flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-admin-subtle outline-none hover:bg-admin-muted hover:text-admin-text focus-visible:ring-2 focus-visible:ring-admin-focus"><X className="h-5 w-5" /></button>
      </header>
      <div key={contentKey} data-replacement={replacement || undefined} className={'ui-modal-content min-h-0 flex-1 overflow-y-auto p-5' + inset}>{children}</div>
      {footer && <footer className={'border-t border-admin-border bg-admin-surface px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]' + inset}>{footer}</footer>}
    </ModalLayer>
  );
}
