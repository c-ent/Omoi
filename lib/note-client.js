import { useCallback, useState } from "react";

// Browser side of the API. Each call resolves to the parsed body or throws an Error
// carrying the server's error text (or `fallback` when there is none).
export async function request(url, { method = "GET", body, fallback }) {
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw new Error(fallback);
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? fallback);
  return data;
}

const patch = (id, changes, fallback) =>
  request(`/api/note/${id}`, { method: "PATCH", body: changes, fallback });

export const noteApi = {
  get: (id) => request(`/api/note/${id}`, { fallback: "Could not load note." }),
  create: (fields) => request("/api/note/new", { method: "POST", body: fields, fallback: "Could not create note." }),
  update: (id, changes) => patch(id, changes, "Could not update note."),
  trash: (id) => patch(id, { isDeleted: true }, "Could not move note to trash."),
  restore: (id) => patch(id, { isDeleted: false }, "Could not restore note."),
  pin: (id, isPinned) => patch(id, { isPinned }, isPinned ? "Could not pin note." : "Could not unpin note."),
  destroy: (id) => request(`/api/note/${id}`, { method: "DELETE", fallback: "Could not delete note." }),
};

// Runs `op(id)` for every id at once. A failure is a rejected call, nothing else.
// Returns the ids that worked and the error text ("" when none failed).
export async function runBulk(ids, op, verb) {
  const results = await Promise.allSettled(ids.map((id) => op(id)));
  const failed = results.filter((r) => r.status === "rejected").length;
  return {
    done: ids.filter((_, i) => results[i].status === "fulfilled"),
    message: !failed ? "" : failed === 1 ? `1 note could not be ${verb}.` : `${failed} notes could not be ${verb}.`,
  };
}

// The selection as a view sees it: only ids the view still shows count, so a bulk action
// never reaches a note filtered out of sight.
export function visibleSelection(selectedIds, visible) {
  const ids = visible.map((note) => note._id);
  const selected = selectedIds.filter((id) => ids.includes(id));
  return { ids, selected, allSelected: ids.length > 0 && selected.length === ids.length };
}

// A view's notes, every action on them, bulk selection, and one error. Actions update the list
// on success and set `error` on failure; they never throw, so card buttons can call them directly.
export function useNotes(initialNotes = []) {
  const [notes, setNotes] = useState(initialNotes);
  const [error, setError] = useState("");
  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [pendingIds, setPendingIds] = useState([]);

  // New server data (e.g. after router.refresh) replaces local edits
  const [prevInitialNotes, setPrevInitialNotes] = useState(initialNotes);
  if (initialNotes !== prevInitialNotes) {
    setPrevInitialNotes(initialNotes);
    setNotes(initialNotes);
  }

  const drop = (ids) => setNotes((prev) => prev.filter((note) => !ids.includes(note._id)));
  const added = useCallback((note) => setNotes((prev) => [note, ...prev]), []);
  const updated = useCallback(
    (note) => setNotes((prev) => prev.map((item) => (item._id === note._id ? note : item))),
    []
  );
  const attempt = (fn) => fn().catch((err) => setError(err.message));
  const leave = (op) => (note) =>
    attempt(async () => {
      await noteApi[op](note._id);
      drop([note._id]);
    });

  // op is "trash" | "restore" | "destroy": each takes the notes out of this list. Ends select mode.
  const bulk = async (ids, op, verb) => {
    setPendingIds(ids);
    try {
      const { done, message } = await runBulk(ids, noteApi[op], verb);
      drop(done);
      if (message) setError(message);
    } finally {
      setPendingIds([]);
      setSelectedIds([]);
      setSelecting(false);
    }
  };

  return {
    notes,
    error,
    clearError: () => setError(""),
    added,
    updated,
    trash: leave("trash"),
    restore: leave("restore"),
    destroy: leave("destroy"),
    pin: (note) => attempt(async () => updated(await noteApi.pin(note._id, !note.isPinned))),
    // Selection over the notes a view shows (its filtered, sorted list).
    view(visible) {
      const { ids, selected, allSelected } = visibleSelection(selectedIds, visible);
      return {
        selecting,
        toggleSelecting: () => {
          setSelecting(!selecting);
          setSelectedIds([]);
        },
        selectedIds: selected,
        allSelected,
        toggleSelect: (id) =>
          setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
        toggleAll: () => setSelectedIds(allSelected ? [] : ids),
        isPending: (id) => pendingIds.includes(id),
        // Runs op on the selection, or on `targets` (e.g. "Empty all").
        bulk: (op, verb, targets = selected) => bulk(targets, op, verb),
      };
    },
  };
}
