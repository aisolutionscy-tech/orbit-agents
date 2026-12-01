import { afterEach, describe, expect, it, vi } from "vitest";
import { FakeProviderError, runFakeProvider } from "./fake";

afterEach(() => vi.useRealTimers());

describe("fake provider", () => {
  it("returns deterministic output and usage", async () => {
    expect(await runFakeProvider("success")).toEqual({
      text: "Demo response",
      usage: { inputTokens: 0, outputTokens: 2 },
    });
  });

  it("returns a typed failure", async () => {
    await expect(runFakeProvider("failure")).rejects.toMatchObject({
      code: "failure",
    });
  });

  it("times out deterministically", async () => {
    vi.useFakeTimers();
    const result = runFakeProvider("timeout");
    const assertion = expect(result).rejects.toMatchObject({ code: "timeout" });
    await vi.advanceTimersByTimeAsync(100);
    await assertion;
  });

  it("supports cancellation before and during a request", async () => {
    const alreadyAborted = new AbortController();
    alreadyAborted.abort();
    await expect(
      runFakeProvider("success", alreadyAborted.signal),
    ).rejects.toBeInstanceOf(FakeProviderError);
    const controller = new AbortController();
    const result = runFakeProvider("timeout", controller.signal);
    controller.abort();
    await expect(result).rejects.toMatchObject({ code: "cancelled" });
  });
});
