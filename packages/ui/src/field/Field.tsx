/** @jsxRuntime automatic */
import { AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
export const fieldClass =
  "mt-1 min-h-11 w-full rounded-xl border border-admin-control bg-admin-surface px-3 text-sm text-admin-text outline-none transition placeholder:text-admin-subtle focus:border-admin-focus focus:ring-2 focus:ring-admin-focus/20 disabled:bg-admin-muted disabled:text-admin-subtle";

export function Field({
  htmlFor,
  label,
  hint,
  error,
  children,
}: {
  htmlFor?: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
}) {
  const Wrapper = htmlFor ? "div" : "label";
  return (
    <Wrapper className="block text-sm font-semibold text-admin-secondary">
      {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : label}
      {children}
      {error ? (
        <span
          id={htmlFor && htmlFor + "-description"}
          className="mt-1 block text-xs font-medium text-[rgb(var(--admin-danger-text))]"
        >
          {htmlFor && <AlertTriangle size={13} aria-hidden="true" className="mr-1 inline" />}{error}
        </span>
      ) : hint ? (
        <span
          id={htmlFor && htmlFor + "-description"}
          className="mt-1 block text-xs font-normal text-admin-subtle"
        >
          {hint}
        </span>
      ) : null}
    </Wrapper>
  );
}
