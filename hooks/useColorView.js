"use client";

import { useSearchParams } from "next/navigation";
import { isValidColorKey } from "@lib/note-validation";

const NOTES = "/notes";

// The color view: /notes?color=<key> shows only that color's notes. Returns the key, or null when
// there is no filter or the param isn't a real color. Every reader of ?color= goes through here.
export default function useColorView() {
  const color = useSearchParams().get("color");
  return isValidColorKey(color) ? color : null;
}

export const colorViewHref = (key) => `${NOTES}?color=${key}`;

// Filtering is client-side, so switching views on /notes changes the URL without a refetch.
// Next keeps useSearchParams in sync with history.pushState / replaceState.
export const showColorView = (key) => window.history.pushState(null, "", colorViewHref(key));
export const leaveColorView = () => window.history.replaceState(null, "", NOTES);
