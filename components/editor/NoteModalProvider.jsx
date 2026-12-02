"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "@components/ui/Modal";
import NoteEditor from "@components/editor/NoteEditor";

const NoteModalContext = createContext(null);

// Opens the note editor from anywhere in the shell. A save goes into the Note list the page
// registered with useNoteSaves, whoever opened the editor; with none, the page is refetched.
export function NoteModalProvider({ children }) {
  const router = useRouter();
  const [modal, setModal] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const listRef = useRef(null);

  const openCreateNote = useCallback(() => {
    setFormKey((key) => key + 1);
    setModal({});
  }, []);

  // note is optional: when the caller already has it, the editor skips refetching.
  const openEditNote = useCallback((noteId, note) => {
    setFormKey((key) => key + 1);
    setModal({ noteId, note });
  }, []);

  const closeModal = useCallback(() => setModal(null), []);

  const handleSaved = (note) => {
    const list = listRef.current;
    if (list) (modal.noteId ? list.updated : list.added)(note);
    else router.refresh();
    setModal(null);
  };

  return (
    <NoteModalContext.Provider value={{ openCreateNote, openEditNote, listRef }}>
      {children}
      <Modal isOpen={modal !== null} onClose={closeModal} title={modal?.noteId ? "Edit note" : "New note"}>
        {modal && (
          <NoteEditor
            key={`${formKey}-${modal.noteId ?? "new"}`}
            noteId={modal.noteId}
            initialNote={modal.note}
            onSaved={handleSaved}
            onCancel={closeModal}
          />
        )}
      </Modal>
    </NoteModalContext.Provider>
  );
}

export function useNoteModal() {
  const context = useContext(NoteModalContext);
  if (!context) {
    throw new Error("useNoteModal must be used within NoteModalProvider");
  }
  return context;
}

// Makes `list` (from useNotes) the one the editor saves into while this page is mounted.
export function useNoteSaves({ added, updated }) {
  const { listRef } = useNoteModal();
  useEffect(() => {
    listRef.current = { added, updated };
    return () => {
      listRef.current = null;
    };
  }, [listRef, added, updated]);
}
