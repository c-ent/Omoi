import User from "@models/user";
import { connectToDB } from "@lib/db";
import { orderColorKeys } from "@lib/note-validation";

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
