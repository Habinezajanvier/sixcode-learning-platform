import { useState } from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router";
import { PathForm } from "@/app/components/forms/content/PathForm";
import { Button } from "@/app/components/ui/button";
import { useCreateContent } from "@/app/hooks/content.hooks";
import { learnPaths } from "@/app/lib/learning";
import { ContentFormDialog } from "./ContentFormDialog";

/** Creates a learning path, as a draft unless chosen otherwise, and opens it. */
export function NewPathDialog() {
  const [open, setOpen] = useState(false);
  const create = useCreateContent("paths");
  const navigate = useNavigate();

  return (
    <>
      <Button variant="ink" onClick={() => setOpen(true)}>
        <Plus aria-hidden />
        New path
      </Button>
      <ContentFormDialog
        open={open}
        onOpenChange={setOpen}
        title="New learning path"
        description="Add its courses once it's created."
      >
        <PathForm
          submitLabel="Create path"
          isPending={create.isPending}
          onCancel={() => setOpen(false)}
          onSubmit={(values) =>
            create.mutate(values, {
              onSuccess: (res) => navigate(learnPaths.managePath(res.data.id)),
            })
          }
        />
      </ContentFormDialog>
    </>
  );
}
