import { beforeEach, describe, expect, it, vi } from "vitest";

const { getServerSession } = vi.hoisted(() => ({ getServerSession: vi.fn() }));
vi.mock("next-auth/next", () => ({ getServerSession }));
vi.mock("@lib/auth", () => ({ authOptions: {} }));

import { authedRoute } from "@lib/api-auth";
import { HttpError } from "@lib/api-errors";

const req = (method, body) => new Request("http://x/api", { method, body });

beforeEach(() => getServerSession.mockResolvedValue({ user: { id: "u1" } }));

describe("authedRoute", () => {
  it("rejects missing sessions", async () => {
    getServerSession.mockResolvedValue(null);
    const res = await authedRoute("x", async () => Response.json({}))(req("GET"));
    expect(res.status).toBe(401);
  });

  it("returns 400 for malformed or non-object JSON", async () => {
    const handler = vi.fn();
    const route = authedRoute("x", handler);
    expect((await route(req("PATCH", "{oops"))).status).toBe(400);
    expect((await route(req("POST", "[1]"))).status).toBe(400);
    expect(handler).not.toHaveBeenCalled();
  });

  it("passes user, body and params, and maps errors", async () => {
    const route = authedRoute("Failed", async ({ userId, body, params }) =>
      Response.json({ userId, body, params })
    );
    const res = await route(req("PATCH", '{"a":1}'), { params: Promise.resolve({ id: "n1" }) });
    await expect(res.json()).resolves.toEqual({ userId: "u1", body: { a: 1 }, params: { id: "n1" } });

    const http = await authedRoute("Failed", async () => {
      throw new HttpError("Taken", 409);
    })(req("GET"));
    expect(http.status).toBe(409);
    await expect(http.json()).resolves.toEqual({ error: "Taken" });

    const boom = await authedRoute("Failed", async () => {
      throw new Error("db");
    })(req("GET"));
    expect(boom.status).toBe(500);
    await expect(boom.json()).resolves.toEqual({ error: "Failed" });
  });
});
