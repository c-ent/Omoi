"use client";

import { useState } from "react";

const NOTES = [
  { color: "yellow", title: "App idea", body: "A timer that dims the screen like a candle burning down.", when: "Today" },
  { color: "red", title: "Before Friday", body: "Reply to Mika about the client demo. Send the slides.", when: "Yesterday" },
  { color: "green", title: "Book list", body: "Finish the second half of the one on habits.", when: "Mon" },
  { color: "red", title: "Rent", body: "Transfer before the 1st. Ask about the boiler.", when: "Sat" },
  { color: "green", title: "Trip", body: "Look at trains to the coast for May.", when: "Fri" },
  { color: "yellow", title: "Shower thought", body: "What if notes faded unless you revisited them?", when: "Sun" },
];

const CHIPS = [
  { key: "all", label: "All", className: "bg-white" },
  { key: "yellow", label: "Ideas", className: "note_yellow" },
  { key: "red", label: "Urgent", className: "note_red" },
  { key: "green", label: "Later", className: "note_green" },
];

export default function HeroNotes() {
  const [filter, setFilter] = useState("all");
  const notes = NOTES.filter((n) => filter === "all" || n.color === filter).slice(0, filter === "all" ? 3 : 1);

  return (
    <div className="home_mock" data-ui>
      <div className="home_mock_head">
        <span className="home_mock_title">My notes</span>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter notes by color">
          {CHIPS.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => setFilter(chip.key)}
              aria-pressed={filter === chip.key}
              className={`home_chip ${chip.className}`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>
      <div className={`home_mock_grid ${filter === "all" ? "home_mock_grid_all" : "home_mock_grid_one"}`}>
        {notes.map((note, i) => (
          <div
            key={note.title}
            className={`home_mock_note note_${note.color}${i > 0 ? " hidden sm:flex" : ""}`}
          >
            <span className="home_mock_note_title">{note.title}</span>
            <span className="home_mock_note_body">{note.body}</span>
            <span className="home_mock_note_when">{note.when}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
