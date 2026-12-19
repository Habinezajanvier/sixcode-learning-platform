export interface StubLearner {
  id: number;
  name: string;
  email: string;
  track: string;
  progress: number;
  status: "active" | "paused" | "completed";
}

const TRACKS = ["Frontend", "Backend", "Mobile", "Data", "DevOps"];
const STATUSES: StubLearner["status"][] = [
  "active",
  "active",
  "paused",
  "completed",
];
const NAMES = [
  "Aline Uwase",
  "Eric Mugisha",
  "Grace Ingabire",
  "Kevin Habimana",
  "Diane Mukamana",
  "Patrick Niyonzima",
  "Sandrine Umutoni",
  "Jean Bosco",
  "Claudine Iradukunda",
  "Olivier Nshimiyimana",
  "Ange Uwimana",
  "David Kwizera",
];

export const LEARNERS: StubLearner[] = Array.from({ length: 24 }, (_, i) => {
  const name = NAMES[i % NAMES.length];
  return {
    id: i + 1,
    name,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
    track: TRACKS[i % TRACKS.length],
    progress: (i * 37) % 101,
    status: STATUSES[i % STATUSES.length],
  };
});

export const LEARNER_STATS = [
  {
    label: "Active learners",
    value: "1,284",
    caption: "vs last month",
    delta: { value: "12%", direction: "up" as const },
  },
  {
    label: "Lessons completed",
    value: "9,432",
    caption: "this week",
    delta: { value: "4%", direction: "up" as const },
  },
  {
    label: "Avg. progress",
    value: "62%",
    caption: "across all tracks",
    hint: "Mean completion of every enrolled learner's current track.",
  },
  {
    label: "Drop-off rate",
    value: "3.1%",
    caption: "vs last month",
    delta: { value: "0.4%", direction: "down" as const },
  },
];
