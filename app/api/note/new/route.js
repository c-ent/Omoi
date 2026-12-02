import { authedRoute } from "@lib/api-auth";
import { notesFor } from "@lib/notes";

// The Note store enforces the field rules (HttpError 400).
export const POST = authedRoute("Failed to create note", async ({ userId, body }) =>
  Response.json(await notesFor(userId).create(body), { status: 201 })
);
