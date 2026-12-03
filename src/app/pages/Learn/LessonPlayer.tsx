import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorState, Loading } from "../../Components/StatusPanel";
import Stage, { StageHandle } from "./Stage";
import { Lesson, LessonStep, StepKind, Track } from "./learnTypes";
import { learnUrl, readProgress, saveProgress, useLearnJson } from "./learnData";
import { CodeModal, LANG_LABEL, useCodeLang } from "./CodeView";
import { prefersReducedMotion } from "../../hooks/useScrollScene";

const KIND_LABEL: Record<StepKind, string> = {
  problem: "Problem",
  solution: "Solution",
  concept: "Concept",
  recap: "Recap",
  brief: "The brief",
  interview: "Interview",
};

type Size = "normal" | "half" | "full";

// Tiny inline formatter for lesson copy: **bold**, *italic*, `code`.
const Rich = ({ text }: { text: string }) => {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("**") ? (
          <strong key={i}>{p.slice(2, -2)}</strong>
        ) : p.startsWith("`") ? (
          <code key={i}>{p.slice(1, -1)}</code>
        ) : p.startsWith("*") ? (
          <em key={i}>{p.slice(1, -1)}</em>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        )
      )}
    </>
  );
};

// Half / full / restore controls for a section.
const SizeControls = ({ size, onSize, side }: { size: Size; onSize: (s: Size) => void; side: "left" | "right" }) => (
  <div className="ll-size" role="group" aria-label="Section size">
    {size !== "half" && (
      <button
        type="button"
        className="mini-btn icon btn-half"
        aria-label="Expand to half the window"
        title="Half window"
        onClick={() => onSize("half")}
      >
        {side === "left" ? "◧" : "◨"}
      </button>
    )}
    {size !== "full" && (
      <button type="button" className="mini-btn icon" aria-label="Expand to full window" title="Full window" onClick={() => onSize("full")}>
        ⤢
      </button>
    )}
    {size !== "normal" && (
      <button type="button" className="mini-btn icon" aria-label="Restore size (Esc)" title="Restore (Esc)" onClick={() => onSize("normal")}>
        ✕
      </button>
    )}
  </div>
);

const Quiz = ({ step, picked, onPick }: { step: LessonStep; picked: number | null; onPick: (i: number) => void }) => {
  if (!step.quiz) return null;
  const answered = picked !== null;
  const correct = answered && step.quiz.options[picked!].correct;
  return (
    <div className="ll-quiz">
      <span className="ll-quiz-label mono">YOUR CALL</span>
      <p className="ll-quiz-q">{step.quiz.question}</p>
      <div className="ll-options">
        {step.quiz.options.map((o, i) => {
          const state = !answered ? "" : o.correct ? " right" : i === picked ? " wrong" : " faded";
          return (
            <button
              type="button"
              key={o.text}
              className={`ll-option${state}`}
              disabled={answered}
              aria-pressed={picked === i}
              onClick={() => onPick(i)}
            >
              <span className="ll-option-key mono">{String.fromCharCode(65 + i)}</span>
              {o.text}
            </button>
          );
        })}
      </div>
      {answered && (
        <p className={`ll-feedback ${correct ? "right" : "wrong"}`} role="status">
          <strong>{correct ? "Spot on. " : "Not quite. "}</strong>
          {step.quiz.options[picked!].why}
          {!correct && (
            <>
              {" "}
              <span className="muted">
                The better call: <em>{step.quiz.options.find((o) => o.correct)?.text}</em> — the next step shows why.
              </span>
            </>
          )}
        </p>
      )}
    </div>
  );
};

