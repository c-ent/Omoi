import { describe, expect, it } from "vitest";
import {
  DEFAULT_NOTE_COLOR,
  NOTE_COLOR_KEYS,
  sanitizeColorOrder,
  getColorClass,
  isValidColorKey,
  isValidNoteId,
} from "@lib/note-validation";

const VALID_OBJECT_ID = "507f1f77bcf86cd799439011";

describe("note-validation", () => {
  describe("isValidColorKey", () => {
    it("accepts known color keys", () => {
      for (const color of NOTE_COLOR_KEYS) {
        expect(isValidColorKey(color)).toBe(true);
      }
    });

    it("rejects unknown colors", () => {
      expect(isValidColorKey("magenta")).toBe(false);
    });
  });

  describe("getColorClass", () => {
    it("returns the matching tailwind class", () => {
      expect(getColorClass("red")).toBe("note_red");
    });

    it("falls back to the default color class", () => {
      expect(getColorClass("unknown")).toBe(getColorClass(DEFAULT_NOTE_COLOR));
    });
  });

  describe("isValidNoteId", () => {
    it("accepts a valid MongoDB ObjectId", () => {
      expect(isValidNoteId(VALID_OBJECT_ID)).toBe(true);
    });

    it("rejects invalid ids", () => {
      expect(isValidNoteId("")).toBe(false);
      expect(isValidNoteId("not-an-id")).toBe(false);
      expect(isValidNoteId(null)).toBe(false);
      expect(isValidNoteId("aaaaaaaaaaaa")).toBe(false); // 12 chars: mongoose would accept
      expect(isValidNoteId(`${VALID_OBJECT_ID}0`)).toBe(false);
    });
  });

  describe("sanitizeColorOrder", () => {
    it("keeps the user's order, drops junk and duplicates, appends missing keys", () => {
      const order = sanitizeColorOrder(["blue", "magenta", "red", "blue"]);
      expect(order.slice(0, 2)).toEqual(["blue", "red"]);
      expect([...order].sort()).toEqual([...NOTE_COLOR_KEYS].sort());
    });

    it("rejects malformed input", () => {
      expect(sanitizeColorOrder(null)).toBeNull();
      expect(sanitizeColorOrder({ 0: "red" })).toBeNull();
      expect(sanitizeColorOrder(["red", 5])).toBeNull();
    });
  });
});
