"use client";

import { useId, useState } from "react";
import Icon from "@components/ui/Icon";
import { useCategories } from "@components/categories/CategoriesProvider";
import { MAX_COLOR_LABEL_LENGTH, NOTE_COLOR_LABELS, getColorClass } from "@lib/note-validation";

// Name + color for a new category. onDone(colorKey) after creating, onDone(null) on cancel.
// Not a <form>: it also renders inside the note form, and forms can't nest.
export default function CategoryCreator({ onDone }) {
  const { freeColors, nameTaken, createCategory } = useCategories();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [picked, setColor] = useState(freeColors[0]);
  // Falls back if the picked color was taken meanwhile (e.g. by the other creator).
  const color = saving || freeColors.includes(picked) ? picked : freeColors[0];

  const taken = !saving && nameTaken(name);
  const errorId = useId();

  const create = async () => {
    const label = name.trim();
    if (!label || !color || taken || saving) return;
    setColor(color);
    setSaving(true);
    setError("");
    try {
      await createCategory(color, label);
      onDone(color);
    } catch (createError) {
      setError(createError.message);
      setSaving(false);
    }
  };

  return (
    <div className="category_creator" role="group" aria-label="New category">
      {/* The field wears the chosen color, so it previews the tag the notes will get */}
      <input
        className={`category_creator_input ${getColorClass(color)}`}
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoFocus
        placeholder="Name it, like Ideas"
        maxLength={MAX_COLOR_LABEL_LENGTH}
        aria-label="Category name"
        aria-invalid={taken || undefined}
        aria-describedby={taken ? errorId : undefined}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault(); // don't submit the note form
            create();
          }
          if (e.key === "Escape") {
            e.stopPropagation(); // back out of this step only
            onDone(null);
          }
        }}
      />
      {taken && (
        <p id={errorId} className="category_error" role="alert">
          You already have {name.trim()}. Pick another name.
        </p>
      )}
      {error && (
        <p className="category_error" role="alert">
          {error}
        </p>
      )}
      <div className="category_creator_swatches" role="radiogroup" aria-label="Color">
        {freeColors.map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={color === key}
            aria-label={NOTE_COLOR_LABELS[key]}
            title={NOTE_COLOR_LABELS[key]}
            className={`category_swatch ${getColorClass(key)}`}
            onClick={() => setColor(key)}
          >
            {color === key && <Icon name="check" size={14} strokeWidth={2.8} />}
          </button>
        ))}
      </div>
      <div className="category_creator_actions">
        <button type="button" className="ghost_btn" onClick={() => onDone(null)}>
          Cancel
        </button>
        <button type="button" className="black_btn" onClick={create} disabled={!name.trim() || taken || saving}>
          Create
        </button>
      </div>
    </div>
  );
}
