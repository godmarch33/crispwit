"use client";

/** Loads the page the player asked for again: the address is still theirs, only the content is the offline page. */
export function TryAgain() {
  return (
    <button type="button" onClick={() => window.location.reload()} className="h-14 w-full rounded-full bg-primary text-[17px] font-bold text-on-primary">
      Try again
    </button>
  );
}
