"use client";

import useColorView from "@hooks/useColorView";
import { NOTE_COLOR_KEYS, getColorClass } from "@lib/note-validation";

// Varied line widths so the cards don't look stamped from one mold.
const LINES = [
  ["92%", "78%", "54%"],
  ["86%", "64%"],
  ["95%", "88%", "70%", "40%"],
  ["80%", "58%"],
  ["90%", "74%", "62%"],
  ["84%", "46%"],
];

export default function NoteSkeleton({ header = false }) {
  // Mixed note colors by default; on a color filter page, only that color.
  const color = useColorView();
  const tintFor = (i) => getColorClass(color ?? NOTE_COLOR_KEYS[i % NOTE_COLOR_KEYS.length]);

  return (
    <div className="flex flex-col gap-7" role="status" aria-label="Loading notes">
      {header && (
        <div className="notes_page_heading" aria-hidden="true">
          <div className="note_skeleton_bar note_skeleton_subtitle" />
          <div className="note_skeleton_bar note_skeleton_heading" />
        </div>
      )}
      <div className="notes_layout" aria-hidden="true">
        {LINES.map((lines, i) => (
          <div key={i} className={`note_skeleton ${tintFor(i)}`} style={{ "--delay": `${i * 90}ms` }}>
            <div className="note_skeleton_bar note_skeleton_title" />
            {lines.map((width, j) => (
              <div key={j} className="note_skeleton_bar" style={{ width }} />
            ))}
            <div className="note_skeleton_bar note_skeleton_when" />
          </div>
        ))}
      </div>
    </div>
  );
}
