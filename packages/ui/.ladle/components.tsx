import { useEffect, useState } from 'react';
import type { GlobalProvider } from '@ladle/react';
import '@kaarmuhilan/tokens/tokens.css';
import './styles.css';
import '../src/field/form-controls.css';
import { ConfirmDialogProvider, ToastProvider } from '../src';

export const Provider: GlobalProvider = ({ children }) => {
  const [theme, setTheme] = useState('admin');
  useEffect(() => {
    const root = document.documentElement;
    const previousAdmin = root.getAttribute('data-admin-theme');
    const previousTheme = root.getAttribute('data-theme');
    const previousScheme = root.style.colorScheme;
    // Portalled controls and toasts need the same token scope as the preview.
    root.setAttribute('data-admin-theme', 'studio');
    root.setAttribute('data-theme', theme === 'site' ? 'dark' : 'light');
    root.style.colorScheme = theme === 'site' ? 'dark' : 'light';
    return () => {
      if (previousAdmin === null) root.removeAttribute('data-admin-theme'); else root.setAttribute('data-admin-theme', previousAdmin);
      if (previousTheme === null) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', previousTheme);
      root.style.colorScheme = previousScheme;
    };
  }, [theme]);
  return <div className={theme === 'admin' ? 'admin-theme' : undefined} data-theme={theme === 'site' ? 'dark' : undefined}
    style={{ padding: 24, minHeight: '100vh', background: theme === 'admin' ? 'rgb(var(--admin-canvas))' : 'rgb(var(--ink-950))', color: theme === 'admin' ? 'rgb(var(--admin-text))' : 'rgb(var(--ink-50))' }}>
    <label style={{ display: 'block', marginBottom: 24 }}>Theme{' '}
      <select aria-label="Story theme" value={theme} onChange={event => setTheme(event.target.value)}>
        <option value="admin">Admin</option><option value="site">Site</option>
      </select>
    </label>
    <ToastProvider><ConfirmDialogProvider>{children}</ConfirmDialogProvider></ToastProvider>
  </div>;
};
