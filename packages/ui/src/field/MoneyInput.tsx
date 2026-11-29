/** @jsxRuntime automatic */
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Field } from './Field';
import { formatMoney, groupMoneyDraft, parseMoney } from '../lib/money';
import { numberWords } from '../lib/numberWords';
import './numeric-fields.css';

type Props = {
  id?: string;
  label: ReactNode;
  value: number | null;
  onChange: (value: number | null, valid: boolean, text: string) => void;
  size?: 'md' | 'lg';
  min?: number;
  max?: number;
  maxMessage?: string;
  presets?: number[];
  words?: boolean;
  allowPercent?: { of: number };
  readOnly?: boolean;
  masked?: boolean;
  onReveal?: () => void;
  disabled?: boolean;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  ariaLabel?: string;
};
export function MoneyInput({
  id: suppliedId,
  label,
  value,
  onChange,
  size = 'md',
  min,
  max,
  maxMessage,
  presets = [],
  words,
  allowPercent,
  readOnly,
  masked,
  onReveal,
  disabled,
  required,
  hint,
  error,
  ariaLabel,
}: Props) {
  const uid = useId(),
    id = suppliedId ?? uid;
  const ref = useRef<HTMLInputElement>(null);
  const selection = useRef<number | null>(null);
  const [percent, setPercent] = useState(false);
  const [draft, setDraft] = useState<{
    raw: number | null;
    text: string;
  } | null>(null);
  const isPercent = percent && !!allowPercent;
  const display =
    isPercent && value !== null && allowPercent.of
      ? formatMoney((value * 100) / allowPercent.of)
      : formatMoney(value);
  const matchesValue =
    draft && (Object.is(draft.raw, Number.isNaN(value) ? null : value) || (draft.text === '' && value === 0));
  const text = matchesValue ? draft.text : display;
  const parsed = parseMoney(text);
  const badDraft = !!text && parsed === null;
  const over = max !== undefined && value !== null && value > max;
  const message =
    error ||
    (min !== undefined && value !== null && value < min && 'Minimum amount is ₹' + formatMoney(min)) ||
    (over && (maxMessage || 'Amount exceeds ₹' + formatMoney(max))) ||
    (isPercent && parsed !== null && parsed > 100 && 'Enter up to 100%');
  const help = badDraft ? (
    'Use digits, k or L, for example 85k or 1.5L.'
  ) : words && value !== null && value >= 1000 ? (
    <span className="ui-number-words">{numberWords(value)}</span>
  ) : (
    hint
  );
  useLayoutEffect(() => {
    ref.current?.setCustomValidity(badDraft ? 'Enter a valid amount.' : message || '');
    if (selection.current !== null) ref.current?.setSelectionRange(selection.current, selection.current);
    selection.current = null;
  });
  function choose(amount: number) {
    setDraft(null);
    onChange(amount, true, String(amount));
  }
  return (
    <Field htmlFor={id} label={label} hint={masked ? undefined : help} error={masked ? undefined : message}>
      <div
        className={'ui-number-box ui-number-' + size}
        data-readonly={readOnly || masked}
        data-invalid={!!message}
      >
        <span className="ui-number-prefix" aria-hidden>
          {isPercent ? '%' : '₹'}
        </span>
        <input
          className="ui-number-input"
          id={id}
          ref={ref}
          aria-label={ariaLabel}
          aria-invalid={!!message || undefined}
          aria-describedby={!masked && (message || help) ? id + '-description' : undefined}
          inputMode="decimal"
          autoComplete="off"
          value={masked ? '••••••' : text}
          disabled={disabled}
          required={required}
          readOnly={readOnly || masked}
          onChange={(event) => {
            const input = event.currentTarget,
              raw = input.value;
            const before = raw.slice(0, input.selectionStart ?? raw.length).replace(/[,₹\s]/g, '').length;
            const formatted = groupMoneyDraft(raw);
            let offset = 0,
              seen = 0;
            while (offset < formatted.length && seen < before)
              if (!/[,₹\s]/.test(formatted[offset++])) seen++;
            selection.current = offset;
            const amount = parseMoney(raw);
            const next = isPercent && amount !== null ? Math.round(allowPercent.of * amount) / 100 : amount;
            setDraft({ text: formatted, raw: next });
            onChange(next, !raw.trim() || next !== null, raw);
          }}
          onBlur={() => {
            if (!badDraft) setDraft(null);
          }}
        />
        {masked && onReveal && (
          <button type="button" onClick={onReveal}>
            Show
          </button>
        )}
        {allowPercent &&
          !masked &&
          !readOnly &&
          [false, true].map((mode) => (
            <button
              type="button"
              key={String(mode)}
              disabled={disabled || (mode && allowPercent.of <= 0)}
              aria-pressed={mode === isPercent}
              onClick={() => {
                setPercent(mode);
                setDraft(null);
              }}
            >
              {mode ? '%' : '₹'}
            </button>
          ))}
      </div>
      {!masked && !readOnly && (presets.length > 0 || over) && (
        <div className="ui-number-chips">
          {over && (
            <button type="button" disabled={disabled} onClick={() => choose(max!)}>
              Full balance ₹{formatMoney(max!)}
            </button>
          )}
          {presets.map((amount) => (
            <button key={amount} type="button" disabled={disabled} onClick={() => choose(amount)}>
              ₹{formatMoney(amount)}
            </button>
          ))}
        </div>
      )}
    </Field>
  );
}
