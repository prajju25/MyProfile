import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Header from "./Header";
import MobileTabBar from "./MobileTabBar";
import BootLoader from "./BootLoader";

const Layout = (props: { children: React.ReactNode }) => {
  const { pathname } = useLocation();
  const progressRef = useRef<HTMLDivElement>(null);
  // Lesson pages (/learn/:track/:lesson[/:step]) fill the screen; stepping through
  // a lesson changes the URL but must not remount the page.
  const isLesson = /^\/learn\/[^/]+\/[^/]+/.test(pathname);
  const pageKey = isLesson ? pathname.replace(/\/\d+$/, "") : pathname;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pageKey]);

  // Thin page-progress line under the header.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      progressRef.current?.style.setProperty("transform", `scaleX(${p})`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className={`deck${isLesson ? " fit-screen" : ""}`}>
      <BootLoader />
      <div className="grid-bg" aria-hidden="true" />
      <div className="scan-line" aria-hidden="true" />
      <div className="page-progress" aria-hidden="true">
        <div ref={progressRef} />
      </div>
      <Header />
      <main className="site-main page-enter" key={pageKey}>
        {props.children}
      </main>
      <footer className="site-footer mono">
        © {new Date().getFullYear()} PRAJWAL KOTIAN · BUILT WITH REACT · END OF
        TRANSMISSION
      </footer>
      <MobileTabBar />
    </div>
  );
};

export default Layout;
