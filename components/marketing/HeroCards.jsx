import Icon from "@components/ui/Icon";
import { getColorClass } from "@lib/note-validation";

// Three notes and the category menu, built from the same classes /notes uses (note_card, note_tag, sidebar_swatch).
const NOTES = [
  {
    id: "essays",
    color: "purple",
    tag: "Reading list",
    title: "Essays to finish",
    body: "The one about writing things down by hand.",
    when: "Dec 1",
  },
  {
    id: "dentist",
    color: "red",
    tag: "Urgent",
    pinned: true,
    title: "Dentist",
    body: "Call before 5 to move Thursday's appointment.",
    when: "Today",
  },
  {
    id: "groceries",
    color: "yellow",
    title: "Groceries",
    body: "Eggs, rice, calamansi, dish soap, coffee filters.",
    when: "Dec 2",
  },
];

const CATEGORIES = [
  { color: "red", label: "Urgent" },
  { color: "purple", label: "Reading list" },
  { color: "pink", label: "Ideas" },
];

export default function HeroCards() {
  return (
    <div className="hero_cards" role="img" aria-label="Three Omoi notes: Essays to finish, Dentist and Groceries, beside the category menu">
      {NOTES.map((note) => (
        <article key={note.id} className={`note_card hero_card hero_card_${note.id} ${getColorClass(note.color)}`} aria-hidden="true">
          {note.tag && <span className="note_tag self-start">{note.tag}</span>}
          <div className="note_card_top">
            <span className="note_heading">{note.title}</span>
          </div>
          <p className="note_body">{note.body}</p>
          <span className="note_when">
            <Icon name="clock" size={14} />
            Edited {note.when}
          </span>
          {note.pinned && (
            <span className="note_card_pin note_card_pin_on">
              <Icon name="pin" size={16} />
            </span>
          )}
        </article>
      ))}

      <div className="hero_menu" aria-hidden="true">
        <span className="sidebar_section_label">Categories</span>
        {CATEGORIES.map(({ color, label }) => (
          <span key={color} className="hero_menu_row">
            <span className={`sidebar_swatch ${getColorClass(color)}`} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
