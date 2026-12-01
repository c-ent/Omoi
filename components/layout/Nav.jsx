"use client";

import Link from "next/link";
import Image from "next/image";
import { signOut, useSession } from "next-auth/react";
import Logo from "@components/ui/Logo";
import SignInButton from "@components/auth/SignInButton";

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
            <button type="button" onClick={() => signOut()} className="nav_pill nav_pill_outline">
              Sign out
            </button>
            {session.user.image && (
              <Image src={session.user.image} width={40} height={40} className="nav_profile" alt="" />
            )}
          </>
        ) : (
          <SignInButton className="nav_pill" callbackUrl="/notes" />
        )}
      </nav>
    </header>
  );
}
