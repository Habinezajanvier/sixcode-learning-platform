import { Link } from "react-router";
import { Badge } from "@/app/components/ui/badge";
import type { ColumnDef } from "@/app/components/ui/data-table";
import {
  ASSESSMENT_TYPE_OPTIONS,
  GRADING_OPTIONS,
  optionLabel,
} from "@/app/lib/assessmentProfile";
import { learnPaths } from "@/app/lib/learning";

export const assessmentProfileColumns: ColumnDef<IAssessmentProfile>[] = [
  {
    id: "name",
    header: "Profile",
    className: "min-w-48 flex-1",
    mobileRole: "title",
    cell: (row) => (
      <Link
        to={learnPaths.assessmentProfile(row.id)}
        className="font-medium hover:underline"
      >
        {row.name}
      </Link>
    ),
  },
  {
    id: "type",
    header: "Type",
    className: "w-48",
    mobileRole: "badge",
    cell: (row) => (
      <Badge variant="outline">
        {
          optionLabel(ASSESSMENT_TYPE_OPTIONS, row.assessmentType).split(
            " (",
          )[0]
        }
      </Badge>
    ),
  },
  {
    id: "grading",
    header: "Grading",
    className: "w-40",
    cell: (row) =>
      optionLabel(GRADING_OPTIONS, row.gradingStrategy).split(":")[0],
  },
  {
    id: "passing",
    header: "Passes at",
    className: "w-28 font-mono text-xs",
    cell: (row) => `${row.passingPercentage}%`,
  },
];
