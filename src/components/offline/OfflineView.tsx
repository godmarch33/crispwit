import { Wordmark } from "@/components/Wordmark";
import { TryAgain } from "./TryAgain";

/** What a page shows when it can't load for lack of a connection: the service worker serves it in the page's place. */
export function OfflineView() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-5">
      <Wordmark className="text-2xl" />
      <div className="my-auto py-10">
        <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-tight">You&apos;re offline.</h1>
        <p className="mt-3 text-[17px] text-ink-muted">Crispwit needs a connection to open. Your progress is saved on this phone.</p>
      </div>
      <TryAgain />
    </main>
  );
}
