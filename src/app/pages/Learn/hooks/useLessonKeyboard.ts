import { useEffect, useRef } from "react";

export type LessonKeyActions = {
  next: () => void;
  back: () => void;
  replay: () => void;
  togglePause: () => void;
  restore: () => void;
};

const isTyping = (target: Element) => !!target.closest("input, textarea, select, [contenteditable]");

/**
 * ← → step · R replay · Space pause · Esc restore expanded sections.
 * Disabled while `enabled` is false (e.g. a modal owns the keyboard).
 */
export const useLessonKeyboard = (actions: LessonKeyActions, enabled: boolean) => {
  // Latest actions without re-subscribing on every render.
  const ref = useRef(actions);
  ref.current = actions;

  useEffect(() => {
    if (!enabled) return;
    const handlers: Record<string, (target: Element, e: KeyboardEvent) => void> = {
      ArrowRight: () => ref.current.next(),
      ArrowLeft: () => ref.current.back(),
      r: () => ref.current.replay(),
      R: () => ref.current.replay(),
      Escape: () => ref.current.restore(),
      " ": (target, e) => {
        if (target.closest("button, a")) return; // Space activates focused controls
        e.preventDefault();
        ref.current.togglePause();
      },
    };
    const onKey = (e: KeyboardEvent) => {
      const target = e.target instanceof Element ? e.target : document.body;
      if (e.altKey || e.ctrlKey || e.metaKey || isTyping(target)) return;
      handlers[e.key]?.(target, e);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
};
