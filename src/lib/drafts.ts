// Answers being built on screen, before Check. Each input keeps a draft and hands the
// finished answer up once every part is set (see `complete`).

/** A multi-part answer while it is being entered: null marks a part not set yet. */
export type Draft = (number | null)[];

/** The order after tapping `item`: a new item goes next; a placed one is taken back with every item after it. */
export function tapInOrder(order: number[], item: number): number[] {
  const at = order.indexOf(item);
  return at === -1 ? [...order, item] : order.slice(0, at);
}

/** The picks after tapping `choice`: added if it was not picked, removed if it was. Kept in ascending order. */
export function togglePick(picked: number[], choice: number): number[] {
  return picked.includes(choice) ? picked.filter((p) => p !== choice) : [...picked, choice].sort((a, b) => a - b);
}

/** The draft with `item` put in group `group`. Other items keep their groups. */
export function assign(draft: Draft, item: number, group: number): Draft {
  return draft.map((g, i) => (i === item ? group : g));
}

/** The draft with `item` paired to `partner`. A partner belongs to one item, so whoever had it loses it. */
export function pair(draft: Draft, item: number, partner: number): Draft {
  return draft.map((p, i) => (i === item ? partner : p === partner ? null : p));
}

/** The finished answer once every part is set, otherwise null. */
export function complete(draft: Draft): number[] | null {
  return draft.every((p) => p !== null) ? (draft as number[]) : null;
}
