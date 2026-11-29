/** @jsxRuntime automatic */
import { useRef, useState, type ReactNode, type AriaAttributes } from 'react';
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from '@headlessui/react';
import { Check, ChevronsUpDown } from 'lucide-react';

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
  meta?: string;
  tint?: string;
};

type SelectProps = AriaAttributes & {
  value: string;
  onChange: (value: string) => void;
  options: readonly SelectOption[];
  id?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  compact?: boolean;
  searchable?: boolean;
  triggerLabel?: ReactNode;
  placeholder?: string;
  'data-wizard-autofocus'?: boolean;
};

/** Shared single select, styled after the Tailwind UI listbox. */
export function Select({
  value,
  onChange,
  options,
  id,
  name,
  disabled = false,
  required = false,
  compact = false,
  searchable = options.length >= 10,
  triggerLabel,
  className = '',
  placeholder = 'Select an option',
  ...buttonProps
}: SelectProps) {
  const [search, setSearch] = useState('');
  const rich = options.some((option) => option.icon || option.meta);
  const visible = options.filter((option) =>
    option.label.toLowerCase().includes(search.toLowerCase()),
  );
  const buttonRef = useRef<HTMLButtonElement>(null);
  const selected = options.find((option) => option.value === value);

  return (
    <Listbox value={value} onChange={onChange} disabled={disabled} name={name}>
      <ListboxButton
        {...buttonProps}
        ref={buttonRef}
        onClick={() => setSearch('')}
        id={id}
        aria-required={required || undefined}
        className={`grid ${compact ? 'min-h-10 py-1.5 text-[13px]' : 'min-h-11 py-2 text-sm'} w-full cursor-default grid-cols-1 rounded-md bg-[rgb(var(--admin-elevated))] pl-3 pr-2 text-left font-normal text-[rgb(var(--admin-text))] shadow-sm outline outline-1 -outline-offset-1 outline-gray-300 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brand-600,rgb(var(--admin-primary)))] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 aria-[invalid=true]:outline-red-500 ${className}`}
      >
        <span className="col-start-1 row-start-1 flex items-center gap-2 truncate pr-6">
          {selected?.icon && (
            <span style={{ color: selected.tint }}>{selected.icon}</span>
          )}
          {triggerLabel ?? selected?.label ?? placeholder}
          {!triggerLabel && selected?.meta && (
            <small className="ml-auto text-xs text-[rgb(var(--admin-text-muted))]">
              {selected.meta}
            </small>
          )}
        </span>
        <ChevronsUpDown
          aria-hidden="true"
          className="col-start-1 row-start-1 size-4 self-center justify-self-end text-[rgb(var(--admin-text-muted))]"
        />
      </ListboxButton>
      {required && (
        <select
          aria-hidden="true"
          tabIndex={-1}
          className="sr-only"
          required
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onInvalid={(event) => {
            event.preventDefault();
            buttonRef.current?.focus();
          }}
        >
          <option value="" />
          {options
            .filter((option) => option.value !== '')
            .map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
        </select>
      )}
      {/* The portal can be outside .admin-theme; admin aliases reference the same brand tokens. */}
      <ListboxOptions
        anchor={{ to: 'bottom start', gap: 4, padding: 8 }}
        modal={false}
        transition
        className={`z-[100] ${triggerLabel ? 'min-w-56' : ''} ${compact ? '[--anchor-max-height:12rem] text-[13px]' : 'text-sm'} max-h-60 w-[var(--button-width)] overflow-auto overscroll-contain rounded-md bg-[rgb(var(--admin-elevated))] py-1 text-[rgb(var(--admin-text))] shadow-lg outline outline-1 outline-black/5 [color-scheme:light] focus:outline-none data-[closed]:data-[leave]:opacity-0 data-[leave]:transition data-[leave]:duration-100 data-[leave]:ease-in`}
      >
        {searchable && (
          <div className="sticky top-0 z-10 bg-[rgb(var(--admin-elevated))] p-2">
            <input
              aria-label="Search options"
              className="w-full rounded-lg border border-[rgb(var(--admin-control-border))] px-3 py-2 text-sm"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (
                  !['Escape', 'Tab', 'ArrowDown', 'ArrowUp'].includes(event.key)
                )
                  event.stopPropagation();
              }}
            />
          </div>
        )}
        {!visible.length && (
          <p className="px-3 py-2 text-sm text-[rgb(var(--admin-text-muted))]">No results</p>
        )}
        {visible.map((option) => (
          <ListboxOption
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className={`group relative ${compact ? 'min-h-8 py-1.5 max-sm:min-h-10' : 'min-h-11 py-2.5'} cursor-default select-none pl-8 pr-4 data-[disabled]:text-gray-400 data-[focus]:bg-[#F2F5F5] data-[selected]:text-[var(--brand-700,rgb(var(--admin-primary-hover)))] data-[selected]:font-semibold data-[focus]:outline-none`}
          >
            <span
              className={
                'flex items-center gap-2 truncate font-normal group-data-[selected]:font-semibold' +
                (rich ? ' min-h-6' : '')
              }
            >
              {option.icon && (
                <span style={{ color: option.tint }}>{option.icon}</span>
              )}
              {option.label}
              {option.meta && (
                <small className="ml-auto text-xs opacity-70">
                  {option.meta}
                </small>
              )}
            </span>
            <span className="absolute inset-y-0 left-0 hidden items-center pl-1.5 text-[var(--brand-600,rgb(var(--admin-primary)))] group-data-[selected]:flex">
              <Check
                aria-hidden="true"
                className={compact ? 'size-4' : 'size-5'}
              />
            </span>
          </ListboxOption>
        ))}
      </ListboxOptions>
    </Listbox>
  );
}
