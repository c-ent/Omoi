"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Modal from "@components/ui/Modal";
import CreateNoteForm from "@components/notes/CreateNoteForm";
import EditNoteForm from "@components/notes/EditNoteForm";
import { DEFAULT_NOTE_COLOR, NOTE_COLOR_KEYS, NOTE_COLOR_LABELS } from "@lib/note-validation";

const NoteModalContext = createContext(null);

export function NoteModalProvider({ children, initialColorPrefs }) {
  const [modal, setModal] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const onCreatedRef = useRef(null);
  const onUpdatedRef = useRef(null);
  const [colorLabels, setColorLabels] = useState(initialColorPrefs?.colorLabels ?? {});
  const [colorKeys, setColorKeys] = useState(initialColorPrefs?.colorOrder ?? NOTE_COLOR_KEYS);

  // User's own color names and order live here so the sidebar, form and page title stay in sync.
  // Normally they arrive from the server; fetch only if that failed.
  useEffect(() => {
    if (initialColorPrefs) return;
    fetch("/api/user/colors")
      .then((res) => (res.ok ? res.json() : null))
      .then((prefs) => {
        if (!prefs) return;
        setColorLabels(prefs.colorLabels);
        setColorKeys(prefs.colorOrder);
      })
      .catch(() => {});
  }, [initialColorPrefs]);

  const colorLabel = useCallback(
    (key) => colorLabels[key] || NOTE_COLOR_LABELS[key],
    [colorLabels]
  );

  // A category is a color the user has named. Uncategorized notes keep the default color,
  // so it is never offered for a new category.
  const categories = colorKeys.filter((key) => colorLabels[key]);
  const freeColors = colorKeys.filter((key) => !colorLabels[key] && key !== DEFAULT_NOTE_COLOR);
  // Case-insensitive, so "ideas" and "Ideas" can't both exist. exceptKey lets a rename keep its own name.
  const nameTaken = (name, exceptKey) =>
    categories.some((key) => key !== exceptKey && colorLabels[key].toLowerCase() === name.trim().toLowerCase());

  // Optimistic: applies the change at once, rolls back that field if the save fails.
  const saveColorPref = useCallback(async (field, value, previous, setter) => {
    setter(value);
    try {
      const res = await fetch("/api/user/colors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      if (!res.ok) throw new Error();
      setter((await res.json())[field]);
      return true;
    } catch {
      setter(previous);
      return false;
    }
  }, []);

  const renameColor = useCallback(
    (key, label) =>
      saveColorPref("colorLabels", { ...colorLabels, [key]: label.trim() }, colorLabels, setColorLabels),
    [colorLabels, saveColorPref]
  );

  const reorderColors = useCallback(
    (order) => saveColorPref("colorOrder", order, colorKeys, setColorKeys),
    [colorKeys, saveColorPref]
  );

  const openCreateNote = useCallback(() => {
    setFormKey((key) => key + 1);
    setModal({ mode: "create" });
  }, []);

  // note is optional: when the caller already has it, the form skips refetching.
  const openEditNote = useCallback((noteId, note) => {
    setFormKey((key) => key + 1);
    setModal({ mode: "edit", noteId, note });
  }, []);

  const closeModal = useCallback(() => setModal(null), []);

  const registerOnCreated = useCallback((handler) => {
    onCreatedRef.current = handler;
    return () => {
      if (onCreatedRef.current === handler) onCreatedRef.current = null;
    };
  }, []);

  const registerOnUpdated = useCallback((handler) => {
    onUpdatedRef.current = handler;
    return () => {
      if (onUpdatedRef.current === handler) onUpdatedRef.current = null;
    };
  }, []);

  const handleCreated = (note) => {
    onCreatedRef.current?.(note);
    setModal(null);
  };

  const handleUpdated = (note) => {
    onUpdatedRef.current?.(note);
    setModal(null);
  };

  const isOpen = modal !== null;
  const title = modal?.mode === "edit" ? "Edit note" : "New note";

  return (
    <NoteModalContext.Provider
      value={{
        openCreateNote,
        openEditNote,
        closeModal,
        registerOnCreated,
        registerOnUpdated,
        isOpen,
        colorKeys,
        colorLabel,
        colorLabels,
        categories,
        freeColors,
        nameTaken,
        renameColor,
        reorderColors,
      }}
    >
      {children}
      <Modal isOpen={isOpen} onClose={closeModal} title={title}>
        {modal?.mode === "create" && (
          <CreateNoteForm
            key={`create-${formKey}`}
            onSuccess={handleCreated}
            onCancel={closeModal}
          />
        )}
        {modal?.mode === "edit" && (
          <EditNoteForm
            key={`edit-${formKey}-${modal.noteId}`}
            noteId={modal.noteId}
            initialNote={modal.note}
            onSuccess={handleUpdated}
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
