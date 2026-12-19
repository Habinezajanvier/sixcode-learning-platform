export interface StubCodeSample {
  file: string;
  language: string;
  label: string;
  code: string;
}

export const CODE_SAMPLES: StubCodeSample[] = [
  {
    file: "two-sum.ts",
    language: "typescript",
    label: "TypeScript",
    code: `// Return the indices of the two numbers that add up to target.
export function twoSum(nums: number[], target: number): [number, number] {
  const seen = new Map<number, number>();

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    const j = seen.get(complement);
    if (j !== undefined) return [j, i];
    seen.set(nums[i], i);
  }

  throw new Error("No solution");
}

console.log(twoSum([2, 7, 11, 15], 9)); // [0, 1]
`,
  },
  {
    file: "two_sum.py",
    language: "python",
    label: "Python",
    code: `# Return the indices of the two numbers that add up to target.
def two_sum(nums: list[int], target: int) -> tuple[int, int]:
    seen: dict[int, int] = {}

    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return seen[complement], i
        seen[num] = i

    raise ValueError("No solution")


print(two_sum([2, 7, 11, 15], 9))  # (0, 1)
`,
  },
  {
    file: "top_learners.sql",
    language: "sql",
    label: "SQL",
    code: `-- Top five learners by completed lessons this month.
SELECT u.name, COUNT(*) AS lessons_completed
FROM lesson_progress lp
JOIN users u ON u.id = lp.user_id
WHERE lp.completed_at >= date_trunc('month', now())
GROUP BY u.name
ORDER BY lessons_completed DESC
LIMIT 5;
`,
  },
];

export const READONLY_SNIPPET = `const greet = (name: string) => \`Hello, \${name}!\`;

greet("SixCode");
`;
