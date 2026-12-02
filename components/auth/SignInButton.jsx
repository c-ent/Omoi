"use client";

import { useEffect, useState } from "react";
import { signIn, useSession } from "next-auth/react";

export default function SignInButton({ className, callbackUrl, children = "Sign in", pendingContent = "Opening Google…" }) {
  const { status } = useSession();
  const [pending, setPending] = useState(false);

  // Coming back from Google with the Back button restores this page from cache, still pending
  useEffect(() => {
    const reset = () => setPending(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  // Wait for the first session check: until a CSRF cookie exists, every /api/auth response
  // sets a new one, so signIn racing that request fails with /api/auth/signin?csrf=true.
  useEffect(() => {
    if (!pending || status === "loading") return;
    // signIn makes 3 requests to /api/auth before it redirects to Google
    signIn("google", callbackUrl ? { callbackUrl } : undefined).catch(() => setPending(false));
  }, [pending, status, callbackUrl]);

  return (
    <button
      type="button"
      className={className}
      onClick={() => setPending(true)}
      disabled={pending}
      aria-busy={pending || undefined}
    >
      {pending ? pendingContent : children}
    </button>
  );
}
