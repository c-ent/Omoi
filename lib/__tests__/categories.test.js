import { beforeEach, describe, expect, it, vi } from "vitest";

const { User, Note } = vi.hoisted(() => ({
  User: { findById: vi.fn(), findOneAndUpdate: vi.fn() },
  Note: { updateMany: vi.fn() },
}));
vi.mock("@lib/db", () => ({ connectToDB: async () => {} }));
vi.mock("@models/user", () => ({ default: User }));
vi.mock("@models/notes", () => ({ default: Note }));

import { categoriesFor } from "@lib/categories";

const lean = (value) => ({ lean: async () => value });
const USER = "u1";
const status = (promise) => promise.then(() => 200, (err) => err.status);

beforeEach(() => {
  vi.clearAllMocks();
  User.findById.mockReturnValue(lean({ colorLabels: { red: "Urgent" } }));
  User.findOneAndUpdate.mockReturnValue(lean({ colorLabels: { red: "Urgent", blue: "Ideas" } }));
});

describe("categoriesFor", () => {
  it("never makes the default color or an unknown key a category", async () => {
    const cats = categoriesFor(USER);
    expect(await status(cats.create("yellow", "Ideas"))).toBe(400);
    expect(await status(cats.create("$where", "Ideas"))).toBe(400);
    expect(await status(cats.remove("yellow"))).toBe(400);
    expect(User.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("enforces unique, non-empty names", async () => {
    const cats = categoriesFor(USER);
    expect(await status(cats.create("blue", " urgent "))).toBe(409);
    expect(await status(cats.create("blue", "   "))).toBe(400);
    expect(await status(cats.rename("red", "URGENT"))).toBe(200); // a rename may keep its own name
  });

  it("creates only on a free color, with a targeted update", async () => {
    await categoriesFor(USER).create("blue", " Ideas ");
    expect(User.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: USER, "colorLabels.blue": { $exists: false } },
      { $set: { "colorLabels.blue": "Ideas" } },
      expect.anything()
    );
  });

  it("remove recolors that key's notes and nothing else", async () => {
    await categoriesFor(USER).remove("red");
    expect(Note.updateMany).toHaveBeenCalledWith({ creator: USER, bgColor: "red" }, { bgColor: "yellow" });
  });

  it("remove of a missing category is a conflict and touches no notes", async () => {
    User.findOneAndUpdate.mockReturnValue(lean(null));
    expect(await status(categoriesFor(USER).remove("green"))).toBe(409);
    expect(Note.updateMany).not.toHaveBeenCalled();
  });
});
