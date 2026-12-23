import { ListTree } from "lucide-react";
import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";
import type { ICourseOutline } from "@/app/lib/learning";
import { CourseSidebar } from "./CourseSidebar";

interface CourseOutlineDialogProps {
  outline: ICourseOutline;
  statuses: Map<string, LessonProgressStatus>;
  progress?: ICourseProgress;
  activeLessonId: string;
}

export function CourseOutlineDialog(props: CourseOutlineDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="neutral" size="sm">
          <ListTree />
          Course outline
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle className="sr-only">Course outline</DialogTitle>
        <DialogDescription className="sr-only">
          Jump to any lesson in {props.outline.title}.
        </DialogDescription>
        <CourseSidebar {...props} onNavigate={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
