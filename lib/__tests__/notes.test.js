import { beforeEach, describe, expect, it, vi } from "vitest";

const { Note } = vi.hoisted(() => ({
  Note: { find: vi.fn(), findOne: vi.fn(), findOneAndUpdate: vi.fn(), deleteOne: vi.fn(), create: vi.fn() },
}));
vi.mock("@lib/db", () => ({ connectToDB: async () => {} }));
vi.mock("@models/notes", () => ({ default: Note }));

import { notesFor } from "@lib/notes";

const lean = (value) => ({ lean: async () => value, sort: () => ({ lean: async () => value }) });
const USER = "507f1f77bcf86cd799439011";
const NOTE = "507f1f77bcf86cd799439022";

beforeEach(() => vi.clearAllMocks());

describe("notesFor", () => {
  it("scopes every query to the owner", async () => {
    Note.find.mockReturnValue(lean([]));
    Note.findOne.mockReturnValue(lean(null));
    Note.findOneAndUpdate.mockReturnValue(lean(null));
    Note.deleteOne.mockResolvedValue({ deletedCount: 0 });
    const store = notesFor(USER);

    await store.list({ trashed: true });
    expect(Note.find).toHaveBeenCalledWith({ creator: USER, isDeleted: true });

    await expect(store.get(NOTE)).resolves.toBeNull();
    expect(Note.findOne).toHaveBeenCalledWith({ _id: NOTE, creator: USER });

    await expect(store.update(NOTE, { isPinned: true })).resolves.toBeNull();
    expect(Note.findOneAndUpdate.mock.calls[0][0]).toEqual({ _id: NOTE, creator: USER });
    expect(Note.findOneAndUpdate.mock.calls[0][2].timestamps).toBe(false);

    // Someone else's note deletes nothing: same answer as a missing one.
    await expect(store.remove(NOTE)).resolves.toBe(false);
    expect(Note.deleteOne).toHaveBeenCalledWith({ _id: NOTE, creator: USER });
  });

  it("treats a malformed id as not found without querying", async () => {
    const store = notesFor(USER);
    await expect(store.get("nope")).resolves.toBeNull();
    await expect(store.update("nope", {})).resolves.toBeNull();
    await expect(store.remove("nope")).resolves.toBe(false);
    expect(Note.findOne).not.toHaveBeenCalled();
  });

  describe("enforces the Note rules before touching the database", () => {
    const rejects = (promise, message) => expect(promise).rejects.toMatchObject({ status: 400, message });

    it("create requires a title and a body", async () => {
      const store = notesFor(USER);
      await rejects(store.create({ noteTitle: "", noteBody: "body" }), "Title and body are required");
      await rejects(store.create({ noteTitle: "title" }), "Title and body are required");
      await rejects(store.create({ noteTitle: 5, noteBody: "body" }), "Title and body are required");
      expect(Note.create).not.toHaveBeenCalled();
    });

    it("create defaults the color", async () => {
      Note.create.mockResolvedValue({ toObject: () => ({ _id: NOTE }) });
      await notesFor(USER).create({ noteTitle: "t", noteBody: "b" });
      expect(Note.create).toHaveBeenCalledWith(expect.objectContaining({ bgColor: "yellow" }));
    });

    it("update checks only the fields it gets", async () => {
      const store = notesFor(USER);
      await rejects(store.update(NOTE, { noteTitle: "   " }), "Title cannot be empty");
      await rejects(store.update(NOTE, { noteBody: "   " }), "Body cannot be empty");
      await rejects(store.update(NOTE, { bgColor: "magenta" }), "Invalid note color");
      await rejects(store.update(NOTE, { isDeleted: "true" }), "isDeleted must be a boolean");
      await rejects(store.update(NOTE, { isPinned: 1 }), "isPinned must be a boolean");
      expect(Note.findOneAndUpdate).not.toHaveBeenCalled();
    });

    it("caps title and body length", async () => {
      const store = notesFor(USER);
      await rejects(store.update(NOTE, { noteTitle: "a".repeat(61) }), "Title must be 60 characters or fewer");
      await rejects(store.update(NOTE, { noteBody: "a".repeat(10001) }), "Note must be 10000 characters or fewer");
      Note.findOneAndUpdate.mockReturnValue(lean(null));
      await store.update(NOTE, { noteTitle: "a".repeat(60), noteBody: "a".repeat(10000) });
      expect(Note.findOneAndUpdate.mock.calls[0][1]).toEqual({
        $set: { noteTitle: "a".repeat(60), noteBody: "a".repeat(10000) },
      });
    });
  });
});
