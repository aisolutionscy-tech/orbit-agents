import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sourceHash =
  "2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08";
const ownerComment =
  "https://github.com/aisolutionscy-tech/orbit-agents/issues/4#issuecomment-7318395036";
const ownerComment005008 =
  "https://github.com/aisolutionscy-tech/orbit-agents/issues/6#issuecomment-7341210502";
const providerOwnerComment =
  "https://github.com/aisolutionscy-tech/orbit-agents/issues/6#issuecomment-7341492078";
const fields = [
  "decision",
  "approver",
  "date",
  "decision_timestamp",
  "source_sha256",
  "alternatives",
  "rationale",
  "decision_time_evidence",
  "deferred_test_ids",
  "implementation_verification_status",
];

function missingFields(record: string): string[] {
  return fields.filter(
    (field) =>
      !new RegExp(`^- \\*\\*${field}:\\*\\*[ \\t]+\\S.*$`, "m").test(record),
  );
}

function declaresAcceptance(record: string): boolean {
  return /(?:\*\*)?(?:acceptance\s+decision|decision|status)(?:\*\*)?:\s*(?:\*\*)?\s*`?(?:\[[xX]\]\s*)?accepted\b/i.test(
    record,
  );
}

describe("ARCH-01 human decision records", () => {
  it.each(["001", "002", "003", "004"])(
    "records complete, attributable ADR-%s sign-off without claiming verification",
    (id) => {
      const record = readFileSync(`docs/adr/ADR-${id}.md`, "utf8");
      expect(missingFields(record)).toEqual([]);
      expect(record).toContain("**decision:** Accepted as recommended");
      expect(record).toContain(
        "**approver:** Minas Eleftheriou (@aisolutionscy-tech)",
      );
      expect(record).toContain("**date:** 2026-12-01");
      expect(record).toContain("**decision_timestamp:** 2026-12-01T16:53:03Z");
      expect(record).toContain(sourceHash);
      expect(record).toContain(ownerComment);
      expect(record).toContain(
        "**implementation_verification_status:** `not_started`",
      );
    },
  );

  it.each(["005", "006", "007", "008"])(
    "records complete, attributable ADR-%s sign-off from the issue #6 owner comment",
    (id) => {
      const record = readFileSync(`docs/adr/ADR-${id}.md`, "utf8");
      expect(missingFields(record)).toEqual([]);
      expect(record).toContain("**decision:** Accepted as recommended");
      expect(record).toContain(
        "**approver:** Minas Eleftheriou (@aisolutionscy-tech)",
      );
      expect(record).toContain("**date:** 2026-12-02");
      expect(record).toContain("**decision_timestamp:** 2026-12-02T09:37:03Z");
      expect(record).toContain(sourceHash);
      expect(record).toContain(ownerComment005008);
      expect(record).toContain(
        "**implementation_verification_status:** `not_started`",
      );
    },
  );

  it("detects every missing or empty sign-off field", () => {
    const record = readFileSync("docs/adr/ADR-001.md", "utf8");
    for (const field of fields) {
      const omitted = record.replace(
        new RegExp(`^- \\*\\*${field}:\\*\\*.*$`, "m"),
        "",
      );
      const empty = record.replace(
        new RegExp(`^- \\*\\*${field}:\\*\\*.*$`, "m"),
        `- **${field}:**`,
      );
      expect(missingFields(omitted)).toContain(field);
      expect(missingFields(empty)).toContain(field);
    }
  });

  it("detects accepted status and checked acceptance boxes in separate records", () => {
    expect(declaresAcceptance("**decision:** Accepted as recommended")).toBe(
      true,
    );
    expect(declaresAcceptance("**decision:** [x] Accepted")).toBe(true);
    expect(
      declaresAcceptance(
        "**Acceptance decision:** `[x] Accepted  [ ] Rejected  [ ] Superseded`",
      ),
    ).toBe(true);
    expect(
      declaresAcceptance(
        "**Acceptance decision:** `[ ] Accepted  [ ] Rejected  [ ] Superseded`",
      ),
    ).toBe(false);
  });

  it("registers ADR-005–008 and the owner-selected first provider", () => {
    const pack = readFileSync(
      "docs/reference/ARCH-01_DECISION_PACK.md",
      "utf8",
    );
    for (const id of ["005", "006", "007", "008"]) {
      const row = pack.split("\n").find((l) => l.startsWith(`| ADR-${id} |`));
      expect(row).toContain("| Accepted as recommended |");
      expect(row).toContain(`[ADR-${id}](../adr/ADR-${id}.md)`);
    }
    expect(pack).toContain("**First provider:** `OpenAI API`");
    expect(pack).toContain(providerOwnerComment);
    expect(pack).toContain(
      "- [x] First provider selected and validated at decision time",
    );
    expect(pack).toContain(
      "- [x] BE-01 authorized to begin after this record is reviewed and merged",
    );
  });

  it("records the provider decision without claiming live credential verification", () => {
    const record = readFileSync(
      "docs/reference/OPENAI_PROVIDER_SELECTION.md",
      "utf8",
    );
    expect(record).toContain(
      "**decision:** OpenAI API is the first M1 provider adapter.",
    );
    expect(record).toContain(
      "**approver:** Minas Eleftheriou (@aisolutionscy-tech)",
    );
    expect(record).toContain("**decision_timestamp:** 2026-12-02T09:47:28Z");
    expect(record).toContain(sourceHash);
    expect(record).toContain(providerOwnerComment);
    expect(record).toContain("USD $5 prepaid only");
    expect(record).toContain("auto-reload OFF");
    expect(record).toContain(
      "**implementation_verification_status:** `not_started`",
    );
    expect(record).toContain("no provider call was made");
    expect(record).not.toMatch(/sk-[A-Za-z0-9_-]{20,}/);
  });
});
