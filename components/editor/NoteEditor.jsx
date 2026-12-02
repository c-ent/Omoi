"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import LoadingDots from "@components/ui/LoadingDots";
import SignInPrompt from "@components/auth/SignInPrompt";
import ErrorBanner from "@components/ui/ErrorBanner";
import CategoryPicker from "@components/categories/CategoryPicker";
import {
  DEFAULT_NOTE_COLOR,
  MAX_NOTE_BODY_LENGTH,
  MAX_NOTE_TITLE_LENGTH,
  getColorClass,
} from "@lib/note-validation";
import useColorView from "@hooks/useColorView";
import { noteApi } from "@lib/note-client";

// "N characters left" once a field is 80% full; null before that.
function limitHint(value, max) {
  const left = max - value.length;
  if (value.length < max * 0.8) return null;
  return left <= 0 ? "Character limit reached" : left === 1 ? "1 character left" : `${left} characters left`;
}

const draftOf = (note, color) => ({
  noteTitle: note?.noteTitle ?? "",
  noteBody: note?.noteBody ?? "",
  bgColor: note?.bgColor || color || DEFAULT_NOTE_COLOR,
});

// Creates a note, or edits `noteId`. The editor owns the draft and the save; onSaved gets the
// saved note. initialNote skips the fetch when the caller already has the note.
export default function NoteEditor({ noteId, initialNote, onSaved, onCancel }) {
  const isNew = !noteId;
  const { status } = useSession();
  // Creating from inside a category/color view starts the note in that color (= that category).
  const viewColor = useColorView();
  const [note, setNote] = useState(() => draftOf(initialNote, isNew ? viewColor : null));
  const [loading, setLoading] = useState(!isNew && !initialNote);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const titleRef = useRef(null);
  const [titleFocused, setTitleFocused] = useState(false);

  useEffect(() => {
    // Opened from a card: the note is already in memory. Fetch only for ?edit=<id> links.
    // No loading/error reset: the modal keys the editor by noteId, so it mounts fresh per note.
    if (isNew || initialNote) return;
    noteApi
      .get(noteId)
      .then((data) => setNote(draftOf(data)))
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, [isNew, noteId, initialNote]);

  // Grow the title box to fit its text instead of scrolling inside one line.
  useLayoutEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [note.noteTitle]);

  if (status === "loading" || loading) return <LoadingDots variant="inline" />;
  if (status === "unauthenticated") {
    return <SignInPrompt message={isNew ? "Sign in to create notes" : "Sign in to edit notes"} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      onSaved(await (isNew ? noteApi.create(note) : noteApi.update(noteId, note)));
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const titleHint = limitHint(note.noteTitle, MAX_NOTE_TITLE_LENGTH);
  const bodyHint = limitHint(note.noteBody, MAX_NOTE_BODY_LENGTH);
  const words = note.noteBody.trim() ? note.noteBody.trim().split(/\s+/).length : 0;

  return (
    <>
      <ErrorBanner message={error} onDismiss={() => setError("")} />
      <form onSubmit={handleSubmit} className={`note_form ${getColorClass(note.bgColor)}`}>
        <div className="note_form_fields">
          <CategoryPicker
            value={note.bgColor}
            onChange={(key) => setNote({ ...note, bgColor: key ?? DEFAULT_NOTE_COLOR })}
          />
          <label htmlFor="note-title" className="sr-only">Title</label>
          <textarea
            id="note-title"
            ref={titleRef}
            rows="1"
            maxLength={MAX_NOTE_TITLE_LENGTH}
            className="note_form_title"
            aria-describedby={titleHint && titleFocused ? "note-title-limit" : undefined}
            value={note.noteTitle}
            onChange={(e) => setNote({ ...note, noteTitle: e.target.value })}
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            placeholder="Give it a title"
            required
            autoFocus
            onFocus={() => setTitleFocused(true)}
            onBlur={() => setTitleFocused(false)}
          />
          {titleHint && titleFocused && (
            <p id="note-title-limit" className="note_form_limit" aria-live="polite">
              {titleHint}
            </p>
          )}
          <label htmlFor="note-body" className="sr-only">Note</label>
          <textarea
            id="note-body"
            rows="8"
            maxLength={MAX_NOTE_BODY_LENGTH}
            className="note_form_body"
            aria-describedby={bodyHint ? "note-body-limit" : undefined}
            placeholder="What's on your mind?"
            value={note.noteBody}
            onChange={(e) => setNote({ ...note, noteBody: e.target.value })}
            required
          />
        </div>

        <div className="note_form_divider" />

        <div className="note_form_footer">
          <div className="note_form_meta">
            <span
              id="note-body-limit"
              className={`note_form_words ${bodyHint ? "note_form_limit" : ""}`}
              aria-live="polite"
            >
              {bodyHint ?? (words === 1 ? "1 word" : `${words} words`)}
            </span>
          </div>

          <div className="note_form_actions">
            {onCancel && (
              <button type="button" onClick={onCancel} className="ghost_btn">
                Cancel
              </button>
            )}
            <button type="submit" className="black_btn" disabled={submitting} aria-busy={submitting}>
              {submitting ? <LoadingDots variant="button" /> : isNew ? "Save note" : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
