import type { IconName } from "../Components/Icons";

export type MenuItem = {
  menuItem: string;
  code: string;
  to: string;
  icon: IconName;
  children?: Array<{ label: string; to: string; soon?: boolean }>;
};

export const menus: Array<MenuItem> = [
  { menuItem: "Home", code: "01", to: "/", icon: "home" },
  { menuItem: "Career", code: "02", to: "/profile", icon: "user" },
  { menuItem: "App Lab", code: "03", to: "/apps", icon: "grid" },
  {
    menuItem: "Learn Lab",
    code: "04",
    to: "/learn",
    icon: "book",
    children: [
      { label: "Architecture", to: "/learn/architecture" },
      { label: "DSA", to: "/learn", soon: true },
    ],
  },
  { menuItem: "Photography", code: "05", to: "/photography", icon: "camera" },
];

export const APP_STATUS = {
  live: { label: "Live", className: "status-live" },
  beta: { label: "Beta", className: "status-beta" },
  wip: { label: "In progress", className: "status-wip" },
};
