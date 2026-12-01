"use client";

export default function NotesToolbar({ selectedCount, selectAll, onSelectAll, actions = [] }) {
  return (
    <div className="notes_toolbar" role="toolbar" aria-label="Selected notes">
      <span className="notes_toolbar_count" aria-live="polite">
        {selectedCount === 1 ? "1 note selected" : `${selectedCount} notes selected`}
      </span>
      <button type="button" onClick={onSelectAll} className="notes_toolbar_btn">
        {selectAll ? "Deselect all" : "Select all"}
      </button>
      <span className="flex-1" />
      {actions.map(({ label, onClick, variant }) => (
        <button
          key={label}
          type="button"
          onClick={onClick}
          disabled={selectedCount === 0}
          className={`notes_toolbar_action ${variant === "danger" ? "notes_toolbar_action_danger" : ""}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
