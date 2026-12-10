"use client";

import { useState } from "react";
import Icon from "@components/ui/Icon";
import { NOTE_COLOR_KEYS, NOTE_COLOR_LABELS, getColorClass } from "@lib/note-validation";

const SAMPLE_LABELS = {
  red: "Urgent",
  blue: "Ideas",
  purple: "Reading list",
  green: "Personal",
  pink: "Later",
  orange: "Work",
  teal: "Trips",
  lime: "Quick",
  gray: "Archive",
};

export default function EditorMock() {
  const [color, setColor] = useState("red");
  const tag = SAMPLE_LABELS[color];

  return (
    <div className="home_editor_stage">
      <span className="home_editor_tape" aria-hidden="true" />
      <div className={`home_editor ${getColorClass(color)}`} data-ui>
        <div className="home_editor_top">
          <span className={`note_tag home_editor_tag${tag ? "" : " note_tag_empty"}`}>
            <span
              className={`category_dot ${tag ? getColorClass(color) : "category_dot_none"}`}
              aria-hidden="true"
            />
            {tag || "No category"}
          </span>
          <span className="home_editor_meta">Edited Today</span>
        </div>

        <span className="home_editor_title">Dentist</span>
        <span className="home_editor_body">
          Call before 5 to move Thursday&apos;s appointment. Ask if they have anything next week.
        </span>

        <div className="home_editor_bottom">
          <div className="home_editor_swatches" role="radiogroup" aria-label="Preview note color">
            {NOTE_COLOR_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={color === key}
                aria-label={`${NOTE_COLOR_LABELS[key]} note`}
                onClick={() => setColor(key)}
                className={`home_swatch ${getColorClass(key)}${color === key ? " home_swatch_on" : ""}`}
              />
            ))}
          </div>

          <hr className="home_editor_divider" />

          <div className="home_editor_foot">
            <span className="home_editor_lock">
              <Icon name="lock" size={14} />
              Only you can see this note
            </span>
            <span className="home_editor_words">15 words</span>
          </div>
        </div>
      </div>
    </div>
  );
}
