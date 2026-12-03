import React, { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDismiss } from "../../../hooks/useDismiss";
import { Lesson, Track, TrackLesson } from "../model/learnTypes";
import { STEP_KIND_LABEL } from "../model/theme";

type Props = {
  lesson: Lesson;
  track: string;
  trackData?: Track;
  index: number;
  onGo: (index: number) => void;
};

/** One sub-heading inside a flyout. */
type SubItem = {
  key: string;
  label: string;
  tag?: string;
  kind?: string;
  current?: boolean;
  disabled?: boolean;
  onPick?: () => void;
};

/** One heading in the main menu; hovering it opens a flyout with its sub-headings. */
type Heading = {
  key: string;
  num: ReactNode;
  label: string;
  current?: boolean;
  onPick?: () => void;
  items: Array<SubItem>;
};

const CLOSE_DELAY_MS = 180;

const lessonTag = (l: TrackLesson, currentId: string): string | undefined => {
  if (l.id === currentId) return "HERE";
  return l.status === "ready" ? undefined : "SOON";
};

const Flyout = ({ heading, onDone }: { heading: Heading; onDone: () => void }) => (
  <ul className="ct-flyout panel" role="menu" aria-label={heading.label}>
    <li className="ct-fly-title mono" aria-hidden="true">
      {heading.label}
    </li>
    {heading.items.map((it) => (
      <li key={it.key} role="none">
        <button
          type="button"
          role="menuitem"
          className={["ct-sub", it.kind && `kind-${it.kind}`, it.current && "on"].filter(Boolean).join(" ")}
          disabled={it.disabled}
          aria-current={it.current ? "page" : undefined}
          onClick={() => {
            it.onPick?.();
            onDone();
          }}
        >
          <span className="ct-sub-text">{it.label}</span>
          {it.tag && <span className="ct-sub-tag mono">{it.tag}</span>}
        </button>
      </li>
    ))}
  </ul>
);

/** Builds the headings: this lesson's steps, every course module, and the real-world cases. */
const useHeadings = ({ lesson, track, trackData, index, onGo }: Props): Array<Heading> => {
  const navigate = useNavigate();
  const open = (id: string) => navigate(`/learn/${track}/${id}`);
  const toItem = (l: TrackLesson): SubItem => ({
    key: l.id,
    label: l.title,
    current: l.id === lesson.id,
    disabled: l.status !== "ready",
    tag: lessonTag(l, lesson.id),
    onPick: () => open(l.id),
  });
  const firstReady = (list: Array<TrackLesson>) => list.find((l) => l.status === "ready");
  const pickFirst = (list: Array<TrackLesson>) => {
    const first = firstReady(list);
    return first ? () => open(first.id) : undefined;
  };

  const headings: Array<Heading> = [
    {
      key: "this",
      num: "▸",
      label: lesson.kind === "case" ? "This case" : "This lesson",
      current: true,
      onPick: () => onGo(0),
      items: lesson.steps.map((s, i) => ({
        key: `${i}-${s.title}`,
        label: `${i + 1}. ${s.title}`,
        tag: STEP_KIND_LABEL[s.kind],
        kind: s.kind,
        current: i === index,
        onPick: () => onGo(i),
      })),
    },
  ];
  if (!trackData) return headings;
  trackData.modules.forEach((m, mi) =>
    headings.push({
      key: m.id,
      num: String(mi + 1).padStart(2, "0"),
      label: m.title,
      current: m.lessons.some((l) => l.id === lesson.id),
      onPick: pickFirst(m.lessons),
      items: m.lessons.map(toItem),
    })
  );
  headings.push({
    key: "real-world",
    num: "★",
    label: trackData.realWorld.title,
    current: trackData.realWorld.cases.some((c) => c.id === lesson.id),
    onPick: pickFirst(trackData.realWorld.cases),
    items: trackData.realWorld.cases.map(toItem),
  });
  return headings;
};

/**
 * "☰ CONTENTS" flyout menu. Hover (or click / focus) opens a list of headings — this lesson,
 * each course module, the real-world cases; hovering a heading opens its sub-headings beside it.
 * Clicking a heading or sub-heading navigates there.
 */
const ContentsMenu = (props: Props) => {
  const headings = useHeadings(props);
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<"left" | "right">("left");
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = () => {
    window.clearTimeout(timer.current);
    const rect = ref.current?.getBoundingClientRect();
    // Open towards the side of the screen with more room.
    if (rect) setSide(rect.left + rect.width / 2 > window.innerWidth / 2 ? "left" : "right");
    setOpen(true);
  };
  const hideSoon = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(close, CLOSE_DELAY_MS);
  };

  return (
    <div className={`ll-contents opens-${side}`} ref={ref} onMouseEnter={show} onMouseLeave={hideSoon}>
      <button
        type="button"
        className={`ll-contents-btn mono${open ? " on" : ""}`}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => (open ? close() : show())}
      >
        <span aria-hidden="true">☰</span> CONTENTS
      </button>
      {open && (
        <ul className="ll-contents-pop panel" role="menu" aria-label="Lesson and course contents">
          {headings.map((h) => (
            <li key={h.key} className={`ct-head-item${h.current ? " on" : ""}`} role="none">
              <button
                type="button"
                role="menuitem"
                className="ct-head"
                aria-haspopup="menu"
                disabled={!h.onPick}
                onClick={() => {
                  h.onPick?.();
                  close();
                }}
              >
                <span className="ct-head-num mono">{h.num}</span>
                <span className="ct-head-text">{h.label}</span>
                <span className="ct-head-count mono">{h.items.length}</span>
                <span className="ct-head-arrow" aria-hidden="true">
                  ›
                </span>
              </button>
              <Flyout heading={h} onDone={close} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ContentsMenu;
