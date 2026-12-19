import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  open: boolean;
  /** Called on Escape, and on backdrop click when `closeOnBackdrop` is set. */
  onDismiss: () => void;
  labelledBy: string;
  id?: string;
  closeOnBackdrop?: boolean;
  children: ReactNode;
}

/** Thin wrapper over native <dialog>: focus trapping, Escape and top-layer for free. */
export function Dialog({ open, onDismiss, labelledBy, id, closeOnBackdrop, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault();
        onDismiss();
      }}
      onClick={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) onDismiss();
      }}
    >
      {open && children}
    </dialog>
  );
}
