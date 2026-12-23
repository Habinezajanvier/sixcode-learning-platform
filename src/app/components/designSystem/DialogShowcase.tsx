import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { ConfirmDialog } from "@/app/components/ui/confirm-dialog";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function DialogShowcase() {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="flex flex-wrap gap-3">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="neutral">Open dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename file</DialogTitle>
            <DialogDescription>
              File names must be unique within the exercise.
            </DialogDescription>
          </DialogHeader>
          <FormField id="ds-file-name" label="File name">
            <Input id="ds-file-name" defaultValue="index.js" />
          </FormField>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="neutral">Cancel</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button>Save</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Button variant="destructive" onClick={() => setConfirming(true)}>
        Confirm a destructive action
      </Button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Withdraw from this contest?"
        description="Your submissions stay recorded, but you can't submit again until you re-register."
        confirmLabel="Withdraw"
        variant="destructive"
        onConfirm={() => wait(1200)}
      />
    </div>
  );
}
