import NoteSkeleton from "@components/notes/NoteSkeleton";

// Next wraps each /notes page in <Suspense> with this fallback, so links switch at once
// and the skeleton shows while the server loads the notes.
export default function NotesLoading() {
  return <NoteSkeleton header />;
}
