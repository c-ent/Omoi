import { afterEach, describe, expect, it, vi } from "vitest";
import { noteApi, runBulk, visibleSelection } from "@lib/note-client";

const reply = (status, body) => ({ ok: status < 400, status, json: async () => body });

afterEach(() => vi.unstubAllGlobals());

describe("noteApi", () => {
  it("returns the parsed body on success", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => reply(200, { _id: "a", isPinned: true })));
    await expect(noteApi.pin("a", true)).resolves.toEqual({ _id: "a", isPinned: true });
    expect(fetch).toHaveBeenCalledWith(
      "/api/note/a",
      expect.objectContaining({ method: "PATCH", body: '{"isPinned":true}' })
    );
  });

  it("throws the server's error text, or the fallback", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => reply(404, { error: "Note not found" })));
    await expect(noteApi.trash("a")).rejects.toThrow("Note not found");

    vi.stubGlobal("fetch", vi.fn(async () => reply(500, null)));
    await expect(noteApi.restore("a")).rejects.toThrow("Could not restore note.");

    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new TypeError("offline");
    }));
    await expect(noteApi.destroy("a")).rejects.toThrow("Could not delete note.");
  });
});

describe("runBulk", () => {
  it("counts rejected calls only and reports which ids worked", async () => {
    // A resolved call counts as done whatever it returns: no boolean contract.
    const op = async (id) => {
      if (id !== "a") throw new Error("no");
      return undefined;
    };
    await expect(runBulk(["a"], op, "deleted")).resolves.toEqual({ done: ["a"], message: "" });
    await expect(runBulk(["a", "b"], op, "deleted")).resolves.toEqual({
      done: ["a"],
      message: "1 note could not be deleted.",
    });
    await expect(runBulk(["b", "c"], op, "restored")).resolves.toEqual({
      done: [],
      message: "2 notes could not be restored.",
    });
  });
});

describe("visibleSelection", () => {
  const notes = (...ids) => ids.map((_id) => ({ _id }));

  it("counts only selected ids the view still shows", () => {
    expect(visibleSelection(["a", "b"], notes("b", "c"))).toEqual({ ids: ["b", "c"], selected: ["b"], allSelected: false });
  });

  it("is all-selected only when every shown note is selected", () => {
    expect(visibleSelection(["a", "b", "x"], notes("a", "b")).allSelected).toBe(true);
    expect(visibleSelection([], notes()).allSelected).toBe(false);
  });
});