const Goals = ({ lesson, maxReached }: { lesson: Lesson; maxReached: number }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const done = lesson.learn.filter((l) => maxReached >= l.step).length;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <div className="ll-goals" ref={ref}>
      <button type="button" className="ll-goals-btn mono" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        GOALS {done}/{lesson.learn.length} {open ? "▴" : "▾"}
      </button>
      {open && (
        <div className="ll-goals-pop panel">
          <span className="mono muted">YOU'LL LEARN</span>
          <ul>
            {lesson.learn.map((l) => (
              <li key={l.text} className={maxReached >= l.step ? "done" : ""}>
                {l.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

const LessonPlayer = () => {
  const { track = "architecture", lessonId = "", step: stepParam } = useParams();
  const navigate = useNavigate();
  const lessonRes = useLearnJson<Lesson>(learnUrl.lesson(track, lessonId));
  const trackRes = useLearnJson<Track>(learnUrl.track(track));
  const lesson = lessonRes.data;

  const total = lesson?.steps.length ?? 1;
  const index = Math.min(total, Math.max(1, Number(stepParam) || 1)) - 1;
  const step = lesson?.steps[index];

  const [paused, setPaused] = useState(prefersReducedMotion());
  const [picked, setPicked] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);
  const [stageSize, setStageSize] = useState<Size>("normal");
  const [panelSize, setPanelSize] = useState<Size>("normal");
  const [maxReached, setMaxReached] = useState(0);
  const stageRef = useRef<StageHandle>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const { lang, choose } = useCodeLang(step?.code);

  const go = useCallback(
    (i: number) => {
      if (!lesson) return;
      const next = Math.min(lesson.steps.length - 1, Math.max(0, i));
      navigate(`/learn/${track}/${lesson.id}/${next + 1}`, { replace: true });
    },
    [lesson, navigate, track]
  );

  useEffect(() => {
    if (!lesson) return;
    setPicked(null);
    setShowAnswer(false);
    setCodeOpen(false);
    saveProgress(lesson.id, index + 1);
    setMaxReached(readProgress()[lesson.id] ?? index + 1);
    bodyRef.current?.scrollTo({ top: 0 });
  }, [lesson, index]);

  // Keyboard: ← → step, R replay, Space pause, Esc restores expanded sections.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (codeOpen) return; // the modal owns the keyboard while open
      const t = e.target instanceof Element ? e.target : document.body;
      if (e.altKey || e.ctrlKey || e.metaKey || t.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key === "r" || e.key === "R") stageRef.current?.replay();
      else if (e.key === "Escape") {
        setStageSize("normal");
        setPanelSize("normal");
      } else if (e.key === " " && !t.closest("button, a")) {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, codeOpen]);

  const titles = useMemo(() => {
    const map: Record<string, string> = {};
    trackRes.data?.modules.forEach((m) => m.lessons.forEach((l) => (map[l.id] = l.title)));
    trackRes.data?.realWorld.cases.forEach((c) => (map[c.id] = c.title));
    return map;
  }, [trackRes.data]);

  if (lessonRes.loading) return <Loading label="Loading lesson" />;
  if (lessonRes.error || !lesson || !step) return <ErrorState message="This lesson couldn't be loaded." />;

  const prevMetrics = index > 0 ? lesson.steps[index - 1].metrics ?? {} : {};
  const next = lesson.steps[index + 1];
  const isCase = lesson.kind === "case";
  const backLesson = isCase ? lesson.lessonIds?.[0] : undefined;
  const nextLabel = !next ? null : step.kind === "problem" && next.kind === "solution" ? "REVEAL THE SOLUTION" : "NEXT";
  const fullOpen = stageSize === "full" || panelSize === "full";

  return (
    <div className={`container ll-lesson${fullOpen ? " has-full" : ""}`}>
      <header className="ll-head" title={lesson.subtitle}>
        <div className="ll-head-main">
          <div className="ll-crumbs mono">
            <Link to="/learn">LEARN LAB</Link>
            <span aria-hidden="true">/</span>
            <Link to={`/learn/${track}`}>{track.toUpperCase()}</Link>
            <span aria-hidden="true">/</span>
            <span>{lesson.module.toUpperCase()}</span>
          </div>
          <h1 className="ll-title">
            {isCase && <span className="ll-case-tag mono">CASE FILE</span>}
            {lesson.title}
          </h1>
        </div>
        <div className="ll-head-side">
          <div className="ll-chips mono">
            <span>{lesson.minutes} min</span>
            <span>{lesson.level}</span>
            <span>{total} steps</span>
          </div>
          {lesson.caseId && (
            <Link className="ll-jump mono" to={`/learn/${track}/${lesson.caseId}`}>
              REAL-WORLD CASE ↗
            </Link>
          )}
          {backLesson && (
            <Link className="ll-jump mono" to={`/learn/${track}/${backLesson}`}>
              ← LESSON: {(titles[backLesson] ?? "Back").toUpperCase()}
            </Link>
          )}
        </div>
        <p className="muted ll-subtitle">{lesson.subtitle}</p>
      </header>

      {fullOpen && <div className="ll-backdrop" aria-hidden="true" />}

      <div className="ll-grid">
        <section className="ll-stage-col" aria-label="Animated diagram">
          <div className={`ll-stage panel size-${stageSize} side-left`}>
            <div className="ll-metrics">
              {lesson.metrics.map((m) => {
                const v = step.metrics?.[m.id];
                const changed = v !== undefined && v !== prevMetrics[m.id];
                return (
                  <div key={m.id} className={`ll-metric${changed ? " changed" : ""}${m.id === "total" ? " total" : ""}`}>
                    <span className="mono">{m.label.toUpperCase()}</span>
                    <strong key={`${index}-${v}`}>{v ?? "—"}</strong>
                  </div>
                );
              })}
            </div>
            <div className="ll-canvas">
              <Stage ref={stageRef} lesson={lesson} step={step} stepIndex={index} paused={paused} />
            </div>
            <div className="ll-stage-foot">
              <div className="ll-legend mono" aria-hidden="true">
                <span className="lg request">request</span>
                <span className="lg response">response</span>
                <span className="lg hit">cache hit</span>
                <span className="lg miss">miss / purge</span>
                <span className="lg handshake">event</span>
              </div>
              <div className="ll-controls">
                <button type="button" className="mini-btn icon" aria-label="Replay this step (R)" title="Replay (R)" onClick={() => stageRef.current?.replay()}>
                  ↺
                </button>
                <button
                  type="button"
                  className="mini-btn icon"
                  aria-label={paused ? "Play animation (Space)" : "Pause animation (Space)"}
                  title={paused ? "Play (Space)" : "Pause (Space)"}
                  onClick={() => setPaused((p) => !p)}
                >
                  {paused ? "▶" : "❚❚"}
                </button>
                <SizeControls size={stageSize} onSize={setStageSize} side="left" />
              </div>
            </div>
          </div>

          <nav className="ll-steps panel" aria-label="Steps">
            <div className="ll-steps-head mono">
              <span>
                STEP {index + 1} OF {total}
              </span>
              <Goals lesson={lesson} maxReached={maxReached} />
            </div>
            <ol className="ll-track">
              {lesson.steps.map((s, i) => (
                <li key={i}>
                  <button
                    type="button"
                    className={`ll-dot kind-${s.kind}${i === index ? " on" : ""}${i < maxReached ? " done" : ""}`}
                    aria-current={i === index ? "step" : undefined}
                    aria-label={`Step ${i + 1}: ${s.title}`}
                    title={s.title}
                    onClick={() => go(i)}
                  >
                    {i + 1}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </section>

        <aside className="ll-side" aria-label="Explanation">
          <div className={`ll-panel panel kind-${step.kind} size-${panelSize} side-right`}>
            <div className="ll-panel-head">
              <span className={`ll-kind mono kind-${step.kind}`}>{KIND_LABEL[step.kind].toUpperCase()}</span>
              <SizeControls size={panelSize} onSize={setPanelSize} side="right" />
            </div>
            <div className="ll-panel-body" key={index} ref={bodyRef}>
              <h2 className="ll-step-title">{step.title}</h2>
              {step.body.map((p, i) => (
                <p key={i}>
                  <Rich text={p} />
                </p>
              ))}

              <Quiz step={step} picked={picked} onPick={setPicked} />

              {step.answer && (
                <div className="ll-answer">
                  <button type="button" className="mini-btn" aria-expanded={showAnswer} onClick={() => setShowAnswer((v) => !v)}>
                    {showAnswer ? "HIDE MODEL ANSWER" : "REVEAL MODEL ANSWER"}
                  </button>
                  {showAnswer &&
                    step.answer.map((a, i) => (
                      <p key={i}>
                        <Rich text={a} />
                      </p>
                    ))}
                </div>
              )}

              {step.code && (
                <button type="button" className="ll-code-card" onClick={() => setCodeOpen(true)}>
                  <span className="ll-code-icon mono" aria-hidden="true">
                    {"</>"}
                  </span>
                  <span className="ll-code-text">
                    <strong>{step.code.title}</strong>
                    <span className="mono">
                      {step.code.snippets.map((s) => s.label?.split(" ·")[0] ?? LANG_LABEL[s.lang] ?? s.lang).join(" · ")}
                    </span>
                  </span>
                  <span className="mono accent ll-code-open">OPEN ⤢</span>
                </button>
              )}

              {step.keyIdea && (
                <div className="ll-callout key">
                  <span className="mono">KEY IDEA</span>
                  <p>{step.keyIdea}</p>
                </div>
              )}
              {step.goodToKnow && (
                <div className="ll-callout good">
                  <span className="mono">GOOD TO KNOW</span>
                  <p>
                    <Rich text={step.goodToKnow} />
                  </p>
                </div>
              )}
              {step.caseLink && lesson.caseId && (
                <Link className="ll-case-card" to={`/learn/${track}/${lesson.caseId}`}>
                  <span className="mono violet-text">REAL-WORLD PROBLEM</span>
                  <strong>{titles[lesson.caseId] ?? "Case file"}</strong>
                  <span className="muted">Put this lesson to work on a real product — plus an interview round.</span>
                  <span className="mono accent">OPEN CASE FILE →</span>
                </Link>
              )}
            </div>
            <div className="ll-panel-foot">
              {next && <p className="ll-up-next mono muted">UP NEXT · {next.title}</p>}
              <div className="ll-nav">
                <button type="button" className="btn ghost" disabled={index === 0} onClick={() => go(index - 1)}>
                  ← BACK
                </button>
                {nextLabel ? (
                  <button
                    type="button"
                    className={`btn primary${step.kind === "problem" && next?.kind === "solution" ? " btn-reveal" : ""}`}
                    onClick={() => go(index + 1)}
                  >
                    {nextLabel} →
                  </button>
                ) : (
                  <Link className="btn primary" to={`/learn/${track}`}>
                    FINISH · BACK TO TRACK
                  </Link>
                )}
              </div>
              <p className="ll-keys mono muted">← → STEP · R REPLAY · SPACE PAUSE · ESC RESTORE</p>
            </div>
          </div>
        </aside>
      </div>

      {codeOpen && step.code && lang && (
        <CodeModal block={step.code} lang={lang} onChoose={choose} onClose={() => setCodeOpen(false)} />
      )}
    </div>
  );
};

export default LessonPlayer;
