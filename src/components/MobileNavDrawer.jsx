import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { ChevronDown, LogOut, X } from "lucide-react";

import sidebarLogo from "../assets/sidebar-logo.png";
import AgentStatusBar from "./AgentStatusBar";
import useLogout from "../utils/useLogout";
import { getRole, getHomePath } from "../utils/auth";
import { getMenuForRole, isItemActive } from "./menuItems";
import { selectHeaderUser } from "../store/profileSlice";

// Sample data (until real notifications come from the backend)
const sampleNotifications = [
  { id: 1, title: "Notification 1", time: "2 min ago" },
  { id: 2, title: "Notification 2", time: "15 min ago" },
  { id: 3, title: "Notification 3", time: "1 hour ago" },
];

const EMPTY_USER = { initials: "", name: "", email: "", avatarUrl: null };

// Figma: both tabs are pills. Active = filled blue, inactive = white + border
const tabBtn = (active) =>
  `h-10 flex-1 rounded-full text-[13px] font-semibold transition ${
    active ? "bg-[#0A6BFB] text-white" : "border border-slate-200 bg-white text-slate-700"
  }`;

const SLIDE_MS = 300;

/**
 * Mobile-only nav drawer that slides in from the left (opened by the mobile header logo,
 * hamburger or left strip). On desktop (md and up) the sidebar is used instead, so this
 * drawer never shows there, and it closes itself if the window grows to the desktop layout.
 * Figma drawer-panel: width 390, height 852 (phone screen), white, shadow 4/0/24 #000 ~11%.
 *
 * The menu depends on the logged-in role (see ./menuItems.js). A group item expands to show
 * its submenu (one group open at a time). The drawer navigates by itself, and the active
 * item is detected from the current URL.
 *
 *  open           : boolean
 *  onClose        : "X" / backdrop click / Esc
 *  user           : fallback { name, email, initials }, used only until the profile is loaded
 *                   (the real user comes from the Redux store)
 *  notifications  : [{ id, title, time }]   (optional, for the "Notifications" tab)
 *  statusBarProps : props of <AgentStatusBar> (status, pause codes, queues and their handlers).
 *                   The Agent Workspace page passes them, so Pause / Resume and the queue Login / Logout
 *                   work from the drawer on a phone (where the page heading status bar is hidden).
 */
