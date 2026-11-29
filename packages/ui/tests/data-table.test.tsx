import { mount, click, key, settle } from './dom';
import { act, useState } from 'react';
import assert from 'node:assert/strict';
import test from 'node:test';
import { DataTable, MenuItem, type TableSort, type DataTableProps } from '../src';
const props: DataTableProps<string> = {
  label: 'People',
  columns: [{ id: 'name', header: 'Name', cell: (r) => r, sort: 'text' }],
  rows: ['B', 'A'],
  rowKey: (r) => r,
};
test('sort cycles and leaves the supplied row order intact', async () => {
  function Table() {
    const [sort, setSort] = useState<TableSort>(null);
    return <DataTable {...props} sort={sort} onSortChange={setSort} />;
  }
  const v = await mount(<Table />);
  try {
    const header = v.container.querySelector('th')!;
    for (const state of ['none', 'ascending', 'descending', 'none']) {
      assert.equal(header.getAttribute('aria-sort'), state);
      assert.equal(v.container.querySelector('tbody td')!.textContent, 'B');
      await click(header.querySelector('button')!);
    }
  } finally {
    await v.unmount();
  }
});
test('row actions, mixed selection, visible-page select-all and pagination are independent', async () => {
  const opens: string[] = [],
    menus: string[] = [],
    pages: number[] = [];
  function Table() {
    const [selected, setSelected] = useState(['other']);
    return (
      <DataTable
        {...props}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        bulkActions={<button>Export</button>}
        onRowClick={(r) => opens.push(r)}
        rowMenu={(r) => <MenuItem onSelect={() => menus.push(r)}>Edit</MenuItem>}
        pagination={{ page: 1, pageSize: 2, total: 3, onPageChange: (n) => pages.push(n) }}
      />
    );
  }
  const v = await mount(<Table />);
  const q = (s: string) => v.container.querySelector<HTMLElement>(s)!;
  try {
    await click(q('tbody td:nth-child(2)'));
    await key(q('tbody tr'), 'Enter');
    await click(q('input[aria-label="Select B"]'));
    assert.equal((q('thead input') as HTMLInputElement).indeterminate, true);
    await click(q('thead input'));
    assert.match(q('.ui-table-bulk').textContent!, /3 selected/);
    await click(q('thead input'));
    assert.match(q('.ui-table-bulk').textContent!, /1 selected/);
    await click(q('button[aria-label="Actions for B"]'));
    await settle();
    await click(document.querySelector('[role=menuitem]')!);
    assert.deepEqual(menus, ['B']);
    assert.deepEqual(opens, ['B', 'B']);
    assert.equal(q('footer [role="status"]').textContent, 'Showing 1–2 of 3 results');
    assert.equal(q('nav[aria-label="Pagination"] [aria-current="page"]').textContent, 'Page 1 of 2');
    assert.equal((q('[aria-label="Previous page"]') as HTMLButtonElement).disabled, true);
    await click(q('[aria-label="Next page"]'));
    assert.deepEqual(pages, [2]);
    await click(q('[aria-label="Clear selection"]'));
    assert.equal(v.container.querySelector('.ui-table-bulk'), null);
  } finally {
    await v.unmount();
  }
});
test('mobile cards open on tap and select on long press without opening', async () => {
  const old = Object.getOwnPropertyDescriptor(window, 'matchMedia')!;
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      matches: query === '(max-width: 719px)',
      addEventListener() {},
      removeEventListener() {},
    }),
  });
  const opens: string[] = [];
  function Table() {
    const [selected, setSelected] = useState<string[]>([]);
    return (
      <DataTable
        {...props}
        mobileCard={(r) => <strong>{r}</strong>}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        onRowClick={(r) => opens.push(r)}
      />
    );
  }
  const v = await mount(<Table />);
  try {
    assert.equal(v.container.querySelector('table'), null);
    const card = v.container.querySelector('article')!;
    await click(card);
    await act(async () => {
      card.dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 530));
    });
    await click(card);
    assert.deepEqual(opens, ['B']);
    assert.equal(card.dataset.selected, 'true');
  } finally {
    await v.unmount();
    Object.defineProperty(window, 'matchMedia', old);
  }
});
test('keeps column headings across loading, empty and filtered states', async () => {
  let clear = 0;
  for (const state of [
    { loading: true },
    { empty: { title: 'No people' } },
    { noResults: { query: 'zzz', onClear: () => clear++ } },
  ]) {
    const v = await mount(<DataTable {...props} rows={[]} {...state} />);
    try {
      assert.equal(v.container.querySelector('th')!.textContent, 'Name');
      if (state.loading) assert.equal(v.container.querySelectorAll('.ui-skeleton-row').length, 5);
      else if (state.empty) assert.match(v.container.textContent!, /No people/);
      else {
        assert.match(v.container.textContent!, /zzz/);
        await click(v.container.querySelector('tbody button')!);
      }
    } finally {
      await v.unmount();
    }
  }
  assert.equal(clear, 1);
});

test('pager labels the last page, handles singular and zero totals, and reports previous-page intent', async () => {
  for (const [page, total, text] of [
    [1, 0, 'Showing 0–0 of 0 bookings'],
    [1, 1, 'Showing 1–1 of 1 booking'],
    [2, 7, 'Showing 7–7 of 7 bookings'],
  ] as const) {
    const pages: number[] = [];
    const v = await mount(<DataTable {...props} itemLabel={{ one: 'booking', other: 'bookings' }}
      pagination={{ page, total, pageSize: 6, onPageChange: n => pages.push(n) }} />);
    try {
      const status = v.container.querySelector('footer [role="status"]')!;
      assert.equal(status.textContent, text);
      assert.equal(status.querySelectorAll('strong').length, 2);
      assert.equal(v.container.querySelector<HTMLButtonElement>('[aria-label="Next page"]')!.disabled, true);
      if (page === 2) {
        await click(v.container.querySelector('[aria-label="Previous page"]')!);
        assert.deepEqual(pages, [1]);
      }
    } finally {
      await v.unmount();
    }
  }
});
