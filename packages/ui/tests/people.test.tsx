import { mount, click, key, settle } from './dom';
import { act, useState } from 'react';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Avatar, AvatarStack, PeoplePicker, RadioMenu, SearchCombobox, avatarStyle } from '../src';

const people = Array.from('ABCDEF', (name, i) => ({
  id: name,
  name,
  busy: i === 4 ? 'On a shoot · Wedding' : undefined,
}));
test('names consistently select one of eight tints, with four crew faces and an overflow description', async () => {
  assert.deepEqual(avatarStyle('Anitha Kumar'), avatarStyle('Anitha Kumar'));
  assert.equal(new Set(Array.from('ABCDEFGH', (name) => avatarStyle(name).background)).size, 8);
  const view = await mount(
    <>
      <AvatarStack people={people} />
      <Avatar name="Customer" customer status="available" />
    </>,
  );
  try {
    assert.equal(view.container.querySelectorAll('.ui-avatar-stack .ui-face').length, 4);
    assert.equal(view.container.querySelector('.ui-stack-more')?.textContent, '+2');
    assert.equal(view.container.querySelector('.ui-stack-more')?.getAttribute('aria-label'), 'E, F');
    assert.equal(view.container.querySelector('.ui-face-dot'), null);
  } finally {
    await view.unmount();
  }
});
test('picker disables busy people, preserves selection order and promotes the next lead', async () => {
  function Example() {
    const [ids, setIds] = useState<string[]>([]);
    return <PeoplePicker multiple value={ids} people={people} onChange={setIds} />;
  }
  const v = await mount(<Example />);
  try {
    await click(v.container.querySelector('button')!);
    await settle();
    const options = [...document.querySelectorAll<HTMLButtonElement>('[role=checkbox]')];
    assert.equal(options[options.length - 1]?.disabled, true);
    assert.match(options[options.length - 1]!.textContent!, /On a shoot · Wedding/);
    await click(options[1]);
    await click(options[0]);
    assert.match(v.container.querySelector('[data-lead]')!.textContent!, /BLead/);
    await click(options[1]);
    assert.match(v.container.querySelector('[data-lead]')!.textContent!, /ALead/);
  } finally {
    await v.unmount();
  }
});
test('lookup exposes the active result, picks on Enter, clears on Escape and closes on blur', async () => {
  let picked = '',
    changed = '';
  const v = await mount(
    <SearchCombobox
      label="Search"
      value="a"
      onChange={(q) => {
        changed = q;
      }}
      results={people}
      resultKey={(p) => p.id}
      renderResult={(p) => p.name}
      onPick={(p) => {
        picked = p.id;
      }}
    />,
  );
  try {
    const input = v.container.querySelector('input')!;
    await act(() => input.focus());
    await key(input, 'ArrowDown');
    await key(input, 'ArrowDown');
    await key(input, 'ArrowUp');
    assert.equal(document.getElementById(input.getAttribute('aria-activedescendant')!)?.textContent, 'A');
    await key(input, 'Enter');
    assert.equal(picked, 'A');
    changed = 'unchanged';
    await key(input, 'Escape');
    assert.equal(changed, '');
    await key(input, 'ArrowDown');
    await act(() => input.blur());
    assert.equal(input.getAttribute('aria-expanded'), 'false');
  } finally {
    await v.unmount();
  }
});
test('radio menu provides keyboard selection and exposes current and saving states', async () => {
  let finish!: () => void,
    saved = '';
  const v = await mount(
    <RadioMenu
      label="Change assignee"
      trigger="Assign"
      title="Assign to"
      value="A"
      options={people.map((p) => ({ id: p.id, label: p.name }))}
      onChange={(id) => {
        saved = id;
        return new Promise<void>((resolve) => {
          finish = resolve;
        });
      }}
    />,
  );
  try {
    await key(v.container.querySelector('button')!, 'ArrowDown');
    await settle();
    const menu = document.querySelector('[role=menu]')!;
    assert.equal(menu.querySelector('[role=menuitemradio][aria-checked=true]')?.textContent, 'A');
    await key(menu, 'ArrowDown');
    await key(menu, 'Enter');
    await settle();
    assert.equal(saved, 'B');
    assert.equal(menu.getAttribute('aria-busy'), 'true');
    await act(() => finish());
    await settle();
    assert.equal(document.querySelector('[role=menu]'), null);
  } finally {
    await v.unmount();
  }
});
