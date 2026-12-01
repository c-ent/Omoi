const NoteCardSkeleton = () => (
  <div className="note_card animate-pulse bg-[#f3f0e6]">
    <div className="mb-3 h-5 w-3/5 rounded bg-[#e4e0d3]" />
    <div className="mb-1.5 h-3.5 rounded bg-[#eeebe1]" />
    <div className="mb-1.5 h-3.5 rounded bg-[#eeebe1]" />
    <div className="h-3.5 w-4/5 rounded bg-[#eeebe1]" />
  </div>
);

export default function NoteSkeleton() {
  return (
    <div className="notes_layout notes_layout_selecting" aria-busy="true" aria-label="Loading notes">
      {Array.from({ length: 6 }).map((_, i) => (
        <NoteCardSkeleton key={i} />
      ))}
    </div>
  );
}
