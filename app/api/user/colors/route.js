import User from "@models/user";
import Note from "@models/notes";
import { requireAuth } from "@lib/api-auth";
import { jsonError } from "@lib/api-errors";
import { connectToDB } from "@lib/db";
import { getColorPrefs, toColorPrefs } from "@lib/color-prefs";
import { DEFAULT_NOTE_COLOR, sanitizeColorLabels, sanitizeColorOrder } from "@lib/note-validation";

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  try {
    return Response.json(await getColorPrefs(session.user.id));
  } catch {
    return jsonError("Failed to load color settings", 500);
  }
}

// Body: { colorLabels?, colorOrder? }. Only the fields sent are replaced.
export async function PATCH(request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const body = await request.json().catch(() => null);
  const update = {};

  if (body?.colorLabels !== undefined) {
    update.colorLabels = sanitizeColorLabels(body.colorLabels);
    if (!update.colorLabels) return jsonError("Invalid color names", 400);
  }
  if (body?.colorOrder !== undefined) {
    update.colorOrder = sanitizeColorOrder(body.colorOrder);
    if (!update.colorOrder) return jsonError("Invalid color order", 400);
  }
  if (Object.keys(update).length === 0) return jsonError("Nothing to update", 400);

  try {
    await connectToDB();
    // Previous state, so a removed name (deleted category) can be detected below.
    const before = await User.findByIdAndUpdate(session.user.id, update, {
      projection: "colorLabels colorOrder",
    }).lean();
    if (!before) return jsonError("User not found", 404);
    const user = { ...before, ...update };

    // A deleted category's notes go back to the default color, so a future category
    // reusing that color doesn't silently pick them up. Trashed notes included.
    if (update.colorLabels) {
      const removed = Object.keys(before.colorLabels ?? {}).filter(
        (key) => before.colorLabels[key] && !update.colorLabels[key] && key !== DEFAULT_NOTE_COLOR
      );
      if (removed.length) {
        await Note.updateMany(
          { creator: session.user.id, bgColor: { $in: removed } },
          { bgColor: DEFAULT_NOTE_COLOR }
        );
      }
    }
    return Response.json(toColorPrefs(user));
  } catch {
    return jsonError("Failed to save color settings", 500);
  }
}
