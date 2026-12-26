"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  titel: string;
  children: ReactNode;
}

/**
 * Wrapt natives <dialog> statt einer selbstgebauten Fokus-Falle: moderne
 * Engines halten den Tab-Fokus in einem per showModal() geöffneten Dialog
 * automatisch, Esc schließt nativ über das "cancel"-Event. Ergänzt werden nur
 * initialer Fokus (via autoFocus im Inhalt) und Fokus-Rückgabe.
 */
export function Dialog({ open, onClose, titel, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const letztesFokusElement = useRef<HTMLElement | null>(null);
  const titelId = useId();

  useEffect(() => {
    const dialogElement = dialogRef.current;
    if (!dialogElement) return;

    if (open && !dialogElement.open) {
      letztesFokusElement.current = document.activeElement as HTMLElement | null;
      dialogElement.showModal();
    } else if (!open && dialogElement.open) {
      dialogElement.close();
    }
  }, [open]);

  useEffect(() => {
    const dialogElement = dialogRef.current;
    if (!dialogElement) return;

    function handleClose() {
      onClose();
      letztesFokusElement.current?.focus();
    }

    function handleCancel(event: Event) {
      event.preventDefault();
      dialogElement?.close();
    }

    dialogElement.addEventListener("close", handleClose);
    dialogElement.addEventListener("cancel", handleCancel);
    return () => {
      dialogElement.removeEventListener("close", handleClose);
      dialogElement.removeEventListener("cancel", handleCancel);
    };
  }, [onClose]);

  function handleBackdropKlick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropKlick}
      aria-labelledby={titelId}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card border-none bg-card p-0 text-petrol shadow-xl backdrop:bg-petrol/40 open:animate-none"
    >
      <div className="max-h-[85vh] overflow-y-auto p-6" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <h2 id={titelId} className="font-display text-xl font-semibold text-petrol">
            {titel}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Schließen"
            className="rounded-control p-1 text-slate hover:bg-offwhite hover:text-petrol"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </dialog>
  );
}
