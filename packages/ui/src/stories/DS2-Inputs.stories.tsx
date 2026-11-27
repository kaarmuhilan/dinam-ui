/** @jsxRuntime automatic */
import { useState } from 'react';
import { Check } from 'lucide-react';
import { Field, NativeSelect, SearchInput, Select, Textarea, TextInput } from '../index';

export default { title: 'DS2 Inputs' };
export function Controls() {
  const [value, setValue] = useState('1');
  return <div style={{ maxWidth: 480, display: 'grid', gap: 16 }}>
    <Field label="Name" hint="Shown to customers"><TextInput placeholder="Studio name" /></Field>
    <Field label="Native select"><NativeSelect><option>Photography</option><option>Makeup</option></NativeSelect></Field>
    <Field label="Notes"><Textarea defaultValue="A note" /></Field>
    <Field label="Searchable select"><Select aria-label="Searchable select" value={value} onChange={setValue}
      options={Array.from({ length: 12 }, (_, index) => ({ value: String(index + 1), label: 'Option ' + (index + 1), meta: 'Details', icon: index % 3 === 1 ? <Check size={16} /> : undefined }))} /></Field>
    <Field label="Invalid" error="A value is required"><TextInput aria-invalid="true" /></Field>
    <TextInput aria-label="Disabled input" disabled value="Disabled" />
  </div>;
}

export function Searches() {
  const [empty, setEmpty] = useState(''), [filled, setFilled] = useState('Wedding');
  return <div style={{ display: 'grid', gap: 16, maxWidth: 600 }}><SearchInput label="Search packages" value={empty} onChange={setEmpty} debounceMs={250} shortcut="/" /><SearchInput label="Search services" value={filled} onChange={setFilled} /><SearchInput label="Searching" value="Portrait" onChange={() => {}} loading /></div>;
}
export const SelectColourNotes = () => <div><p>Before: indigo highlight and a white focused label. After: #F2F5F5 highlight with text unchanged, selected label in brand-700 at weight 600, and a brand-600 check.</p><Controls /></div>;
