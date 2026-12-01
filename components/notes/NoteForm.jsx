"use client";

import { useLayoutEffect, useRef, useState } from "react";
import LoadingDots from "@components/ui/LoadingDots";
import { useNoteModal } from "@components/notes/NoteModalProvider";
import { DEFAULT_NOTE_COLOR, MAX_NOTE_BODY_LENGTH, MAX_NOTE_TITLE_LENGTH, getColorClass } from "@lib/note-validation";

// "N characters left" once a field is 80% full; null before that.
function limitHint(value, max) {
  const left = max - value.length;
  if (value.length < max * 0.8) return null;
  return left <= 0 ? "Character limit reached" : left === 1 ? "1 character left" : `${left} characters left`;
}

export default function NoteForm({ type, note, setNote, handleSubmit, submitting, onCancel }) {
  const { colorKeys, colorLabel } = useNoteModal();
  const selectedColor = note.bgColor || DEFAULT_NOTE_COLOR;
  const titleRef = useRef(null);
  const [titleFocused, setTitleFocused] = useState(false);

  // Grow the title box to fit its text instead of scrolling inside one line.
  useLayoutEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [note.noteTitle]);

  const titleHint = limitHint(note.noteTitle, MAX_NOTE_TITLE_LENGTH);
  const bodyHint = limitHint(note.noteBody, MAX_NOTE_BODY_LENGTH);
  const words = note.noteBody.trim() ? note.noteBody.trim().split(/\s+/).length : 0;

  return (
    <form onSubmit={handleSubmit} className={`note_form ${getColorClass(selectedColor)}`}>
      <div className="note_form_fields">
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
          <div className="note_form_swatches" role="group" aria-label="Note color">
            {colorKeys.map((colorKey) => (
              <button
                key={colorKey}
                type="button"
                aria-label={colorLabel(colorKey)}
                title={colorLabel(colorKey)}
                aria-pressed={selectedColor === colorKey}
                className={`note_form_swatch ${getColorClass(colorKey)}`}
                onClick={() => setNote({ ...note, bgColor: colorKey })}
              />
            ))}
          </div>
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
            {submitting ? <LoadingDots variant="button" /> : type === "Create" ? "Save note" : "Save changes"}
          </button>
        </div>
      </div>
    </form>
  );
}
