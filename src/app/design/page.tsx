import type { Metadata } from "next";
import tokens from "@/styles/tokens.json";
import { Wordmark } from "@/components/Wordmark";

export const metadata: Metadata = { title: "Design tokens", robots: { index: false } };

const states = [
  { key: "win", label: "Solved yourself", emoji: "🟧" },
  { key: "hint", label: "Solved with hint", emoji: "🟦" },
  { key: "missed", label: "Missed", emoji: "⬛" },
  { key: "star", label: "Perfect", emoji: "⭐" },
] as const;

const cls = {
  win: { solid: "bg-win", soft: "bg-win-soft" },
  hint: { solid: "bg-hint", soft: "bg-hint-soft" },
  missed: { solid: "bg-missed", soft: "bg-missed-soft" },
  star: { solid: "bg-star", soft: "bg-star-soft" },
} as const;

const week = ["win", "win", "hint", "missed", "win", "star", "empty"] as const;

export default function DesignPage() {
  const names = Object.keys(tokens.themes.light) as (keyof typeof tokens.themes.light)[];
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <Wordmark className="text-4xl" />
      <p className="mt-2 text-ink-muted">{tokens.name}</p>

      <section className="mt-10 rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-xl font-bold">Game states</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {states.map((s) => (
            <div key={s.key} className={`rounded-xl p-4 ${cls[s.key].soft}`}>
              <div className={`h-10 w-10 rounded-lg ${cls[s.key].solid}`} />
              <p className="mt-3 font-semibold">{s.label}</p>
              <p className="text-sm text-ink-muted">Share: {s.emoji}</p>
            </div>
          ))}
        </div>
        <h3 className="mt-8 font-semibold">This week · 5 of 7</h3>
        <div className="mt-3 flex gap-2">
          {week.map((d, i) => (
            <span key={i} className={`h-9 flex-1 rounded-md ${d === "empty" ? "border border-border bg-surface-2" : cls[d].solid}`} />
          ))}
        </div>
        <button className="mt-6 h-12 rounded-xl bg-win px-6 font-semibold text-on-win">You solved it 🎉</button>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold">All tokens</h2>
        <table className="mt-4 w-full text-sm">
          <thead className="text-left text-ink-muted">
            <tr><th className="py-2">Token</th><th>Light</th><th>Dark</th></tr>
          </thead>
          <tbody>
            {names.map((n) => (
              <tr key={n} className="border-t border-border">
                <td className="py-2 font-mono">--cw-{n}</td>
                {(["light", "dark"] as const).map((t) => (
                  <td key={t}>
                    <span className="inline-flex items-center gap-2 font-mono">
                      <span className="h-5 w-5 rounded border border-border" style={{ background: tokens.themes[t][n] }} />
                      {tokens.themes[t][n]}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