export default function MobileNavDrawer({
  open,
  onClose,
  user = EMPTY_USER,
  notifications = sampleNotifications,
  statusBarProps = {},
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const menu = getMenuForRole(getRole());
  const storeUser = useSelector(selectHeaderUser);
  const currentUser = storeUser ?? user;

  const [tab, setTab] = useState("menu");
  const [openGroup, setOpenGroup] = useState(null); // id of the expanded group
  const [mounted, setMounted] = useState(open); // stays in the DOM while sliding out
  const [shown, setShown] = useState(false); // drives the slide animation
  const handleLogout = useLogout();

  // slide in / slide out
  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), SLIDE_MS);
    return () => clearTimeout(t);
  }, [open]);

  // each time the drawer opens, expand the group that contains the current page
  useEffect(() => {
    if (!open) return;
    setOpenGroup(menu.find((item) => item.children?.length && isItemActive(item, pathname))?.id ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    // keep the page behind from scrolling while the drawer is open
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  // The drawer is mobile-only: close it if the window grows to the desktop layout (md = 768px)
  useEffect(() => {
    if (!open) return undefined;
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e) => e.matches && onClose?.();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [open, onClose]);

  if (!mounted) return null;

  const goTo = (path) => {
    onClose?.();
    if (path !== pathname) navigate(path);
  };

  // Logo click: go to the home page of the logged-in role (manager / agent)
  const goHome = () => {
    const home = getHomePath(getRole());
    onClose?.();
    if (home !== pathname) navigate(home);
  };

  const onLogoutClick = () => {
    onClose?.();
    handleLogout();
  };

  return createPortal(
    <div className="fixed inset-0 z-[120] flex md:hidden">
      {/* backdrop */}
      <button
        type="button"
        aria-label="Close menu"
        onClick={onClose}
        className={`absolute inset-0 bg-slate-900/40 transition-opacity duration-300 ${
          shown ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* drawer panel: Figma 390 wide, full height, white, shadow 4 0 24 #000 10.9% */}
      <div
        // hover-to-close is for desktop mice only (it would misfire on touch screens)
        onMouseLeave={() => window.matchMedia("(hover: hover)").matches && onClose?.()}
        className={`relative flex h-dvh w-full max-w-[390px] flex-col justify-between bg-white shadow-[4px_0_24px_rgba(0,0,0,0.109)] transition-transform duration-300 ease-out ${
          shown ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* TOP: header + tabs + content */}
        <div className="flex min-h-0 flex-1 flex-col">
          {/* header: logo + close */}
          <div className="flex shrink-0 items-center justify-between px-4 pt-4">
            <button
              type="button"
              onClick={goHome}
              aria-label="Go to home"
              className="flex items-center gap-2 text-left"
            >
              <img src={sidebarLogo} alt="Foneswitch" className="h-7 w-7 object-contain" />
              <div className="leading-tight">
                <p className="text-sm font-bold text-slate-900">Foneswitch</p>
                <p className="-mt-0.5 text-[10px] text-slate-500">Omnichannel</p>
              </div>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
            >
              <X size={16} />
            </button>
          </div>

          {/* Menu / Notifications tabs */}
          <div className="mt-4 flex shrink-0 gap-3 px-4">
            <button type="button" onClick={() => setTab("menu")} className={tabBtn(tab === "menu")}>
              Menu
            </button>
            <button
              type="button"
              onClick={() => setTab("notifications")}
              className={tabBtn(tab === "notifications")}
            >
              Notifications
              {notifications.length > 0 && (
                <span className="ml-1 inline-block h-1.5 w-1.5 -translate-y-1.5 rounded-full bg-[#0A6BFB]" />
              )}
            </button>
          </div>

          {/* content */}
          <div className="mt-3 min-h-0 flex-1 overflow-y-auto px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {tab === "menu" ? (
              <nav className="space-y-1 px-2">
                {menu.map((item) => {
                  const { id, label, Icon, path, children } = item;
                  const isGroup = Boolean(children?.length);
                  const active = isItemActive(item, pathname);
                  const expanded = openGroup === id;

                  return (
                    <div key={id}>
                      <button
                        type="button"
                        onClick={() => (isGroup ? setOpenGroup(expanded ? null : id) : goTo(path))}
                        aria-expanded={isGroup ? expanded : undefined}
                        aria-current={active && !isGroup ? "page" : undefined}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[14px] font-medium transition ${
                          active ? "bg-blue-50 text-[#0A6BFB]" : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${
                            active ? "bg-blue-100 text-[#0A6BFB]" : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <Icon size={16} />
                        </span>
                        <span className="min-w-0 flex-1 truncate">{label}</span>
                        {isGroup && (
                          <ChevronDown
                            size={16}
                            className={`shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
                          />
                        )}
                      </button>

                      {/* submenu of a group */}
                      {isGroup && expanded && (
                        <div className="ml-[26px] mt-1 space-y-1 border-l border-slate-100 pl-3">
                          {children.map((child) => {
                            const childActive = child.path === pathname;
                            return (
                              <button
                                key={child.id}
                                type="button"
                                onClick={() => goTo(child.path)}
                                aria-current={childActive ? "page" : undefined}
                                className={`flex w-full items-center rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition ${
                                  childActive ? "bg-blue-50 text-[#0A6BFB]" : "text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                {child.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Logout */}
                <button
                  type="button"
                  onClick={onLogoutClick}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[14px] font-medium text-red-600 transition hover:bg-red-50"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-600">
                    <LogOut size={16} />
                  </span>
                  Logout
                </button>
              </nav>
            ) : (
              <div className="px-3 py-6 text-center text-[13px] text-slate-400">
                {notifications.length === 0 ? (
                  "No notifications yet"
                ) : (
                  <ul className="space-y-2 text-left">
                    {notifications.map((n) => (
                      <li key={n.id} className="rounded-lg border border-slate-100 p-3">
                        <p className="text-[13px] font-medium text-slate-800">{n.title}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">{n.time}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM: user card, then the agent status bar (stacked layout so it always fits the drawer) */}
        <div className="shrink-0 border-t border-slate-100 px-4 pb-5 pt-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0A6BFB] text-xs font-semibold text-white">
              {currentUser.avatarUrl ? (
                <img src={currentUser.avatarUrl} alt={currentUser.name} className="h-full w-full object-cover" />
              ) : (
                currentUser.initials
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-slate-900">{currentUser.name}</p>
              <p className="truncate text-[11px] text-slate-500">{currentUser.email}</p>
            </div>
          </div>

          {getRole() === "agent" && (
  <div className="mt-3">
    <AgentStatusBar layout="stacked" {...statusBarProps} />
  </div>
)}
        </div>
      </div>
    </div>,
    document.body
  );
}