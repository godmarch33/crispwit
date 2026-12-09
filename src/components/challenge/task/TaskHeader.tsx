import type { CoreTask, Task } from "@/lib/types";

/** A line under the question for kinds whose way of answering is not obvious at a glance. */
const HOW_TO: Record<CoreTask["kind"], string | null> = {
  choice: null,
  number: null,
  order: "Tap them from first to last. Tap one again to take it back.",
  multi: "Pick all that apply.",
  sort: null,
  match: null,
};

/** The label ("Challenge 1 of 3", "Bonus"), the question, and how to answer it when that needs saying. */
export function TaskHeader({ task, label }: { task: Task; label: string }) {
  const [question, note] = task.kind === "spot" ? ["Which step is wrong?", task.intro] : [task.prompt, HOW_TO[task.kind]];
  return (
    <header className="mt-6">
      <p className="text-[15px] font-semibold text-primary-text">{label}</p>
      <h1 className="mt-2.5 text-[23px] font-bold leading-[1.25] text-pretty">{question}</h1>
      {note && <p className="mt-2 text-[17px] leading-normal text-ink-muted">{note}</p>}
    </header>
  );
}
