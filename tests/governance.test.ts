import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const agents = readFileSync("AGENTS.md", "utf8");
const governance = readFileSync("docs/GOVERNANCE.md", "utf8");

describe("agent approval gates", () => {
  it("keeps the no-self-approval rules intact", () => {
    expect(agents).toContain(
      "3. Never accept or sign an ADR on behalf of a human.",
    );
    expect(agents).toContain(
      "8. No agent may approve its own work order, merge its own pull request",
    );
  });

  it("defines pre-authorization and modes without relaxing the gates", () => {
    expect(governance).toContain("## Owner pre-authorization");
    expect(governance).toContain("## Working modes");
    expect(governance).toContain("authored by the owner's own GitHub account");
    expect(governance).toContain("Anything not named stays Pending");
    expect(governance).toContain(
      "In every mode, agents cannot accept or sign an ADR",
    );
    expect(agents).toContain("They never relax rules 3 and 8.");
  });

  it("detects a mode that grants approval", () => {
    const weakened = governance.replace(
      "agents cannot accept or sign an ADR",
      "agents can accept or sign an ADR",
    );
    expect(weakened).not.toContain(
      "In every mode, agents cannot accept or sign an ADR",
    );
  });
});
