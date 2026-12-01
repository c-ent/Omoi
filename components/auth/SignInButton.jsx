"use client";

import { signIn } from "next-auth/react";

export default function SignInButton({ className, callbackUrl, children = "Sign in" }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => signIn("google", callbackUrl ? { callbackUrl } : undefined)}
    >
      {children}
    </button>
  );
}
