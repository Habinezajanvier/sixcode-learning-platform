import { describe, expect, it } from "vitest";
import { guardLoops, LOOP_GUARD } from "./loopGuard";

/** Runs guarded code with a guard that allows `passes` iterations in all. */
function run(code: string, passes: number) {
  let left = passes;
  const guard = () => left-- <= 0;
  return new Function(LOOP_GUARD, `${guardLoops(code)}; return out;`)(guard);
}

describe("guardLoops", () => {
  it("breaks out of loops that never end", () => {
    expect(run("let out = 0; while (true) { out++; }", 5)).toBe(5);
    expect(run("let out = 0; for (;;) out++;", 3)).toBe(3);
    expect(run("let out = 0; do { out++; } while (true);", 2)).toBe(2);
  });

  it("leaves finishing loops alone", () => {
    expect(
      run("let out = []; for (const x of [1, 2, 3]) out.push(x * 2);", 100),
    ).toEqual([2, 4, 6]);
    expect(
      run("let out = 0; for (const k in { a: 1, b: 2 }) if (k) out++;", 100),
    ).toBe(2);
  });

  it("guards nested loops and loops inside functions", () => {
    const code = `let out = 0;
      function spin() { while (true) { for (let i = 0; i < 2; i++) out++; } }
      spin();`;
    expect(run(code, 7)).toBeGreaterThan(0);
  });

  it("returns code it can't parse, or code without loops, unchanged", () => {
    expect(guardLoops("while (")).toBe("while (");
    expect(guardLoops("console.log(1)")).toBe("console.log(1)");
  });

  it("parses modules and top-level await", () => {
    const guarded = guardLoops(
      'import x from "./x.js"; await null; while (x) {}',
    );
    expect(guarded).toContain(LOOP_GUARD);
  });
});
