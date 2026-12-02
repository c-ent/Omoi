"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import NoteCard from "@components/notes/NoteCard";
import NotesToolbar from "@components/notes/NotesToolbar";
import ErrorBanner from "@components/ui/ErrorBanner";
import LoadingDots from "@components/ui/LoadingDots";
import Modal from "@components/ui/Modal";
import Icon from "@components/ui/Icon";
import SignInPrompt from "@components/auth/SignInPrompt";
import { useMultiSelect } from "@hooks/useMultiSelect";

export default function TrashNotes({ initialNotes = [] }) {
  const { status } = useSession();
  const [notes, setNotes] = useState(initialNotes);
  const [error, setError] = useState("");
  const [bulkError, setBulkError] = useState("");
  const [selecting, setSelecting] = useState(false);
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [pendingIds, setPendingIds] = useState([]);
  const { selectedIds, selectAll, toggleSelect, handleSelectAll, clearSelection } =
    useMultiSelect(notes);

  // New server data (e.g. after router.refresh) replaces local edits
  const [prevInitialNotes, setPrevInitialNotes] = useState(initialNotes);
  if (initialNotes !== prevInitialNotes) {
    setPrevInitialNotes(initialNotes);
    setNotes(initialNotes);
  }

  const handleDelete = async (note) => {
    try {
      const response = await fetch(`/api/note/${note._id}`, { method: "DELETE" });
      if (response.ok) {
        setNotes((prev) => prev.filter((item) => item._id !== note._id));
        return true;
      }

      setError("Could not delete note.");
      return false;
    } catch {
      setError("Could not delete note.");
      return false;
    }
  };

  const restoreNote = async (note) => {
    try {
      const response = await fetch(`/api/note/${note._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDeleted: false }),
      });

      if (response.ok) {
        setNotes((prev) => prev.filter((item) => item._id !== note._id));
        return true;
      }

      setError("Could not restore note.");
      return false;
    } catch {
      setError("Could not restore note.");
      return false;
    }
  };

  // Runs `action` on each note and reports how many failed.
  const runBulk = async (targets, action, verb) => {
    setPendingIds(targets.map((note) => note._id));
    const results = await Promise.allSettled(targets.map((note) => action(note)));
    setPendingIds([]);
    const failedCount = results.filter(
      (result) => result.status === "rejected" || result.value === false
    ).length;

    if (failedCount > 0) {
      setBulkError(
        failedCount === 1 ? `1 note could not be ${verb}.` : `${failedCount} notes could not be ${verb}.`
      );
    }

    clearSelection();
    setSelecting(false);
  };

  const selectedNotes = () =>
    selectedIds.map((noteId) => notes.find((item) => item._id === noteId)).filter(Boolean);

  const handleDeleteSelected = () => runBulk(selectedNotes(), handleDelete, "deleted");
  const handleRestoreSelected = () => runBulk(selectedNotes(), restoreNote, "restored");
  const handleEmptyTrash = () => {
    setConfirmEmpty(false);
    runBulk(notes, handleDelete, "deleted");
  };

  if (status === "loading") return <LoadingDots />;
  if (status === "unauthenticated") return <SignInPrompt />;

  const displayError = bulkError || error;
  const count = notes.length;

  return (
    <>
      <ErrorBanner
        message={displayError}
        onDismiss={() => {
          setBulkError("");
          setError("");
        }}
      />

      <header className="notes_page_header">
        <div className="notes_page_heading">
          <p className="notes_page_subtitle">{count === 1 ? "1 deleted note" : `${count} deleted notes`}</p>
          <h1 className="notes_page_title">Trash</h1>
        </div>
        {count > 0 && (
          <div className="notes_page_actions">
            <button
              type="button"
              onClick={() => {
                setSelecting((prev) => !prev);
                clearSelection();
              }}
              aria-pressed={selecting}
              className="outline_btn min-h-[46px] rounded-[14px]"
            >
              {selecting ? "Done" : "Select"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmEmpty(true)}
              className="danger_outline_btn min-h-[46px] rounded-[14px]"
            >
              <Icon name="trash" />
              Empty all
            </button>
          </div>
        )}
      </header>

      {count > 0 && (
        <p className="notes_info">
          Restore a note to put it back in your list, or delete it forever. Deleting forever can&apos;t be undone.
        </p>
      )}

      {selecting && (
        <NotesToolbar
          selectedCount={selectedIds.length}
          selectAll={selectAll}
          onSelectAll={handleSelectAll}
          actions={[
            { label: "Restore", onClick: handleRestoreSelected },
            { label: "Delete forever", onClick: handleDeleteSelected, variant: "danger" },
          ]}
        />
      )}

      {count === 0 ? (
        <div className="notes_empty">
          <p className="notes_empty_title">Trash is empty</p>
          <p className="notes_empty_text">Notes you delete will show up here.</p>
          <Link href="/notes" className="mt-1.5 text-[15px] font-semibold underline underline-offset-4">
            Back to your notes
          </Link>
        </div>
      ) : (
        <div className={`notes_layout ${selecting ? "notes_layout_selecting" : ""}`}>
          {notes.map((note) => (
            <NoteCard
              key={note._id}
              note={note}
              selecting={selecting}
              isSelected={selectedIds.includes(note._id)}
              onToggleSelect={() => toggleSelect(note._id)}
              handleDelete={() => handleDelete(note)}
              handleRestore={() => restoreNote(note)}
              pending={pendingIds.includes(note._id)}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={confirmEmpty}
        onClose={() => setConfirmEmpty(false)}
        title="Empty the trash?"
        panelClassName="modal_panel_small"
      >
        <div className="confirm_body">
          <p className="confirm_text">
            {count === 1
              ? "The 1 note in your trash will be deleted forever."
              : `All ${count} notes in your trash will be deleted forever.`}{" "}
            This can&apos;t be undone.
          </p>
          <div className="confirm_actions">
            <button type="button" onClick={() => setConfirmEmpty(false)} className="ghost_btn">
              Keep them
            </button>
            <button type="button" onClick={handleEmptyTrash} className="danger_btn">
              Delete forever
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
