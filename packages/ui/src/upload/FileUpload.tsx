/** @jsxRuntime automatic */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { Check, FileText, Paperclip, Upload, X } from 'lucide-react';
import { useToast } from '../feedback/Toast';
import { useMobilePicker } from '../lib/useMobilePicker';
import './upload.css';

export type UploadedFile = { name: string; size: number; url: string; type?: string };
export type Upload = (file: File, onProgress: (percent: number) => void) => Promise<string>;
type Task = { file: File; progress: number; error?: string; invalid?: boolean };
export type FileUploadProps = {
  upload: Upload;
  accept?: string;
  maxSize?: number;
  multiple?: boolean;
  disabledReason?: string;
  value?: UploadedFile[];
  onChange?: (files: UploadedFile[]) => void;
  label?: string;
  prepare?: (file: File) => Promise<File | null>;
  description?: string;
};
const key = (f: { name: string; size: number }) => JSON.stringify([f.name, f.size]);
function reject(file: File, accept: string, max: number) {
  if (
    !accept.split(',').some((raw) => {
      const type = raw.trim().toLowerCase();
      if (!type || type === '*/*') return true;
      if (type.startsWith('.')) return file.name.toLowerCase().endsWith(type);
      return type.endsWith('/*') ? file.type.startsWith(type.slice(0, -1)) : file.type === type;
    })
  )
    return 'Unsupported file type. Choose ' + accept + '.';
  if (file.size > max) return 'File is too large. Choose a file under ' + max / 1048576 + ' MB.';
}
export function FileUpload(props: FileUploadProps) {
  return <UploadField {...props} />;
}
export function Attach(props: FileUploadProps) {
  return <UploadField multiple {...props} compact />;
}
function Preview({ file }: { file: File }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!file.type.startsWith('image/') || !URL.createObjectURL) return;
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url ? <img src={url} alt="" /> : <FileText aria-hidden />;
}
function UploadField({
  upload,
  accept = '*/*',
  maxSize = 25 * 1048576,
  multiple = false,
  disabledReason,
  value,
  onChange,
  prepare,
  label,
  description,
  compact,
  children,
}: FileUploadProps & { compact?: boolean; children?: ReactNode }) {
  const [local, setLocal] = useState<UploadedFile[]>([]),
    completed = value ?? local;
  const files = useRef(completed);
  files.current = completed;
  const [tasks, setTasks] = useState<Task[]>([]),
    pending = useRef(new Map<string, Task>());
  const [skipped, setSkipped] = useState(0),
    [drag, setDrag] = useState(false),
    [sheet, setSheet] = useState(false);
  const mobile = useMobilePicker(),
    toast = useToast(),
    input = useRef<HTMLInputElement>(null),
    container = useRef<HTMLDivElement>(null);
  const mounted = useRef(true),
    callback = useRef(onChange);
  callback.current = onChange;
  useEffect(() => {
    const activeTasks = pending.current;
    mounted.current = true;
    return () => {
      mounted.current = false;
      activeTasks.clear();
    };
  }, []);
  function publish(next: UploadedFile[]) {
    files.current = next;
    setLocal(next);
    callback.current?.(next);
  }
  function refresh() {
    setTasks([...pending.current.values()]);
  }
  async function run(file: File) {
    const id = key(file),
      error = reject(file, accept, maxSize),
      task: Task = { file, progress: 0, error, invalid: !!error };
    pending.current.set(id, task);
    refresh();
    if (error) return;
    const active = () => mounted.current && pending.current.get(id) === task;
    try {
      const prepared = prepare ? await prepare(file) : file;
      if (!active()) return;
      if (prepared) {
        const reason = reject(prepared, accept, maxSize);
        if (reason) throw new Error(reason);
        const url = await upload(prepared, (percent) => {
          if (active()) {
            task.progress = Math.max(0, Math.min(100, percent));
            refresh();
          }
        });
        if (!active()) return;
        publish([
          ...(multiple ? files.current : []),
          { name: file.name, size: file.size, type: prepared.type, url },
        ]);
      }
      pending.current.delete(id);
    } catch (cause) {
      if (active()) task.error = cause instanceof Error ? cause.message : 'Upload failed. Try again.';
    }
    if (mounted.current) refresh();
  }
  function add(list: FileList | null) {
    if (disabledReason || !list?.length) return;
    let count = 0;
    for (const file of multiple ? Array.from(list) : [list[0]]) {
      if (pending.current.has(key(file)) || files.current.some((f) => key(f) === key(file))) {
        count++;
        continue;
      }
      if (!multiple) pending.current.clear();
      void run(file);
    }
    setSkipped(count);
  }
  const addRef = useRef(add);
  addRef.current = add;
  useEffect(() => {
    const form = compact ? container.current?.closest('form') : null;
    if (!form || disabledReason) return;
    const over = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes('Files')) e.preventDefault();
    };
    const drop = (e: DragEvent) => {
      if (e.dataTransfer?.files.length) {
        e.preventDefault();
        addRef.current(e.dataTransfer.files);
      }
    };
    form.addEventListener('dragover', over);
    form.addEventListener('drop', drop);
    return () => {
      form.removeEventListener('dragover', over);
      form.removeEventListener('drop', drop);
    };
  }, [compact, disabledReason]);
  function browse(source: 'camera' | 'photos' | 'files') {
    const node = input.current;
    if (!node) return;
    node.accept = source === 'files' ? accept : 'image/*';
    if (source === 'camera') node.setAttribute('capture', 'environment');
    else node.removeAttribute('capture');
    setSheet(false);
    node.click();
  }
  const choose = () => (mobile ? setSheet(true) : browse('files'));
  function remove(file: UploadedFile) {
    const index = files.current.findIndex((f) => key(f) === key(file));
    publish(files.current.filter((f) => key(f) !== key(file)));
    toast.show({
      message: file.name + ' removed',
      undo: () => {
        if (
          !mounted.current ||
          files.current.some((f) => key(f) === key(file)) ||
          (!multiple && files.current.length)
        )
          return;
        const next = [...files.current];
        next.splice(index, 0, file);
        publish(next);
      },
    });
  }
  const limits = description ?? accept + ' · up to ' + maxSize / 1048576 + ' MB each';
  return (
    <div ref={container} className="ui-upload" data-compact={compact || undefined}>
      {children}
      <input
        type="file"
        ref={input}
        hidden
        disabled={!!disabledReason}
        multiple={multiple}
        accept={accept}
        onChange={(e) => {
          add(e.target.files);
          e.target.value = '';
        }}
      />
      <button
        type="button"
        className="ui-upload-zone"
        disabled={!!disabledReason}
        data-drag={drag || undefined}
        onClick={choose}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabledReason) setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setDrag(false);
          add(e.dataTransfer.files);
        }}
      >
        {compact ? <Paperclip size={16} /> : <Upload />}
        <strong>
          {drag
            ? 'Release to upload'
            : (label ?? (compact ? 'Attach' : mobile ? 'Add files' : 'Drop files here or browse'))}
        </strong>
        {!compact && <small>{disabledReason || limits}</small>}
      </button>
      {compact && <small>{disabledReason || limits}</small>}
      {skipped > 0 && (
        <p role="status">
          {skipped} duplicate{skipped === 1 ? '' : 's'} skipped
        </p>
      )}
      <ul>
        {completed.map((f) => (
          <li key={key(f)} data-state="done">
            {f.type?.startsWith('image/') ? <img src={f.url} alt="" /> : <FileText />}
            <span>
              {f.name}
              <small>{Math.ceil(f.size / 1024)} KB</small>
            </span>
            <Check aria-label="Uploaded" />
            <button
              type="button"
              disabled={!!disabledReason}
              aria-label={'Remove ' + f.name}
              onClick={() => remove(f)}
            >
              <X size={16} />
            </button>
          </li>
        ))}
        {tasks.map((task) => (
          <li key={key(task.file)} data-state={task.error ? 'error' : 'loading'}>
            <Preview file={task.file} />
            <span>
              {task.file.name}
              {task.error ? (
                <small role="alert">{task.error}</small>
              ) : (
                <progress aria-label={'Uploading ' + task.file.name} value={task.progress} max={100} />
              )}
            </span>
            {task.error && (
              <button
                type="button"
                disabled={!!disabledReason}
                onClick={() => {
                  if (!task.invalid) {
                    void run(task.file);
                    return;
                  }
                  pending.current.delete(key(task.file));
                  refresh();
                  choose();
                }}
              >
                {task.invalid ? 'Choose another' : 'Retry'}
              </button>
            )}
            <button
              type="button"
              disabled={!!disabledReason}
              aria-label={'Dismiss ' + task.file.name}
              onClick={() => {
                pending.current.delete(key(task.file));
                refresh();
              }}
            >
              <X size={16} />
            </button>
          </li>
        ))}
      </ul>
      <Dialog open={sheet} onClose={() => setSheet(false)} className="admin-theme ui-upload-sheet">
        <DialogPanel>
          <DialogTitle>Add from</DialogTitle>
          {(accept.includes('image') || accept === '*/*' || /\.(jpg|jpeg|png|webp)/i.test(accept)) && (
            <>
              <button type="button" onClick={() => browse('camera')}>
                Camera
              </button>
              <button type="button" onClick={() => browse('photos')}>
                Photos
              </button>
            </>
          )}
          <button type="button" onClick={() => browse('files')}>
            Files
          </button>
          <button type="button" onClick={() => setSheet(false)}>
            Cancel
          </button>
        </DialogPanel>
      </Dialog>
    </div>
  );
}
export function ImageUpload({
  value,
  onChange,
  shape = 'rounded',
  previews = [],
  ...props
}: Omit<FileUploadProps, 'multiple' | 'value' | 'onChange'> & {
  value?: string;
  onChange: (url: string) => void;
  shape?: 'rounded' | 'circle' | 'square';
  previews?: ('sidebar' | 'invoice' | 'favicon')[];
}) {
  const [saved, setSaved] = useState<UploadedFile[]>([]);
  const rows = value
    ? [saved.find((f) => f.url === value) ?? { name: 'Logo', type: 'image/*', size: 0, url: value }]
    : [];
  return (
    <UploadField
      {...props}
      accept={props.accept ?? 'image/*'}
      label={props.label ?? (value ? 'Replace logo' : 'Add logo')}
      value={rows}
      onChange={(next) => {
        setSaved(next);
        onChange(next[0]?.url ?? '');
      }}
    >
      {value && <img className="ui-upload-logo" data-shape={shape} src={value} alt="Studio logo" />}
      {value && (
        <div className="ui-logo-previews" data-shape={shape}>
          {previews.map((p) => (
            <figure key={p}>
              <img src={value} alt={p + ' logo'} data-preview={p} />
              <figcaption>{p}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </UploadField>
  );
}
