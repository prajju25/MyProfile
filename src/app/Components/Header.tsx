import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { MenuItem, menus } from "../Constants/Constants";
import { SOCIAL_LINKS } from "../Constants/ApiConstant";
import Icon from "./Icons";

const NavDropdown = ({ item }: { item: MenuItem }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const active = pathname.startsWith(item.to);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="nav-drop" ref={ref}>
      <button
        type="button"
        className={`nav-link${active ? " on" : ""}`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
      >
        {item.code} {item.menuItem.toUpperCase()}
        <Icon name="chevronDown" size={14} className={`nav-caret${open ? " up" : ""}`} />
      </button>
      {open && (
        <div className="nav-menu" role="menu">
          <Link role="menuitem" className="nav-menu-item" to={item.to}>
            <span>Overview</span>
            <span className="mono small muted">ALL TRACKS</span>
          </Link>
          {item.children?.map((c) =>
            c.soon ? (
              <span key={c.label} role="menuitem" aria-disabled="true" className="nav-menu-item soon">
                <span>{c.label}</span>
                <span className="mono small beta-text">SOON</span>
              </span>
            ) : (
              <Link key={c.label} role="menuitem" className="nav-menu-item" to={c.to}>
                <span>{c.label}</span>
                <span className="mono small accent">LIVE</span>
              </Link>
            )
          )}
        </div>
      )}
    </div>
  );
};

const Header = () => {
  return (
    <header className="site-header">
      <nav aria-label="Primary" className="container nav">
        <Link to="/" className="brand" aria-label="Prajwal Kotian — home">
          PK<span className="accent">//</span>
          <span className="brand-version">v3.0</span>
        </Link>
        <div className="nav-links">
          {menus.map((m) =>
            m.children ? (
              <NavDropdown key={m.to} item={m} />
            ) : (
              <NavLink
                key={m.to}
                to={m.to}
                end={m.to === "/"}
                className={({ isActive }) => `nav-link${isActive ? " on" : ""}`}
              >
                {m.code} {m.menuItem.toUpperCase()}
              </NavLink>
            )
          )}
        </div>
        <div className="nav-social">
          {SOCIAL_LINKS.map((s) => (
            <a
              key={s.label}
              className="icon-btn"
              href={s.href}
              target="_blank"
              rel="noreferrer"
              aria-label={s.label}
            >
              <Icon name={s.icon} />
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
};

export default Header;
