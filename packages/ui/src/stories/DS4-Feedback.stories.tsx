/** @jsxRuntime automatic */
import { useState } from 'react';
import { Badge, Banner, Button, Dialog, Drawer, EmptyState, LoadingState, useConfirmDialog, useToast } from '../index';

export default { title: 'DS4 Feedback' };
export function Feedback() {
  const toast = useToast();
  const confirm = useConfirmDialog();
  const [overlay, setOverlay] = useState<'dialog' | 'drawer' | null>(null);
  return <div style={{ display: 'grid', gap: 16 }}>
    <div style={{ display: 'flex' }}><Badge>Published</Badge></div>
    {(['danger', 'warning', 'success', 'info'] as const).map(tone => <Banner key={tone} tone={tone} title={tone}>Example message</Banner>)}
    <EmptyState title="No items yet" description="Add the first item." action={<Button>Add item</Button>} />
    <LoadingState label="Loading items…" />
    <div style={{ display: 'flex', gap: 12 }}>
      <Button onClick={() => toast.show({ message: 'Saved', undo: () => toast.show({ message: 'Undone' }) })}>Show toast</Button>
      <Button onClick={() => void confirm({ title: 'Delete item?', variant: 'danger', description: 'Review before deleting.' })}>Confirm action</Button>
      <Button onClick={() => setOverlay('dialog')}>Open dialog</Button>
      <Button onClick={() => setOverlay('drawer')}>Open drawer</Button>
    </div>
    <Dialog open={overlay === 'dialog'} onClose={() => setOverlay(null)} title="Example dialog" description="Dialog description"><TextContent /></Dialog>
    <Drawer open={overlay === 'drawer'} onClose={() => setOverlay(null)} title="Example drawer"><TextContent /></Drawer>
  </div>;
}
function TextContent() { return <p>Overlay content</p>; }

export const WarningColourNotes = () => <div style={{ display: 'grid', gap: 16 }}><p>Before: stock yellow-50 / yellow-800 and yellow-400 icon. After: admin-warning-surface (#FBF1E1), admin-warning-text (#8A5A12) and warning-dot (#D9A441). Banner layout remains unchanged.</p><Banner tone="warning" title="Review before saving">Changes apply to new bookings only.</Banner></div>;
