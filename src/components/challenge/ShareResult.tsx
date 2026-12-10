"use client";

import { useState } from "react";

/** Passes the result on: the copy button, the result as selectable text when copying is blocked, and the no-spoilers promise. */
export function ShareResult({ text }: { text: string }) {
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  }

  return (
    <>
      <button type="button" onClick={copy} className="mt-5 h-14 w-full rounded-full bg-primary text-[17px] font-bold text-on-primary">
        {copied === "ok" ? "Copied. Paste it anywhere." : "Copy your result"}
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
