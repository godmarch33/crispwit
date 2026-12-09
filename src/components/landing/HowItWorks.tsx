import { TOPIC_LABEL } from "@/content/days";

// "5 of 7" is the weekly goal, WEEKLY_GOAL in src/lib/progress.ts. That module is a client one, so a server
// component can't read the number from it; D3 moves it into a plain lib module (note in docs/MVP_PLAN.md).
const STEPS = [
  { title: "A 60-second idea", text: "One idea that changes how you read numbers: base rates, compounding, what an AI gets wrong." },
  { title: "Three challenges", text: "Pick, type, sort or match. Hints are free, and amber is only for the ones you solve on your own." },
  { title: "Spot the AI's mistake", text: "The bonus: an AI works through the day's idea and slips. Find the step where it goes wrong." },
  { title: "Aim for 5 of 7", text: "Your week counts, not a streak. Missing a day resets nothing." },
];

/** What a day holds, step by step, and the topics the days rotate through. */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works" className="border-t border-border">
      <div className="mx-auto w-full max-w-md px-5 py-12">
        <h2 id="how-it-works" className="text-[28px] font-extrabold leading-tight tracking-[-0.02em]">
          How it works
        </h2>
        <ol aria-label="A day on Crispwit" className="mt-6 flex flex-col gap-5">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3.5">
              <span aria-hidden className="mt-0.5 grid size-7 flex-none place-items-center rounded-lg bg-surface-2 text-[15px] font-extrabold text-ink-muted">
                {i + 1}
              </span>
              <div>
                <h3 className="text-[17px] font-bold">{step.title}</h3>
                <p className="mt-1 text-[16px] leading-normal text-ink-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <h3 className="mt-9 text-[15px] font-semibold text-ink-muted">Topics</h3>
        <ul aria-label="Topics" className="mt-3 flex flex-wrap gap-2">
          {Object.values(TOPIC_LABEL).map((label) => (
            <li key={label} className="rounded-full bg-surface-2 px-3.5 py-2 text-[15px] font-semibold">
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
