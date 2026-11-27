/** @jsxRuntime automatic */
import { Card, FilterBar, TableSurface } from '../index';

export default { title: 'DS9 Cards' };
export const Surfaces = () => <div style={{ display: 'grid', gap: 16 }}>
  <Card><div style={{ padding: 24 }}>Card content</div></Card>
  <FilterBar>Filters</FilterBar>
  <TableSurface><table><thead><tr><th style={{ padding: '12px 16px' }}>Name</th><th style={{ padding: '12px 16px' }}>Status</th></tr></thead><tbody><tr><td style={{ padding: '12px 16px' }}>Example</td><td style={{ padding: '12px 16px' }}>Published</td></tr></tbody></table></TableSurface>
</div>;
