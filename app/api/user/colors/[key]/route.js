import { authedRoute } from "@lib/api-auth";
import { categoriesFor } from "@lib/categories";

// Body: { name }. Renames a category.
export const PATCH = authedRoute("Failed to rename category", async ({ userId, body, params }) =>
  Response.json(await categoriesFor(userId).rename(params.key, body.name))
);

// Removes a category; its notes go back to the default color.
export const DELETE = authedRoute("Failed to delete category", async ({ userId, params }) =>
  Response.json(await categoriesFor(userId).remove(params.key))
);
