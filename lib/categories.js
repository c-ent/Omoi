import User from "@models/user";
import Note from "@models/notes";
import { connectToDB } from "@lib/db";
import { HttpError } from "@lib/api-errors";
import { DEFAULT_NOTE_COLOR, orderColorKeys, sanitizeColorOrder } from "@lib/note-validation";
import { canBeCategory, categoryNameProblem } from "@lib/category-rules";

export function toColorPrefs(user) {
  return {
    colorLabels: user?.colorLabels ?? {},
    colorOrder: orderColorKeys(user?.colorOrder),
  };
}

export async function getColorPrefs(userId) {
  await connectToDB();
  const user = await User.findById(userId, "colorLabels colorOrder").lean();
  return toColorPrefs(user);
}

// The Category store, scoped to one user. A Category is a color the user has named. It enforces
// the shared rules in lib/category-rules.js (the client only warns with them), and removing one
// recolors that key's notes and nothing else. Each method returns fresh prefs.
export function categoriesFor(userId) {
  const labelPath = (key) => {
    // Also guards the dotted update paths below against arbitrary keys.
    if (!canBeCategory(key)) {
      throw new HttpError("That color can't be a category", 400);
    }
    return `colorLabels.${key}`;
  };

  const load = async () => {
    await connectToDB();
    const user = await User.findById(userId, "colorLabels").lean();
    if (!user) throw new HttpError("User not found", 404);
    return user.colorLabels ?? {};
  };

  // shortcut: read-then-write, so two tabs naming different colors the same at the same instant
  // can both win; upgrade to a unique index on a categories collection if that ever matters.
  const checkName = (labels, name, exceptKey) => {
    const problem = categoryNameProblem(labels, name, exceptKey);
    if (problem) throw new HttpError(problem.message, problem.status);
    return name.trim();
  };

  // filter guards the precondition atomically; no match means it no longer holds.
  const save = async (filter, update, conflict) => {
    const user = await User.findOneAndUpdate({ _id: userId, ...filter }, update, {
      returnDocument: "after",
      projection: "colorLabels colorOrder",
    }).lean();
    if (!user) throw new HttpError(conflict, 409);
    return toColorPrefs(user);
  };

  return {
    async create(key, name) {
      const path = labelPath(key);
      const labels = await load();
      const label = checkName(labels, name);
      return save({ [path]: { $exists: false } }, { $set: { [path]: label } }, "That color is already a category");
    },

    async rename(key, name) {
      const path = labelPath(key);
      const labels = await load();
      const label = checkName(labels, name, key);
      return save({ [path]: { $exists: true } }, { $set: { [path]: label } }, "That category no longer exists");
    },

    async remove(key) {
      const path = labelPath(key);
      await connectToDB();
      const prefs = await save({ [path]: { $exists: true } }, { $unset: { [path]: "" } }, "That category no longer exists");
      // So a future category reusing this color doesn't silently pick its notes up. Trashed notes included.
      await Note.updateMany({ creator: userId, bgColor: key }, { bgColor: DEFAULT_NOTE_COLOR });
      return prefs;
    },

    async reorder(keys) {
      const colorOrder = sanitizeColorOrder(keys);
      if (!colorOrder) throw new HttpError("Invalid color order", 400);
      await connectToDB();
      return save({}, { colorOrder }, "User not found");
    },
  };
}
