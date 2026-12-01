"use client";

import { useEffect, useRef, useState } from "react";

// Open state for a small menu. Closes on an outside press or Escape (without closing a surrounding
// modal) and moves focus between [role^="menuitem"] items with the arrow keys.
export default function usePopover() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onKeyDown = (e) => {
    if (!open) return;
    if (e.key === "Escape") {
      e.stopPropagation(); // the modal listens on document
      close();
      return;
    }
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    const items = [...rootRef.current.querySelectorAll('[role^="menuitem"]')];
    if (!step || items.length === 0) return;
    e.preventDefault();
    const i = items.indexOf(document.activeElement);
    items[(i + step + items.length) % items.length].focus();
  };

  return { open, setOpen, close, rootRef, triggerRef, onKeyDown };
}
