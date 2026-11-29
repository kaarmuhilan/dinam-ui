/** @jsxRuntime automatic */
import type { ButtonHTMLAttributes } from 'react';
type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger';

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'border-admin-primary bg-admin-primary text-white hover:border-admin-primary-hover hover:bg-admin-primary-hover',
  secondary: 'border-admin-border-strong bg-admin-surface text-admin-secondary hover:border-admin-primary/40 hover:bg-admin-muted hover:text-admin-text',
  quiet: 'border-transparent bg-transparent text-admin-secondary hover:bg-admin-muted hover:text-admin-text',
  danger: 'border-[rgb(var(--admin-danger-text))] bg-[rgb(var(--admin-danger-text))] text-white hover:brightness-90',
};

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      {...props}
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-admin-focus focus-visible:ring-offset-2 focus-visible:ring-offset-admin-canvas disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}