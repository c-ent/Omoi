"use client";

import { useState } from "react";
import Icon from "@components/ui/Icon";

// Three notes per category, so every filter fills the same 2x2 grid and the mock never changes height.
// Yellow is "No category" in the app, so the uncategorized note stays yellow and untagged.
const NOTES = [
  { color: "blue", title: "App idea", body: "A timer that dims the screen like a candle burning down.", when: "Today" },
  { color: "red", title: "Before Friday", body: "Reply to Mika about the client demo. Send the slides.", when: "Yesterday" },
  { color: "yellow", title: "Shower thought", body: "What if notes faded unless you revisited them?", when: "Mon" },
  { color: "green", title: "Book list", body: "Finish the second half of the one on habits.", when: "Mon" },
  { color: "red", title: "Rent", body: "Transfer before the 1st. Ask about the boiler.", when: "Sat" },
  { color: "green", title: "Trip", body: "Look at trains to the coast for May.", when: "Fri" },
  { color: "blue", title: "Band name", body: "Quiet Hours. Or The Odd Hours, if that one is taken.", when: "Thu" },
  { color: "red", title: "Dentist", body: "Call to move Tuesday's appointment.", when: "Wed" },
  { color: "green", title: "Recipe", body: "The lemon pasta from Sunday, with more pepper.", when: "Tue" },
  { color: "blue", title: "Gift", body: "A film camera for Jun. Check the secondhand shops.", when: "Sun" },
];

const CATEGORIES = [
  { key: "blue", label: "Ideas" },
  { key: "red", label: "Urgent" },
  { key: "green", label: "Later" },
];

const labelOf = (color) => CATEGORIES.find((c) => c.key === color)?.label;

export default function HeroNotes() {
  const [filter, setFilter] = useState("all");
  const notes = NOTES.filter((n) => filter === "all" || n.color === filter).slice(0, 3);
  const count = filter === "all" ? NOTES.length : notes.length;

  return (
    <div className="home_mock_stage">
      {/* Decorative extras beside the mock; hidden from assistive tech */}
      <svg className="home_side_clip" viewBox="-3 -3 66 30" aria-hidden="true">
        <path
          d="M20 8 H46 a5 5 0 0 1 0 10 H12 a8 8 0 0 1 0 -16 H48 a10 10 0 0 1 0 20 H20"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
      <div className="home_side_badge" aria-hidden="true">
        <Icon name="check" size={14} strokeWidth={2.4} />
        Saved
      </div>
      <svg className="home_side_pin" viewBox="0 0 28 28" aria-hidden="true">
        <circle cx="15" cy="15" r="11.5" fill="#16150f" />
        <circle cx="13" cy="13" r="11.5" fill="#e5484d" stroke="#16150f" strokeWidth="1.5" />
        <circle cx="9.5" cy="9.5" r="2.5" fill="#fff" opacity="0.7" />
      </svg>
      <svg className="home_side_pen" viewBox="0 0 240 28" aria-hidden="true">
        <path d="M2 14 L26 6 H34 V22 H26 Z" fill="#d9d4c4" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M2 14 L10 11.3 V16.7 Z" fill="currentColor" />
        <rect x="34" y="4" width="170" height="20" rx="4" fill="currentColor" />
        <rect x="204" y="3" width="34" height="22" rx="8" fill="currentColor" />
        <rect x="150" y="1" width="64" height="5" rx="2.5" fill="#9b9686" />
      </svg>
      <div className="home_mock" data-ui>
        <div className="home_mock_head">
          <div className="home_mock_heading">
            <span className="home_mock_title">My notes</span>
            <span className="home_mock_count">{count} notes</span>
          </div>
          <div className="home_chips" role="group" aria-label="Filter notes by category">
            {[{ key: "all", label: "All" }, ...CATEGORIES].map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setFilter(chip.key)}
                aria-pressed={filter === chip.key}
                className="home_chip"
              >
                {chip.key !== "all" && <span className={`category_dot note_${chip.key}`} aria-hidden="true" />}
                {chip.label}
              </button>
            ))}
          </div>
        </div>
        {/* Keyed by filter so the cards re-deal when it changes */}
        <div key={filter} className="home_mock_grid">
          {notes.map((note, i) => (
            <div
              key={note.title}
              className={`home_mock_note note_${note.color}${i > 0 ? " hidden sm:flex" : ""}`}
              style={{ "--i": i }}
            >
              {labelOf(note.color) && <span className="note_tag self-start">{labelOf(note.color)}</span>}
              <span className="home_mock_note_title">{note.title}</span>
              <span className="home_mock_note_body">{note.body}</span>
              <span className="home_mock_note_when">
                <Icon name="clock" size={13} />
                Edited {note.when}
              </span>
            </div>
          ))}
          <div className="home_mock_new hidden sm:flex" aria-hidden="true" style={{ "--i": 3 }}>
            <span className="home_mock_new_icon">
              <Icon name="plus" size={18} strokeWidth={2.4} />
            </span>
            New note
          </div>
        </div>
      </div>
    </div>
  );
}
