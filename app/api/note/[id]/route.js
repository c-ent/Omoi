import { authedRoute } from "@lib/api-auth";
import { notesFor } from "@lib/notes";
import { jsonError } from "@lib/api-errors";

const notFound = () => jsonError("Note not found", 404);

export const GET = authedRoute("Failed to fetch note", async ({ userId, params }) => {
  const note = await notesFor(userId).get(params.id);
  return note ? Response.json(note) : notFound();
});

// The Note store enforces the field rules (HttpError 400).
export const PATCH = authedRoute("Failed to update note", async ({ userId, body, params }) => {
  const note = await notesFor(userId).update(params.id, body);
  return note ? Response.json(note) : notFound();
});

export const DELETE = authedRoute("Failed to delete note", async ({ userId, params }) => {
  const removed = await notesFor(userId).remove(params.id);
  return removed ? Response.json({ message: "Note deleted" }) : notFound();
});
