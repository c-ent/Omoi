"use client";

import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import Logo from "@components/ui/Logo";
import SignInButton from "@components/auth/SignInButton";
import SignOutButton from "@components/auth/SignOutButton";
import LoadingDots from "@components/ui/LoadingDots";

// The busy text is wider than the idle text and wraps the nav on phones: show dots at the idle width there
function PendingLabel({ idle, busy }) {
  return (
    <span className="grid">
      <span className="invisible col-start-1 row-start-1 sm:hidden">{idle}</span>
      <span className="col-start-1 row-start-1 place-self-center sm:hidden">
        <LoadingDots variant="button" />
        <span className="sr-only">{busy}</span>
      </span>
      <span className="hidden sm:inline">{busy}</span>
    </span>
  );
}

export default function Nav() {
  const { data: session } = useSession();

  return (
    <header className="nav nav_bar wrap">
      <a href="#main" className="skip-link">Skip to content</a>
      <Logo />
      <nav className="nav_actions" aria-label="Main">
        <a href="#how" className="nav_link">How notes work</a>
        {session?.user ? (
          <>
            <Link href="/notes" className="nav_pill">My notes</Link>
            <SignOutButton
              className="nav_pill nav_pill_outline"
              pendingContent={<PendingLabel idle="Sign out" busy="Signing out…" />}
            />
            {session.user.image && (
              <Image src={session.user.image} width={40} height={40} className="nav_profile" alt="" />
            )}
          </>
        ) : (
          <SignInButton
            className="nav_pill nav_pill_outline"
            callbackUrl="/notes"
            pendingContent={<PendingLabel idle="Sign in" busy="Opening Google…" />}
          />
        )}
      </nav>
    </header>
  );
}
