"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";

export default function SignOutButton({ children = "Sign out", pendingContent = "Signing out…", ...props }) {
  const [pending, setPending] = useState(false);

  // Coming back with the Back button restores this page from cache, still pending
  useEffect(() => {
    const reset = () => setPending(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const handleClick = () => {
    setPending(true);
    signOut().catch(() => setPending(false));
  };

  return (
    <button type="button" {...props} onClick={handleClick} disabled={pending} aria-busy={pending || undefined}>
      {pending ? pendingContent : children}
    </button>
  );
}
