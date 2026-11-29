/** @jsxRuntime automatic */
import { Plus, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { avatarInitials, avatarStyle } from '../lib/tint';
import { Tooltip } from '../overlay/Tooltip';
import './people.css';

export type Person = { id: string; name: string; role?: string; busy?: string };
type AvatarProps = {
  name: string;
  size?: number;
  kind?: 'person' | 'couple' | 'studio' | 'unassigned';
  secondName?: string;
  status?: 'available' | 'busy' | 'off';
  customer?: boolean;
  visibleName?: boolean;
};
export function Avatar({
  name,
  size = 40,
  kind = 'person',
  secondName,
  status,
  customer,
  visibleName,
}: AvatarProps) {
  const label = [name, kind === 'couple' && secondName, !customer && status].filter(Boolean).join(' · ');
  function face(person: string) {
    return (
      <span className="ui-face" data-kind={kind} style={avatarStyle(person)}>
        {kind === 'unassigned' ? <Plus size="48%" /> : avatarInitials(person)}
        {status && !customer && kind === 'person' && <i className="ui-face-dot" data-status={status} />}
      </span>
    );
  }
  const avatar = (
    <span
      className="ui-avatar"
      style={{ '--face-size': size + 'px' } as CSSProperties}
      role={visibleName ? undefined : 'img'}
      aria-hidden={visibleName || undefined}
      aria-label={visibleName ? undefined : label}
      tabIndex={visibleName ? undefined : 0}
    >
      {face(name)}
      {kind === 'couple' && secondName && face(secondName)}
    </span>
  );
  return visibleName ? avatar : <Tooltip content={label}>{avatar}</Tooltip>;
}
export function AvatarStack({
  people,
  openRoles = [],
  size = 32,
  label = 'Crew',
  maxFaces = 4,
}: {
  people: Person[];
  maxFaces?: number;
  openRoles?: string[];
  size?: number;
  label?: string;
}) {
  const describe = (p: Person) => [p.name, p.role].filter(Boolean).join(' · ');
  const rest = people.slice(maxFaces);
  return (
    <span
      className="ui-avatar-stack"
      data-compact={size === 24 || undefined}
      role="group"
      aria-label={label}
      style={{ '--face-size': size + 'px' } as CSSProperties}
    >
      {people.slice(0, maxFaces).map((p) => (
        <Tooltip key={p.id} content={describe(p)}>
          <span role="img" aria-label={describe(p)} tabIndex={0}>
            <Avatar name={p.name} size={size} visibleName />
          </span>
        </Tooltip>
      ))}
      {rest.length > 0 && (
        <Tooltip content={rest.map(describe).join(', ')}>
          <span className="ui-stack-more" tabIndex={0} aria-label={rest.map(describe).join(', ')}>
            +{rest.length}
          </span>
        </Tooltip>
      )}
      {openRoles.map((role, i) => (
        <Avatar key={role + i} name={role} size={size} kind="unassigned" />
      ))}
    </span>
  );
}
export function PersonChip({
  person,
  lead,
  onRemove,
  leadLabel = 'Lead',
  removeLabel = 'Remove',
}: {
  person: Person;
  lead?: boolean;
  onRemove?: () => void;
  leadLabel?: string;
  removeLabel?: string;
}) {
  return (
    <span className="ui-person-chip" data-lead={lead || undefined} title={person.name}>
      <Avatar name={person.name} size={28} visibleName />
      {person.name.trim().split(/\s+/)[0]}
      <small>{lead ? leadLabel : person.role}</small>
      {onRemove && (
        <button type="button" aria-label={removeLabel + ' ' + person.name} onClick={onRemove}>
          <X size={14} />
        </button>
      )}
    </span>
  );
}
