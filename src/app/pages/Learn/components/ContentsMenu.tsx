import React, { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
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

const StepList = ({ lesson, index, onPick }: { lesson: Lesson; index: number; onPick: (i: number) => void }) => (
  <ol className="ct-steps">
    {lesson.steps.map((s, i) => (
      <li key={s.title}>
        <button
          type="button"
          className={`ct-step kind-${s.kind}${i === index ? " on" : ""}`}
          aria-current={i === index ? "step" : undefined}
          onClick={() => onPick(i)}
        >
          <span className="ct-num mono">{i + 1}</span>
          <span className="ct-text">{s.title}</span>
          <span className="ct-kind mono">{STEP_KIND_LABEL[s.kind]}</span>
        </button>
      </li>
    ))}
  </ol>
);

const LessonLink = ({ item, track, currentId }: { item: TrackLesson; track: string; currentId: string }) => {
  if (item.status !== "ready") {
    return (
      <span className="ct-lesson soon">
        <span>{item.title}</span>
        <span className="mono">SOON</span>
      </span>
    );
  }
  const current = item.id === currentId;
  return (
    <Link className={`ct-lesson${current ? " on" : ""}`} to={`/learn/${track}/${item.id}`} aria-current={current ? "page" : undefined}>
      <span>{item.title}</span>
      <span className="mono">{current ? "YOU ARE HERE" : "OPEN →"}</span>
    </Link>
  );
};

const CourseOutline = ({ trackData, track, currentId }: { trackData: Track; track: string; currentId: string }) => (
  <div className="ct-course">
    {trackData.modules.map((m, mi) => {
      const holdsCurrent = m.lessons.some((l) => l.id === currentId);
      return (
        <details key={m.id} className="ct-module" open={holdsCurrent}>
          <summary>
            <span className="mono accent">{String(mi + 1).padStart(2, "0")}</span> {m.title}
          </summary>
          {m.lessons.map((l) => (
            <LessonLink key={l.id} item={l} track={track} currentId={currentId} />
          ))}
        </details>
      );
    })}
    <details className="ct-module real" open={trackData.realWorld.cases.some((c) => c.id === currentId)}>
      <summary>
        <span className="mono violet-text">★</span> {trackData.realWorld.title}
      </summary>
      {trackData.realWorld.cases.map((c) => (
        <LessonLink key={c.id} item={c} track={track} currentId={currentId} />
      ))}
    </details>
  </div>
);

/** "☰ CONTENTS" menu: the steps of this lesson and the outline of the whole course. */
const ContentsMenu = ({ lesson, track, trackData, index, onGo }: Props) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div className="ll-contents" ref={ref}>
      <button
        type="button"
        className={`ll-contents-btn mono${open ? " on" : ""}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden="true">☰</span> CONTENTS
      </button>
      {open && (
        <div className="ll-contents-pop panel" role="dialog" aria-label="Lesson and course contents">
          <p className="ct-summary">{lesson.subtitle}</p>
          <span className="ct-heading mono">IN THIS {lesson.kind === "case" ? "CASE" : "LESSON"}</span>
          <StepList
            lesson={lesson}
            index={index}
            onPick={(i) => {
              onGo(i);
              close();
            }}
          />
          {trackData && (
            <>
              <span className="ct-heading mono">COURSE · {trackData.title.toUpperCase()}</span>
              <CourseOutline trackData={trackData} track={track} currentId={lesson.id} />
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ContentsMenu;
