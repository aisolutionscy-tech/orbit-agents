import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const path = "docs/reference/ARCH-01B_RECOMMENDATIONS.md";
const required = [
  "recommendation",
  "alternatives",
  "tradeoffs",
  "security",
  "decision_criteria",
  "deferred_verification_ids",
];

function section(doc: string, id: string): string {
  return doc.split(`## ${id} —`)[1]?.split(/\n## /)[0] ?? "";
}

function ownerDecisions(doc: string): string[] {
  return doc
    .split("\n")
    .filter((line) => /^\| (ADR-00[5-8]|Provider choice)\s/.test(line))
    .map((line) => line.split("|")[4]?.trim() ?? "");
}

function claimsAcceptance(doc: string): boolean {
  return /(?:\*\*)?(?:owner decision|decision|status)(?:\*\*)?:\s*(?:\*\*)?\s*`?accepted\b/i.test(
    doc,
  );
}

describe("ARCH-01B decision-support recommendations", () => {
  const doc = readFileSync(path, "utf8");

  it.each(["005", "006", "007", "008"])(
    "ADR-%s has every required recommendation field",
    (id) => {
      const body = section(doc, `ADR-${id}`);
      for (const field of required) {
        expect(body).toMatch(new RegExp(`^- \\*\\*${field}`, "m"));
      }
    },
  );

  it("records the four accepted ADRs and the selected provider", () => {
    expect(ownerDecisions(doc)).toEqual([
      "Accepted",
      "Accepted",
      "Accepted",
      "Accepted",
      "Accepted",
    ]);
  });

  it("detects accepted status only when it is explicit", () => {
    expect(claimsAcceptance("**decision:** Accepted")).toBe(true);
    expect(claimsAcceptance("**status:** Pending")).toBe(false);
  });

  it("records the bounded OpenAI decision without embedding credentials", () => {
    expect(doc).toContain("OpenAI API is the first M1 adapter");
    expect(doc).toContain("USD $5 prepaid only");
    expect(doc).toContain("auto-reload OFF");
    expect(doc).toContain("no model is assumed available");
    expect(doc).not.toMatch(/sk-[A-Za-z0-9_-]{20,}/);
  });

  it("does not modify signed ADR-001–004 status", () => {
    for (const id of ["001", "002", "003", "004"]) {
      expect(readFileSync(`docs/adr/ADR-${id}.md`, "utf8")).toContain(
        "**decision:** Accepted as recommended",
      );
    }
  });
});
