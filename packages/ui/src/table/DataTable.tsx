/** @jsxRuntime automatic */
import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, MoreHorizontal, X } from 'lucide-react';
import { Menu } from '../overlay/Menu';
import { SkeletonRows } from '../feedback/Skeleton';
import { useMobilePicker } from '../lib/useMobilePicker';
import './table.css';

export type TableSort = { id: string; dir: 'asc' | 'desc' } | null;
export interface TableColumn<Row> {
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
  sortLabel?: string;
  sort?: 'text' | 'number' | 'date';
  align?: 'left' | 'right';
  width?: CSSProperties['width'];
  mono?: boolean;
}
export interface DataTableProps<Row> {
  label?: string;
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  sort?: TableSort;
  onSortChange?: (sort: TableSort) => void;
  selectable?: boolean;
  selected?: readonly string[];
  onSelectedChange?: (ids: string[]) => void;
  bulkActions?: ReactNode;
  onRowClick?: (row: Row) => void;
  rowMenu?: (row: Row) => ReactNode;
  rowHeading?: (row: Row, index: number) => ReactNode;
  rowMenuLabel?: (row: Row) => string;
  rowMenuDisabled?: (row: Row) => boolean;
  rowLabel?: (row: Row) => string;
  loading?: boolean;
  loadingLabel?: string;
  empty?: { title: string; body?: ReactNode; action?: ReactNode };
  noResults?: {
    query: string;
    onClear: () => void;
    title?: string;
    clearLabel?: string;
  };
  itemLabel?: { one: string; other: string };
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
  };
  mobileCard?: (row: Row) => ReactNode;
}
const interactive =
  'button,a,input,select,textarea,label,summary,[role="button"],[role="menuitem"],[contenteditable=true]';
const integers = new Intl.NumberFormat('en-IN');
function Checkbox({
  label,
  checked,
  mixed = false,
  onChange,
}: {
  label: string;
  checked: boolean;
  mixed?: boolean;
  onChange: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = mixed;
  }, [mixed]);
  return <input ref={ref} type="checkbox" aria-label={label} checked={checked} onChange={onChange} />;
}
type PagerProps = NonNullable<DataTableProps<unknown>['pagination']> & Pick<DataTableProps<unknown>, 'itemLabel'>;

