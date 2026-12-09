import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The toolchain contract. Node runs in one major version everywhere: CI reads .nvmrc, the host reads
// engines.node, the dev container starts from that Node image, and the Node types describe that same runtime. TypeScript 7 checks the code, while tools
// that load the compiler API (typescript-eslint, typedoc, next build) get TypeScript 6.0, because
// TypeScript 7 has no JavaScript API yet. Installing TypeScript 7 as `typescript` broke npm ci once (PR #8).
const ROOT = join(import.meta.dirname, "..");
const requireFromRoot = createRequire(join(ROOT, "package.json"));

const majorOf = (version: string): number => Number(/\d+/.exec(version)?.[0]);
const versionOf = (pkg: string): string => requireFromRoot(`${pkg}/package.json`).version;
const runtimeMajor = majorOf(readFileSync(join(ROOT, ".nvmrc"), "utf8"));

describe("toolchain", () => {
  it("asks hosts for the Node major that CI runs", () => {
    const { engines } = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));

    expect(engines?.node).toBe(`${runtimeMajor}.x`);
  });

  it.each(["dev", "server"])("runs the %s container on the Node major that CI runs", (container) => {
    const dockerfile = readFileSync(join(ROOT, "docker", container, "Dockerfile"), "utf8");
    const image = /^FROM node:(\S+)/m.exec(dockerfile)?.[1] ?? "";

    expect(majorOf(image)).toBe(runtimeMajor);
  });

  it("types Node APIs for the runtime, not a newer one", () => {
    expect(majorOf(versionOf("@types/node"))).toBe(runtimeMajor);
  });

  it("checks types with TypeScript 7", () => {
    const tsc = join(ROOT, "node_modules", ".bin", "tsc");

    expect(execFileSync(tsc, ["--version"], { encoding: "utf8" })).toMatch(/^Version 7\./);
  });

  it("gives linters and typedoc the TypeScript 6.0 compiler API", () => {
    const typescript: { version: string } = requireFromRoot("typescript");

    expect(typescript.version).toMatch(/^6\.0\./);
  });
});
