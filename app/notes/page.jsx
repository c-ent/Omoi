import { getAuthSession } from "@lib/api-auth";
import { notesFor } from "@lib/notes";
import Notes from "@components/notes/Notes";

export default async function NotesPage() {
  const session = await getAuthSession();
  const notes = session?.user?.id
    ? await notesFor(session.user.id).list()
    : [];

  return <Notes initialNotes={notes} />;
}
