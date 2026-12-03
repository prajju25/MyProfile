import React from "react";
import { Link, useParams } from "react-router-dom";
import { ErrorState, Loading } from "../../Components/StatusPanel";
import { Track, TrackLesson } from "./model/learnTypes";
import { learnUrl, readProgress, useLearnJson } from "./model/learnData";

const lessonHref = (track: string, id: string, progress: number) => {
  const base = `/learn/${track}/${id}`;
  return progress ? `${base}/${progress}` : base; // resume where the reader left off
};

const LessonRow = ({ track, lesson, n, progress }: { track: string; lesson: TrackLesson; n: string; progress: number }) =>
  lesson.status === "ready" ? (
    <Link className="tl-lesson ready" to={lessonHref(track, lesson.id, progress)}>
      <span className="tl-n mono">{n}</span>
      <span className="tl-text">
        <strong>{lesson.title}</strong>
        {lesson.summary && <span className="muted">{lesson.summary}</span>}
      </span>
      <span className="tl-meta mono">{progress ? "CONTINUE →" : `${lesson.minutes ?? ""} MIN →`}</span>
    </Link>
  ) : (
    <div className="tl-lesson soon">
      <span className="tl-n mono">{n}</span>
      <span className="tl-text">
        <strong>{lesson.title}</strong>
      </span>
      <span className="tl-meta mono">SOON</span>
    </div>
  );

const TrackPage = () => {
  const { track = "architecture" } = useParams();
  const { data, loading, error } = useLearnJson<Track>(learnUrl.track(track));
  const progress = readProgress();

  if (loading) return <Loading label="Loading track" />;
  if (error || !data) return <ErrorState message="This track isn't available yet." />;

  const ready = data.modules.flatMap((m) => m.lessons).filter((l) => l.status === "ready").length;
  const total = data.modules.reduce((n, m) => n + m.lessons.length, 0);

  return (
    <div className="container page tl-page">
      <header className="stack-sm">
        <div className="ll-crumbs mono">
          <Link to="/learn">LEARN LAB</Link>
          <span aria-hidden="true">/</span>
          <span>{data.title.toUpperCase()}</span>
        </div>
        <h1 className="page-title">{data.title}</h1>
        <p className="lead muted">{data.intro}</p>
        <span className="mono small muted">
          {ready} OF {total} LESSONS LIVE · MORE ADDED MODULE BY MODULE
        </span>
      </header>

      <div className="tl-modules">
        {data.modules.map((m, mi) => (
          <section key={m.id} className="tl-module panel" aria-labelledby={`m-${m.id}`}>
            <h2 id={`m-${m.id}`} className="tl-module-title">
              <span className="mono accent">{String(mi + 1).padStart(2, "0")}</span> {m.title}
            </h2>
            <div className="tl-list">
              {m.lessons.map((l, li) => (
                <LessonRow key={l.id} track={track} lesson={l} n={`${mi + 1}.${li + 1}`} progress={progress[l.id] ?? 0} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="tl-real" aria-labelledby="real-world">
        <div className="stack-sm">
          <span className="eyebrow mono violet-text">// FINAL CHAPTER</span>
          <h2 id="real-world" className="h2">
            {data.realWorld.title}
          </h2>
          <p className="muted">{data.realWorld.intro}</p>
        </div>
        <div className="card-grid">
          {data.realWorld.cases.map((c) =>
            c.status === "ready" ? (
              <Link key={c.id} className="portal violet tl-case" to={`/learn/${track}/${c.id}`}>
                <span className="mono portal-code">CASE FILE · {c.level?.toUpperCase()}</span>
                <span className="portal-title">{c.title}</span>
                <span className="muted">{c.summary}</span>
                <span className="mono portal-cta">OPEN →</span>
              </Link>
            ) : (
              <div key={c.id} className="portal tl-case soon" aria-disabled="true">
                <span className="mono portal-code">
                  CASE FILE <span className="beta-text">● SOON</span>
                </span>
                <span className="portal-title">{c.title}</span>
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
};

export default TrackPage;
