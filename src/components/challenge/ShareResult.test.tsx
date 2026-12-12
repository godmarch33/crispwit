import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShareResult } from "./ShareResult";
import { copyText, type ShareMessage } from "./share";

const message: ShareMessage = { text: "Crispwit #9 · 2 of 3 on my own\n🟧🟦🟧 ⬜", url: "https://crispwit.com/s/9?g=whwx" };

/** A phone browser: navigator.share opens the system share sheet. */
function withShareSheet(share: (data: ShareData) => Promise<void>) {
  const spy = vi.fn(share);
  Object.defineProperty(navigator, "share", { value: spy, configurable: true });
  return spy;
}

function show() {
  const user = userEvent.setup();
  render(<ShareResult message={message} />);
  return user;
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "share");
});

describe("ShareResult", () => {
  it("opens the share sheet with the squares and the link apart where the browser has one", async () => {
    const share = withShareSheet(async () => {});
    const user = show();
    await user.click(screen.getByRole("button", { name: "Share your result" }));
    expect(share).toHaveBeenCalledWith(message);
  });

  it("leaves things as they were when the player closes the share sheet", async () => {
    withShareSheet(async () => {
      throw new DOMException("Share canceled", "AbortError");
    });
    const user = show();
    const copy = vi.spyOn(navigator.clipboard, "writeText");
    await user.click(screen.getByRole("button", { name: "Share your result" }));
    expect(copy).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Share your result" })).toBeInTheDocument();
  });

  it("copies the result instead when the share sheet fails", async () => {
    withShareSheet(async () => {
      throw new DOMException("Not allowed", "NotAllowedError");
    });
    const user = show();
    await user.click(screen.getByRole("button", { name: "Share your result" }));
    expect(await navigator.clipboard.readText()).toBe(copyText(message));
    expect(screen.getByRole("button", { name: "Copied. Paste it anywhere." })).toBeInTheDocument();
  });

  it("copies the squares with the link on the last line where there is no share sheet", async () => {
    const user = show();
    await user.click(screen.getByRole("button", { name: "Copy your result" }));
    expect(await navigator.clipboard.readText()).toBe(`${message.text}\n${message.url}`);
  });
});
