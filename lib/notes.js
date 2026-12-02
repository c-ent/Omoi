import { connectToDB } from "@lib/db";
import Note from "@models/notes";
import { HttpError } from "@lib/api-errors";
import {
  DEFAULT_NOTE_COLOR,
  MAX_NOTE_BODY_LENGTH,
  MAX_NOTE_TITLE_LENGTH,
  isValidColorKey,
  isValidNoteId,
} from "@lib/note-validation";

function serializeNote(note) {
  return JSON.parse(JSON.stringify(note));
}

const invalid = (message) => {
  throw new HttpError(message, 400);
};

// Every Note write rule. `creating` makes title and body required; otherwise only the fields
// present are checked. Throws HttpError 400 on the first broken rule.
function checkFields({ noteTitle, noteBody, bgColor, isDeleted, isPinned }, creating) {
  for (const [field, value] of [["Title", noteTitle], ["Body", noteBody]]) {
    if (value === undefined && !creating) continue;
    if (typeof value !== "string" || !value.trim()) {
      invalid(creating ? "Title and body are required" : `${field} cannot be empty`);
    }
  }
  if (noteTitle !== undefined && noteTitle.trim().length > MAX_NOTE_TITLE_LENGTH) {
    invalid(`Title must be ${MAX_NOTE_TITLE_LENGTH} characters or fewer`);
  }
  if (noteBody !== undefined && noteBody.length > MAX_NOTE_BODY_LENGTH) {
    invalid(`Note must be ${MAX_NOTE_BODY_LENGTH} characters or fewer`);
  }
  if (bgColor !== undefined && !isValidColorKey(bgColor)) invalid("Invalid note color");
  for (const [field, value] of [["isDeleted", isDeleted], ["isPinned", isPinned]]) {
    if (value !== undefined && typeof value !== "boolean") invalid(`${field} must be a boolean`);
  }
}

// The Note store, scoped to one owner. Every query carries { creator }, so another user's
// note is indistinguishable from a missing one: get/update/remove return null/false.
// create/update take untrusted input and enforce every Note rule themselves.
export function notesFor(userId) {
  const own = (id) => ({ _id: id, creator: userId });

  return {
    async list({ trashed = false } = {}) {
      await connectToDB();
      const notes = await Note.find({ creator: userId, isDeleted: trashed })
        .sort({ updatedAt: -1 })
        .lean();
      return notes.map(serializeNote);
    },

    async get(id) {
      if (!isValidNoteId(id)) return null;
      await connectToDB();
      const note = await Note.findOne(own(id)).lean();
      return note ? serializeNote(note) : null;
    },

    async create({ noteTitle, noteBody, bgColor }) {
      checkFields({ noteTitle, noteBody, bgColor }, true);
      await connectToDB();
      const note = await Note.create({
        creator: userId,
        noteTitle,
        noteBody,
        bgColor: bgColor ?? DEFAULT_NOTE_COLOR,
      });
      return serializeNote(note.toObject());
    },

    async update(id, { noteTitle, noteBody, bgColor, isDeleted, isPinned }) {
      const changes = { noteTitle, noteBody, bgColor, isDeleted, isPinned };
      checkFields(changes, false);
      if (!isValidNoteId(id)) return null;
      await connectToDB();

      const $set = Object.fromEntries(Object.entries(changes).filter(([, value]) => value !== undefined));

      const note = await Note.findOneAndUpdate(own(id), { $set }, {
        returnDocument: "after",
        runValidators: true,
        // Pinning alone isn't an edit: keep "Edited ..." and the edited sort where they were.
        timestamps: Object.keys($set).some((key) => key !== "isPinned"),
      }).lean();
      return note ? serializeNote(note) : null;
    },

    async remove(id) {
      if (!isValidNoteId(id)) return false;
      await connectToDB();
      const result = await Note.deleteOne(own(id));
      return result.deletedCount === 1;
    },
  };
}
