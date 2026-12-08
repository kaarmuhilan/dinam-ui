/** @jsxRuntime automatic */
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import './toast.css';

export type ToastTone = 'positive' | 'negative' | 'info' | 'warning';
export type ToastInput = {
  /** Short title: what happened. */
  message: string;
  /** Optional second line: who, how much, or how to fix it. */
  description?: string;
  tone?: ToastTone;
  /** @deprecated use tone: 'negative' */
  error?: boolean;
  action?: ReactNode;
  undo?: () => Promise<void> | void;
  expiresAt?: string;
  /** Override auto-hide in ms; 0 keeps the toast until closed. */
  duration?: number;
};
type ToastContextValue = {
  show: (value: ToastInput) => void;
  setUndoGuard: (guard: (() => Promise<boolean>) | null) => void;
};
type ToastItemValue = ToastInput & { id: number; tone: ToastTone };

const ToastContext = createContext<ToastContextValue | null>(null);
const MAX_TOASTS = 3;
const LIFE: Record<ToastTone, number> = { positive: 5000, info: 6000, warning: 8000, negative: 0 };
const ICONS = { positive: CheckCircle2, negative: XCircle, info: Info, warning: AlertTriangle };

function lifeOf(toast: ToastItemValue) {
  if (toast.expiresAt) return Math.max(0, Date.parse(toast.expiresAt) - Date.now());
  if (toast.duration !== undefined) return toast.duration;
  if (toast.undo) return 10000;
  return LIFE[toast.tone];
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItemValue[]>([]);
  const [pending, setPending] = useState<ToastItemValue[]>([]);
  const guard = useRef<(() => Promise<boolean>) | null>(null),
    sequence = useRef(0);
  const [context] = useState<ToastContextValue>(() => ({
    show: (value) => {
      const tone: ToastTone = value.tone ?? (value.error ? 'negative' : 'positive');
      const item = { ...value, tone, id: ++sequence.current };
      setPending(list => [...list, item].slice(-MAX_TOASTS));
    },
    setUndoGuard: (value) => {
      guard.current = value;
    },
  }));
  // Check after the commit so show() and setOpen(false) in the same handler
  // observe the closing overlay, regardless of call order.
  useLayoutEffect(() => {
    if (!pending.length) return;
    function flush() {
      if (document.querySelector('.ui-modal[data-closing="true"]')) return false;
      const ready = pending.filter(item => !item.expiresAt || Date.parse(item.expiresAt) > Date.now());
      setToasts(list => [...list, ...ready].slice(-MAX_TOASTS));
      const lastId = pending[pending.length - 1].id;
      setPending(list => list.filter(item => item.id > lastId));
      return true;
    }
    if (flush()) return;
    const observer = new MutationObserver(() => { if (flush()) observer.disconnect(); });
    observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-closing'] });
    return () => observer.disconnect();
  }, [pending]);
  const remove = useCallback((id: number) => setToasts(list => list.filter(toast => toast.id !== id)), []);
  return (
    <ToastContext.Provider value={context}>
      {children}
      {toasts.length > 0 &&
        createPortal(
          <div className="admin-theme ui-toast-stack">
            {toasts.map((toast) => (
              <ToastItem key={toast.id} toast={toast} guard={guard} onRemove={remove} onError={context.show} />
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

function ToastItem({
  toast,
  guard,
  onRemove,
  onError,
}: {
  toast: ToastItemValue;
  guard: { current: (() => Promise<boolean>) | null };
  onRemove: (id: number) => void;
  onError: (value: ToastInput) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [closing, setClosing] = useState(false);
  const onClose = () => setClosing(true);
  useLayoutEffect(() => {
    if (!closing) return;
    const finish = () => onRemove(toast.id);
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (preference?.matches) { finish(); return; }
    const changed = () => { if (preference.matches) finish(); };
    preference?.addEventListener?.('change', changed);
    const timer = setTimeout(finish, 230);
    return () => {
      clearTimeout(timer);
      preference?.removeEventListener?.('change', changed);
    };
  }, [closing, onRemove, toast.id]);
  const life = useRef(lifeOf(toast));
  const left = useRef(life.current);
  useEffect(() => {
    if (closing || busy || paused || !life.current) return;
    const started = Date.now();
    const timer = setTimeout(onClose, Math.max(0, left.current));
    return () => {
      clearTimeout(timer);
      left.current -= Date.now() - started;
    };
  }, [busy, closing, paused]);

  async function undo() {
    if (!toast.undo || busy) return;
    if (toast.expiresAt && Date.now() >= Date.parse(toast.expiresAt)) return onClose();
    if (guard.current && !(await guard.current())) return;
    setBusy(true);
    try {
      await toast.undo();
      onClose();
    } catch (error) {
      onError({ message: error instanceof Error ? error.message : 'Could not undo. Reload and try again.', tone: 'negative' });
    } finally {
      setBusy(false);
    }
  }
  const Icon = ICONS[toast.tone];
  return (
    <div
      className={`ui-toast ui-toast-${toast.tone}`}
      data-closing={closing}
      onClickCapture={event => { if (closing) { event.preventDefault(); event.stopPropagation(); } }}
      onAnimationEnd={event => {
        if (closing && event.target === event.currentTarget && event.animationName === 'ui-toast-out') onRemove(toast.id);
      }}
      role={toast.tone === 'negative' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="ui-toast-icon" aria-hidden="true"><Icon size={18} strokeWidth={2} /></span>
      <div className="ui-toast-body">
        <b>{toast.message}</b>
        {toast.description && <small>{toast.description}</small>}
      </div>
      <div className="ui-toast-actions">
        {toast.action}
        {toast.undo && (
          <button type="button" className="ui-toast-action" onClick={() => void undo()} disabled={busy || closing}>
            {busy ? 'Undoing…' : 'Undo'}
          </button>
        )}
        <button type="button" className="ui-toast-close" aria-label="Dismiss notification" disabled={busy || closing} onClick={onClose}>
          <X size={14} strokeWidth={2.2} />
        </button>
      </div>
      {life.current > 0 && (
        <span className="ui-toast-bar" data-paused={paused || busy} style={{ animationDuration: life.current + 'ms' }} />
      )}
    </div>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error('ToastProvider is missing');
  return value;
}
