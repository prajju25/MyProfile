import { RefObject, useEffect } from "react";

/** Closes a popover/menu on a click outside `ref` or on Escape, while `open` is true. */
export const useDismiss = (ref: RefObject<HTMLElement>, open: boolean, onDismiss: () => void) => {
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onDismiss();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDismiss();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, open, onDismiss]);
};
