/** @jsxRuntime automatic */
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, AlertCircle, X } from 'lucide-react';
import './toast.css';

type ToastInput = {
  message: string;
  action?: ReactNode;
  error?: boolean;
  undo?: () => Promise<void> | void;
  expiresAt?: string;
};
type ToastContextValue = {
  show: (value: ToastInput) => void;
  setUndoGuard: (guard: (() => Promise<boolean>) | null) => void;
};
const ToastContext = createContext<ToastContextValue | null>(null);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(ToastInput & { id: number }) | null>(
      null,
    ),
    [busy, setBusy] = useState(false);
  const guard = useRef<(() => Promise<boolean>) | null>(null),
    sequence = useRef(0);
  const [context] = useState<ToastContextValue>(() => ({
    show: (value) => setToast({ ...value, id: ++sequence.current }),
    setUndoGuard: (value) => {
      guard.current = value;
    },
  }));
  useEffect(() => {
    if (!toast || busy) return;
    const ms = toast.expiresAt
      ? Date.parse(toast.expiresAt) - Date.now()
      : toast.undo
        ? 10000
        : 5000;
    const timer = setTimeout(
      () => setToast((current) => (current?.id === toast.id ? null : current)),
      Math.max(0, ms),
    );
    return () => clearTimeout(timer);
  }, [toast, busy]);
  async function undo() {
    if (!toast?.undo || busy) return;
    if (toast.expiresAt && Date.now() >= Date.parse(toast.expiresAt)) {
      setToast(null);
      return;
    }
    if (guard.current && !(await guard.current())) return;
    setBusy(true);
    try {
      await toast.undo();
      setToast((current) => (current?.id === toast.id ? null : current));
    } catch (error) {
      context.show({
        message:
          error instanceof Error
            ? error.message
            : 'Could not undo. Reload and try again.',
        error: true,
      });
    } finally {
      setBusy(false);
    }
  }
  return (
    <ToastContext.Provider value={context}>
      {children}
      {toast &&
        createPortal(
          <div
            className="admin-theme catalog-toast"
            role={toast.error ? 'alert' : 'status'}
          >
            {toast.error ? <AlertCircle size={18} /> : <Check size={18} />}
            <span>{toast.message}</span>
            {toast.action}
            {toast.undo && (
              <button onClick={() => void undo()} disabled={busy}>
                {busy ? 'Undoing…' : 'Undo'}
              </button>
            )}
            <button
              aria-label="Dismiss notification"
              disabled={busy}
              onClick={() => setToast(null)}
            >
              <X size={15} />
            </button>
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}
export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error('ToastProvider is missing');
  return value;
}
