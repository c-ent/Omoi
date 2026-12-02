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
