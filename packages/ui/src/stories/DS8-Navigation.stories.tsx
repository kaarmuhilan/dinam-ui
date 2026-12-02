/** @jsxRuntime automatic */
import { useState } from 'react';
import { FileText, Calendar, Home, Inbox, Settings, Plus, Menu } from 'lucide-react';
import { Menu as Popup, MenuItem, NavItem } from '../index';
export default { title: 'DS8 Navigation' };
function Items({
  variant = 'sidebar',
  rail = false,
}: {
  variant?: 'sidebar' | 'settings' | 'mobile';
  rail?: boolean;
}) {
  const [active, set] = useState(0);
  const names =
    variant === 'settings'
      ? ['Studio profile', 'Staff & access', 'Salary']
      : ['Owner home', 'Today', 'Enquiries'];
  return (
    <nav
      aria-label={variant}
      style={{
        width: rail ? 72 : variant === 'mobile' ? 390 : 248,
        display: variant === 'mobile' ? 'flex' : 'grid',
        padding: 8,
        background: variant === 'sidebar' ? '#14201f' : 'white',
        color: variant === 'sidebar' ? 'white' : 'var(--text)',
        borderRadius: variant === 'mobile' ? 24 : 12,
      }}
    >
      {names.map((label, i) => {
        const Icon = [Home, Calendar, Inbox][i];
        return (
          <NavItem
            key={label}
            href={'#' + i}
            variant={variant}
            active={i === active}
            rail={rail}
            label={label}
            icon={<Icon size={18} />}
            count={variant === 'settings' ? 0 : [0, 3, 12][i]}
            hot={i === 2}
            onClick={(e) => {
              e.preventDefault();
              set(i);
            }}
          />
        );
      })}
      {variant === 'mobile' && (
        <>
          <button aria-label="New booking">
            <Plus />
          </button>
          <details>
            <summary>
              <Menu />
              More
            </summary>
            <NavItem href="#settings" label="Settings" icon={<Settings />} />
          </details>
        </>
      )}
    </nav>
  );
}
export const Workspace = () => <Items />;
export const Rail = () => <Items rail />;
export const SettingsMenu = () => <Items variant="settings" />;
export const MobileBar = () => <Items variant="mobile" />;

export function StudioAndAccountMenus() {
  const [studio, setStudio] = useState('Lens & Light'),
    [settings, setSettings] = useState(false),
    [rail, setRail] = useState(false);
  return (
    <div className="grid gap-3" style={{ width: rail ? 72 : 248 }}>
      <Popup
        trigger={
          <button type="button" aria-label="Switch studio">
            {rail ? studio[0] : studio}
          </button>
        }
      >
        {['Lens & Light', 'Glam Studio'].map((name) => (
          <MenuItem key={name} onSelect={() => setStudio(name)}>
            {name}
          </MenuItem>
        ))}
      </Popup>
      <button type="button" onClick={() => setRail(!rail)}>
        {rail ? 'Expand' : 'Collapse'}
      </button>
      <Items variant={settings ? 'settings' : 'sidebar'} rail={rail} />
      <Popup
        trigger={
          <button type="button" aria-label="Account menu">
            {rail ? 'KP' : 'Kaarmuhilan · Owner'}
          </button>
        }
      >
        <MenuItem onSelect={() => setSettings(!settings)}>
          {settings ? 'Back to workspace' : 'Studio settings'}
        </MenuItem>
      </Popup>
    </div>
  );
}

function SoonItem({ rail = false, settings = false }: { rail?: boolean; settings?: boolean }) {
  return <nav aria-label="Coming soon navigation" style={{ width: rail ? 72 : 264, padding: 8, background: settings ? 'white' : '#14201f', borderRadius: 12 }}><NavItem soon href="/quotations" label="Quotations" variant={settings ? 'settings' : 'sidebar'} rail={rail} icon={<FileText size={19} aria-hidden="true" />} /></nav>;
}
export const ComingSoonSidebar = () => <SoonItem />;
export const ComingSoonRail = () => <SoonItem rail />;
export const ComingSoonSettings = () => <SoonItem settings />;
