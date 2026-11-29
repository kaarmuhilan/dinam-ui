/** @jsxRuntime automatic */
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { useState } from 'react';
import {
  Avatar,
  AvatarStack,
  PeoplePicker,
  PersonChip,
  RadioMenu,
  SearchCombobox,
  StatusBadge,
  type Person,
} from '../index';
export default { title: 'DS14 Avatar' };
const people: Person[] = [
  { id: 'k', name: 'Karthik Raja', role: 'Lead photographer' },
  { id: 'a', name: 'Anitha Kumar', role: 'Editor' },
  { id: 'm', name: 'Manoj P', role: 'Videographer' },
  { id: 'd', name: 'Divya S', role: 'Makeup', busy: 'On a shoot · Glam wedding' },
  { id: 'v', name: 'Vijay S', role: 'Assistant', busy: 'On a shoot · Reception' },
  { id: 'p', name: 'Priya Raman', role: 'Photographer' },
];
export const Sizes = () => (
  <div className="flex items-end gap-4">
    {[24, 32, 40, 56, 80].map((size) => (
      <Avatar key={size} name="Anitha Kumar" size={size} />
    ))}
  </div>
);
export const Kinds = () => (
  <div className="flex gap-4">
    <Avatar name="Anitha Kumar" />
    <Avatar name="Priya Raman" secondName="Arun Kumar" kind="couple" customer />
    <Avatar kind="studio" name="Doll Pictures" />
    <Avatar kind="unassigned" name="Open role" />
  </div>
);
export const Tints = () => (
  <div className="flex gap-2">
    {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((name) => (
      <Avatar key={name} name={name} />
    ))}
  </div>
);
export const Availability = () => (
  <div className="flex gap-3">
    {(['available', 'busy', 'off'] as const).map((status) => (
      <Avatar key={status} name="Manoj P" status={status} />
    ))}
  </div>
);
export const Teams = () => (
  <div className="grid gap-5">
    <AvatarStack people={people} />
    <AvatarStack people={people.slice(0, 2)} openRoles={['Open assistant role']} />
    <AvatarStack people={[]} openRoles={['Open crew role']} />
    <AvatarStack size={24} people={people} />
  </div>
);
export const Chips = () => {
  const [ids, setIds] = useState(['k', 'a']);
  return (
    <div className="flex flex-wrap gap-2">
      {ids.map((id, i) => (
        <PersonChip
          key={id}
          lead={!i}
          person={people.find((p) => p.id === id)!}
          onRemove={() => setIds(ids.filter((v) => v !== id))}
        />
      ))}
      <PersonChip person={people[3]} />
    </div>
  );
};
export const TeamPicker = () => {
  const [ids, setIds] = useState(['k', 'a']);
  return <PeoplePicker multiple people={people} value={ids} onChange={setIds} />;
};
export function MobilePicker() {
  const url = new URL(window.location.href);
  url.searchParams.set('story', 'ds14-avatar--team-picker');
  url.searchParams.set('mode', 'preview');
  return <iframe title="Mobile team picker" src={url.href}
    style={{ width: 390, maxWidth: '100%', height: 780, border: 0 }} />;
}
export const CustomerRows = () => (
  <div className="grid gap-3">
    {['Priya & Arun', 'Kavya S'].map((name, i) => (
      <div key={name} className="flex items-center gap-3">
        <Avatar
          kind={i ? 'person' : 'couple'}
          name={i ? name : 'Priya Raman'}
          secondName="Arun Kumar"
          visibleName
          customer
        />
        <div className="grow">
          <strong>{name}</strong>
          <small className="block">{i ? 'Maternity · 7 Dec' : 'Customer since Oct 2026 · 2 bookings'}</small>
        </div>
        <StatusBadge tone={i ? 'warning' : 'success'}>{i ? 'Due' : 'Paid'}</StatusBadge>
      </div>
    ))}
  </div>
);
const Profile = () => (
  <article className="grid w-[300px] gap-3 rounded-[var(--r-popup)] bg-white p-4 shadow-[var(--shadow-3)]">
    <header className="flex items-center gap-3">
      <Avatar name="Karthik Raja" size={52} visibleName status="busy" />
      <div>
        <strong>Karthik Raja</strong>
        <small className="block">Lead photographer · since 2021</small>
      </div>
    </header>
    <p>On a shoot now · Priya &amp; Arun, until 9 pm</p>
    <p>Next free · Tue, 17 Feb</p>
    <p>+91 98400 11223</p>
    <footer className="flex justify-between">
      <a href="tel:+919840011223">Call</a>
      <a href="https://wa.me/919840011223">WhatsApp</a>
    </footer>
  </article>
);
export const PersonCard = () => {
  const [hover, setHover] = useState(false),
    [sheet, setSheet] = useState(false);
  return (
    <div
      className="inline-flex flex-col items-start gap-2"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <button
        type="button"
        aria-label="View Karthik Raja"
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        onClick={() => setSheet(true)}
      >
        <Avatar name="Karthik Raja" status="busy" visibleName />
      </button>
      {hover && !sheet && <Profile />}
      <Dialog
        open={sheet}
        onClose={setSheet}
        className="admin-theme fixed inset-0 z-50 grid place-items-center bg-black/30"
      >
        <DialogPanel>
          <DialogTitle className="sr-only">Karthik Raja</DialogTitle>
          <Profile />
          <button type="button" onClick={() => setSheet(false)}>
            Close
          </button>
        </DialogPanel>
      </Dialog>
    </div>
  );
};
export const Assignee = () => {
  const [value, setValue] = useState('k');
  return (
    <RadioMenu
      label="Change assignee"
      trigger="Change assignee"
      title="Assign to"
      options={people.map((p) => ({ id: p.id, label: p.name }))}
      value={value}
      onChange={setValue}
    />
  );
};
export const Lookup = () => {
  const [q, setQ] = useState('');
  return (
    <SearchCombobox
      label="Search people"
      value={q}
      onChange={setQ}
      results={people.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))}
      resultKey={(p) => p.id}
      renderResult={(p) => p.name}
      onPick={(p) => setQ(p.name)}
    />
  );
};
