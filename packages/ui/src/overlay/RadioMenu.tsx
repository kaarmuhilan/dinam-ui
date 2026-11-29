/** @jsxRuntime automatic */
import { forwardRef, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { Check } from 'lucide-react';
import './menu.css';

const RadioButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function RadioButton(props, ref) {
    return <button {...props} type="button" ref={ref} role="menuitemradio" />;
  },
);
export function RadioMenu({
  label,
  trigger,
  triggerClassName,
  title,
  options,
  value,
  onChange,
  disabled,
  errorText = 'Could not save selection',
}: {
  label: string;
  trigger: ReactNode;
  triggerClassName?: string;
  title: string;
  value: string;
  disabled?: boolean;
  options: { id: string; label: string; description?: string; icon?: ReactNode }[];
  onChange: (id: string) => Promise<void> | void;
  errorText?: string;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const locked = useRef(false);
  return (
    <Menu>
      {({ close }) => (
        <>
          <MenuButton
            aria-label={label}
            className={triggerClassName}
            disabled={disabled || busy}
            onClick={() => setError('')}
          >
            {trigger}
          </MenuButton>
          <MenuItems
            anchor={{ to: 'bottom end', gap: 6, padding: 8 }}
            modal={false}
            aria-label={title}
            aria-busy={busy}
            onKeyDownCapture={(event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return;
              const id = event.currentTarget.getAttribute('aria-activedescendant');
              if (!id) return;
              event.preventDefault();
              event.stopPropagation();
              document.getElementById(id)?.click();
            }}
            className="admin-theme ui-menu"
          >
            <strong className="ui-radio-title">{title}</strong>
            {options.map((option) => (
              <MenuItem
                key={option.id}
                disabled={busy}
                as={RadioButton}
                aria-checked={option.id === value}
                className="ui-menu-item"
                onClick={async (event) => {
                  event.preventDefault();
                  if (locked.current) return;
                  if (option.id === value) {
                    close();
                    return;
                  }
                  locked.current = true;
                  setBusy(true);
                  setError('');
                  try {
                    await onChange(option.id);
                    close();
                  } catch (cause) {
                    setError(cause instanceof Error ? cause.message : errorText);
                  } finally {
                    locked.current = false;
                    setBusy(false);
                  }
                }}
              >
                {option.icon}
                <span>
                  {option.label}
                  {option.description && <small className="ui-radio-description">{option.description}</small>}
                </span>
                {option.id === value && <Check className="ml-auto" aria-hidden size={16} />}
              </MenuItem>
            ))}
            {error && <p role="alert">{error}</p>}
          </MenuItems>
        </>
      )}
    </Menu>
  );
}
