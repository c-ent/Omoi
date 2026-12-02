"use client";

import { Suspense, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useNoteModal } from "@components/notes/NoteModalProvider";
import SignInButton from "@components/auth/SignInButton";
import SignOutButton from "@components/auth/SignOutButton";
import Logo from "@components/ui/Logo";
import Icon from "@components/ui/Icon";
import CategoryCreator from "@components/notes/CategoryCreator";
import usePopover from "@hooks/usePopover";
import { MAX_COLOR_LABEL_LENGTH, getColorClass } from "@lib/note-validation";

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
  const { nameTaken } = useNoteModal();
  const [value, setValue] = useState(label);
  const cancelled = useRef(false);
  const errorId = useId();
  const taken = nameTaken(value, colorKey);

  const commit = () => {
    const name = value.trim();
    // Blank or duplicate keeps the old name; Delete is how a category goes away.
    if (!cancelled.current && name && !taken && name !== label) onRename(colorKey, name);
    onDone();
  };

  return (
    <div>
      <div className="sidebar_color_row">
        <span className={`sidebar_swatch ${getColorClass(colorKey)}`} />
        <input
          className="sidebar_color_input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoFocus
          onFocus={(e) => e.target.select()}
          placeholder="Category name"
          maxLength={MAX_COLOR_LABEL_LENGTH}
          aria-label={`Rename ${label}`}
          aria-invalid={taken || undefined}
          aria-describedby={taken ? errorId : undefined}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !taken) e.target.blur();
            if (e.key === "Escape") {
              cancelled.current = true;
              e.target.blur();
            }
          }}
        />
      </div>
      {taken && (
        <p id={errorId} className="category_error sidebar_rename_error" role="alert">
          You already have {value.trim()}.
        </p>
      )}
    </div>
  );
}

function MenuItem({ icon, label, onSelect, danger = false }) {
  return (
    <button
      type="button"
      role="menuitem"
      className={`category_option ${danger ? "category_option_danger" : ""}`}
      onClick={onSelect}
    >
      <Icon name={icon} size={16} />
      <span className="category_option_label">{label}</span>
    </button>
  );
}

