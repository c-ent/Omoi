import { jsonError } from "@lib/api-errors";

export const NOTE_COLOR_KEYS = ["yellow", "red", "blue", "green", "purple", "pink", "orange", "teal", "lime", "gray"];
export const DEFAULT_NOTE_COLOR = "yellow";
export const MAX_COLOR_LABEL_LENGTH = 24;
export const MAX_NOTE_TITLE_LENGTH = 60; // about two lines in the editor
export const MAX_NOTE_BODY_LENGTH = 10000;

export const NOTE_COLOR_CLASSES = Object.fromEntries(
  NOTE_COLOR_KEYS.map((key) => [key, `note_${key}`])
);

export function isValidColorKey(value) {
  return NOTE_COLOR_KEYS.includes(value);
}

export function getColorClass(colorKey) {
  return NOTE_COLOR_CLASSES[colorKey] ?? NOTE_COLOR_CLASSES[DEFAULT_NOTE_COLOR];
}

export function isValidNoteId(id) {
  // Plain check, not mongoose.isValidObjectId: client components import this file
  return typeof id === "string" && /^[0-9a-f]{24}$/i.test(id);
}

export function invalidNoteIdResponse() {
  return jsonError("Invalid note ID", 400);
}

export function validateNoteFields({ noteTitle, noteBody, requireBoth = false }) {
  if (typeof noteTitle === "string" && noteTitle.trim().length > MAX_NOTE_TITLE_LENGTH) {
    return `Title must be ${MAX_NOTE_TITLE_LENGTH} characters or fewer`;
  }
  if (typeof noteBody === "string" && noteBody.length > MAX_NOTE_BODY_LENGTH) {
    return `Note must be ${MAX_NOTE_BODY_LENGTH} characters or fewer`;
  }
  if (requireBoth) {
    if (!noteTitle?.trim() || !noteBody?.trim()) {
      return "Title and body are required";
    }
    return null;
  }

  if (noteTitle !== undefined && !noteTitle?.trim()) {
    return "Title cannot be empty";
  }
  if (noteBody !== undefined && !noteBody?.trim()) {
    return "Body cannot be empty";
  }
  return null;
}

export function validateBgColor(bgColor) {
  if (bgColor === undefined) return null;
  if (!isValidColorKey(bgColor)) {
    return "Invalid note color";
  }
  return null;
}

function validateBoolean(field, value) {
  if (value === undefined) return null;
  if (typeof value !== "boolean") {
    return `${field} must be a boolean`;
  }
  return null;
}

export const validateIsDeleted = (isDeleted) => validateBoolean("isDeleted", isDeleted);
export const validateIsPinned = (isPinned) => validateBoolean("isPinned", isPinned);

export function sanitizeBgColor(bgColor) {
  if (bgColor === undefined) return undefined;
  return isValidColorKey(bgColor) ? bgColor : DEFAULT_NOTE_COLOR;
}

export const NOTE_COLOR_LABELS = {
  yellow: "Yellow",
  red: "Coral",
  blue: "Blue",
  green: "Green",
  purple: "Purple",
  pink: "Pink",
  orange: "Orange",
  teal: "Teal",
  lime: "Lime",
  gray: "Gray",
};

// Full key list in the user's order: known unique keys first, any missing ones appended.
export function orderColorKeys(order) {
  const known = Array.isArray(order) ? order.filter(isValidColorKey) : [];
  return [...new Set([...known, ...NOTE_COLOR_KEYS])];
}

export function sanitizeColorOrder(input) {
  if (!Array.isArray(input) || input.some((key) => typeof key !== "string")) return null;
  return orderColorKeys(input);
}

// Returns a clean { colorKey: label } map, or null if the input is malformed.
// Empty labels are dropped so the color falls back to its default name.
export function sanitizeColorLabels(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;

  const labels = {};
  for (const key of NOTE_COLOR_KEYS) {
    const value = input[key];
    if (value === undefined || value === null) continue;
    if (typeof value !== "string") return null;
    const label = value.trim();
    if (label.length > MAX_COLOR_LABEL_LENGTH) return null;
    if (label) labels[key] = label;
  }
  return labels;
}
