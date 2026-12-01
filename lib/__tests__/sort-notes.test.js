import { describe, expect, it } from "vitest";
import { sortNotes } from "@lib/sort-notes";

const notes = [
  { _id: "a", noteTitle: "banana", createdAt: "2026-01-03", updatedAt: "2026-01-04" },
  { _id: "b", noteTitle: "Apple", createdAt: "2026-01-01", updatedAt: "2026-01-06", isPinned: true },
  { _id: "c", noteTitle: "cherry", createdAt: "2026-01-05", updatedAt: "2026-01-05" },
  { _id: "d", noteTitle: "date", createdAt: "2026-01-02", updatedAt: "2026-01-02", isPinned: true },
];
const ids = (list) => list.map((n) => n._id).join("");

describe("sortNotes", () => {
  it("puts pinned notes first, then sorts each group", () => {
    expect(ids(sortNotes(notes, "edited"))).toBe("bdca");
    expect(ids(sortNotes(notes, "created"))).toBe("dbca");
    expect(ids(sortNotes(notes, "title"))).toBe("bdac");
  });

  it("falls back to the ObjectId time for notes saved without timestamps", () => {
    const legacy = [
      { _id: "60000000aaaaaaaaaaaaaaaa", noteTitle: "old" },
      { _id: "6a000000aaaaaaaaaaaaaaaa", noteTitle: "newer" },
      { _id: "50000000aaaaaaaaaaaaaaaa", noteTitle: "edited", updatedAt: "2030-01-01" },
    ];
    expect(sortNotes(legacy, "edited").map((n) => n.noteTitle)).toEqual(["edited", "newer", "old"]);
    expect(sortNotes(legacy, "created").map((n) => n.noteTitle)).toEqual(["newer", "old", "edited"]);
  });

  it("defaults to recently edited and leaves the input untouched", () => {
    expect(ids(sortNotes(notes))).toBe("bdca");
    expect(ids(notes)).toBe("abcd");
  });
});
