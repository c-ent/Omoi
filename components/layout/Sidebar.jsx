"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useNoteModal } from "@components/editor/NoteModalProvider";
import SignInButton from "@components/auth/SignInButton";
import SignOutButton from "@components/auth/SignOutButton";
import Logo from "@components/ui/Logo";
import Icon from "@components/ui/Icon";
import CategoryList from "@components/categories/CategoryList";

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
            <CategoryList onNavigate={closeSidebar} />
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
