/** @jsxRuntime automatic */
import { useEffect, useRef, useState } from 'react';
import { Attach, FileUpload, ImageUpload, ToastProvider, type Upload } from '../index';
export default { title: 'DS13 FileUpload' };
const upload: Upload = async (file, progress) => {
  for (let i = 1; i <= 5; i++) {
    await new Promise((r) => setTimeout(r, 300));
    progress(i * 20);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
};
function Demo({ initial }: { initial?: 'mixed' | 'drag' }) {
  const root = useRef<HTMLDivElement>(null);
  function samples() {
    const transfer = new DataTransfer();
    const pdf = new File(['example receipt'], 'receipt.pdf', { type: 'application/pdf' });
    transfer.items.add(pdf);
    transfer.items.add(pdf);
    transfer.items.add(new File(['wrong type'], 'notes.txt', { type: 'text/plain' }));
    transfer.items.add(new File([new Uint8Array(1048577)], 'original.jpg', { type: 'image/jpeg' }));
    root.current
      ?.querySelector('button')
      ?.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer: transfer }));
  }
  useEffect(() => {
    if (initial === 'mixed') samples();
    if (initial === 'drag')
      root.current?.querySelector('button')?.dispatchEvent(new DragEvent('dragover', { bubbles: true }));
  }, [initial]);
  return (
    <ToastProvider>
      <div ref={root}>
        <FileUpload multiple accept="image/*,.pdf" maxSize={1048576} upload={upload} />
        <button onClick={samples}>Add sample files</button>
      </div>
    </ToastProvider>
  );
}
export const Dropzone = () => <Demo />;
export const DragOver = () => <Demo initial="drag" />;
export const MixedResults = () => <Demo initial="mixed" />;
export const Locked = () => (
  <ToastProvider>
    <FileUpload disabledReason="Only owners can change this" upload={upload} />
  </ToastProvider>
);
export const Logo = () => {
  const [url, set] = useState('');
  return (
    <ToastProvider>
      <ImageUpload
        value={url}
        onChange={set}
        prepare={async (file) => file}
        upload={upload}
        previews={['sidebar', 'invoice', 'favicon']}
      />
    </ToastProvider>
  );
};
export const PaymentProof = () => (
  <ToastProvider>
    <form>
      <Attach upload={upload} accept="image/*,.pdf" />
      <label>
        Notes
        <textarea />
      </label>
    </form>
  </ToastProvider>
);
export function Mobile() {
  const u = new URL(window.location.href);
  u.searchParams.set('story', 'ds13-fileupload--payment-proof');
  u.searchParams.set('mode', 'preview');
  return <iframe title="Mobile attachment" width="390" height="640" src={u.href} />;
}
