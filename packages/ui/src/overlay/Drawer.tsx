/** @jsxRuntime automatic */
import { Modal, type ModalProps } from "./Modal";

export function Drawer({
  className = "",
  ...props
}: ModalProps & { className?: string }) {
  return (
    <Modal
      {...props}
      drawer
      panelClass={"absolute inset-y-0 right-0 max-w-xl border-l " + className}
    />
  );
}
