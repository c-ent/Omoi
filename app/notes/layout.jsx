import NotesShell from "@components/layout/NotesShell";
import { getAuthSession } from "@lib/api-auth";
import { getColorPrefs } from "@lib/color-prefs";

// Loads the user's color names and order on the server so the first paint already has them.
export default async function NotesLayout({ children }) {
  const session = await getAuthSession();
  const colorPrefs = session?.user?.id
    ? await getColorPrefs(session.user.id).catch(() => null)
    : null;

  return <NotesShell colorPrefs={colorPrefs}>{children}</NotesShell>;
}
