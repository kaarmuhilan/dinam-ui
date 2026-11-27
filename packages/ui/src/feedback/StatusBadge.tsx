/** @jsxRuntime automatic */
import type { HTMLAttributes } from 'react';
import './status-badge.css';
export type StatusTone = 'neutral' | 'brand' | 'info' | 'success' | 'warning' | 'danger' | 'special';
export function StatusBadge({ tone = 'neutral', dot = true, className = '', ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: StatusTone; dot?: boolean }) {
  return <span {...props} data-dot={dot} className={`ui-status-badge ui-status-${tone} ${className}`} />;
}
