"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useNoteModal } from "@components/notes/NoteModalProvider";
import SignInButton from "@components/auth/SignInButton";
import Logo from "@components/ui/Logo";
import Icon from "@components/ui/Icon";
import {
  NOTE_COLOR_LABELS,
  MAX_COLOR_LABEL_LENGTH,
  getColorClass,
} from "@lib/note-validation";

const NAV_ITEMS = [
  { href: "/notes", label: "All notes", icon: "note" },
  { href: "/notes/trash", label: "Trash", icon: "trash" },
];

function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function ColorNameInput({ colorKey, label, onRename, onDone }) {
  const commit = (input) => {
    const value = input.value.trim();
    if (value !== label) onRename(colorKey, value);
    onDone();
  };

  return (
    <div className="sidebar_color_row">
      <span className={`sidebar_swatch ${getColorClass(colorKey)}`} />
      <input
        className="sidebar_color_input"
        defaultValue={label}
        autoFocus
        onFocus={(e) => e.target.select()}
        placeholder={NOTE_COLOR_LABELS[colorKey]}
        maxLength={MAX_COLOR_LABEL_LENGTH}
        aria-label={`Name for ${NOTE_COLOR_LABELS[colorKey]}`}
        onBlur={(e) => commit(e.target)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.target.blur();
          if (e.key === "Escape") {
            e.target.value = label;
            e.target.blur();
          }
        }}
      />
    </div>
  );
}

function moveItem(list, from, to) {
  const next = [...list];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
}

const ROW_GAP = 4; // matches gap-1 on .sidebar_colors

