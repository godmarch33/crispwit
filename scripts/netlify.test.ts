import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "smol-toml";
import { describe, expect, it } from "vitest";

// The test environment contract (docs/environments.md). Netlify builds a Deploy Preview of every pull request
// with the build CI runs, and never builds production: on the Free plan each production deploy costs 15 of the
// 300 monthly credits, and when they run out Netlify pauses the site. Deploy Previews cost no credits.
const ROOT = join(import.meta.dirname, "..");

type DeploySettings = { command?: string; ignore?: string; environment?: Record<string, string> };
type NetlifyConfig = { build?: DeploySettings; context?: Record<string, DeploySettings> };

const netlify = parse(readFileSync(join(ROOT, "netlify.toml"), "utf8")) as NetlifyConfig;

// Netlify cancels a build when its ignore command exits with 0.
const SKIP_BUILD = "exit 0";

/** Settings Netlify uses in a deploy context: the context's own settings override the [build] ones. */
const settingsFor = (context: string): DeploySettings => ({ ...netlify.build, ...netlify.context?.[context] });

describe("Netlify test environment", () => {
  it("builds a pull request preview with npm run build, as CI does", () => {
    expect(settingsFor("deploy-preview").command).toBe("npm run build");
  });

  it("lets every pull request preview build", () => {
    expect(settingsFor("deploy-preview").ignore).toBeUndefined();
  });

  it("never builds production, which spends Free plan credits", () => {
    expect(settingsFor("production").ignore).toBe(SKIP_BUILD);
  });

  it("takes Node from .nvmrc instead of pinning its own", () => {
    const allSettings = [netlify.build, ...Object.values(netlify.context ?? {})];
    const variables = allSettings.flatMap((settings) => Object.keys(settings?.environment ?? {}));

    expect(variables).not.toContain("NODE_VERSION");
  });
});
