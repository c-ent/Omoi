"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@components/ui/Icon";
import CategoryCreator from "@components/categories/CategoryCreator";
import { useCategories } from "@components/categories/CategoriesProvider";
import usePopover from "@hooks/usePopover";
import { getColorClass } from "@lib/note-validation";

// value is the note's color key; onChange(colorKey | null), null meaning "no category".
export default function CategoryPicker({ value, onChange }) {
  const { categories, freeColors, colorLabels } = useCategories();
  const { open, setOpen, close, rootRef, triggerRef, onKeyDown } = usePopover();
  const [creating, setCreating] = useState(false);
  const menuRef = useRef(null);
  const current = colorLabels[value] ? value : null;

  // Land on the checked item so arrows start from the current choice.
  useEffect(() => {
    if (!open || creating) return;
    const menu = menuRef.current;
    (menu?.querySelector('[aria-checked="true"]') ?? menu?.querySelector('[role^="menuitem"]'))?.focus();
  }, [open, creating]);

  const pick = (key) => {
    onChange(key);
    close();
  };

  return (
    <div className="category_picker" ref={rootRef} onKeyDown={onKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        className={`note_tag category_trigger ${current ? "" : "note_tag_empty"}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setCreating(false);
          setOpen(!open);
        }}
      >
        {current ? (
          <span className={`category_dot ${getColorClass(current)}`} aria-hidden="true" />
        ) : (
          <Icon name="plus" size={12} strokeWidth={2.6} />
        )}
        <span className="truncate">{current ? colorLabels[current] : "Add category"}</span>
        <Icon name="chevron" size={12} strokeWidth={2.4} className="category_chevron" />
      </button>

      {open && (
        <div className="category_panel">
          {creating ? (
            <CategoryCreator
              onDone={(key) => {
                if (key) pick(key);
                else setCreating(false);
              }}
            />
          ) : (
            <div ref={menuRef} role="menu" aria-label="Category" className="category_menu">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={!current}
                className="category_option"
                onClick={() => pick(null)}
              >
                <span className="category_dot category_dot_none" aria-hidden="true" />
                <span className="category_option_label">No category</span>
                {!current && <Icon name="check" size={16} strokeWidth={2.4} />}
              </button>
              {categories.map((key) => (
                <button
                  key={key}
                  type="button"
                  role="menuitemradio"
                  aria-checked={current === key}
                  className="category_option"
                  onClick={() => pick(key)}
                >
                  <span className={`category_dot ${getColorClass(key)}`} aria-hidden="true" />
                  <span className="category_option_label">{colorLabels[key]}</span>
                  {current === key && <Icon name="check" size={16} strokeWidth={2.4} />}
                </button>
              ))}
              {freeColors.length > 0 && (
                <>
                  <hr className="category_menu_rule" />
                  <button
                    type="button"
                    role="menuitem"
                    className="category_option category_option_new"
                    onClick={() => setCreating(true)}
                  >
                    <Icon name="plus" size={16} strokeWidth={2.4} />
                    <span className="category_option_label">New category</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
