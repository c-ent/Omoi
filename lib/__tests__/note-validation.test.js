import { describe, expect, it } from "vitest";
import {
  DEFAULT_NOTE_COLOR,
  MAX_COLOR_LABEL_LENGTH,
  NOTE_COLOR_KEYS,
  sanitizeColorLabels,
  sanitizeColorOrder,
  getColorClass,
  invalidNoteIdResponse,
  isValidColorKey,
  isValidNoteId,
  sanitizeBgColor,
  validateBgColor,
  validateIsDeleted,
  validateNoteFields,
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

  describe("invalidNoteIdResponse", () => {
    it("returns a JSON error response", async () => {
      const response = invalidNoteIdResponse();
      expect(response.status).toBe(400);
      await expect(response.json()).resolves.toEqual({ error: "Invalid note ID" });
    });
  });

  describe("validateNoteFields", () => {
    it("requires both fields when requireBoth is true", () => {
      expect(validateNoteFields({ noteTitle: "", noteBody: "body", requireBoth: true })).toBe(
        "Title and body are required"
      );
      expect(validateNoteFields({ noteTitle: "title", noteBody: "", requireBoth: true })).toBe(
        "Title and body are required"
      );
      expect(
        validateNoteFields({ noteTitle: "title", noteBody: "body", requireBoth: true })
      ).toBeNull();
    });

    it("validates partial updates", () => {
      expect(validateNoteFields({ noteTitle: "   " })).toBe("Title cannot be empty");
      expect(validateNoteFields({ noteBody: "   " })).toBe("Body cannot be empty");
      expect(validateNoteFields({ noteTitle: "title" })).toBeNull();
    });

    it("caps title length", () => {
      expect(validateNoteFields({ noteTitle: "a".repeat(60) })).toBeNull();
      expect(validateNoteFields({ noteTitle: "a".repeat(61) })).toBe(
        "Title must be 60 characters or fewer"
      );
    });

    it("caps body length", () => {
      expect(validateNoteFields({ noteBody: "a".repeat(10000) })).toBeNull();
      expect(validateNoteFields({ noteBody: "a".repeat(10001) })).toBe(
        "Note must be 10000 characters or fewer"
      );
    });
  });

  describe("validateBgColor", () => {
    it("allows undefined", () => {
      expect(validateBgColor(undefined)).toBeNull();
    });

    it("rejects invalid colors", () => {
      expect(validateBgColor("magenta")).toBe("Invalid note color");
    });
  });

  describe("validateIsDeleted", () => {
    it("allows undefined", () => {
      expect(validateIsDeleted(undefined)).toBeNull();
    });

    it("requires a boolean", () => {
      expect(validateIsDeleted("true")).toBe("isDeleted must be a boolean");
      expect(validateIsDeleted(true)).toBeNull();
    });
  });

  describe("sanitizeBgColor", () => {
    it("returns undefined when color is omitted", () => {
      expect(sanitizeBgColor(undefined)).toBeUndefined();
    });

    it("falls back to the default color", () => {
      expect(sanitizeBgColor("magenta")).toBe(DEFAULT_NOTE_COLOR);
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

  describe("sanitizeColorLabels", () => {
    it("trims labels, drops empty ones and ignores unknown keys", () => {
      expect(sanitizeColorLabels({ red: "  Urgent ", blue: "", magenta: "x" })).toEqual({
        red: "Urgent",
      });
    });

    it("rejects malformed input", () => {
      expect(sanitizeColorLabels(null)).toBeNull();
      expect(sanitizeColorLabels(["Urgent"])).toBeNull();
      expect(sanitizeColorLabels({ red: 5 })).toBeNull();
      expect(sanitizeColorLabels({ red: "x".repeat(MAX_COLOR_LABEL_LENGTH + 1) })).toBeNull();
    });
  });
});
