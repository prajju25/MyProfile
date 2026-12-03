import React, { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Apps from "./pages/Applications/Applications";
import Home from "./Home";
import Photography from "./pages/Photography/Photography";
import MyProfile from "./pages/Profile/MyProfile";
import { Loading } from "./Components/StatusPanel";

// Loaded on demand so visitors never download the editor.
const Admin = lazy(() => import(/* webpackChunkName: "admin" */ "./pages/Admin/Admin"));
// Learn Lab is its own chunk too — only lesson visitors pay for it.
const LearnHome = lazy(() => import(/* webpackChunkName: "learn" */ "./pages/Learn/LearnHome"));
const TrackPage = lazy(() => import(/* webpackChunkName: "learn" */ "./pages/Learn/TrackPage"));
const LessonPlayer = lazy(() => import(/* webpackChunkName: "learn" */ "./pages/Learn/LessonPlayer"));

const lazyPage = (node: React.ReactNode, label: string) => (
  <Suspense fallback={<Loading label={label} />}>{node}</Suspense>
);

const AppRoutes = () => {
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="/profile" element={<MyProfile />} />
      <Route path="/photography" element={<Photography />} />
      <Route path="/apps" element={<Apps />} />
      <Route path="/learn" element={lazyPage(<LearnHome />, "Loading Learn Lab")} />
      <Route path="/learn/:track" element={lazyPage(<TrackPage />, "Loading track")} />
      <Route path="/learn/:track/:lessonId" element={lazyPage(<LessonPlayer />, "Loading lesson")} />
      <Route path="/learn/:track/:lessonId/:step" element={lazyPage(<LessonPlayer />, "Loading lesson")} />
      <Route path="/admin" element={lazyPage(<Admin />, "Loading console")} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
export default AppRoutes;
