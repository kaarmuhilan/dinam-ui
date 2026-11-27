/** @jsxRuntime automatic */
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import './choice.css';
export function Chip({ pressed = false, count, variant = 'solid', size = 'md', className = '', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { pressed?: boolean; count?: number; variant?: 'solid' | 'soft'; size?: 'md' | 'sm' }) {
  return <button {...props} type="button" aria-pressed={pressed} data-variant={variant} data-size={size} className={'ui-chip inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] ' + className}>{children}{count !== undefined && <span className="ui-chip-count">{count}</span>}</button>;
}
export function ChipGroup({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const node = ref.current; if (!node) return;
    const update = () => setEdges({ left: node.scrollLeft > 1, right: node.scrollWidth - node.clientWidth - node.scrollLeft > 1 });
    update(); const observer = new ResizeObserver(update); observer.observe(node); for (const child of node.children) observer.observe(child);
    node.addEventListener('scroll', update); window.addEventListener('resize', update);
    return () => { observer.disconnect(); node.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [children]);
  return <div ref={ref} role="group" aria-label={label} data-overflow-left={edges.left} data-overflow-right={edges.right} className="ui-chip-group flex max-w-full gap-1.5 overflow-x-auto p-1">{children}</div>;
}
