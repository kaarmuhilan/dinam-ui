/** @jsxRuntime automatic */
import { AlertCircle, Check, Loader2, WifiOff } from 'lucide-react';
import { Button } from '../button/Button';
import './sticky-footer.css';
export type FooterStatus = 'saved' | 'dirty' | 'errors' | 'failed';
export function StickyFooter({ status, errorCount = 0, note, onCancel, onSave, saving = false, saveLabel = 'Save', cancelLabel = 'Cancel', savingLabel = 'Saving…', sticky = false, statusLabels }: {
  status: FooterStatus; errorCount?: number; note?: string; onCancel: () => void; onSave: () => void; saving?: boolean; saveLabel?: string; cancelLabel?: string; savingLabel?: string; sticky?: boolean; statusLabels?: Partial<Record<FooterStatus, string>>;
}) {
  const text = statusLabels?.[status] ?? { saved: 'All changes saved', dirty: 'Unsaved changes', errors: `Fix ${errorCount} ${errorCount === 1 ? 'field' : 'fields'} to save`, failed: "Couldn't save — your changes are still here." }[status];
  return <footer className="ui-sticky-footer flex items-center gap-2.5" data-sticky={sticky}>
    <div className="ui-footer-status inline-flex flex-wrap items-center gap-[7px] text-[13px]" data-status={status} aria-live="polite">
      {status === 'dirty' ? <span className="h-[7px] w-[7px] rounded-full bg-[var(--warning-dot)]" aria-hidden="true" /> : status === 'saved' ? <Check size={15} aria-hidden="true" /> : status === 'failed' ? <WifiOff size={15} aria-hidden="true" /> : <AlertCircle size={15} aria-hidden="true" />}
      <span>{text}</span>{status === 'dirty' && note && <span className="text-[var(--muted)]">{note}</span>}
    </div>
    <div className="ui-footer-pair"><Button type="button" variant="secondary" disabled={status === 'saved' || saving} onClick={onCancel}>{cancelLabel}</Button><Button type="button" disabled={status === 'saved' || saving} aria-busy={saving || undefined} onClick={onSave}>{saving && <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />}{saving ? savingLabel : saveLabel}</Button></div>
  </footer>;
}
