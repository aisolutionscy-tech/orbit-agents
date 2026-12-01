import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sourceHash =
  "2e0928b72fd3723d82be02673d5b92013e3e2145418057cf864e6e74341fee08";
const ownerComment =
  "https://github.com/aisolutionscy-tech/orbit-agents/issues/4#issuecomment-7318395036";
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

function pendingRow(register: string, id: string): boolean {
  const row = register.split("\n").find((line) => line.startsWith(`| ${id} |`));
  const cells = row?.split("|").map((cell) => cell.trim());
  return cells?.[3] === "Proposed" && cells[4] === "Pending";
}

function declaresAcceptance(record: string): boolean {
  return /(?:\*\*)?(?:acceptance\s+decision|decision|status)(?:\*\*)?:\s*(?:\*\*)?\s*`?(?:\[[xX]\]\s*)?accepted\b/i.test(
    record,
  );
}

describe("ARCH-01A human decision records", () => {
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

  it.each(["005", "006", "007", "008"])(
    "keeps ADR-%s pending in the register and unsigned templates",
    (id) => {
      const pack = readFileSync(
        "docs/reference/ARCH-01_DECISION_PACK.md",
        "utf8",
      );
      expect(pendingRow(pack, `ADR-${id}`)).toBe(true);
      expect(
        pendingRow(
          pack.replace(`| ADR-${id} |`, `| ADR-${id} |`.replace(id, "999")),
          `ADR-${id}`,
        ),
      ).toBe(false);
      const row = pack
        .split("\n")
        .find((line) => line.startsWith(`| ADR-${id} |`));
      expect(
        pendingRow(
          pack.replace(row!, row!.replace("| Pending |", "| Accepted |")),
          `ADR-${id}`,
        ),
      ).toBe(false);
      const section = pack
        .split(`### ADR-${id} —`)[1]
        ?.split("\n### ADR-")[0]
        ?.split("\n## 4.")[0];
      expect(section).toContain(
        "**Acceptance decision:** `[ ] Accepted  [ ] Rejected  [ ] Superseded`",
      );
      for (const file of readdirSync("docs/adr").filter((name) =>
        new RegExp(`^ADR-${id}(?:[.-]|$)`, "i").test(name),
      )) {
        expect(
          declaresAcceptance(readFileSync(`docs/adr/${file}`, "utf8")),
        ).toBe(false);
      }
    },
  );
});
