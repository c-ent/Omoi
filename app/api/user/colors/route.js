import { authedRoute } from "@lib/api-auth";
import { categoriesFor, getColorPrefs } from "@lib/categories";

export const GET = authedRoute("Failed to load color settings", async ({ userId }) =>
  Response.json(await getColorPrefs(userId))
);

// Body: { key, name }. Creates a category.
export const POST = authedRoute("Failed to create category", async ({ userId, body }) =>
  Response.json(await categoriesFor(userId).create(body.key, body.name), { status: 201 })
);

// Body: { colorOrder }. Reorders colors.
export const PATCH = authedRoute("Failed to save color order", async ({ userId, body }) =>
  Response.json(await categoriesFor(userId).reorder(body.colorOrder))
);