function Pager({ page, pageSize, total, onPageChange, itemLabel = { one: 'result', other: 'results' } }: PagerProps) {
  const count = Math.max(1, Math.ceil(total / pageSize));
  const first = total ? (page - 1) * pageSize + 1 : 0;
  const last = Math.min(page * pageSize, total);
  return (
    <footer className="ui-table-footer">
      <p role="status">
        Showing <strong>{integers.format(first)}–{integers.format(last)}</strong> of <strong>{integers.format(total)}</strong> {total === 1 ? itemLabel.one : itemLabel.other}
      </p>
      <nav aria-label="Pagination">
        <button type="button" disabled={page <= 1} aria-label="Previous page" onClick={() => onPageChange(page - 1)}>
          <ChevronLeft size={14} aria-hidden="true" />Previous
        </button>
        <span aria-current="page">Page {integers.format(page)} of {integers.format(count)}</span>
        <button type="button" disabled={page >= count} aria-label="Next page" onClick={() => onPageChange(page + 1)}>
          Next<ChevronRight size={14} aria-hidden="true" />
        </button>
      </nav>
    </footer>
  );
}
export function DataTable<Row>({
  label = 'Records',
  columns,
  rows,
  rowKey,
  rowLabel = rowKey,
  rowHeading,
  rowMenuLabel,
  rowMenuDisabled,
  sort,
  onSortChange,
  selectable = false,
  selected = [],
  onSelectedChange,
  bulkActions,
  onRowClick,
  rowMenu,
  loading,
  loadingLabel,
  empty,
  noResults,
  pagination,
  itemLabel,
  mobileCard,
}: DataTableProps<Row>) {
  const mobile = useMobilePicker() && !!mobileCard;
  const keys = rows.map(rowKey),
    picked = new Set(selected);
  const all = keys.length > 0 && keys.every((k) => picked.has(k));
  function toggle(key: string) {
    onSelectedChange?.(picked.has(key) ? selected.filter((k) => k !== key) : [...selected, key]);
  }
  function toggleAll() {
    const next = new Set(selected);
    for (const key of keys) {
      if (all) next.delete(key);
      else next.add(key);
    }
    onSelectedChange?.([...next]);
  }
  const press = useRef<ReturnType<typeof setTimeout>>();
  const origin = useRef({ x: 0, y: 0 });
  const held = useRef<string | null>(null);
  useEffect(() => () => clearTimeout(press.current), []);
  function rowEvents(row: Row) {
    const key = rowKey(row);
    return {
      tabIndex: onRowClick ? 0 : undefined,
      onClick: (e: React.MouseEvent) => {
        if (held.current === key) {
          held.current = null;
          return;
        }
        if (!(e.target as Element).closest(interactive)) onRowClick?.(row);
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.target === e.currentTarget && onRowClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onRowClick(row);
        }
      },
      onPointerDown: (e: React.PointerEvent) => {
        clearTimeout(press.current);
        held.current = null;
        if (!mobile || !selectable || e.button !== 0 || (e.target as Element).closest(interactive)) return;
        origin.current = { x: e.clientX, y: e.clientY };
        press.current = setTimeout(() => {
          held.current = key;
          toggle(key);
        }, 500);
      },
      onPointerMove: (e: React.PointerEvent) => {
        if (Math.hypot(e.clientX - origin.current.x, e.clientY - origin.current.y) > 8)
          clearTimeout(press.current);
      },
      onPointerUp: () => clearTimeout(press.current),
      onPointerCancel: () => clearTimeout(press.current),
      onPointerLeave: () => clearTimeout(press.current),
    };
  }
  function menu(row: Row) {
    const items = rowMenu?.(row);
    return (
      items && (
        <div className="ui-table-menu" onClick={(e) => e.stopPropagation()}>
          <Menu
            trigger={
              <button
                type="button"
                aria-label={rowMenuLabel?.(row) ?? 'Actions for ' + rowLabel(row)}
                disabled={rowMenuDisabled?.(row)}
              >
                <MoreHorizontal size={18} />
              </button>
            }
          >
            {items}
          </Menu>
        </div>
      )
    );
  }
  const selectAll = (
    <Checkbox
      label="Select all rows on this page"
      checked={all}
      mixed={!all && keys.some((k) => picked.has(k))}
      onChange={toggleAll}
    />
  );
  const checkbox = (row: Row) => (
    <Checkbox
      label={'Select ' + rowLabel(row)}
      checked={picked.has(rowKey(row))}
      onChange={() => toggle(rowKey(row))}
    />
  );
  const placeholder = loading ? (
    <SkeletonRows label={loadingLabel} columns={columns.map((c) => c.width ?? '20%')} />
  ) : rows.length ? null : (
    <div className="ui-table-empty">
      {noResults ? (
        <>
          <h3>{noResults.title ?? 'No results for “' + noResults.query + '”'}</h3>
          <button type="button" onClick={noResults.onClear}>
            {noResults.clearLabel ?? 'Clear filters'}
          </button>
        </>
      ) : (
        <>
          <h3>{empty?.title ?? 'No records yet'}</h3>
          {empty?.body && <p>{empty.body}</p>}
          {empty?.action}
        </>
      )}
    </div>
  );
  return (
    <div className="ui-table-card" data-mobile={mobile} aria-busy={!!loading}>
      {mobile ? (
        <section aria-label={label} className="ui-table-cards">
          {selectable && !placeholder && <label>{selectAll} Select page</label>}
          {placeholder ??
            rows.map((row) => (
              <article key={rowKey(row)} data-selected={picked.has(rowKey(row))} {...rowEvents(row)}>
                {selectable && checkbox(row)}
                <div className="ui-table-card-content">{mobileCard?.(row)}</div>
                {menu(row)}
              </article>
            ))}
        </section>
      ) : (
        <div className="ui-table-scroll">
          <table className="ui-table" aria-label={label}>
            <thead>
              <tr>
                {selectable && (
                  <th scope="col" className="ui-table-check">
                    {selectAll}
                  </th>
                )}
                {columns.map((c) => {
                  const dir = sort?.id === c.id ? sort.dir : null;
                  return (
                    <th
                      key={c.id}
                      scope="col"
                      style={{ width: c.width, textAlign: c.align }}
                      aria-sort={
                        c.sort
                          ? dir === 'asc'
                            ? 'ascending'
                            : dir === 'desc'
                              ? 'descending'
                              : 'none'
                          : undefined
                      }
                    >
                      {c.sort && onSortChange ? (
                        <button
                          type="button"
                          aria-label={c.sortLabel}
                          onClick={() =>
                            onSortChange(
                              dir === 'desc'
                                ? null
                                : {
                                    id: c.id,
                                    dir: dir === 'asc' ? 'desc' : 'asc',
                                  },
                            )
                          }
                        >
                          {c.header}
                          <ChevronDown size={13} />
                        </button>
                      ) : (
                        c.header
                      )}
                    </th>
                  );
                })}
                {rowMenu && (
                  <th scope="col" className="ui-table-actions">
                    <span className="sr-only">Actions</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {placeholder ? (
                <tr>
                  <td
                    className="ui-table-placeholder"
                    colSpan={columns.length + Number(selectable) + Number(!!rowMenu)}
                  >
                    {placeholder}
                  </td>
                </tr>
              ) : (
                rows.map((row, index) => {
                  const heading = rowHeading?.(row, index);
                  return (
                    <Fragment key={rowKey(row)}>
                      {heading && (
                        <tr>
                          <th
                            className="ui-table-group"
                            colSpan={columns.length + Number(selectable) + Number(!!rowMenu)}
                          >
                            {heading}
                          </th>
                        </tr>
                      )}
                      <tr data-selected={picked.has(rowKey(row))} {...rowEvents(row)}>
                        {selectable && (
                          <td className="ui-table-check" onClick={(e) => e.stopPropagation()}>
                            {checkbox(row)}
                          </td>
                        )}
                        {columns.map((c) => {
                          const cell = c.cell(row);
                          return (
                            <td key={c.id} data-mono={c.mono} style={{ textAlign: c.align }}>
                              {typeof cell === 'number' ? cell.toLocaleString('en-IN') : cell}
                            </td>
                          );
                        })}
                        {rowMenu && (
                          <td className="ui-table-actions" onClick={(e) => e.stopPropagation()}>
                            {menu(row)}
                          </td>
                        )}
                      </tr>
                    </Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
      {selectable && selected.length > 0 && (
        <div className="ui-table-bulk" role="group" aria-label="Bulk actions">
          <strong>{integers.format(selected.length)} selected</strong>
          {bulkActions}
          <button type="button" aria-label="Clear selection" onClick={() => onSelectedChange?.([])}>
            <X size={16} />
          </button>
        </div>
      )}
      {pagination && <Pager {...pagination} itemLabel={itemLabel} />}
    </div>
  );
}
