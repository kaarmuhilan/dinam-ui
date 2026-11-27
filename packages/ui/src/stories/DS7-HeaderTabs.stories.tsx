/** @jsxRuntime automatic */
import { useState } from 'react';
import { Button, PageHeader, Tabs } from '../index';

export default { title: 'DS7 Header and tabs' };
export function HeaderAndTabs() {
  const [tab, setTab] = useState('details');
  return <div style={{ display: 'grid', gap: 24 }}>
    <PageHeader eyebrow="Catalog" title="Example page" description="A shared page header." actions={<Button>New item</Button>} />
    <Tabs label="Example views" value={tab} onChange={setTab} tabs={[{ id: 'details', label: 'Details' }, { id: 'packages', label: 'Packages', badge: '3' }, { id: 'review', label: 'Review', warning: 'Needs attention' }]} />
    <div id={'example-views-' + tab + '-panel'} role="tabpanel">Selected: {tab}</div>
  </div>;
}
