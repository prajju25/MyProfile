import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { MenuItem } from "../Constants/Constants";
import { useDismiss } from "../hooks/useDismiss";
import Icon from "./Icons";

type Child = NonNullable<MenuItem["children"]>[number];

const MenuChild = ({ child }: { child: Child }) =>
  child.soon ? (
    <span role="menuitem" aria-disabled="true" className="nav-menu-item soon">
      <span>{child.label}</span>
      <span className="mono small beta-text">SOON</span>
    </span>
  ) : (
    <Link role="menuitem" className="nav-menu-item" to={child.to}>
      <span>{child.label}</span>
      <span className="mono small accent">LIVE</span>
    </Link>
  );

/** Top-nav item with a sub-menu (e.g. Learn Lab → Architecture, DSA). */
const NavDropdown = ({ item }: { item: MenuItem }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const close = useCallback(() => setOpen(false), []);

  useDismiss(ref, open, close);
  useEffect(() => close(), [pathname, close]); // navigating closes the menu

  return (
    <div className="nav-drop" ref={ref}>
      <button
        type="button"
        className={`nav-link${pathname.startsWith(item.to) ? " on" : ""}`}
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
          {item.children?.map((c) => (
            <MenuChild key={c.label} child={c} />
          ))}
        </div>
      )}
    </div>
  );
};

export default NavDropdown;
