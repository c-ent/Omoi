export const NOTE_SORTS = {
  edited: "Recently edited",
  created: "Newest first",
  title: "Title A–Z",
};

// Older notes were saved without timestamps; their ObjectId still carries the creation time.
const time = (note, field) =>
  Date.parse(note[field]) || Date.parse(note.createdAt) || parseInt(String(note._id).slice(0, 8), 16) * 1000 || 0;
const byDate = (field) => (a, b) => time(b, field) - time(a, field);
const byTitle = (a, b) => a.noteTitle.localeCompare(b.noteTitle, undefined, { sensitivity: "base", numeric: true });

// Pinned notes always come first; the chosen order applies within each group.
export function sortNotes(notes, by = "edited") {
  const compare = by === "title" ? byTitle : byDate(by === "created" ? "createdAt" : "updatedAt");
  return [...notes].sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)) || compare(a, b));
}
