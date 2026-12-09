import { useState } from "react";
import type { Attempt } from "@/lib/attempt";
import { complete, pair, type Draft } from "@/lib/drafts";
import type { MatchTask } from "@/lib/types";
import { PillRows } from "./PillRows";

/** Give each left item its partner from the right; a partner moves if picked for another item. Once decided, the right pairs show. */
export function MatchInput({ task, attempt, onAnswer }: { task: MatchTask; attempt: Attempt; onAnswer: (pairs: number[] | null) => void }) {
  const [draft, setDraft] = useState<Draft>(() => task.left.map(() => null));
  return (
    <PillRows
      rows={task.left}
      options={task.right}
      picked={attempt.result ? task.answer : draft}
      result={attempt.result}
      exclusive
      onPick={(item, partner) => {
        const next = pair(draft, item, partner);
        setDraft(next);
        onAnswer(complete(next));
      }}
    />
  );
}
