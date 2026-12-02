"use client";

import Sidebar from "@components/layout/Sidebar";
import { NoteModalProvider } from "@components/editor/NoteModalProvider";
import { CategoriesProvider } from "@components/categories/CategoriesProvider";

export default function NotesShell({ children, colorPrefs }) {
  return (
    <CategoriesProvider initialColorPrefs={colorPrefs}>
      <NoteModalProvider>
        <div className="notes_shell">
          <div className="notes_mobile_topbar md:hidden" aria-hidden="true" />
          <Sidebar />
          <main className="notes_main">
            <div className="notes_main_inner">{children}</div>
          </main>
        </div>
      </NoteModalProvider>
    </CategoriesProvider>
  );
}
