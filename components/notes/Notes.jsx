"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import NoteCard from "@components/notes/NoteCard";
import NoteSkeleton from "@components/notes/NoteSkeleton";
import NotesToolbar from "@components/notes/NotesToolbar";
import ErrorBanner from "@components/ui/ErrorBanner";
import Icon from "@components/ui/Icon";
import { useMultiSelect } from "@hooks/useMultiSelect";
import usePopover from "@hooks/usePopover";
import { useNoteModal } from "@components/notes/NoteModalProvider";
import { isValidColorKey } from "@lib/note-validation";
import { NOTE_SORTS, sortNotes } from "@lib/sort-notes";

const SORT_STORAGE_KEY = "omoi:noteSort";

// Saved sort as an external store: the server snapshot keeps the first render matching SSR
const sortListeners = new Set();
const subscribeSort = (listener) => {
  sortListeners.add(listener);
  return () => sortListeners.delete(listener);
};
const readSort = () => {
  try {
    const saved = localStorage.getItem(SORT_STORAGE_KEY);
    return saved in NOTE_SORTS ? saved : "edited";
  } catch {
    return "edited";
  }
};
const saveSort = (value) => {
  try {
    localStorage.setItem(SORT_STORAGE_KEY, value);
  } catch {}
  sortListeners.forEach((listener) => listener());
};

function greeting(name) {
  const hour = new Date().getHours();
  const part = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const first = name?.split(" ")[0];
  return `Good ${part}${first ? `, ${first}` : ""}`;
}

function SortMenu({ value, onChange }) {
  const { open, setOpen, close, rootRef, triggerRef, onKeyDown } = usePopover();

  // Land on the current choice so arrows start from it.
  useEffect(() => {
    if (open) rootRef.current?.querySelector('[aria-checked="true"]')?.focus();
  }, [open, rootRef]);

  return (
    <div className="notes_sort" ref={rootRef} onKeyDown={onKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        className="notes_sort_trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Sort notes: ${NOTE_SORTS[value]}`}
        onClick={() => setOpen(!open)}
      >
        <Icon name="lines" size={18} className="shrink-0 text-[#5a5545]" />
        <span className="truncate">{NOTE_SORTS[value]}</span>
        <Icon name="chevron" size={14} strokeWidth={2.4} className="category_chevron" />
      </button>
      {open && (
        <div className="category_panel notes_sort_panel">
          <div role="menu" aria-label="Sort notes" className="category_menu">
            {Object.entries(NOTE_SORTS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="menuitemradio"
                aria-checked={value === key}
                className="category_option"
                onClick={() => {
                  onChange(key);
                  close();
                }}
              >
                <span className="category_option_label">{label}</span>
                {value === key && <Icon name="check" size={16} strokeWidth={2.4} />}
              </button>
            ))}
          </div>
          <p className="notes_sort_note">Pinned notes stay on top.</p>
        </div>
      )}
    </div>
  );
}

export default function Notes({ data, handleEdit, handleTrash, handlePin, loading, error, onDismissError }) {
  const { openCreateNote, colorLabel: labelFor } = useNoteModal();
  const { data: session } = useSession();
  const color = useSearchParams().get("color");
  const colorLabel = isValidColorKey(color) ? labelFor(color) : null;
  const [query, setQuery] = useState("");
  const [selecting, setSelecting] = useState(false);
  const [bulkError, setBulkError] = useState("");
  const [pendingIds, setPendingIds] = useState([]);
  const sort = useSyncExternalStore(subscribeSort, readSort, () => "edited");

  const q = query.trim().toLowerCase();
  const visible = sortNotes(
    data.filter(
      (note) =>
        (!colorLabel || note.bgColor === color) &&
        (!q || `${note.noteTitle} ${note.noteBody}`.toLowerCase().includes(q))
    ),
    sort
  );

  const { selectedIds, selectAll, toggleSelect, handleSelectAll, clearSelection } =
    useMultiSelect(visible);

  const toggleSelecting = () => {
    setSelecting((prev) => !prev);
    clearSelection();
  };

  const handleTrashSelected = async () => {
    const notesToTrash = selectedIds
      .map((noteId) => data.find((item) => item._id === noteId))
      .filter(Boolean);

    setPendingIds(notesToTrash.map((note) => note._id));
    const results = await Promise.allSettled(notesToTrash.map((note) => handleTrash(note)));
    setPendingIds([]);
    const failedCount = results.filter(
      (result) => result.status === "rejected" || result.value === false
    ).length;

    if (failedCount > 0) {
      setBulkError(
        failedCount === 1
          ? "1 note could not be moved to trash."
          : `${failedCount} notes could not be moved to trash.`
      );
    }

    clearSelection();
    setSelecting(false);
  };

  const displayError = bulkError || error;

  return (
    <>
      <ErrorBanner
        message={displayError}
        onDismiss={() => {
          setBulkError("");
          onDismissError?.();
        }}
      />

      <header className="notes_page_header">
        <div className="notes_page_heading">
          <p className="notes_page_subtitle" suppressHydrationWarning>
            {greeting(session?.user?.name)}
          </p>
          <h1 className="notes_page_title">{colorLabel ? `${colorLabel} notes` : "Your notes"}</h1>
        </div>
        {!loading && data.length > 0 && (
          <div className="notes_page_actions">
            <label className="notes_search">
              <Icon name="search" className="shrink-0 text-[#5a5545]" />
              <span className="sr-only">Search notes</span>
              <input
                type="search"
                placeholder="Search notes"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <SortMenu value={sort} onChange={saveSort} />
            <button
              type="button"
              onClick={toggleSelecting}
              aria-pressed={selecting}
              className="outline_btn min-h-[46px] rounded-[14px]"
            >
              {selecting ? "Done" : "Select"}
            </button>
          </div>
        )}
      </header>

      {selecting && (
        <NotesToolbar
          selectedCount={selectedIds.length}
          selectAll={selectAll}
          onSelectAll={handleSelectAll}
          actions={[{ label: "Move to trash", onClick: handleTrashSelected, variant: "danger" }]}
        />
      )}

      {loading ? (
        <NoteSkeleton />
      ) : data.length === 0 ? (
        <div className="notes_empty">
          <p className="notes_empty_title">No notes yet</p>
          <p className="notes_empty_text">Notes you create will show up here.</p>
          <button type="button" onClick={openCreateNote} className="black_btn mt-1.5">
            <Icon name="plus" strokeWidth={2.4} />
            Write your first note
          </button>
        </div>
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
                handleEdit={() => handleEdit(note)}
                handleTrash={() => handleTrash(note)}
                handlePin={handlePin && (() => handlePin(note))}
                pending={pendingIds.includes(note._id)}
              />
            ))}
            {!selecting && (
              <button type="button" onClick={openCreateNote} className="notes_new_tile">
                <span className="notes_new_tile_icon">
                  <Icon name="plus" size={20} strokeWidth={2.4} />
                </span>
                Write something new
              </button>
            )}
          </div>
          {visible.length === 0 && (
            <p className="notes_empty_text">
              {q ? "No notes match your search." : "No notes in this color yet."}
            </p>
          )}
        </>
      )}
    </>
  );
}
