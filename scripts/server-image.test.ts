import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The image that serves the CI artifact (docker/server/Dockerfile). Next's standalone server listens on
// HOSTNAME. Render, like any Kubernetes host, sets HOSTNAME to the pod's name and overrides an ENV value from
// the image, so the server listened on the pod name only and Render's proxy answered 502. The start command
// itself must set HOSTNAME.
const dockerfile = readFileSync(join(import.meta.dirname, "..", "docker", "server", "Dockerfile"), "utf8");

const startCommand = (): string[] => JSON.parse(/^CMD (.+)$/m.exec(dockerfile)?.[1] ?? "[]");

describe("server image", () => {
  it("listens on every interface even when the host sets HOSTNAME", () => {
    expect(startCommand()).toEqual(["env", "HOSTNAME=0.0.0.0", "node", "server.js"]);
  });

  it("leaves the port to the host, defaulting to 3000", () => {
    expect(dockerfile).toMatch(/^\s*PORT=3000$/m);
    expect(startCommand().join(" ")).not.toContain("PORT=");
  });
});
