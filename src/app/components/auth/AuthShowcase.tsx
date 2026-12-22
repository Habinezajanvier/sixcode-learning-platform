import { BookOpen, Code2, Play } from "lucide-react";

const STEPS = [
  { icon: BookOpen, label: "Read a short lesson" },
  { icon: Code2, label: "Write real code" },
  { icon: Play, label: "Run it in your browser" },
];

function sparkle(cx: number, cy: number, r = 20) {
  return `M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r}Z`;
}

export function AuthShowcase() {
  return (
    <aside className="relative hidden overflow-hidden bg-secondary text-foreground lg:flex lg:items-center lg:justify-center">
      <svg
        aria-hidden
        viewBox="0 0 600 800"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full text-brand/40"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M600 90H540Q510 90 510 120V330Q510 360 480 360H300" />
        <path d="M300 440H130Q100 440 100 470V690Q100 720 70 720H0" />
        <path d={sparkle(510, 210)} className="fill-secondary text-brand" />
        <path d={sparkle(100, 580)} className="fill-secondary text-brand" />
      </svg>

      <div className="relative w-full max-w-xs rounded-3xl border border-brand/40 bg-card px-8 py-8 text-center shadow-sm">
        <p className="text-xl leading-snug">
          Learn to code by <span className="font-semibold">writing it</span>
        </p>
        <ul className="mt-6 flex flex-col gap-3">
          {STEPS.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-3 rounded-full border border-border px-3 py-2 text-left text-sm font-medium"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-secondary text-brand">
                <Icon className="size-4" />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
