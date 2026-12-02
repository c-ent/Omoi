"use client";

import { useSession } from "next-auth/react";
import NoteCard from "@components/notes/NoteCard";
import NotesToolbar from "@components/notes/NotesToolbar";
import ErrorBanner from "@components/ui/ErrorBanner";
import LoadingDots from "@components/ui/LoadingDots";
import SignInPrompt from "@components/auth/SignInPrompt";

// The frame every Note list page shares: sign-in gate, error, header with select mode, bulk
// toolbar and card grid. `list` comes from useNotes; `visible` is what the page shows of it
// (filtered, sorted). Pages supply only what differs:
//   actions      header controls next to Select (search, sort, Empty all)
//   bulkActions  (bulk) => toolbar actions for the selection
//   cardActions  (note) => NoteCard handlers
//   intro        shown under the header when there are notes
//   empty        shown when the list has no notes at all
//   tile         last grid item outside select mode
//   footer       shown under the grid (e.g. "no matches")
export default function NoteListView({
  list,
  visible = list.notes,
  subtitle,
  title,
  actions,
  bulkActions,
  cardActions,
  intro,
  empty,
  tile,
  footer,
  children,
}) {
  const { status } = useSession();
  const { selecting, toggleSelecting, selectedIds, allSelected, toggleSelect, toggleAll, isPending, bulk } =
    list.view(visible);

  if (status === "loading") return <LoadingDots />;
  if (status === "unauthenticated") return <SignInPrompt />;

  const hasNotes = list.notes.length > 0;

  return (
    <>
      <ErrorBanner message={list.error} onDismiss={list.clearError} />

      <header className="notes_page_header">
        <div className="notes_page_heading">
          <p className="notes_page_subtitle" suppressHydrationWarning>
            {subtitle}
          </p>
          <h1 className="notes_page_title">{title}</h1>
        </div>
        {hasNotes && (
          <div className="notes_page_actions">
            {actions?.before}
            <button
              type="button"
              onClick={toggleSelecting}
              aria-pressed={selecting}
              className="outline_btn min-h-11.5 rounded-[14px]"
            >
              {selecting ? "Done" : "Select"}
            </button>
            {actions?.after}
          </div>
        )}
      </header>

      {hasNotes && intro}

      {selecting && (
        <NotesToolbar
          selectedCount={selectedIds.length}
          selectAll={allSelected}
          onSelectAll={toggleAll}
          actions={bulkActions(bulk)}
        />
      )}

      {!hasNotes ? (
        empty
      ) : (
        <>
          <div className={`notes_layout ${selecting ? "notes_layout_selecting" : ""}`}>
            {visible.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                selecting={selecting}
                isSelected={selectedIds.includes(note._id)}
                onToggleSelect={() => toggleSelect(note._id)}
                pending={isPending(note._id)}
                {...cardActions(note)}
              />
            ))}
            {!selecting && tile}
          </div>
          {footer}
        </>
      )}

      {children}
    </>
  );
}
