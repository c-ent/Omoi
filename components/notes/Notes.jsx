"use client";

import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import NoteListView from "@components/notes/NoteListView";
import Icon from "@components/ui/Icon";
import LoadingDots from "@components/ui/LoadingDots";
import usePopover from "@hooks/usePopover";
import useColorView from "@hooks/useColorView";
import { useNoteModal, useNoteSaves } from "@components/editor/NoteModalProvider";
import { useCategories } from "@components/categories/CategoriesProvider";
import { useNotes } from "@lib/note-client";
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

// The All notes page: search, color view and sort over the user's notes. ?new=1 and ?edit=<id>
// (links from other pages) open the editor.
function NotesInner({ initialNotes }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { openCreateNote, openEditNote } = useNoteModal();
  const { colorLabel } = useCategories();
  const { data: session } = useSession();
  const list = useNotes(initialNotes);
  useNoteSaves(list);
  const color = useColorView();
  const [query, setQuery] = useState("");
  const sort = useSyncExternalStore(subscribeSort, readSort, () => "edited");

  useEffect(() => {
    const editId = searchParams.get("edit");
    if (searchParams.get("new") === "1") openCreateNote();
    else if (editId) openEditNote(editId);
    else return;
    router.replace("/notes");
  }, [searchParams, openCreateNote, openEditNote, router]);

  const q = query.trim().toLowerCase();
  const visible = sortNotes(
    list.notes.filter(
      (note) =>
        (!color || note.bgColor === color) &&
        (!q || `${note.noteTitle} ${note.noteBody}`.toLowerCase().includes(q))
    ),
    sort
  );

  return (
    <NoteListView
      list={list}
      visible={visible}
      subtitle={greeting(session?.user?.name)}
      title={color ? `${colorLabel(color)} notes` : "Your notes"}
      actions={{
        before: (
          <>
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
          </>
        ),
      }}
      bulkActions={(bulk) => [{ label: "Move to trash", onClick: () => bulk("trash", "moved to trash"), variant: "danger" }]}
      cardActions={(note) => ({
        handleEdit: () => openEditNote(note._id, note),
        handleTrash: () => list.trash(note),
        handlePin: () => list.pin(note),
      })}
      empty={
        <div className="notes_empty">
          <p className="notes_empty_title">No notes yet</p>
          <p className="notes_empty_text">Notes you create will show up here.</p>
          <button type="button" onClick={openCreateNote} className="black_btn mt-1.5">
            <Icon name="plus" strokeWidth={2.4} />
            Write your first note
          </button>
        </div>
      }
      tile={
        <button type="button" onClick={openCreateNote} className="notes_new_tile">
          <span className="notes_new_tile_icon">
            <Icon name="plus" size={20} strokeWidth={2.4} />
          </span>
          Write something new
        </button>
      }
      footer={
        visible.length === 0 && (
          <p className="notes_empty_text">{q ? "No notes match your search." : "No notes in this color yet."}</p>
        )
      }
    />
  );
}

export default function Notes(props) {
  return (
    <Suspense fallback={<LoadingDots />}>
      <NotesInner {...props} />
    </Suspense>
  );
}