function ColorFilters({ onNavigate }) {
  const pathname = usePathname();
  const color = useSearchParams().get("color");
  const { colorKeys, colorLabel, renameColor, reorderColors } = useNoteModal();
  const { data: session } = useSession();
  const [editingKey, setEditingKey] = useState(null);
  // While dragging, `order` is the live preview; it's saved on release.
  const [drag, setDrag] = useState(null);
  const [announcement, setAnnouncement] = useState("");
  const onNotes = pathname === "/notes";
  const signedIn = Boolean(session?.user);
  const keys = drag?.order ?? colorKeys;
  const items = [{ key: null, label: "All colors" }].concat(
    keys.map((key) => ({ key, label: colorLabel(key) }))
  );

  const commitOrder = (key, order) => {
    reorderColors(order);
    setAnnouncement(`${colorLabel(key)} moved to position ${order.indexOf(key) + 1} of ${order.length}`);
  };

  const startDrag = (e, key) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const row = e.currentTarget.closest(".sidebar_color_item");
    setDrag({
      key,
      startY: e.clientY,
      startIndex: colorKeys.indexOf(key),
      pitch: row.offsetHeight + ROW_GAP,
      order: colorKeys,
    });
  };

  // Derived from the pointer, not from state, so a fast release still lands where it was dropped.
  const dropIndex = (e) => {
    const offset = Math.round((e.clientY - drag.startY) / drag.pitch);
    return Math.max(0, Math.min(colorKeys.length - 1, drag.startIndex + offset));
  };

  const moveDrag = (e) => {
    if (!drag) return;
    const to = dropIndex(e);
    if (drag.order.indexOf(drag.key) !== to) {
      setDrag({ ...drag, order: moveItem(colorKeys, drag.startIndex, to) });
    }
  };

  const endDrag = (e) => {
    if (!drag) return;
    const to = dropIndex(e);
    if (e.type === "pointerup" && to !== drag.startIndex) {
      commitOrder(drag.key, moveItem(colorKeys, drag.startIndex, to));
    }
    setDrag(null);
  };

  const keyMove = (e, key) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const from = colorKeys.indexOf(key);
    const to = from + step;
    if (to < 0 || to >= colorKeys.length) return;
    commitOrder(key, moveItem(colorKeys, from, to));
  };

  return (
    <div className="sidebar_colors">
      <span className="sidebar_section_label">Colors</span>
      <span id="reorder-hint" className="sr-only">Drag, or use the up and down arrow keys, to reorder.</span>
      <span className="sr-only" aria-live="polite">{announcement}</span>
      {items.map(({ key, label }) => {
        if (key && key === editingKey) {
          return (
            <ColorNameInput
              key={key}
              colorKey={key}
              label={label}
              onRename={renameColor}
              onDone={() => setEditingKey(null)}
            />
          );
        }

        const active = onNotes && (color ?? null) === key;
        return (
          <div
            key={key ?? "all"}
            className={`sidebar_color_item ${drag?.key === key ? "sidebar_color_item_dragging" : ""}`}
          >
            <Link
              href={key ? `/notes?color=${key}` : "/notes"}
              onClick={(e) => {
                onNavigate?.();
                // Already on /notes: filtering is client-side, so change the URL without refetching the page.
                if (onNotes && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  window.history.pushState(null, "", key ? `/notes?color=${key}` : "/notes");
                }
              }}
              aria-current={active ? "page" : undefined}
              className={`sidebar_link sidebar_link_small ${active ? "sidebar_link_active" : ""}`}
              title={label}
            >
              <span className={`sidebar_swatch ${key ? getColorClass(key) : "sidebar_swatch_all"}`} />
              <span className="sidebar_label truncate">{label}</span>
            </Link>
            {key && signedIn && (
              <div className="sidebar_row_actions">
                <button
                  type="button"
                  className="sidebar_row_btn"
                  aria-label={`Rename ${label}`}
                  title="Rename"
                  onClick={() => setEditingKey(key)}
                >
                  <Icon name="pen" size={15} />
                </button>
                <button
                  type="button"
                  className="sidebar_row_btn sidebar_grip_btn"
                  aria-label={`Reorder ${label}`}
                  aria-describedby="reorder-hint"
                  title="Drag to reorder"
                  onPointerDown={(e) => startDrag(e, key)}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onKeyDown={(e) => keyMove(e, key)}
                >
                  <Icon name="grip" size={16} strokeWidth={2.6} />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const { openCreateNote } = useNoteModal();
  const [expanded, setExpanded] = useState(false);

  const closeSidebar = () => {
    setExpanded(false);
    document.body.style.overflow = "";
  };

  const toggleSidebar = () => {
    setExpanded((prev) => {
      const next = !prev;
      document.body.style.overflow = next ? "hidden" : "";
      return next;
    });
  };

  return (
    <>
      {!expanded && (
        <button
          type="button"
          className="sidebar_mobile_toggle md:hidden"
          onClick={toggleSidebar}
          aria-label="Open sidebar"
          aria-expanded={false}
        >
          <Icon name="menu" size={20} />
        </button>
      )}

      {expanded && (
        <button
          type="button"
          className="sidebar_overlay lg:hidden"
          onClick={closeSidebar}
          aria-label="Close sidebar"
        />
      )}

      <aside className={`sidebar ${expanded ? "sidebar_expanded" : ""}`} aria-label="Main navigation">
        <div className="sidebar_inner">
          <div className="sidebar_header">
            <Logo href="/notes" className="sidebar_brand" onClick={closeSidebar} />
            <button
              type="button"
              className="icon_btn sidebar_rail_toggle"
              onClick={toggleSidebar}
              aria-label="Expand sidebar"
              aria-expanded={false}
            >
              <Icon name="menu" size={20} />
            </button>
            <button
              type="button"
              className="icon_btn sidebar_close_btn lg:!hidden"
              onClick={closeSidebar}
              aria-label="Close sidebar"
            >
              <Icon name="close" size={20} />
            </button>
          </div>

          <button
            type="button"
            className="black_btn sidebar_create_btn"
            onClick={() => {
              closeSidebar();
              if (pathname === "/notes") {
                openCreateNote();
              } else {
                router.push("/notes?new=1");
              }
            }}
          >
            <Icon name="plus" strokeWidth={2.4} />
            <span className="sidebar_label">New note</span>
          </button>

          <nav className="sidebar_nav" aria-label="Main">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeSidebar}
                  aria-current={active ? "page" : undefined}
                  className={`sidebar_link ${active ? "sidebar_link_active" : ""}`}
                  title={item.label}
                >
                  <Icon name={item.icon} />
                  <span className="sidebar_label">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <Suspense fallback={null}>
            <ColorFilters onNavigate={closeSidebar} />
          </Suspense>

          <div className="sidebar_footer">
            {session?.user ? (
              <>
                <span className="sidebar_avatar">
                  {session.user.image ? (
                    <Image src={session.user.image} alt="" width={40} height={40} />
                  ) : (
                    initials(session.user.name)
                  )}
                </span>
                <div className="sidebar_user_info">
                  <span className="sidebar_user_name">{session.user.name}</span>
                  <span className="sidebar_user_email">{session.user.email}</span>
                </div>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="icon_btn sidebar_signout"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <Icon name="logout" />
                </button>
              </>
            ) : (
              <SignInButton className="black_btn sidebar_signin w-full">
                <Icon name="login" />
                <span className="sidebar_label">Sign in</span>
              </SignInButton>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
