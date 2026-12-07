import { describe, expect, it } from "vitest";
import { classify } from "@/lib/api";

describe("recommendation tiers", () => {
  it("cutoff up to 2 above score is Dream", () => expect(classify(95, 96.5)).toBe("Dream"));
  it("cutoff at or just below score is Moderate", () => expect(classify(95, 94)).toBe("Moderate"));
  it("cutoff well below score is Safe", () => expect(classify(95, 91)).toBe("Safe"));
  it("cutoff far above score is excluded", () => expect(classify(90, 99)).toBeNull());
});
