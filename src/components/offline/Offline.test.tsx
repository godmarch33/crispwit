import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OfflineView } from "./OfflineView";
import { ServiceWorker } from "./ServiceWorker";

describe("OfflineView", () => {
  it("says the page needs a connection, that progress is safe, and offers to try again", () => {
    render(<OfflineView />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("You're offline.");
    expect(screen.getByText("Crispwit needs a connection to open. Your progress is saved on this phone.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});

describe("ServiceWorker", () => {
  const register = vi.fn<(url: string) => Promise<unknown>>();

  function inBrowserWithServiceWorkers(registerWith: (url: string) => Promise<unknown> = register) {
    Object.defineProperty(navigator, "serviceWorker", { value: { register: registerWith }, configurable: true });
  }

  afterEach(() => {
    vi.unstubAllEnvs();
    register.mockReset();
    Reflect.deleteProperty(navigator, "serviceWorker");
  });

  it("registers the service worker that keeps the offline page", () => {
    vi.stubEnv("NODE_ENV", "production");
    inBrowserWithServiceWorkers();
    register.mockResolvedValue({});
    render(<ServiceWorker />);
    expect(register).toHaveBeenCalledWith("/sw.js");
  });

  it("lets the site work as before when registering fails", async () => {
    vi.stubEnv("NODE_ENV", "production");
    // A plain function, not vi.fn: a spy handles the promises it returns, which would hide an unhandled rejection.
    let attempts = 0;
    inBrowserWithServiceWorkers(() => {
      attempts += 1;
      return Promise.reject(new TypeError("Failed to register a ServiceWorker"));
    });
    const { container } = render(<ServiceWorker />);
    expect(attempts).toBe(1);
    // An unhandled rejection would surface after this tick and fail the run.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(container).toBeEmptyDOMElement();
  });

  it("stays out of development, where a cached page would get in the way", () => {
    vi.stubEnv("NODE_ENV", "development");
    inBrowserWithServiceWorkers();
    render(<ServiceWorker />);
    expect(register).not.toHaveBeenCalled();
  });

  it("does nothing in browsers without service workers", () => {
    vi.stubEnv("NODE_ENV", "production");
    const { container } = render(<ServiceWorker />);
    expect(container).toBeEmptyDOMElement();
  });
});
