"use client";

import { useState } from "react";
import Link from "next/link";
import NoteListView from "@components/notes/NoteListView";
import Modal from "@components/ui/Modal";
import Icon from "@components/ui/Icon";
import { useNotes } from "@lib/note-client";

export default function TrashNotes({ initialNotes = [] }) {
  const list = useNotes(initialNotes);
  const { notes } = list;
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const count = notes.length;

  const handleEmptyTrash = () => {
    setConfirmEmpty(false);
    list.view(notes).bulk("destroy", "deleted", notes.map((note) => note._id));
  };

  return (
    <NoteListView
      list={list}
      subtitle={count === 1 ? "1 deleted note" : `${count} deleted notes`}
      title="Trash"
      actions={{
        after: (
          <button
            type="button"
            onClick={() => setConfirmEmpty(true)}
            className="danger_outline_btn min-h-11.5 rounded-[14px]"
          >
            <Icon name="trash" />
            Empty all
          </button>
        ),
      }}
      intro={
        <p className="notes_info">
          Restore a note to put it back in your list, or delete it forever. Deleting forever can&apos;t be undone.
        </p>
      }
      bulkActions={(bulk) => [
        { label: "Restore", onClick: () => bulk("restore", "restored") },
        { label: "Delete forever", onClick: () => bulk("destroy", "deleted"), variant: "danger" },
      ]}
      cardActions={(note) => ({
        handleDelete: () => list.destroy(note),
        handleRestore: () => list.restore(note),
      })}
      empty={
        <div className="notes_empty">
          <p className="notes_empty_title">Trash is empty</p>
          <p className="notes_empty_text">Notes you delete will show up here.</p>
          <Link href="/notes" className="mt-1.5 text-[15px] font-semibold underline underline-offset-4">
            Back to your notes
          </Link>
        </div>
      }
    >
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
    </NoteListView>
  );
}
