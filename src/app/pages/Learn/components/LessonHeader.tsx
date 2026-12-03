import React from "react";
import { Link } from "react-router-dom";
import { Lesson } from "../model/learnTypes";

type Props = {
  lesson: Lesson;
  track: string;
  titles: Record<string, string>;
};

/** Breadcrumbs, title, chips and the lesson ↔ case-file jump links. */
const LessonHeader = ({ lesson, track, titles }: Props) => {
  const isCase = lesson.kind === "case";
  const backLesson = isCase ? lesson.lessonIds?.[0] : undefined;
  return (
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
          <span>{lesson.steps.length} steps</span>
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
  );
};

export default LessonHeader;
