import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorState, Loading } from "../../Components/StatusPanel";
import { prefersReducedMotion } from "../../hooks/useScrollScene";
import { usePersistentState } from "../../hooks/usePersistentState";
import { Lesson, Track } from "./model/learnTypes";
import { learnUrl, readProgress, saveProgress, useLearnJson } from "./model/learnData";
import { StageHandle } from "./stage/stageHandle";
import CodeModal from "./code/CodeModal";
import { useCodeLang } from "./code/useCodeLang";
import LessonHeader from "./components/LessonHeader";
import StageCard from "./components/StageCard";
import StepRail from "./components/StepRail";
import StepPanel from "./components/StepPanel";
import { SectionSize } from "./components/SizeControls";
import { STAGE_VIEWS, StageView } from "./components/StageToolbar";
import { useLessonKeyboard } from "./hooks/useLessonKeyboard";

/** Titles of every lesson and case in the track, for cross-links. */
const useTrackTitles = (track: Track | undefined) =>
  useMemo(() => {
    const titles: Record<string, string> = {};
    track?.modules.forEach((m) => m.lessons.forEach((l) => (titles[l.id] = l.title)));
    track?.realWorld.cases.forEach((c) => (titles[c.id] = c.title));
    return titles;
  }, [track]);

/** Phones start on the flat diagram; larger screens start in 3D. A saved choice wins. */
const defaultView = (): StageView =>
  window.matchMedia?.("(max-width: 767px)").matches ? "2d" : "3d";

type LessonViewProps = {
  lesson: Lesson;
  track: string;
  trackData?: Track;
  index: number;
  titles: Record<string, string>;
};

const LessonView = ({ lesson, track, trackData, index, titles }: LessonViewProps) => {
  const navigate = useNavigate();
  const stageRef = useRef<StageHandle>(null);
  const [view, setView] = usePersistentState<StageView>("pk-learn-view", defaultView(), STAGE_VIEWS);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [codeOpen, setCodeOpen] = useState(false);
  const [stageSize, setStageSize] = useState<SectionSize>("normal");
  const [panelSize, setPanelSize] = useState<SectionSize>("normal");
  const [reached, setReached] = useState(0);

  const step = lesson.steps[index];
  const next = lesson.steps[index + 1];
  const { lang, choose } = useCodeLang(step.code);

  const go = useCallback(
    (i: number) => {
      const target = Math.min(lesson.steps.length - 1, Math.max(0, i));
      navigate(`/learn/${track}/${lesson.id}/${target + 1}`, { replace: true });
    },
    [lesson, navigate, track]
  );

  useEffect(() => {
    setCodeOpen(false);
    saveProgress(lesson.id, index + 1);
    setReached(readProgress()[lesson.id] ?? index + 1);
  }, [lesson.id, index]);

  useLessonKeyboard(
    {
      next: () => go(index + 1),
      back: () => go(index - 1),
      replay: () => stageRef.current?.replay(),
      togglePause: () => setPaused((p) => !p),
      restore: () => {
        setStageSize("normal");
        setPanelSize("normal");
      },
    },
    !codeOpen
  );

  const fullOpen = stageSize === "full" || panelSize === "full";
  const caseLink = lesson.caseId
    ? { to: `/learn/${track}/${lesson.caseId}`, title: titles[lesson.caseId] ?? "Case file" }
    : undefined;

  return (
    <div className={`container ll-lesson${fullOpen ? " has-full" : ""}`}>
      <LessonHeader lesson={lesson} track={track} trackData={trackData} titles={titles} index={index} onGo={go} />
      {fullOpen && <div className="ll-backdrop" aria-hidden="true" />}

      <div className="ll-grid">
        <section className="ll-stage-col" aria-label="Animated diagram">
          <StageCard
            ref={stageRef}
            lesson={lesson}
            index={index}
            view={view}
            onView={setView}
            paused={paused}
            onTogglePause={() => setPaused((p) => !p)}
            onReplay={() => stageRef.current?.replay()}
            size={stageSize}
            onSize={setStageSize}
          />
          <StepRail lesson={lesson} index={index} reached={reached} onGo={go} />
        </section>

        <aside className="ll-side" aria-label="Explanation">
          <StepPanel
            step={step}
            next={next}
            index={index}
            size={panelSize}
            onSize={setPanelSize}
            onBack={() => go(index - 1)}
            onNext={() => go(index + 1)}
            onOpenCode={() => setCodeOpen(true)}
            finishTo={`/learn/${track}`}
            caseLink={caseLink}
          />
        </aside>
      </div>

      {codeOpen && step.code && lang && (
        <CodeModal block={step.code} lang={lang} onChoose={choose} onClose={() => setCodeOpen(false)} />
      )}
    </div>
  );
};

/** Route: /learn/:track/:lessonId/:step — loads the lesson, then renders it. */
const LessonPlayer = () => {
  const { track = "architecture", lessonId = "", step } = useParams();
  const lessonRes = useLearnJson<Lesson>(learnUrl.lesson(track, lessonId));
  const trackRes = useLearnJson<Track>(learnUrl.track(track));
  const titles = useTrackTitles(trackRes.data);

  if (lessonRes.loading) return <Loading label="Loading lesson" />;
  const lesson = lessonRes.data;
  if (lessonRes.error || !lesson || lesson.steps.length === 0) {
    return <ErrorState message="This lesson couldn't be loaded." />;
  }
  const index = Math.min(lesson.steps.length, Math.max(1, Number(step) || 1)) - 1;
  return <LessonView lesson={lesson} track={track} trackData={trackRes.data} index={index} titles={titles} />;
};

export default LessonPlayer;
