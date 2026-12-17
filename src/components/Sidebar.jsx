import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Box, LogOut, Settings } from "lucide-react";

import sidebarLogo from "../assets/sidebar-logo.png";
import useLogout from "../utils/useLogout";
import { getHomePath, getRole } from "../utils/auth";
import { getMenuForRole, isItemActive } from "./menuItems";
import { selectHeaderUser } from "../store/profileSlice";

const CLOSE_DELAY_MS = 150; // lets the mouse travel from the icon to the flyout without it closing
const FLYOUT_GAP_PX = 20; // distance between the icon and the flyout (the pill edge is ~12px away)
const FLYOUT_HEADING_PX = 36;
const FLYOUT_ROW_PX = 36;
const TIP_GAP_PX = 14; // distance between the icon and its name tooltip

const iconBtn =
  "flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:text-[#0A6BFB]";
const iconBtnActive = "flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-50 text-[#0A6BFB]";

/**
 * Desktop sidebar (pages show it from md and up; on mobile the nav drawer is used instead).
 *
 * The icons depend on the logged-in role (see ./menuItems.js):
 *  - a plain icon opens its page on click
 *  - a group icon (an item with `children`) opens a flyout with its submenu on hover or click
 *  - the icon of the current page (or of the group that contains it) is highlighted
 * Hovering a plain icon shows a custom name tooltip (white background, #0A6BFB text) instead of
 * the browser's native black `title` tooltip, which cannot be styled.
 * The top white pill always fills the available height (the same for agent and manager).
 * The logo and the blue Box button both go to the role's home page, and the avatar at the bottom is the
 * logged-in user's profile (Redux store).
 */
