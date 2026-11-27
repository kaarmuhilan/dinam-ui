/** @jsxRuntime automatic */
import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import './tooltip.css';
export function Tooltip({ content, side = 'top', children }: { content: ReactNode; side?: 'top' | 'bottom'; children: ReactElement<{ 'aria-describedby'?: string }> }) {
  const id = useId(), trigger = useRef<HTMLSpanElement>(null), tip = useRef<HTMLSpanElement>(null), timer = useRef<ReturnType<typeof setTimeout>>();
  const [open, setOpen] = useState(false), [position, setPosition] = useState({ top: 0, left: 0, arrow: 8, side });
  const close = () => { clearTimeout(timer.current); setOpen(false); };
  const show = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), 300); };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { clearTimeout(timer.current); setOpen(false); } };
    window.addEventListener('keydown', escape); return () => window.removeEventListener('keydown', escape);
  }, [open]);
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      if (!trigger.current || !tip.current) return;
      const anchor = trigger.current.getBoundingClientRect(), rect = tip.current.getBoundingClientRect();
      const actual = side === 'top' && anchor.top - rect.height - 8 < 8 ? 'bottom' : side === 'bottom' && anchor.bottom + rect.height + 8 > window.innerHeight - 8 && anchor.top > rect.height + 16 ? 'top' : side;
      const center = anchor.left + anchor.width / 2, left = Math.max(8, Math.min(center - rect.width / 2, window.innerWidth - rect.width - 8));
      setPosition({ side: actual, left, top: actual === 'top' ? anchor.top - rect.height - 8 : anchor.bottom + 8, arrow: Math.max(8, Math.min(rect.width - 8, center - left)) });
    };
    update(); window.addEventListener('resize', update); window.addEventListener('scroll', update, true);
    return () => { window.removeEventListener('resize', update); window.removeEventListener('scroll', update, true); };
  }, [open, side, content]);
  const description = [children.props['aria-describedby'], open ? id : null].filter(Boolean).join(' ') || undefined;
  return <span ref={trigger} className="inline-flex" onMouseEnter={show} onMouseLeave={close} onFocus={show} onBlur={close} onKeyDown={event => { if (event.key === 'Escape') close(); }}>
    {cloneElement(children, { 'aria-describedby': description })}
    {open && createPortal(<span ref={tip} id={id} role="tooltip" data-side={position.side} className="admin-theme ui-tooltip" style={{ top: position.top, left: position.left, '--ui-arrow': position.arrow + 'px' } as CSSProperties}>{content}</span>, document.body)}
  </span>;
}
