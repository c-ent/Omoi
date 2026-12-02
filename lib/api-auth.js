import { getServerSession } from "next-auth/next";
import { authOptions } from "@lib/auth";
import { HttpError, jsonError } from "@lib/api-errors";

export async function getAuthSession() {
  return getServerSession(authOptions);
}

// The one path every API handler goes through: session check, JSON body parse, 4xx/500 mapping.
// handler({ userId, body, params }) returns a Response. A thrown HttpError keeps its status;
// anything else becomes a `failMessage` 500.
export function authedRoute(failMessage, handler) {
  return async (request, context) => {
    const session = await getAuthSession();
    if (!session?.user?.id) return jsonError("Unauthorized", 401);

    let body;
    if (["POST", "PATCH", "PUT"].includes(request.method)) {
      body = await request.json().catch(() => null);
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return jsonError("Invalid request body", 400);
      }
    }

    try {
      return await handler({ userId: session.user.id, body, params: await context?.params });
    } catch (err) {
      if (err instanceof HttpError) return jsonError(err.message, err.status);
      return jsonError(failMessage, 500);
    }
  };
}
