import User from "@models/user";
import { requireAuth } from "@lib/api-auth";
import { jsonError } from "@lib/api-errors";
import { connectToDB } from "@lib/db";
import { getColorPrefs, toColorPrefs } from "@lib/color-prefs";
import { sanitizeColorLabels, sanitizeColorOrder } from "@lib/note-validation";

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
    const user = await User.findByIdAndUpdate(session.user.id, update, {
      new: true,
      projection: "colorLabels colorOrder",
    }).lean();
    if (!user) return jsonError("User not found", 404);
    return Response.json(toColorPrefs(user));
  } catch {
    return jsonError("Failed to save color settings", 500);
  }
}
