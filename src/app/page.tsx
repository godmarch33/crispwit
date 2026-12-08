import Link from "next/link";
import { Wordmark } from "@/components/Wordmark";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-16">
      <Wordmark className="text-5xl" />
      <h1 className="text-3xl font-bold leading-tight">Five minutes. One sharp win.</h1>
      <p className="text-ink-muted text-lg">
        A daily thinking challenge on money, odds, data and AI. Solve it yourself and keep your week on track.
      </p>
      <Link href="/today" className="grid h-12 place-items-center rounded-xl bg-primary px-6 font-semibold text-on-primary">
        Try today&apos;s challenge
      </Link>
      <Link href="/design" className="text-sm text-primary-text underline underline-offset-4">
        Design tokens
      </Link>
    </main>
  );
}
