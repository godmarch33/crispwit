import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

// The deploy jobs of CI (docs/environments.md) run after CI result, and CI result needs jobs that main skips
// (protected-tests runs on pull requests only). GitHub skips a job when anything up its needs chain was skipped,
// unless its `if` calls a status function, so each deploy job says !cancelled() and checks the job before it.
// The first merge with these jobs (#19) deployed nothing because of that.
type Job = { needs?: string | string[]; if?: string };

const ci = parse(readFileSync(join(import.meta.dirname, "..", ".github", "workflows", "ci.yml"), "utf8")) as {
  jobs: Record<string, Job>;
};

describe("CI deploy to test", () => {
  it.each([
    ["test-image", "result"],
    ["test-deploy", "test-image"],
  ])("%s runs once %s succeeded, even after jobs skipped on main", (job, previous) => {
    const condition = ci.jobs[job]?.if ?? "";

    expect(ci.jobs[job]?.needs).toBe(previous);
    expect(condition).toContain("!cancelled()");
    expect(condition).toContain(`needs.${previous}.result == 'success'`);
  });

  it("builds the test image from main only, never from a pull request", () => {
    expect(ci.jobs["test-image"]?.if).toContain("github.ref == 'refs/heads/main'");
  });
});
