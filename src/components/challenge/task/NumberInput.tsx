import { useId, useState } from "react";
import { parseNumber } from "@/lib/answers";
import type { Attempt } from "@/lib/attempt";
import type { NumberTask } from "@/lib/types";

/** Type a number; Enter checks it. The numbers already tried are listed under the field. */
export function NumberInput({
  task,
  attempt,
  onAnswer,
  onSubmit,
}: {
  task: NumberTask;
  attempt: Attempt;
  onAnswer: (value: number | null) => void;
  onSubmit: () => void;
}) {
  const [text, setText] = useState("");
  const inputId = useId();
  const locked = attempt.result !== null;
  return (
    <div>
      <label htmlFor={inputId} className="sr-only">
        Your answer
      </label>
      <div className="flex h-16 items-center gap-2 rounded-xl border-2 border-border bg-surface px-4 focus-within:border-primary">
        {task.prefix && <span className="text-2xl font-bold text-ink-muted">{task.prefix}</span>}
        <input
          id={inputId}
          inputMode="decimal"
          autoComplete="off"
          value={text}
          disabled={locked}
          onChange={(e) => {
            setText(e.target.value);
            onAnswer(parseNumber(e.target.value));
          }}
          onKeyDown={(e) => e.key === "Enter" && onSubmit()}
          placeholder="Type a number"
          className="h-full w-full bg-transparent text-2xl font-bold tabular-nums outline-none placeholder:text-lg placeholder:font-normal placeholder:text-ink-muted"
        />
        {task.suffix && <span className="flex-none text-[17px] text-ink-muted">{task.suffix}</span>}
      </div>
      {attempt.wrong.length > 0 && !locked && (
        <p className="mt-2 text-[15px] text-ink-muted">Tried: {attempt.wrong.map((w) => w.toLocaleString("en-US")).join(", ")}</p>
      )}
    </div>
  );
}