// onMoveUp / onMoveDown are left out at the ends of the list, which hides those items.
function CategoryMenu({ label, onRename, onDelete, onMoveUp, onMoveDown }) {
  const { open, setOpen, close, rootRef, triggerRef, onKeyDown } = usePopover();

  useEffect(() => {
    if (open) rootRef.current?.querySelector('[role="menuitem"]')?.focus();
  }, [open, rootRef]);

  // Rename swaps the row for an input, so focus goes there instead of back to the trigger.
  const run = (action, refocus = true) => () => {
    if (refocus) close();
    else setOpen(false);
    action();
  };

  return (
    <div className="category_row_menu" ref={rootRef} onKeyDown={onKeyDown}>
      <button
        ref={triggerRef}
        type="button"
        className="sidebar_row_btn"
        aria-label={`Options for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Options"
        onClick={() => setOpen(!open)}
      >
        <Icon name="more" size={16} strokeWidth={2.8} />
      </button>
      {open && (
        <div role="menu" aria-label={label} className="category_panel category_menu category_row_panel">
          <MenuItem icon="pen" label="Rename" onSelect={run(onRename, false)} />
          {onMoveUp && <MenuItem icon="up" label="Move up" onSelect={run(onMoveUp)} />}
          {onMoveDown && <MenuItem icon="down" label="Move down" onSelect={run(onMoveDown)} />}
          <hr className="category_menu_rule" />
          <MenuItem icon="trash" label="Delete" danger onSelect={run(onDelete)} />
        </div>
      )}
    </div>
  );
}

function moveItem(list, from, to) {
  const next = [...list];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
}

const ROW_GAP = 4; // matches gap-1 on .sidebar_colors
const DRAG_THRESHOLD = 4; // px of movement before a press on a row becomes a drag

function ColorFilters({ onNavigate }) {
  const router = useRouter();
  const pathname = usePathname();
  const color = useSearchParams().get("color");
  const { colorKeys, colorLabels, categories, freeColors, colorLabel, renameColor, reorderColors } = useNoteModal();
  const { data: session } = useSession();
  const [editingKey, setEditingKey] = useState(null);
  const [creating, setCreating] = useState(false);
  // While dragging, `order` is the live preview; it's saved on release.
  const [drag, setDrag] = useState(null);
  const [announcement, setAnnouncement] = useState("");
  const onNotes = pathname === "/notes";
  const signedIn = Boolean(session?.user);
  const keys = drag?.order ?? categories;
  const items = keys.map((key) => ({ key, label: colorLabel(key) }));

  // Reordering moves categories only; unnamed colors keep their place after them.
  const commitOrder = (key, order) => {
    reorderColors([...order, ...colorKeys.filter((k) => !colorLabels[k])]);
    setAnnouncement(`${colorLabel(key)} moved to position ${order.indexOf(key) + 1} of ${order.length}`);
  };

  // A press on a row only becomes a drag once it moves, so a plain click still opens the category.
  const press = useRef(null);
  const justDragged = useRef(false);

  const pressRow = (e, key) => {
    justDragged.current = false;
    // Mouse and pen only: on touch, dragging over the list scrolls the drawer; the menu's Move items reorder.
    if (e.button !== 0 || e.pointerType === "touch" || e.target.closest(".sidebar_row_actions")) return;
    press.current = { key, startY: e.clientY, row: e.currentTarget };
  };

  // Derived from the pointer, not from state, so a fast release still lands where it was dropped.
  const dropIndex = (e) => {
    const offset = Math.round((e.clientY - drag.startY) / drag.pitch);
    return Math.max(0, Math.min(categories.length - 1, drag.startIndex + offset));
  };

  const moveDrag = (e) => {
    const p = press.current;
    if (!drag) {
      if (!p || !(e.buttons & 1) || Math.abs(e.clientY - p.startY) < DRAG_THRESHOLD) return;
      p.row.setPointerCapture(e.pointerId);
      setDrag({
        key: p.key,
        startY: p.startY,
        startIndex: categories.indexOf(p.key),
        pitch: p.row.offsetHeight + ROW_GAP,
        order: categories,
      });
      return;
    }
    const to = dropIndex(e);
    if (drag.order.indexOf(drag.key) !== to) {
      setDrag({ ...drag, order: moveItem(categories, drag.startIndex, to) });
    }
  };

  const endDrag = (e) => {
    press.current = null;
    if (!drag) return;
    justDragged.current = true;
    const to = dropIndex(e);
    if (e.type === "pointerup" && to !== drag.startIndex) {
      commitOrder(drag.key, moveItem(categories, drag.startIndex, to));
    }
    setDrag(null);
  };

  const moveBy = (key, step) => {
    const from = categories.indexOf(key);
    const to = from + step;
    if (to < 0 || to >= categories.length) return undefined;
    return () => commitOrder(key, moveItem(categories, from, to));
  };

  if (!signedIn && categories.length === 0) return null;

  return (
    <div className="sidebar_colors">
      <span className="sidebar_section_label">Categories</span>
      <span className="sr-only" aria-live="polite">{announcement}</span>
      {items.map(({ key, label }) => {
        if (key === editingKey) {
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

        const active = onNotes && color === key;
        return (
          <div
            key={key}
            className={`sidebar_color_item ${drag?.key === key ? "sidebar_color_item_dragging" : ""}`}
            onPointerDown={(e) => pressRow(e, key)}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            // The release after a drag must not also open the category.
            onClickCapture={(e) => {
              if (!justDragged.current) return;
              justDragged.current = false;
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <Link
              draggable={false}
              href={`/notes?color=${key}`}
              onClick={(e) => {
                onNavigate?.();
                // Already on /notes: filtering is client-side, so change the URL without refetching the page.
                if (onNotes && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  window.history.pushState(null, "", `/notes?color=${key}`);
                }
              }}
              aria-current={active ? "page" : undefined}
              className={`sidebar_link sidebar_link_small ${active ? "sidebar_link_active" : ""}`}
              title={label}
            >
              <span className={`sidebar_swatch ${getColorClass(key)}`} />
              <span className="sidebar_label truncate">{label}</span>
            </Link>
            {signedIn && (
              <div className="sidebar_row_actions">
                <CategoryMenu
                  label={label}
                  onRename={() => setEditingKey(key)}
                  // Removes the name; its notes return to the default color and become uncategorized.
                  onDelete={() => {
                    // The server recolors that category's notes to the default; refetch to show it.
                    renameColor(key, "").then((ok) => ok && router.refresh());
                    // Viewing the deleted category: fall back to All rather than an unnamed color filter.
                    if (active) window.history.replaceState(null, "", "/notes");
                    setAnnouncement(`${label} category deleted. Its notes are now uncategorized.`);
                  }}
                  onMoveUp={moveBy(key, -1)}
                  onMoveDown={moveBy(key, 1)}
                />
              </div>
            )}
          </div>
        );
      })}
      {signedIn &&
        freeColors.length > 0 &&
        (creating ? (
          <div className="sidebar_creator">
            <CategoryCreator onDone={() => setCreating(false)} />
          </div>
        ) : (
          <button
            type="button"
            className="sidebar_link sidebar_link_small sidebar_new_category"
            onClick={() => setCreating(true)}
            title="New category"
          >
            <Icon name="plus" size={14} strokeWidth={2.6} />
            <span className="sidebar_label">New category</span>
          </button>
        ))}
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
                <SignOutButton
                  className="icon_btn sidebar_signout"
                  aria-label="Sign out"
                  title="Sign out"
                  pendingContent={<Icon name="logout" className="animate-pulse" />}
                >
                  <Icon name="logout" />
                </SignOutButton>
              </>
            ) : (
              <SignInButton
                className="black_btn sidebar_signin w-full"
                pendingContent={
                  <>
                    <Icon name="login" className="animate-pulse" />
                    <span className="sidebar_label">Opening Google…</span>
                  </>
                }
              >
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