export default function Sidebar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const handleLogout = useLogout();
  const role = getRole();
  const menu = getMenuForRole(role);
  const user = useSelector(selectHeaderUser);

  // The open submenu flyout: { id, top, left } (fixed position next to the icon), or null
  const [flyout, setFlyout] = useState(null);
  const flyoutRef = useRef(null);
  const closeTimer = useRef(null);

  // The name tooltip: { label, top, left } (fixed position, vertically centered on the icon), or null
  const [tip, setTip] = useState(null);

  const showTip = useCallback((label, el) => {
    if (!label) return;
    const rect = el.getBoundingClientRect();
    setTip({ label, top: rect.top + rect.height / 2, left: rect.right + TIP_GAP_PX });
  }, []);

  const hideTip = useCallback(() => setTip(null), []);

  // handlers to spread on any element that should show a tooltip
  const tipProps = (label) => ({
    onMouseEnter: (e) => showTip(label, e.currentTarget),
    onMouseLeave: hideTip,
    onFocus: (e) => showTip(label, e.currentTarget),
    onBlur: hideTip,
  });

  const cancelClose = useCallback(() => clearTimeout(closeTimer.current), []);

  const closeFlyout = useCallback(() => {
    clearTimeout(closeTimer.current);
    setFlyout(null);
  }, []);

  const scheduleClose = useCallback(() => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setFlyout(null), CLOSE_DELAY_MS);
  }, []);

  const openFlyout = (item, button) => {
    cancelClose();
    hideTip();
    const rect = button.getBoundingClientRect();
    // keep the flyout inside the window when the icon is near the bottom
    const height = FLYOUT_HEADING_PX + item.children.length * FLYOUT_ROW_PX + 16;
    const top = Math.max(8, Math.min(rect.top, window.innerHeight - height - 12));
    setFlyout({ id: item.id, top, left: rect.right + FLYOUT_GAP_PX });
  };

  const goTo = (path) => {
    closeFlyout();
    hideTip();
    if (path !== pathname) navigate(path);
  };

  // close the flyout and tooltip on every page change, and clear the timer when the sidebar unmounts
  useEffect(() => {
    closeFlyout();
    hideTip();
  }, [pathname, closeFlyout, hideTip]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  // close on Esc or on a click outside the flyout and its icon
  useEffect(() => {
    if (!flyout) return undefined;
    const onDown = (e) => {
      if (flyoutRef.current?.contains(e.target) || e.target.closest?.("[data-submenu-trigger]")) return;
      setFlyout(null);
    };
    const onKey = (e) => e.key === "Escape" && setFlyout(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [flyout]);

  const openItem = flyout ? menu.find((item) => item.id === flyout.id) : null;

  return (
    <aside className="flex h-full w-[52px] shrink-0 flex-col justify-between gap-3">
      {/* top pill: fills the available height; scrolls inside when there are more icons than fit */}
      <div
        onScroll={() => {
          closeFlyout();
          hideTip();
        }}
        className="flex min-h-0 flex-1 flex-col items-center gap-2.5 overflow-y-auto rounded-full bg-white py-5 [scrollbar-width:none]"
      >
        <button
          type="button"
          onClick={() => goTo(getHomePath(role))}
          aria-label="Home"
          className="flex h-8 w-8 shrink-0 items-center justify-center"
        >
          <img src={sidebarLogo} alt="Foneswitch" className="h-8 w-8 object-contain" />
        </button>
        <button
          type="button"
          onClick={() => goTo(getHomePath(role))}
          aria-label="Home"
          {...tipProps("Home")}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0A6BFB] text-white"
        >
          <Box size={17} />
        </button>

        {menu.map((item) => {
          const { id, label, Icon, path, children } = item;
          const isGroup = Boolean(children?.length);
          const isOpen = flyout?.id === id;
          const active = isItemActive(item, pathname);

          // groups open the flyout (which has its own heading); plain icons show the name tooltip
          const hoverProps = isGroup
            ? {
                onMouseEnter: (e) => openFlyout(item, e.currentTarget),
                onMouseLeave: scheduleClose,
              }
            : tipProps(label);

          return (
            <button
              key={id}
              type="button"
              data-submenu-trigger={isGroup ? "" : undefined}
              {...hoverProps}
              onClick={(e) => (isGroup ? openFlyout(item, e.currentTarget) : goTo(path))}
              aria-label={label}
              aria-haspopup={isGroup ? "menu" : undefined}
              aria-expanded={isGroup ? isOpen : undefined}
              aria-current={active && !isGroup ? "page" : undefined}
              className={active || isOpen ? iconBtnActive : iconBtn}
            >
              <Icon size={16} />
            </button>
          );
        })}
      </div>

      {/* bottom pill: settings + logout + avatar together */}
      <div className="flex shrink-0 flex-col items-center gap-3.5 rounded-full bg-white py-3.5">
        <button type="button" aria-label="Settings" {...tipProps("Settings")} className={iconBtn}>
          <Settings size={16} />
        </button>
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Logout"
          {...tipProps("Logout")}
          className={iconBtn}
        >
          <LogOut size={16} />
        </button>
        <span
          {...tipProps(user?.name)}
          className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#0A6BFB] text-[11px] font-semibold text-white"
        >
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
          ) : (
            user?.initials ?? ""
          )}
        </span>
      </div>

      {/* name tooltip: rendered in <body> so the scrolling pill cannot clip it */}
      {tip &&
        !flyout &&
        createPortal(
          <div
            role="tooltip"
            style={{ top: tip.top, left: tip.left, transform: "translateY(-50%)" }}
            className="pointer-events-none fixed z-[70] whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-medium text-[#0A6BFB] shadow-[0_4px_14px_rgba(15,23,42,0.12)]"
          >
            {tip.label}
          </div>,
          document.body
        )}

      {/* submenu flyout: rendered in <body> so the scrolling pill cannot clip it */}
      {flyout &&
        openItem &&
        createPortal(
          <div
            ref={flyoutRef}
            role="menu"
            aria-label={openItem.label}
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            style={{ top: flyout.top, left: flyout.left }}
            className="fixed z-[60] min-w-[210px] rounded-xl border border-slate-200 bg-white p-2 shadow-[0_8px_24px_rgba(15,23,42,0.15)]"
          >
            <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              {openItem.label}
            </p>
            {openItem.children.map((child) => {
              const childActive = child.path === pathname;
              return (
                <button
                  key={child.id}
                  type="button"
                  role="menuitem"
                  onClick={() => goTo(child.path)}
                  aria-current={childActive ? "page" : undefined}
                  className={`flex h-9 w-full items-center rounded-lg px-3 text-left text-[13px] font-medium transition ${
                    childActive ? "bg-blue-50 text-[#0A6BFB]" : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {child.label}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </aside>
  );
}