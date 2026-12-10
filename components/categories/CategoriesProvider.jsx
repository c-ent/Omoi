"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { NOTE_COLOR_KEYS, NOTE_COLOR_LABELS } from "@lib/note-validation";
import { categoryNameProblem, freeColors as freeColorsOf } from "@lib/category-rules";
import { request } from "@lib/note-client";

const CategoriesContext = createContext(null);

// The user's color names and order, shared by the sidebar, the note form and the page title.
// The server enforces the rules (lib/categories.js); this side warns early with the same ones
// (lib/category-rules.js). Every operation is explicit and returns fresh prefs.
export function CategoriesProvider({ children, initialColorPrefs }) {
  const router = useRouter();
  const [prefs, setPrefs] = useState(
    initialColorPrefs ?? { colorLabels: {}, colorOrder: NOTE_COLOR_KEYS }
  );
  const { colorLabels, colorOrder: colorKeys } = prefs;

  // Normally prefs arrive from the server render; fetch only if that failed.
  useEffect(() => {
    if (initialColorPrefs) return;
    request("/api/user/colors", { fallback: "" }).then(setPrefs).catch(() => {});
  }, [initialColorPrefs]);

  const colorLabel = useCallback(
    (key) => colorLabels[key] || NOTE_COLOR_LABELS[key],
    [colorLabels]
  );

  const categories = colorKeys.filter((key) => colorLabels[key]);
  const freeColors = freeColorsOf(colorKeys, colorLabels);
  // The server's duplicate-name rule, so forms can warn before saving. exceptKey lets a rename keep its name.
  const nameTaken = (name, exceptKey) => categoryNameProblem(colorLabels, name, exceptKey)?.status === 409;

  // Optimistic: shows the change at once, then the server's prefs. On failure rolls back and rethrows.
  const mutate = async (optimistic, url, method, body, fallback) => {
    const previous = prefs;
    setPrefs(optimistic);
    try {
      setPrefs(await request(url, { method, body, fallback }));
    } catch (err) {
      setPrefs(previous);
      throw err;
    }
  };

  const withLabel = (key, label) => (p) => {
    const labels = { ...p.colorLabels, [key]: label };
    if (!label) delete labels[key];
    return { ...p, colorLabels: labels };
  };

  // Waits for the server before updating prefs so the creator stays stable (no premature
  // duplicate warning, swatch shift, or unmount on the last free color) while saving.
  const createCategory = async (key, name) => {
    setPrefs(await request("/api/user/colors", { method: "POST", body: { key, name }, fallback: "Could not create category." }));
  };
  const renameCategory = (key, name) =>
    mutate(withLabel(key, name.trim()), `/api/user/colors/${key}`, "PATCH", { name }, "Could not rename category.");
  // The server also recolors the category's notes to the default, so the notes on screen are refetched.
  const removeCategory = async (key) => {
    await mutate(withLabel(key, ""), `/api/user/colors/${key}`, "DELETE", undefined, "Could not delete category.");
    router.refresh();
  };
  // Takes the categories' new order; unnamed colors keep their place after them.
  const reorderCategories = (categoryOrder) => {
    const colorOrder = [...categoryOrder, ...colorKeys.filter((key) => !categoryOrder.includes(key))];
    return mutate((p) => ({ ...p, colorOrder }), "/api/user/colors", "PATCH", { colorOrder }, "Could not save the order.");
  };

  return (
    <CategoriesContext.Provider
      value={{
        colorKeys,
        colorLabels,
        colorLabel,
        categories,
        freeColors,
        nameTaken,
        createCategory,
        renameCategory,
        removeCategory,
        reorderCategories,
      }}
    >
      {children}
    </CategoriesContext.Provider>
  );
}

export function useCategories() {
  const context = useContext(CategoriesContext);
  if (!context) {
    throw new Error("useCategories must be used within CategoriesProvider");
  }
  return context;
}
