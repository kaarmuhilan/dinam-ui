/** @jsxRuntime automatic */
import { Card, FilterBar, StickyFooter, TableSurface, type FooterStatus } from '../index';

export default { title: 'DS9 Cards' };
export const Surfaces = () => <div style={{ display: 'grid', gap: 16 }}>
  <Card><div style={{ padding: 24 }}>Card content</div></Card>
  <FilterBar>Filters</FilterBar>
  <TableSurface><table><thead><tr><th style={{ padding: '12px 16px' }}>Name</th><th style={{ padding: '12px 16px' }}>Status</th></tr></thead><tbody><tr><td style={{ padding: '12px 16px' }}>Example</td><td style={{ padding: '12px 16px' }}>Published</td></tr></tbody></table></TableSurface>
</div>;

const statuses: FooterStatus[] = ['saved', 'dirty', 'errors', 'failed'];
export const FooterStates = () => <div style={{ display: 'grid', gap: 24 }}>{statuses.map(status => <Card key={status}><StickyFooter status={status} errorCount={2} note="Changes apply to new bookings only." saveLabel="Save package" onCancel={() => {}} onSave={() => {}} /></Card>)}</div>;
export const StickyLongCard = () => <Card><div style={{ minHeight: 1100, padding: 24 }}>Long edit form — scroll to review the sticky footer.</div><StickyFooter sticky status="dirty" saveLabel="Save package" onCancel={() => {}} onSave={() => {}} /></Card>;
export const MobileFooter = () => <div style={{ maxWidth: 390 }}><StickyFooter status="dirty" note="Changes apply to new bookings only." onCancel={() => {}} onSave={() => {}} /></div>;
