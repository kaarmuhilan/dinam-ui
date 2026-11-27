import { mount, click, key } from './dom';
import { act, useState } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Chip, ChipGroup, OptionCard, OptionCardGroup, Segmented, Switch } from '../src';

test('option radio arrows select, skip disabled cards, wrap and keep one tab stop', async () => {
  function Harness() { const [value, setValue] = useState('a'); return <OptionCardGroup label="Action" value={value} onChange={setValue}><OptionCard value="a" title="Move" /><OptionCard value="b" title="Disabled" disabled /><OptionCard value="c" title="Hide" /></OptionCardGroup>; }
  const view = await mount(<Harness />);
  try {
    const cards = view.container.querySelectorAll<HTMLButtonElement>('[role=radio]');
    await act(async () => cards[0].focus()); await key(cards[0], 'ArrowRight');
    assert.equal(document.activeElement, cards[2]); assert.equal(cards[2].getAttribute('aria-checked'), 'true');
    assert.equal([...cards].filter(card => card.tabIndex === 0).length, 1);
    await key(cards[2], 'ArrowDown'); assert.equal(document.activeElement, cards[0]);
    await key(cards[0], 'ArrowLeft'); assert.equal(document.activeElement, cards[2]);
    assert.equal(cards[1].tabIndex, -1);
  } finally { await view.unmount(); }
});
test('unselected group gives the first enabled card a tab stop; checkbox toggles with Space and Enter', async () => {
  function Harness() { const [checked, setChecked] = useState(false); return <><OptionCardGroup label="New action" value="" onChange={() => {}}><OptionCard disabled value="a" title="Disabled" /><OptionCard value="b" title="Enabled" /></OptionCardGroup><OptionCard as="checkbox" checked={checked} onChange={setChecked} title="Draft" /></>; }
  const view = await mount(<Harness />);
  try {
    assert.equal(view.container.querySelectorAll<HTMLButtonElement>('[role=radio]')[1].tabIndex, 0);
    const card = view.container.querySelector('[role=checkbox]')!;
    await key(card, ' '); assert.equal(card.getAttribute('aria-checked'), 'true');
    await key(card, 'Enter'); assert.equal(card.getAttribute('aria-checked'), 'false');
  } finally { await view.unmount(); }
});
test('segmented arrows change selection and wrap', async () => {
  function Harness() { const [value, setValue] = useState('a'); return <Segmented label="Where" value={value} onChange={setValue} options={[{ value: 'a', label: 'Any' }, { value: 'b', label: 'Studio' }]} />; }
  const view = await mount(<Harness />);
  try { const options = view.container.querySelectorAll<HTMLButtonElement>('[role=radio]'); await act(async () => options[0].focus()); await key(options[0], 'ArrowLeft'); assert.equal(options[1].getAttribute('aria-checked'), 'true'); await key(options[1], 'ArrowRight'); assert.equal(options[0].getAttribute('aria-checked'), 'true'); } finally { await view.unmount(); }
});
test('chip exposes pressed state, count and labelled group', async () => {
  function Harness() { const [pressed, setPressed] = useState(false); return <ChipGroup label="Filter services"><Chip count={0} pressed={pressed} onClick={() => setPressed(!pressed)}>All</Chip></ChipGroup>; }
  const view = await mount(<Harness />);
  try { const button = view.container.querySelector('button')!; assert.equal(button.getAttribute('aria-pressed'), 'false'); assert.match(button.textContent!, /All0/); await click(button); assert.equal(button.getAttribute('aria-pressed'), 'true'); assert.equal(view.container.querySelector('[role=group]')!.getAttribute('aria-label'), 'Filter services'); } finally { await view.unmount(); }
});
test('switch links its label/description, toggles on click and Space, and honours disabled', async () => {
  function Harness() { const [checked, setChecked] = useState(false); return <><Switch checked={checked} onChange={setChecked} label="Visible" description="Customers can find it" /><Switch checked={false} onChange={() => { throw Error('disabled toggled'); }} label="Disabled" disabled /></>; }
  const view = await mount(<Harness />);
  try {
    const buttons = view.container.querySelectorAll<HTMLButtonElement>('[role=switch]');
    assert.equal(document.getElementById(buttons[0].getAttribute('aria-labelledby')!)?.textContent, 'Visible');
    assert.equal(document.getElementById(buttons[0].getAttribute('aria-describedby')!)?.textContent, 'Customers can find it');
    assert.equal(view.container.querySelector('label')!.htmlFor, buttons[0].id);
    await click(buttons[0]); assert.equal(buttons[0].getAttribute('aria-checked'), 'true');
    await key(buttons[0], ' '); assert.equal(buttons[0].getAttribute('aria-checked'), 'false');
    await click(buttons[1]); await key(buttons[1], ' '); assert.equal(buttons[1].getAttribute('aria-checked'), 'false');
  } finally { await view.unmount(); }
});
