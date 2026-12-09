import type { Task } from "@/lib/types";

/** The label ("Challenge 1 of 3", "Bonus") and the question. */
export function TaskHeader({ task, label }: { task: Task; label: string }) {
  return (
    <header className="mt-6">
      <p className="text-[15px] font-semibold text-primary-text">{label}</p>
      <h1 className="mt-2.5 text-[23px] font-bold leading-[1.25] text-pretty">{task.kind === "spot" ? "Which step is wrong?" : task.prompt}</h1>
      {task.kind === "spot" && <p className="mt-2 text-[17px] leading-normal text-ink-muted">{task.intro}</p>}
    </header>
  );
}
