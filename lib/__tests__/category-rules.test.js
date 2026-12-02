import { describe, expect, it } from "vitest";
import { canBeCategory, categoryNameProblem, freeColors } from "@lib/category-rules";

const labels = { red: "Urgent", blue: "Ideas" };

describe("categoryNameProblem", () => {
  it("accepts a new trimmed name", () => {
    expect(categoryNameProblem(labels, "  Work ")).toBeNull();
  });

  it("rejects blank, non-string and over-long names with 400", () => {
    expect(categoryNameProblem(labels, "   ").status).toBe(400);
    expect(categoryNameProblem(labels, 42).status).toBe(400);
    expect(categoryNameProblem(labels, "x".repeat(25)).status).toBe(400);
  });

  it("rejects a duplicate, case-insensitively, with 409, but lets a rename keep its own name", () => {
    expect(categoryNameProblem(labels, " urgent ").status).toBe(409);
    expect(categoryNameProblem(labels, "URGENT", "red")).toBeNull();
  });
});

describe("freeColors / canBeCategory", () => {
  it("never offers the default color or a named one", () => {
    expect(canBeCategory("yellow")).toBe(false);
    expect(canBeCategory("$where")).toBe(false);
    expect(freeColors(["yellow", "red", "green", "blue", "teal"], labels)).toEqual(["green", "teal"]);
  });
});
