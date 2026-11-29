/** @jsxRuntime automatic */
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { useMobilePicker } from '../lib/useMobilePicker';
import './picker.css';

export function PickerDialog({
  label,
  anchor,
  onClose,
  children,
}: {
  label: string;
  anchor: RefObject<HTMLElement>;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const mobile = useMobilePicker();
  useLayoutEffect(() => {
    const el = dialog.current!,
      field = anchor.current;
    if (el.showModal) el.showModal();
    else el.setAttribute('open', '');
    function position() {
      if (!field || mobile) return;
      const box = field.getBoundingClientRect();
      const left = Math.max(8, Math.min(box.left, window.innerWidth - el.offsetWidth - 8));
      const top =
        box.bottom + 6 + el.offsetHeight <= window.innerHeight
          ? box.bottom + 6
          : Math.max(8, box.top - el.offsetHeight - 6);
      el.style.left = left + 'px';
      el.style.top = top + 'px';
    }
    position();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(position);
    observer?.observe(el);
    window.addEventListener('resize', position);
    return () => {
      window.removeEventListener('resize', position);
      observer?.disconnect();
      el.close?.();
      field?.focus();
    };
  }, [anchor, mobile]);
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className="ui-picker-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
      }}
      onClick={(e) => {
        if (e.target === dialog.current) {
          const r = dialog.current!.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
            onClose();
        }
      }}
    >
      {children}
    </dialog>
  );
}
