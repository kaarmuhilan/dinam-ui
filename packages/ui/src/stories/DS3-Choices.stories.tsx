/** @jsxRuntime automatic */
import { useState } from 'react';
import { Chip, ChipGroup, OptionCard, OptionCardGroup, Segmented, StatusBadge, Switch, type StatusTone } from '../index';
export default { title: 'DS3 Choices' };
export function OptionCards() {
  const [value, setValue] = useState('move'), [checked, setChecked] = useState(false);
  return <div style={{ display: 'grid', gap: 24 }}>{([1, 2, 3] as const).map(columns => <OptionCardGroup key={columns} label={'Package action in ' + columns + ' columns'} columns={columns} value={value} onChange={setValue}>
    <OptionCard value="move" title="Move its packages, then delete" description="Packages keep their prices." /><OptionCard value="hide" title="Hide instead" description="Keep its packages." /><OptionCard value="disabled" title="Unavailable" disabled />
  </OptionCardGroup>)}<OptionCard as="checkbox" checked={checked} onChange={setChecked} title="Add a draft package" description="Price left blank." /></div>;
}
export function SegmentedControl() { const [value, setValue] = useState(''); return <Segmented label="Where" value={value} onChange={setValue} options={[{ value: '', label: 'Any' }, { value: 'studio', label: 'Studio' }, { value: 'venue', label: 'Venue' }, { value: 'home', label: 'Home' }]} />; }
export function Chips() {
  const [value, setValue] = useState(0), [soft, setSoft] = useState(false);
  return <div style={{ maxWidth: 800, display: 'grid', gap: 16 }}><ChipGroup label="Filter by service">{['All', 'Wedding', 'Engagement', 'Portraits', 'Maternity', 'Newborn', 'Birthday', 'Corporate', 'Product'].map((name, index) => <Chip key={name} count={17 - index} pressed={value === index} onClick={() => setValue(index)}>{name}</Chip>)}</ChipGroup><ChipGroup label="Popover filters"><Chip variant="soft" pressed={soft} onClick={() => setSoft(!soft)} count={8}>Soft</Chip><Chip size="sm" pressed>Small chip</Chip></ChipGroup></div>;
}
export function Switches() {
  const [value, setValue] = useState(true);
  return <div style={{ display: 'grid', gap: 16 }}><Switch checked={value} onChange={setValue} label="Show on website" /><Switch checked={!value} onChange={next => setValue(!next)} label="Off state" /><Switch checked disabled onChange={() => {}} label="Disabled" /><Switch checked={value} onChange={setValue} label="With description" description="Customers can find this service." /><Switch checked={value} onChange={setValue} label="Start label" labelPosition="start" /></div>;
}
export const StatusBadges = () => <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>{(['neutral', 'brand', 'info', 'success', 'warning', 'danger', 'special'] as StatusTone[]).map(tone => <StatusBadge key={tone} tone={tone}>{tone}</StatusBadge>)}<StatusBadge dot={false}>No dot</StatusBadge></div>;
