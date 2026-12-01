import { describe, expect, it } from "vitest";
import { formatRelativeDay } from "@lib/format-date";

describe("formatRelativeDay", () => {
  const now = new Date(2026, 11, 1, 9, 0);

  it("labels today and yesterday by calendar day", () => {
    expect(formatRelativeDay(new Date(2026, 11, 1, 0, 5), now)).toBe("today");
    expect(formatRelativeDay(new Date(2026, 10, 30, 23, 59), now)).toBe("yesterday");
  });

  it("falls back to a short date, with year only when it differs", () => {
    expect(formatRelativeDay(new Date(2026, 10, 28), now)).toBe("Nov 28");
    expect(formatRelativeDay(new Date(2025, 10, 28), now)).toBe("Nov 28, 2025");
  });

  it("returns an empty string for missing or invalid input", () => {
    expect(formatRelativeDay(undefined, now)).toBe("");
    expect(formatRelativeDay("not a date", now)).toBe("");
  });
});
