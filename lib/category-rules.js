import { DEFAULT_NOTE_COLOR, MAX_COLOR_LABEL_LENGTH, isValidColorKey } from "@lib/note-validation";

// Category rules shared by the server (lib/categories.js, which enforces them) and the client
// (CategoriesProvider, which warns before saving). A Category is a color the user has named.
// Client-safe: no database imports.

// The default color is what uncategorized notes wear, so it can never be a Category.
export const canBeCategory = (key) => isValidColorKey(key) && key !== DEFAULT_NOTE_COLOR;

// Why `name` can't name a Category, given the user's current labels, or null if it can.
// exceptKey lets a rename keep its own name. status is the HTTP status the server answers with.
export function categoryNameProblem(labels, name, exceptKey) {
  const label = typeof name === "string" ? name.trim() : "";
  if (!label || label.length > MAX_COLOR_LABEL_LENGTH) {
    return { status: 400, message: `Category names need 1 to ${MAX_COLOR_LABEL_LENGTH} characters` };
  }
  const lower = label.toLowerCase();
  if (Object.entries(labels).some(([key, value]) => key !== exceptKey && value?.toLowerCase() === lower)) {
    return { status: 409, message: `You already have ${label}` };
  }
  return null;
}

// Colors still free to become a Category, in the user's order.
export const freeColors = (colorOrder, labels) => colorOrder.filter((key) => !labels[key] && canBeCategory(key));
