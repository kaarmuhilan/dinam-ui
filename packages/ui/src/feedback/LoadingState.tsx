/** @jsxRuntime automatic */
import { Loader2 } from 'lucide-react';
export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-sm text-admin-subtle" role="status">
      <Loader2 className="h-6 w-6 animate-spin text-admin-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}