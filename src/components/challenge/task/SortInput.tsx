import { useState } from "react";
import type { Attempt } from "@/lib/attempt";
import { assign, complete, type Draft } from "@/lib/drafts";
import type { SortTask } from "@/lib/types";
import { PillRows } from "./PillRows";

/** Put each item in one of two groups. Once decided, the right groups show. */
export function SortInput({ task, attempt, onAnswer }: { task: SortTask; attempt: Attempt; onAnswer: (groups: number[] | null) => void }) {
  const [draft, setDraft] = useState<Draft>(() => task.items.map(() => null));
  return (
    <PillRows
      rows={task.items}
      options={task.groups}
      picked={attempt.result ? task.answer : draft}
      result={attempt.result}
      onPick={(item, group) => {
        const next = assign(draft, item, group);
        setDraft(next);
        onAnswer(complete(next));
      }}
    />
  );
}
