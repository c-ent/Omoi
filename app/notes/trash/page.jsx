import { getAuthSession } from "@lib/api-auth";
import { notesFor } from "@lib/notes";
import TrashNotes from "@components/notes/TrashNotes";

export default async function TrashPage() {
  const session = await getAuthSession();
  const notes = session?.user?.id
    ? await notesFor(session.user.id).list({ trashed: true })
    : [];

  return <TrashNotes initialNotes={notes} />;
}
