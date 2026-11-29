/** @jsxRuntime automatic */
import { useState } from 'react';
import { Button, Stepper } from '../index';
export default { title: 'DS12 Stepper' };
const steps = ['Customer', 'Event', 'Package', 'Payment', 'Review'].map((label, i) => ({
  label,
  description: ['Priya Raman', 'Date & place', 'What’s included', 'Advance', 'Check & create'][i],
}));
export const Wizard = () => {
  const [n, set] = useState(0),
    [fixed, fix] = useState(false),
    [error, fail] = useState(false);
  return (
    <>
      <Stepper
        steps={steps}
        current={n}
        errors={error ? { 1: 'Pick a date to continue.' } : {}}
        onStepClick={(i) => {
          set(i);
          fail(false);
        }}
      />
      <section className="p-4">
        <h3>{steps[n].label}</h3>
        {n === 1 && (
          <label>
            <input type="checkbox" checked={fixed} onChange={(e) => fix(e.target.checked)} />
            Date is fixed
          </label>
        )}
      </section>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          disabled={!n}
          onClick={() => {
            set(n - 1);
            fail(false);
          }}
        >
          Back
        </Button>
        <Button
          onClick={() => {
            if (n === 1 && !fixed) {
              fail(true);
              return;
            }
            fail(false);
            set(n === 4 ? 0 : n + 1);
          }}
        >
          {n === 4 ? 'Create booking' : 'Continue'}
        </Button>
      </div>
    </>
  );
};
export const ValidationError = () => (
  <Stepper steps={steps} current={1} errors={{ 1: 'Pick a date to continue.' }} />
);
export const Checklist = () => {
  const [skip, set] = useState(false);
  return (
    <Stepper
      variant="checklist"
      current={skip ? 3 : 2}
      steps={[
        { label: 'Studio details', description: 'Name, logo and address', done: true },
        { label: 'Services & packages', description: '3 services · 7 packages', done: true },
        {
          label: 'Invite your team',
          description: 'Photographers and editors get their own login.',
          done: false,
          action: <button onClick={() => set(true)}>Invite people</button>,
          onSkip: () => set(true),
        },
        { label: 'Payment terms' },
        { label: 'Connect WhatsApp', optional: true },
      ]}
    />
  );
};
const stages = ['Shoot', 'Editing', 'Client selection', 'Album design', 'Print & deliver'];
export const Trackers = () => (
  <div className="grid gap-8">
    {(['normal', 'waiting', 'delayed'] as const).map((tone) => (
      <Stepper
        key={tone}
        variant="tracker"
        steps={stages.map((label, i) => ({
          label,
          description:
            i === 2
              ? {
                  normal: '86 of 300 picked',
                  waiting: 'Waiting 9 days',
                  delayed: 'Delayed · promised 14 Feb',
                }[tone]
              : undefined,
        }))}
        current={2}
        tone={tone}
      />
    ))}
  </div>
);
export const Compact = () => (
  <div className="grid gap-4">
    {(['segments', 'dots', 'text'] as const).map((mode) => (
      <Stepper key={mode} variant="compact" compactStyle={mode} steps={steps} current={2} />
    ))}
  </div>
);
export function Mobile() {
  const u = new URL(window.location.href);
  u.searchParams.set('story', 'ds12-stepper--wizard');
  u.searchParams.set('mode', 'preview');
  return <iframe title="Mobile wizard" width="390" height="640" src={u.href} />;
}
