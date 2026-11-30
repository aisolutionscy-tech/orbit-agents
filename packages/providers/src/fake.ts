export type FakeProviderErrorCode = "failure" | "timeout" | "cancelled";

export class FakeProviderError extends Error {
  constructor(readonly code: FakeProviderErrorCode) {
    super(`Fake provider ${code}`);
    this.name = "FakeProviderError";
  }
}

export type FakeProviderResult = {
  text: string;
  usage: { inputTokens: number; outputTokens: number };
};

export function runFakeProvider(
  mode: "success" | "failure" | "timeout",
  signal?: AbortSignal,
): Promise<FakeProviderResult> {
  if (signal?.aborted)
    return Promise.reject(new FakeProviderError("cancelled"));
  if (mode === "failure")
    return Promise.reject(new FakeProviderError("failure"));
  if (mode === "success") {
    return Promise.resolve({
      text: "Demo response",
      usage: { inputTokens: 0, outputTokens: 2 },
    });
  }
  return new Promise((_, reject) => {
    const cancel = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", cancel);
      reject(new FakeProviderError("cancelled"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", cancel);
      reject(new FakeProviderError("timeout"));
    }, 100);
    signal?.addEventListener("abort", cancel, { once: true });
  });
}
