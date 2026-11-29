/** @jsxRuntime automatic */
import { useId, useState } from 'react';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { useMobilePicker } from '../lib/useMobilePicker';
import { Check } from 'lucide-react';
import { Field } from './Field';
import { Select } from '../select/Select';
import { Switch } from '../choice/Switch';
import { COUNTRIES, nationalDigits, normalizePhone, type PhoneCountry } from '../lib/phone';
import './numeric-fields.css';

type Props = {
  id?: string;
  label: string;
  value: string;
  onChange: (phone: string, national: string) => void;
  defaultCountry?: string;
  countries?: readonly PhoneCountry[];
  error?: string;
  hint?: string;
  required?: boolean;
  'data-wizard-autofocus'?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  onBlur?: () => void;
  duplicate?: { name: string; detail: string; onOpen: () => void };
  whatsapp?: {
    same: boolean;
    onSameChange: (same: boolean) => void;
    value: string;
    onChange: (value: string) => void;
  };
};
export function PhoneInput({
  id: suppliedId,
  label,
  value,
  onChange,
  defaultCountry = 'IN',
  countries = COUNTRIES,
  error,
  hint,
  required,
  disabled,
  readOnly,
  autoFocus,
  onBlur,
  duplicate,
  whatsapp,
  ...inputProps
}: Props) {
  const uid = useId(),
    id = suppliedId ?? uid;
  const [code, setCode] = useState(defaultCountry);
  const country =
    countries.find((option) => value.startsWith('+' + option.dial)) ??
    countries.find((option) => option.code === code) ??
    countries[0];
  const [draft, setDraft] = useState<{ value: string; digits: string } | null>(null);
  const digits = draft?.value === value ? draft.digits : nationalDigits(value, country);
  const mobile = useMobilePicker();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const remaining = country.length - digits.length;
  const badStart = country.code === 'IN' && !!digits && !/^[6-9]/.test(digits);
  const problem =
    error || (badStart ? 'Indian mobiles start with 6–9' : remaining < 0 ? 'Too many digits' : '');
  const complete = !!normalizePhone(digits, country) && !problem;
  const help = digits && remaining > 0 ? remaining + ' more digit' + (remaining === 1 ? '' : 's') : hint ?? (complete ? '+' + country.dial + ' ' + digits : undefined);
  function change(input: string, nextCountry: PhoneCountry) {
    const nextDigits = nationalDigits(input, nextCountry),
      next = normalizePhone(input, nextCountry);
    setCode(nextCountry.code);
    setDraft({ value: next, digits: nextDigits });
    onChange(next, nextDigits);
  }
  return (
    <>
      <Field htmlFor={id} label={label} hint={help} error={problem}>
        <div className="ui-number-box" data-readonly={readOnly} data-valid={complete} data-invalid={!!problem}>
          {countries.length === 1 || readOnly ? (
            <span className="ui-number-prefix">
              {country.flag} +{country.dial}
            </span>
          ) : mobile ? (
            <button
              type="button"
              disabled={disabled}
              aria-label="Country calling code"
              aria-haspopup="dialog"
              onClick={() => {
                setSearch('');
                setPickerOpen(true);
              }}
            >
              {country.flag} +{country.dial}
            </button>
          ) : (
            <Select
              searchable
              className="ui-phone-country"
              triggerLabel={'+' + country.dial}
              aria-label="Country calling code"
              disabled={disabled}
              value={country.code}
              onChange={(selected) => change(digits, countries.find((option) => option.code === selected)!)}
              options={countries.map((option) => ({
                value: option.code,
                label: option.name,
                icon: option.flag,
                meta: '+' + option.dial,
              }))}
              compact
            />
          )}
          <input
            className="ui-number-input"
            {...inputProps}
            id={id}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            autoFocus={autoFocus}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            aria-invalid={!!problem || undefined}
            aria-describedby={problem || help ? id + '-description' : undefined}
            value={
              country.code === 'IN' && digits.length > 5 ? digits.slice(0, 5) + ' ' + digits.slice(5) : digits
            }
            onBlur={onBlur}
            onChange={(event) => {
              const text = event.target.value.trim();
              change(
                text,
                (text.startsWith('+') && countries.find((option) => text.startsWith('+' + option.dial))) ||
                  country,
              );
            }}
            ref={(node) =>
              node?.setCustomValidity(
                digits && !normalizePhone(digits, country) ? problem || 'Enter a complete phone number' : '',
              )
            }
          />
          {complete && <Check className="ui-phone-valid" size={16} aria-label="Valid phone number" />}
        </div>
        {duplicate && (
          <div className="ui-phone-match">
            <span>
              {duplicate.name} · {duplicate.detail}
            </span>
            <button type="button" onClick={duplicate.onOpen}>
              Open
            </button>
          </div>
        )}
      </Field>
      {mobile && pickerOpen && (
        <Dialog open onClose={() => setPickerOpen(false)} className="admin-theme ui-phone-sheet">
          <DialogPanel className="ui-phone-panel">
            <DialogTitle>Country calling code</DialogTitle>
            <input
              type="search"
              autoFocus
              aria-label="Search country"
              placeholder="Search country"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {countries
              .filter((option) =>
                (option.name + ' +' + option.dial).toLowerCase().includes(search.toLowerCase()),
              )
              .map((option) => (
                <button
                  type="button"
                  key={option.code}
                  aria-pressed={option.code === country.code}
                  onClick={() => {
                    change(digits, option);
                    setPickerOpen(false);
                  }}
                >
                  {option.flag} {option.name} +{option.dial}
                </button>
              ))}
            <button type="button" onClick={() => setPickerOpen(false)}>
              Close
            </button>
          </DialogPanel>
        </Dialog>
      )}
      {whatsapp && (
        <>
          <Switch
            className="ui-phone-switch"
            label="Same number on WhatsApp"
            checked={whatsapp.same}
            onChange={whatsapp.onSameChange}
            disabled={disabled || readOnly}
          />
          {!whatsapp.same && (
            <PhoneInput
              label="WhatsApp number"
              value={whatsapp.value}
              onChange={whatsapp.onChange}
              countries={countries}
              defaultCountry={country.code}
              disabled={disabled}
              readOnly={readOnly}
            />
          )}
        </>
      )}
    </>
  );
}
