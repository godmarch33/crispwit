import { useId } from "react";

/** The Share button's icon in Safari on iPhone: a box with an arrow out of it. */
function ShareIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="mx-0.5 inline-block size-[1.15em] align-[-0.2em] text-ink" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 14.5V3M8 7l4-4 4 4" />
      <path d="M8.5 10H6.5a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8a1.5 1.5 0 0 0-1.5-1.5h-2" />
    </svg>
  );
}

/** How to add Crispwit to the Home Screen on an iPhone: Safari has no install button, so the player is told where to tap. */
export function HomeScreenHint({ onDismiss }: { onDismiss: () => void }) {
  const title = useId();
  return (
    <section aria-labelledby={title} className="rounded-2xl bg-surface p-[18px] ring-1 ring-inset ring-border">
      <h2 id={title} className="text-[17px] font-bold">
        Keep Crispwit one tap away
      </h2>
      <p className="mt-1.5 text-[15px] text-ink-muted">
        Tap Share
        <ShareIcon />, then Add to Home Screen. It opens right on today&apos;s challenge.
      </p>
      <button type="button" onClick={onDismiss} className="mt-4 h-11 rounded-full border-2 border-border px-5 text-[15px] font-bold">
        Got it
      </button>
    </section>
  );
}
