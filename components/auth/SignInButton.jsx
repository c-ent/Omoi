"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";

export default function SignInButton({ className, callbackUrl, children = "Sign in" }) {
  const [pending, setPending] = useState(false);

  // Coming back from Google with the Back button restores this page from cache, still pending
  useEffect(() => {
    const reset = () => setPending(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const handleClick = () => {
    setPending(true);
    // signIn makes 3 requests to /api/auth before it redirects to Google
    signIn("google", callbackUrl ? { callbackUrl } : undefined).catch(() => setPending(false));
  };

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      disabled={pending}
      aria-busy={pending || undefined}
    >
      {pending ? "Opening Google…" : children}
    </button>
  );
}
