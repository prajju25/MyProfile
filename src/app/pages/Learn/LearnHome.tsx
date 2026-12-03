import React from "react";
import { Link } from "react-router-dom";
import Icon from "../../Components/Icons";
import { ErrorState, Loading } from "../../Components/StatusPanel";
import { TrackSummary } from "./model/learnTypes";
import { learnUrl, useLearnJson } from "./model/learnData";

const LearnHome = () => {
  const { data, loading, error } = useLearnJson<Array<TrackSummary>>(learnUrl.tracks());
  if (loading) return <Loading label="Loading Learn Lab" />;
  if (error || !data) return <ErrorState message="Learn Lab couldn't be loaded." />;

  return (
    <div className="container page">
      <header className="stack-sm">
        <span className="eyebrow mono">// LEARN LAB</span>
        <h1 className="page-title">
          Learn by <span className="accent">watching it run.</span>
        </h1>
        <p className="lead muted">
          Short animated lessons: follow a request, hit a real problem, make the call — then see the fix.
        </p>
      </header>
      <div className="card-grid">
        {data.map((t) =>
          t.status === "live" ? (
            <Link key={t.id} className={`portal ll-track-card tone-${t.tone}`} to={`/learn/${t.id}`}>
              <span className="mono portal-code">TRACK · LIVE</span>
              <Icon name="book" size={44} strokeWidth={1.4} className="accent" />
              <span className="portal-title">{t.title}</span>
              <span className="muted">{t.tagline}</span>
              <span className="mono portal-cta">START →</span>
            </Link>
          ) : (
            <div key={t.id} className="portal ll-track-card soon" aria-disabled="true">
              <span className="mono portal-code">
                TRACK <span className="beta-text">● COMING SOON</span>
              </span>
              <Icon name="book" size={44} strokeWidth={1.4} className="violet-text" />
              <span className="portal-title">{t.title}</span>
              <span className="muted">{t.tagline}</span>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default LearnHome;
