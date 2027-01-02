import { Code2, Route } from "lucide-react";
import { learnPaths } from "@/app/lib/learning";

/** The public site's links, shared by the navigation, the mobile menu and the footer. */
export const EXPLORE_LINKS = [
  {
    to: learnPaths.catalog(),
    label: "Learning paths",
    description: "Courses and lessons in order, from the fundamentals up.",
    icon: Route,
  },
  {
    to: learnPaths.exercises(),
    label: "Exercises",
    description: "Write code, submit it and see which tests pass.",
    icon: Code2,
  },
];

export const PAGE_LINKS = [
  { to: "/#how-it-works", label: "How it works" },
  { to: learnPaths.contests(), label: "Contests" },
];
