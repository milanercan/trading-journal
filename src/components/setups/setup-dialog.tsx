"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setupRepo } from "@/lib/setups/repo";
import { setupFormSchema } from "@/lib/validators";
import { SETUP_COLORS, SETUP_COLOR_NAMES, type Setup } from "@/types/setup";

interface SetupDialogProps {
  /** The setup to edit, or undefined to create one. */
  setup?: Setup;
  /** Preselected color for a new setup. */
  defaultColor: string;
  onClose: () => void;
  onSaved: () => void;
}

export function SetupDialog({ setup, defaultColor, onClose, onSaved }: SetupDialogProps) {
  const [code, setCode] = useState(setup?.code ?? "");
  const [name, setName] = useState(setup && setup.name !== setup.code ? setup.name : "");
  const [color, setColor] = useState(setup?.color ?? defaultColor);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const run = async (action: () => Promise<void>, message: string) => {
    setError(null);
    setPending(true);
    try {
      await action();
      toast.success(message);
      onSaved();
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong");
      setPending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = setupFormSchema.safeParse({ code, name, color });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    void run(
      () => (setup ? setupRepo.update(setup.id, parsed.data) : setupRepo.create(parsed.data)),
      setup ? `Updated ${parsed.data.code}` : `Added ${parsed.data.code}`,
    );
  };

  const errorText = error && (
    <p className="text-destructive text-sm" role="alert">
      {error}
    </p>
  );

  return (
    <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {confirmDelete ? `Delete ${setup?.code}?` : setup ? "Edit setup" : "New setup"}
          </DialogTitle>
          {confirmDelete && (
            <DialogDescription>
              Your trades stay in the journal, they just won&apos;t have a setup anymore.
            </DialogDescription>
          )}
        </DialogHeader>

        {confirmDelete && setup ? (
          <>
            {errorText}
            <DialogFooter>
              <Button variant="ghost" onClick={() => setConfirmDelete(false)} disabled={pending}>
                Back
              </Button>
              <Button
                variant="destructive"
                disabled={pending}
                onClick={() => void run(() => setupRepo.delete(setup.id), `Deleted ${setup.code}`)}
              >
                {pending && <Loader2 className="animate-spin" />}
                Delete setup
              </Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="setup-code">Short code</Label>
              <Input
                id="setup-code"
                placeholder="ICT"
                autoComplete="off"
                autoCapitalize="characters"
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="setup-name">
                Name
                <span className="text-muted-foreground font-normal">optional</span>
              </Label>
              <Input
                id="setup-name"
                placeholder="Liquidity sweep + FVG"
                autoComplete="off"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <fieldset>
              <legend className="mb-1.5 text-sm font-medium">Color</legend>
              <div className="flex flex-wrap gap-2">
                {SETUP_COLORS.map((option) => (
                  <label
                    key={option}
                    className="has-checked:ring-foreground has-focus-visible:ring-ring ring-offset-popover size-6 cursor-pointer rounded-full ring-offset-2 has-checked:ring-2 has-focus-visible:ring-3"
                    style={{ backgroundColor: option }}
                  >
                    <input
                      type="radio"
                      name="setup-color"
                      className="sr-only"
                      value={option}
                      checked={color === option}
                      onChange={() => setColor(option)}
                      aria-label={SETUP_COLOR_NAMES[option]}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
            {errorText}
            <DialogFooter>
              {setup && (
                <Button
                  type="button"
                  variant="destructive"
                  className="sm:mr-auto"
                  disabled={pending}
                  onClick={() => {
                    setError(null);
                    setConfirmDelete(true);
                  }}
                >
                  <Trash2 />
                  Delete
                </Button>
              )}
              <Button type="submit" disabled={pending}>
                {pending && <Loader2 className="animate-spin" />}
                {setup ? "Save" : "Add setup"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
