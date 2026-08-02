"use client";

import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";

interface BestaetigungsDialogProps {
  open: boolean;
  onClose: () => void;
  onBestaetigen: () => void;
  titel: string;
  beschreibung: string;
  bestaetigenLabel?: string;
  gefahr?: boolean;
}

export function BestaetigungsDialog({
  open,
  onClose,
  onBestaetigen,
  titel,
  beschreibung,
  bestaetigenLabel = "Bestätigen",
  gefahr = false,
}: BestaetigungsDialogProps) {
  function bestaetigen() {
    onBestaetigen();
    onClose();
  }

  return (
    <Dialog open={open} onClose={onClose} titel={titel}>
      <p className="text-sm text-slate">{beschreibung}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variante="ghost" onClick={onClose}>
          Abbrechen
        </Button>
        <Button type="button" variante={gefahr ? "gefahr" : "primary"} onClick={bestaetigen}>
          {bestaetigenLabel}
        </Button>
      </div>
    </Dialog>
  );
}
