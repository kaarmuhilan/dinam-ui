import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Chip, ConfirmDialogProvider, Dialog, Drawer, IconButton, ToastProvider, useConfirmDialog, useToast } from '@kaarmuhilan/ui';

function Editor() {
  const [outer, setOuter] = useState(false);
  const [inner, setInner] = useState(false);
  const [replacement, setReplacement] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const confirm = useConfirmDialog();
  const toast = useToast();
  return <>
    <Button onClick={() => setOuter(true)}>Edit</Button>
    <IconButton label="Options" />
    <Chip>Filter</Chip>
    <button onClick={() => setDrawer(true)}>Open drawer</button>
    <button onClick={() => void confirm({ title: 'Are you sure?' })}>Ask</button>
    <button onClick={() => toast.show({ message: 'Saved', duration: 60000 })}>Notify</button>
    <Dialog open={outer} title="Outer" onClose={() => setOuter(false)}>
      <input aria-label="Name" autoFocus />
      <button onClick={() => setInner(true)}>Open nested dialog</button>
      <button onClick={() => { setOuter(false); setReplacement(true); }}>Replace sheet</button>
      <Dialog open={inner} title="Inner" onClose={() => setInner(false)}>Nested content</Dialog>
    </Dialog>
    <Dialog open={replacement} title="Replacement" onClose={() => setReplacement(false)}>Replacement content</Dialog>
    <Drawer open={drawer} title="Drawer" onClose={() => setDrawer(false)}>Drawer content</Drawer>
  </>;
}
createRoot(document.getElementById('root')).render(<ToastProvider><ConfirmDialogProvider><Editor /></ConfirmDialogProvider></ToastProvider>);
