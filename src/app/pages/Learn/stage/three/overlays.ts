import { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";

// HTML labels anchored to 3D points. CSS2DRenderer centres an element on its point,
// so each label sits in an anchor whose inner box is lifted to sit *above* the point.

export type NodeLabel = {
  object: CSS2DObject;
  setTitle: (text: string) => void;
  setSubtitle: (text: string) => void;
  setState: (opts: { opacity: number; focus: boolean; warn: boolean }) => void;
};

const anchored = (inner: HTMLElement, placement: "above" | "below") => {
  const anchor = document.createElement("div");
  anchor.className = `st3-anchor ${placement}`;
  anchor.appendChild(inner);
  return new CSS2DObject(anchor);
};

export const createNodeLabel = (title: string): NodeLabel => {
  const box = document.createElement("div");
  box.className = "st3-label";
  const strong = document.createElement("strong");
  strong.textContent = title;
  const sub = document.createElement("span");
  box.append(strong, sub);

  return {
    object: anchored(box, "above"),
    setTitle: (text) => {
      if (strong.textContent !== text) strong.textContent = text;
    },
    setSubtitle: (text) => {
      if (sub.textContent !== text) sub.textContent = text;
    },
    setState: ({ opacity, focus, warn }) => {
      box.style.opacity = String(opacity);
      box.classList.toggle("focus", focus);
      box.classList.toggle("warn", warn);
    },
  };
};

export const createPill = (text: string, className: string, placement: "above" | "below" = "above"): CSS2DObject => {
  const pill = document.createElement("div");
  pill.className = `st3-pill ${className}`;
  pill.textContent = text;
  return anchored(pill, placement);
};
