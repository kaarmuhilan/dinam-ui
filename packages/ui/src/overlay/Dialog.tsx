/** @jsxRuntime automatic */
import { Modal, type ModalProps } from './Modal';

export function Dialog({ maxWidth = 'max-w-lg', ...props }: ModalProps & { maxWidth?: string }) {
  return <Modal {...props} panelClass={'max-h-[92dvh] border ' + maxWidth} />;
}
