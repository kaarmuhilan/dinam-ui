/** @jsxRuntime automatic */
import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import './stepper.css';

export type Step = {
  label: string;
  description?: ReactNode;
  done?: boolean;
  optional?: boolean;
  action?: ReactNode;
  onSkip?: () => void;
};
export type StepperProps = {
  steps: Step[];
  current: number;
  variant?: 'wizard' | 'checklist' | 'tracker' | 'compact';
  label?: string;
  onStepClick?: (index: number) => void;
  errors?: Record<number, string>;
  compactStyle?: 'segments' | 'dots' | 'text';
  tone?: 'normal' | 'waiting' | 'delayed';
  optionalLabel?: string;
  skipLabel?: string;
  nextLabel?: string;
  stepLabel?: string;
};
export function Stepper({
  steps,
  current,
  variant = 'wizard',
  label = 'Progress',
  onStepClick,
  errors = {},
  compactStyle = 'segments',
  tone = 'normal',
  optionalLabel = 'Optional',
  skipLabel = 'Skip for now',
  nextLabel = 'Next',
  stepLabel = 'Step',
}: StepperProps) {
  if (!steps.length) return null;
  const summary = stepLabel + ' ' + Math.min(current + 1, steps.length) + ' of ' + steps.length;
  const compact = (
    <div className="ui-step-compact" data-style={compactStyle}>
      {compactStyle !== 'text' && (
        <div className="ui-step-segments" aria-hidden>
          {steps.map((s, i) => (
            <i key={s.label} data-state={i < current ? 'done' : i === current ? 'current' : undefined} />
          ))}
        </div>
      )}
      <span aria-current="step">{summary}</span>
      {variant === 'wizard' && steps[current + 1] && (
        <small>
          {nextLabel}: {steps[current + 1].label}
        </small>
      )}
    </div>
  );
  return (
    <div className="ui-stepper" role="group" aria-label={label} data-variant={variant} data-tone={tone}>
      {variant !== 'compact' && (
        <ol>
          {steps.map((s, i) => {
            const now = i === current,
              done = s.done ?? i < current;
            const state = errors[i] ? 'error' : now ? 'current' : done ? 'done' : 'upcoming';
            const content = (
              <>
                <span className="ui-step-point" aria-hidden>
                  {errors[i] ? (
                    '!'
                  ) : done && !now ? (
                    <Check size={15} />
                  ) : variant === 'tracker' ? null : (
                    i + 1
                  )}
                </span>
                <span className="ui-step-copy">
                  <strong>{s.label}</strong>
                  {s.optional && <small>{optionalLabel}</small>}
                  {s.description && <small>{s.description}</small>}
                  {errors[i] && <small role="alert">{errors[i]}</small>}
                </span>
              </>
            );
            return (
              <li
                key={s.label}
                data-state={state}
                aria-current={now && variant !== 'wizard' ? 'step' : undefined}
              >
                {variant === 'wizard' ? (
                  <button
                    type="button"
                    disabled={!onStepClick || !done || now}
                    onClick={() => onStepClick?.(i)}
                    aria-current={now ? 'step' : undefined}
                  >
                    {content}
                  </button>
                ) : (
                  <div>{content}</div>
                )}
                {variant === 'checklist' && (
                  <div className="ui-step-actions">
                    {s.action}
                    {s.onSkip && (
                      <button type="button" onClick={s.onSkip}>
                        {skipLabel}
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {(variant === 'compact' || variant === 'wizard') && compact}
    </div>
  );
}
