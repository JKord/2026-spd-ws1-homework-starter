import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DatabaseSync } from "node:sqlite";
import { openDb } from "@/lib/db";

// The route imports the shared db() singleton; swap it for an in-memory db so the
// test stays hermetic and writes nothing to data/tasks.db.
const state = vi.hoisted(() => ({ db: undefined as unknown as DatabaseSync | undefined }));
vi.mock("@/lib/db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/db")>();
  return { ...actual, db: () => state.db as DatabaseSync };
});

import { POST } from "./route";
import { listTasks } from "@/lib/tasks";

let db: DatabaseSync;
beforeEach(() => {
  db = openDb(":memory:");
  state.db = db;
});

function post(body: unknown): Promise<Response> {
  return POST(
    new Request("http://localhost/api/tasks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}

describe("POST /api/tasks (TASK-7 AC2)", () => {
  it("answers 201 for a whole-hour estimate", async () => {
    const res = await post({ title: "x", estimateHours: 2 });
    expect(res.status).toBe(201);
    expect((await res.json()).estimateHours).toBe(2);
  });

  it("answers 422 for a fractional estimate and stores nothing", async () => {
    const res = await post({ title: "x", estimateHours: 1.5 });
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ error: "estimateHours must be a whole number 1..40" });
    expect(listTasks(db)).toHaveLength(0);
  });
});
