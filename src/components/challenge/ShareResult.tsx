"use client";

import { useState } from "react";
import { useCanShare } from "@/hooks/useCanShare";
import { copyText, type ShareMessage } from "./share";

/** The player closed the share sheet without picking an app: nothing went wrong. */
const isCanceled = (error: unknown) => error instanceof DOMException && error.name === "AbortError";

/**
 * Passes the result on: the system share sheet where the browser has one, copying where it doesn't
 * (or the sheet fails), the result as selectable text when copying is blocked, and the no-spoilers promise.
 */
export function ShareResult({ message }: { message: ShareMessage }) {
  const canShare = useCanShare();
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const text = copyText(message);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  }

  async function share() {
    try {
      await navigator.share(message);
    } catch (error) {
      if (!isCanceled(error)) await copy();
    }
  }

  return (
    <>
      <button type="button" onClick={canShare ? share : copy} className="mt-5 h-14 w-full rounded-full bg-primary text-[17px] font-bold text-on-primary">
        {copied === "ok" ? "Copied. Paste it anywhere." : canShare ? "Share your result" : "Copy your result"}
      </button>
      {copied === "fail" && (
        <>
          <p className="mt-3 text-[15px] text-ink-muted">Copy didn&apos;t work here. Select the text below instead.</p>
          <pre className="mt-2 select-all whitespace-pre-wrap rounded-xl bg-surface-2 p-3 text-[15px]">{text}</pre>
        </>
      )}
      <p className="mt-2.5 text-[15px] text-ink-muted">Shares the squares only, never the answers.</p>
    </>
  );
}
