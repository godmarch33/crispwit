import { execFile } from "node:child_process";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterEach, describe, expect, it } from "vitest";

// After a deploy, CI waits until the test environment serves the new build: every Next build answers
// /_next/static/<BUILD_ID>/_buildManifest.js for its own BUILD_ID only. The server here stands in for Render.
const SCRIPT = join(import.meta.dirname, "wait-for-build.sh");
const run = promisify(execFile);

let server: Server;
let servedBuild = "old-build";

async function startServer(): Promise<string> {
  server = createServer((request, response) => {
    response.statusCode = request.url === `/_next/static/${servedBuild}/_buildManifest.js` ? 200 : 404;
    response.end();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

const waitFor = (url: string, build: string, timeoutSeconds: number) =>
  run("bash", [SCRIPT, url, build, String(timeoutSeconds)], { env: { ...process.env, WAIT_INTERVAL: "0.2" } });

afterEach(() => {
  server.close();
  servedBuild = "old-build";
});

describe("waiting for a deployed build", () => {
  it("returns as soon as the server serves the expected build", async () => {
    const url = await startServer();
    servedBuild = "new-build";

    const { stdout } = await waitFor(url, "new-build", 5);

    expect(stdout).toContain("new-build is live");
  });

  it("keeps waiting while the previous build is still served", async () => {
    const url = await startServer();
    setTimeout(() => (servedBuild = "new-build"), 600);

    const started = Date.now();
    await waitFor(url, "new-build", 5);

    expect(Date.now() - started).toBeGreaterThanOrEqual(600);
  });

  it("fails when the build does not arrive in time", async () => {
    const url = await startServer();

    await expect(waitFor(url, "new-build", 1)).rejects.toMatchObject({
      code: 1,
      stderr: expect.stringContaining("new-build did not appear"),
    });
  });
});
