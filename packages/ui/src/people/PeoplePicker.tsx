/** @jsxRuntime automatic */
import { useRef, useState } from 'react';
import { Dialog, DialogPanel, Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { Check, Plus, Search } from 'lucide-react';
import { useMobilePicker } from '../lib/useMobilePicker';
import { Avatar, PersonChip, type Person } from './Avatar';

export function PeoplePicker({
  value,
  onChange,
  people,
  label = 'Add person',
  searchLabel = 'Search people',
  emptyText = 'No matching people.',
  doneLabel = 'Done',
  leadLabel = 'Lead',
  disabled,
  maxSelected,
  multiple = true,
}: {
  maxSelected?: number;
  multiple?: boolean;
  value: string[];
  onChange: (ids: string[]) => void;
  people: Person[];
  label?: string;
  searchLabel?: string;
  emptyText?: string;
  doneLabel?: string;
  leadLabel?: string;
  disabled?: boolean;
}) {
  const [search, setSearch] = useState('');
  const mobile = useMobilePicker();
  const [sheet, setSheet] = useState(false);
  const dragged = useRef<string>();
  function move(id: string, target: number) {
    if (target < 0 || target >= value.length) return;
    const next = value.filter((key) => key !== id);
    next.splice(target, 0, id);
    onChange(next);
  }
  const remove = (id: string) => onChange(value.filter((v) => v !== id));
  const matches = people
    .filter((p) => (p.name + ' ' + (p.role || '')).toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => Number(!!a.busy) - Number(!!b.busy));
  const chips = value.map((id, index) => {
    const person = people.find((p) => p.id === id);
    if (!person) return null;
    return (
      <span
        key={id}
        draggable={!disabled && !mobile}
        tabIndex={!disabled && !mobile ? 0 : undefined}
        aria-label={person.name}
        aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight"
        onDragStart={() => {
          dragged.current = id;
        }}
        onDragEnd={() => {
          dragged.current = undefined;
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (dragged.current) move(dragged.current, index);
        }}
        onKeyDown={(event) => {
          if (disabled || !event.altKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          move(id, index + (event.key === 'ArrowLeft' ? -1 : 1));
        }}
      >
        <PersonChip
          person={person}
          lead={!index}
          leadLabel={leadLabel}
          onRemove={disabled ? undefined : () => remove(id)}
        />
      </span>
    );
  });
  const content = (close: () => void) => (
    <>
      <label className="ui-people-search">
        <Search size={16} />
        <input
          aria-label={searchLabel}
          value={search}
          placeholder={searchLabel}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>
      <div className="ui-people-options">
        {matches.map((person) => {
          const checked = value.includes(person.id);
          return (
            <button
              className="ui-people-option"
              type="button"
              role="checkbox"
              aria-checked={checked}
              key={person.id}
              disabled={
                !!person.busy || (!checked && maxSelected !== undefined && value.length >= maxSelected)
              }
              onClick={() =>
                checked ? remove(person.id) : onChange(multiple ? [...value, person.id] : [person.id])
              }
            >
              <Avatar
                name={person.name}
                size={mobile ? 40 : 32}
                status={person.busy ? 'busy' : 'available'}
                visibleName
              />
              <span>
                <b>{person.name}</b>
                <small>{person.busy || person.role}</small>
              </span>
              <i aria-hidden>{checked && <Check size={14} />}</i>
            </button>
          );
        })}
        {!matches.length && <p role="status">{emptyText}</p>}
      </div>
      <button className="ui-picker-done" type="button" onClick={() => close()}>
        {doneLabel}
      </button>
    </>
  );
  const trigger = (
    <>
      <Plus size={18} />
      {label}
    </>
  );
  if (mobile)
    return (
      <div className="ui-people-picker">
        {chips}
        <button
          type="button"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={sheet}
          className="ui-add-person"
          onClick={() => {
            setSearch('');
            setSheet(true);
          }}
        >
          {trigger}
        </button>
        <Dialog open={sheet} onClose={setSheet} aria-label={label} className="admin-theme ui-people-sheet">
          <DialogPanel className="ui-people-panel">{content(() => setSheet(false))}</DialogPanel>
        </Dialog>
      </div>
    );
  return (
    <Popover className="ui-people-picker">
      {({ close }) => (
        <>
          {chips}
          <PopoverButton
            type="button"
            disabled={disabled}
            className="ui-add-person"
            onClick={() => setSearch('')}
          >
            {trigger}
          </PopoverButton>
          <PopoverPanel
            role="dialog"
            aria-label={label}
            focus
            anchor={{ to: 'bottom start', gap: 6, padding: 8 }}
            className="admin-theme ui-people-panel"
          >
            {content(close)}
          </PopoverPanel>
        </>
      )}
    </Popover>
  );
}
