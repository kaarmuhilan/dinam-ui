/** @jsxRuntime automatic */
import type { CSSProperties } from 'react';
import './skeleton.css';
type Dimension = CSSProperties['width'];
export function Skeleton({
  width,
  height = 14,
  radius = 6,
  className = '',
}: {
  width?: Dimension;
  height?: Dimension;
  radius?: Dimension;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={'ui-skeleton ' + className}
      style={{ width, height, borderRadius: radius }}
    />
  );
}
export function SkeletonRows({
  rows = 5,
  columns = ['40%', '24%', '20%'],
  label = 'Loading rows',
}: {
  rows?: number;
  columns?: Dimension[];
  label?: string;
}) {
  return (
    <div role="status" aria-label={label}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="ui-skeleton-row">
          {columns.map((width, j) => (
            <Skeleton key={j} width={width} />
          ))}
        </div>
      ))}
    </div>
  );
}
