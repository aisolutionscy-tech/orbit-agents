import { useEffect, useState } from "react";
import {
  capabilitiesSchema,
  healthSchema,
  type Capabilities,
} from "@orbit/contracts";
import "./App.css";

const pages = ["Workspace", "Agents", "Projects", "Settings"] as const;
type Page = (typeof pages)[number];

export default function App() {
  const [page, setPage] = useState<Page>("Workspace");
  const [health, setHealth] = useState("Checking API");
  const [capabilities, setCapabilities] = useState<Capabilities | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/health", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Health unavailable");
        healthSchema.parse(await response.json());
        setHealth("API available");
      })
      .catch(() => {
        if (!controller.signal.aborted) setHealth("API unavailable");
      });
    void fetch("/api/v1/capabilities", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        setCapabilities(capabilitiesSchema.parse(await response.json()));
      })
      .catch(() => {
        if (!controller.signal.aborted) setCapabilities(null);
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="layout">
      <header>
        <p className="brand">Orbit Agents</p>
        <p>Pre-alpha demo — no provider connections</p>
      </header>
      <nav aria-label="Main navigation">
        {pages.map((item) => (
          <button
            key={item}
            type="button"
            aria-current={page === item ? "page" : undefined}
            onClick={() => setPage(item)}
          >
            {item}
          </button>
        ))}
      </nav>
      <main>
        <h1>{page}</h1>
        <p>This is a demo shell. {page} functionality is not available yet.</p>
        <section aria-labelledby="provider-heading">
          <h2 id="provider-heading">Provider connections</h2>
          <p>Demo only — all provider connections are unavailable.</p>
          {capabilities?.providers.map((provider) => (
            <p key={provider.id}>{provider.name}: demo / unavailable</p>
          ))}
        </section>
        <p role="status">{health}</p>
      </main>
    </div>
  );
}
