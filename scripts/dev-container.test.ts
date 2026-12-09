import { execFileSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

// The dev container's entry point (compose.yaml): it installs dependencies when package-lock.json differs from
// the one installed last, then runs the container's command. npm is the boundary, so a fake npm records calls.
const SCRIPT = join(import.meta.dirname, "dev-container.sh");

let project: string;

/** A fake npm on PATH: logs its arguments, creates node_modules for `ci`, fails when NPM_FAILS is set. */
function installFakeNpm() {
  const npm = join(project, "bin", "npm");
  mkdirSync(join(project, "bin"));
  writeFileSync(
    npm,
    '#!/usr/bin/env bash\necho "$*" >> npm.log\n[ -n "${NPM_FAILS:-}" ] && exit 1\n[ "$1" = ci ] && mkdir -p node_modules\nexit 0\n',
  );
  chmodSync(npm, 0o755);
}

function start(env: Record<string, string> = {}): string {
  return execFileSync("bash", [SCRIPT, "echo", "dev server started"], {
    cwd: project,
    encoding: "utf8",
    env: { ...process.env, PATH: `${join(project, "bin")}:${process.env.PATH}`, ...env },
  });
}

const npmCalls = (): string[] => readFileSync(join(project, "npm.log"), "utf8").trim().split("\n");

beforeEach(() => {
  project = mkdtempSync(join(tmpdir(), "dev-container-"));
  writeFileSync(join(project, "package-lock.json"), '{"lockfileVersion":3,"packages":{}}');
  writeFileSync(join(project, "npm.log"), "");
  installFakeNpm();
});

afterEach(() => rmSync(project, { recursive: true, force: true }));

describe("dev container start", () => {
  it("installs dependencies on the first start, then runs the command", () => {
    const output = start();

    expect(npmCalls()).toEqual(["ci"]);
    expect(output).toContain("dev server started");
  });

  it("skips the install when package-lock.json has not changed", () => {
    start();

    start();

    expect(npmCalls()).toEqual(["ci"]);
  });

  it("installs again after package-lock.json changes", () => {
    start();
    writeFileSync(join(project, "package-lock.json"), '{"lockfileVersion":3,"packages":{"node_modules/a":{}}}');

    start();

    expect(npmCalls()).toEqual(["ci", "ci"]);
  });

  it("does not start the command when the install fails, and retries next time", () => {
    expect(() => start({ NPM_FAILS: "1" })).toThrow();

    const output = start();

    expect(npmCalls()).toEqual(["ci", "ci"]);
    expect(output).toContain("dev server started");
  });
});
