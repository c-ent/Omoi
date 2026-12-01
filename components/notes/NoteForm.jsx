"use client";

import LoadingDots from "@components/ui/LoadingDots";
import { useNoteModal } from "@components/notes/NoteModalProvider";
import { DEFAULT_NOTE_COLOR, getColorClass } from "@lib/note-validation";

export default function NoteForm({ type, note, setNote, handleSubmit, submitting, onCancel }) {
  const { colorKeys, colorLabel } = useNoteModal();
  const selectedColor = note.bgColor || DEFAULT_NOTE_COLOR;
  const words = note.noteBody.trim() ? note.noteBody.trim().split(/\s+/).length : 0;

  return (
    <form onSubmit={handleSubmit} className={`note_form ${getColorClass(selectedColor)}`}>
      <div className="note_form_fields">
        <label htmlFor="note-title" className="sr-only">Title</label>
        <textarea
          id="note-title"
          rows="1"
          className="note_form_title"
          value={note.noteTitle}
          onChange={(e) => setNote({ ...note, noteTitle: e.target.value })}
          placeholder="Give it a title"
          required
          autoFocus
        />
        <label htmlFor="note-body" className="sr-only">Note</label>
        <textarea
          id="note-body"
          rows="8"
          className="note_form_body"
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
          <span className="note_form_words">{words === 1 ? "1 word" : `${words} words`}</span>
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
