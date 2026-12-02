"use client";

import { useState } from "react";
import Icon from "@components/ui/Icon";
import { getColorClass } from "@lib/note-validation";
import { useCategories } from "@components/categories/CategoriesProvider";
import { formatRelativeDay } from "@lib/format-date";

export default function NoteCard({
  note,
  selecting = false,
  isSelected = false,
  onToggleSelect,
  handleEdit,
  handleTrash,
  handlePin,
  handleDelete,
  handleRestore,
  pending = false,
}) {
  const { colorLabels } = useCategories();
  const [busy, setBusy] = useState(false);
  const isBusy = busy || pending;
  // Keeps the card dimmed until the request settles; on success the parent removes it.
  const run = (fn) => async () => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const isTrash = Boolean(note.isDeleted);
  const onCardClick = selecting ? onToggleSelect : handleEdit;
  const day = formatRelativeDay(note.updatedAt);
  const tag = colorLabels[note.bgColor]; // only categorized notes get a tag

  return (
    <article
      className={`note_card ${getColorClass(note.bgColor)} ${onCardClick ? "note_card_clickable" : ""} ${
        isSelected ? "note_card_selected" : ""
      } ${isBusy ? "note_card_busy" : ""}`}
      aria-busy={isBusy || undefined}
    >
      {tag && <span className="note_tag self-start">{tag}</span>}
      <div className="note_card_top">
        <h2 className="note_heading">{note.noteTitle}</h2>
        {selecting && (
          <span className={`note_card_check ${isSelected ? "note_card_check_on" : ""}`} aria-hidden="true">
            {isSelected && <Icon name="check" size={14} strokeWidth={3.2} />}
          </span>
        )}
      </div>
      <p className="note_body">{note.noteBody}</p>
      {day && (
        <span className="note_when" suppressHydrationWarning>
          <Icon name="clock" size={14} />
          {isTrash ? "Deleted" : "Edited"} {day}
        </span>
      )}

      {/* Whole-card hit area: opens the note, or toggles it while selecting */}
      {onCardClick && (
        <button
          type="button"
          onClick={onCardClick}
          className="absolute inset-0 z-1 cursor-pointer rounded-[inherit] border-0 bg-transparent"
          aria-label={selecting ? `Select "${note.noteTitle}"` : `Edit "${note.noteTitle}"`}
          aria-pressed={selecting ? isSelected : undefined}
        />
      )}

      {!selecting && handlePin && (
        <button
          type="button"
          onClick={run(handlePin)}
          disabled={isBusy}
          className={`note_card_pin z-2 ${note.isPinned ? "note_card_pin_on" : ""}`}
          aria-pressed={Boolean(note.isPinned)}
          aria-label={`${note.isPinned ? "Unpin" : "Pin"} "${note.noteTitle}"`}
          title={note.isPinned ? "Unpin" : "Pin to top"}
        >
          <Icon name="pin" size={16} />
        </button>
      )}

      {!selecting && handleTrash && (
        <button
          type="button"
          onClick={run(handleTrash)}
          disabled={isBusy}
          className="note_card_trash z-2"
          aria-label={`Move "${note.noteTitle}" to trash`}
          title="Move to trash"
        >
          <Icon name="trash" size={16} />
        </button>
      )}

      {!selecting && isTrash && (
        <div className="note_card_actions">
          <button type="button" onClick={run(handleRestore)} disabled={isBusy} className="note_card_restore">
            <Icon name="restore" size={16} />
            Restore
          </button>
          <button
            type="button"
            onClick={run(handleDelete)}
            disabled={isBusy}
            className="note_card_delete"
            aria-label={`Delete "${note.noteTitle}" forever`}
            title="Delete forever"
          >
            <Icon name="trash" size={16} />
          </button>
        </div>
      )}
    </article>
  );
}
