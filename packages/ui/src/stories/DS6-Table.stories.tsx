/** @jsxRuntime automatic */
import { useState } from 'react';
import {
  Button,
  Chip,
  ChipGroup,
  DataTable,
  MenuItem,
  SearchInput,
  StatusBadge,
  type TableSort,
  type TableColumn,
} from '../index';

export default { title: 'DS6 Table' };
const records = [
  ['Priya Raman', 'Wedding', '2026-12-12', 'Confirmed', 185000],
  ['Divya & Karthik', 'Muhurtham', '2026-12-13', 'Partly paid', 240000],
  ['Arun Kumar', 'Birthday', '2026-12-05', 'Overdue', 35000],
  ['Meena Sundar', 'Baby shower', '2026-12-26', 'Paid', 48000],
  ['Surya & Revathi', 'Engagement', '2026-12-19', 'Confirmed', 95000],
  ['Janani N', 'Maternity', '2026-12-08', 'Paid', 22000],
  ['Vignesh K', 'Corporate event', '2026-12-17', 'Upcoming', 60000],
  ['Lakshmi & Ajay', 'Reception', '2026-12-12', 'Partly paid', 150000],
  ['Rahul T', 'Pre-wedding', '2026-11-29', 'Shoot done', 55000],
  ['Nithya S', 'Sangeet', '2026-12-13', 'Confirmed', 70000],
  ['Gokul P', 'Family shoot', '2026-12-25', 'Cancelled', 18000],
  ['Harini M', 'Half-saree', '2026-12-20', 'Upcoming', 42000],
] as const;
const data = records.map(([name, event, date, status, total], i) => ({
  id: String(i + 1),
  name,
  event,
  date,
  status,
  total,
}));
type Row = (typeof data)[number];
const money = (n: number) => '₹' + n.toLocaleString('en-IN');
const status = (r: Row) => (
  <StatusBadge
    tone={
      r.status === 'Overdue' || r.status === 'Cancelled'
        ? 'danger'
        : r.status === 'Paid'
          ? 'success'
          : r.status === 'Partly paid'
            ? 'warning'
            : 'brand'
    }
  >
    {r.status}
  </StatusBadge>
);
const date = (r: Row) =>
  new Date(r.date + 'T00:00:00Z').toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
const columns: TableColumn<Row>[] = [
  { id: 'name', header: 'Customer', cell: (r) => <strong>{r.name}</strong>, sort: 'text' },
  {
    id: 'date',
    header: 'Event',
    cell: (r) => (
      <>
        {r.event}
        <br />
        <small>{date(r)}</small>
      </>
    ),
    sort: 'date',
  },
  { id: 'status', header: 'Status', cell: status },
  { id: 'total', header: 'Total', cell: (r) => money(r.total), align: 'right', mono: true, sort: 'number' },
];
function Demo({
  initialSort = null,
  initialSelected = [],
  loading = false,
  firstUse = false,
  initialQuery = '',
}: {
  initialSort?: TableSort;
  initialSelected?: string[];
  loading?: boolean;
  firstUse?: boolean;
  initialQuery?: string;
}) {
  const [sort, setSort] = useState<TableSort>(initialSort),
    [selected, setSelected] = useState(initialSelected),
    [query, setQuery] = useState(initialQuery),
    [chip, setChip] = useState('All'),
    [page, setPage] = useState(1),
    [message, setMessage] = useState('');
  const filtered = (firstUse ? [] : data).filter(
    (r) =>
      (chip === 'All' || r.status === chip) &&
      [r.name, r.event, r.id].join(' ').toLowerCase().includes(query.toLowerCase()),
  );
  if (sort)
    filtered.sort(
      (a, b) =>
        (sort.id === 'total'
          ? a.total - b.total
          : sort.id === 'date'
            ? a.date.localeCompare(b.date)
            : a.name.localeCompare(b.name)) * (sort.dir === 'asc' ? 1 : -1),
    );
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          label="Search bookings"
          placeholder="Search bookings"
          width={260}
          value={query}
          onChange={(q) => {
            setQuery(q);
            setPage(1);
          }}
        />
        <ChipGroup label="Status">
          {['All', 'Confirmed', 'Overdue', 'Paid'].map((c) => (
            <Chip
              key={c}
              pressed={chip === c}
              onClick={() => {
                setChip(c);
                setPage(1);
              }}
            >
              {c}
            </Chip>
          ))}
        </ChipGroup>
      </div>
      <DataTable
        label="Bookings"
        columns={columns}
        rows={filtered.slice((page - 1) * 6, page * 6)}
        rowKey={(r) => r.id}
        rowLabel={(r) => r.name}
        sort={sort}
        onSortChange={setSort}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        loading={loading}
        bulkActions={
          <button
            type="button"
            onClick={() => setMessage('Export requested for ' + selected.length + ' bookings')}
          >
            Export
          </button>
        }
        empty={{
          title: 'No bookings yet',
          body: 'Turn an enquiry into a booking, or add one directly.',
          action: <Button onClick={() => setMessage('New booking requested')}>New booking</Button>,
        }}
        noResults={
          query || chip !== 'All'
            ? {
                query,
                title: query ? 'No bookings match “' + query + '”' : 'No bookings match these filters',
                onClear: () => {
                  setQuery('');
                  setChip('All');
                  setPage(1);
                },
              }
            : undefined
        }
        itemLabel={{ one: 'booking', other: 'bookings' }}
        pagination={{ page, pageSize: 6, total: filtered.length, onPageChange: setPage }}
        onRowClick={(r) => setMessage('Opened ' + r.name)}
        rowMenu={(r) => <MenuItem onSelect={() => setMessage('Opened ' + r.name)}>View booking</MenuItem>}
        mobileCard={(r) => (
          <>
            <strong>{r.name}</strong>
            <div>{status(r)}</div>
            <span>
              {r.event} · {date(r)}
            </span>
            <span>Total {money(r.total)}</span>
          </>
        )}
      />
      {message && <p role="status">{message}</p>}
    </div>
  );
}
export const Data = () => <Demo />;
export const Sorting = () => <Demo initialSort={{ id: 'total', dir: 'desc' }} />;
export const Selected = () => <Demo initialSelected={['1', '3']} />;
export const Loading = () => <Demo loading />;
export const Empty = () => <Demo firstUse />;
export const NoResults = () => <Demo initialQuery="missing" />;
export function MobileCards() {
  const url = new URL(window.location.href);
  url.searchParams.set('story', 'ds6-table--data');
  url.searchParams.set('mode', 'preview');
  return (
    <iframe
      title="Mobile bookings"
      src={url.href}
      style={{ width: 390, maxWidth: '100%', height: 780, border: 0 }}
    />
  );
}
