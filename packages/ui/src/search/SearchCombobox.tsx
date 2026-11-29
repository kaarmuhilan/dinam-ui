/** @jsxRuntime automatic */
import { useId, useState, type ReactNode } from 'react';
import { SearchInput } from './SearchInput';
import './search.css';
export function SearchCombobox<T>({
  label,
  value,
  onChange,
  results,
  renderResult,
  onPick,
  emptyText = 'No results.',
  placeholder,
  loading,
  resultKey,
}: {
  label: string;
  value: string;
  onChange: (text: string) => void;
  results: T[];
  renderResult: (item: T) => ReactNode;
  onPick: (item: T) => void;
  emptyText?: string;
  placeholder?: string;
  loading?: boolean;
  resultKey?: (item: T) => string;
}) {
  const id = useId(),
    [focus, setFocus] = useState(false),
    [active, setActive] = useState(-1);
  const open = focus && !!value.trim() && !loading;
  const pick = (item: T) => {
    setFocus(false);
    setActive(-1);
    onPick(item);
  };
  return (
    <div
      className="ui-combobox"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocus(false);
          setActive(-1);
        }
      }}
    >
      <SearchInput
        label={label}
        value={value}
        placeholder={placeholder}
        loading={loading}
        onChange={(text) => {
          setActive(-1);
          setFocus(true);
          onChange(text);
        }}
        inputProps={{
          role: 'combobox',
          'aria-controls': open ? id : undefined,
          'aria-expanded': open,
          'aria-autocomplete': 'list',
          'aria-activedescendant': open && results[active] !== undefined ? id + active : undefined,
          onFocus: () => setFocus(true),
          onKeyDown: (event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              onChange('');
              setFocus(false);
              setActive(-1);
            }
            if (!value.trim() || !results.length) return;
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              setFocus(true);
              setActive((index) =>
                event.key === 'ArrowDown'
                  ? (index + 1) % results.length
                  : index <= 0
                    ? results.length - 1
                    : index - 1,
              );
            }
            if (open && event.key === 'Enter' && results[active] !== undefined) {
              event.preventDefault();
              pick(results[active]);
            }
          },
        }}
      />
      {open && (
        <div className="ui-combobox-panel">
          <div id={id} role="listbox" aria-label={label}>
            {results.map((item, i) => (
              <div
                key={resultKey?.(item) ?? i}
                id={id + i}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(item)}
              >
                {renderResult(item)}
              </div>
            ))}
          </div>
          {!results.length && <p role="status">{emptyText}</p>}
        </div>
      )}
    </div>
  );
}
