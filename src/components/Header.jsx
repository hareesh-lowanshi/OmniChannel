import { useEffect, useRef, useState } from "react";
import { Menu, ChevronUp, UserRound, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import ChannelSelect from "./ChannelSelect";
import AddContactButton from "./AddContactButton";
import sidebarLogo from "../assets/sidebar-logo.png";
import { selectAllowedChannels, selectHeaderUser } from "../store/profileSlice";
import useLogout from "../utils/useLogout";

const PROFILE_PATH = "/profile";
const EMPTY_USER = {
  initials: "",
  name: "",
  email: "",
  avatarUrl: null,
};

export default function Header({
  title,
  subtitle,
  user,
  channel,
  onChannelChange,
  unread,
  allowedChannels: allowedChannelsProp, // optional override; by default the logged-in user's channels
  onAddContact,
  showAddContact = true,
  actions,
  onOpenMobileNav,
  mobileVariant = "default",
  titleClassName,
  subtitleClassName,
  showChannelOnMobile = false,
  showProfileOnMobile = false,
  hideChannelOnMobile = false,
}) {
  const navigate = useNavigate();
  const storeUser = useSelector(selectHeaderUser);
  const storeAllowedChannels = useSelector(selectAllowedChannels);
  const allowedChannels = allowedChannelsProp ?? storeAllowedChannels;
  const currentUser = storeUser ?? user ?? EMPTY_USER;
  const handleLogout = useLogout();

  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const agentMobile = mobileVariant === "agent";
  const hasMobileButtons = agentMobile
    ? Boolean(actions) || showProfileOnMobile
    : showAddContact || Boolean(actions);

  // Agent variant with only the profile on mobile: keep it in the same row as the title
  const profileInline = agentMobile && showProfileOnMobile && !actions;

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const openProfile = () => {
    setProfileOpen(false);
    navigate(PROFILE_PATH);
  };

  const logout = () => {
    setProfileOpen(false);
    handleLogout();
  };

  return (
    <header
      className={`relative z-20 flex w-full shrink-0 items-center justify-between gap-2 bg-white px-3 md:h-[78px] md:flex-nowrap md:gap-3 md:px-[18px] md:py-0 ${
        agentMobile
          ? "min-h-14 flex-wrap py-2"
          : "h-14"
      }`}
    >
      {/* Mobile agent blue strip */}
      {agentMobile && (
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open menu"
          className="absolute inset-y-0 left-0 z-10 flex w-4 items-stretch md:hidden"
        >
          <span className="w-1.5 rounded-r-full bg-[#0A6BFB]" />
        </button>
      )}

      {/* Left section */}
      <div
        className={
          agentMobile
            ? "flex min-w-0 flex-1 items-center gap-2.5 md:flex-none md:gap-4"
            : "flex min-w-0 items-center gap-2 md:gap-4"
        }
      >
        {agentMobile ? (
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open menu"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg active:bg-slate-100 md:hidden"
          >
            <img
              src={sidebarLogo}
              alt=""
              className="h-8 w-8 object-contain"
            />
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open menu"
            className="-ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-900 active:bg-slate-100 md:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
        )}

        {/* Desktop channel */}
        <div className="hidden md:block">
          <ChannelSelect
            channel={channel}
            onChannelChange={onChannelChange}
            unread={unread}
            allowedChannels={allowedChannels}
          />
        </div>

        <div className="min-w-0">
          <h2
            className={
              titleClassName ??
              `truncate text-slate-900 md:text-base md:font-semibold md:leading-normal ${
                agentMobile
                  ? "text-[16px] font-bold leading-tight"
                  : "text-[16px] font-semibold"
              }`
            }
          >
            {title}
          </h2>

          <p
            className={
              subtitleClassName ??
              `truncate md:block md:text-[13px] md:text-slate-600 ${
                agentMobile
                  ? "text-xs text-slate-500"
                  : "hidden text-[13px] text-slate-600"
              }`
            }
          >
            {subtitle}
          </p>
        </div>
      </div>

      {/* Mobile channel (agent variant always; default variant only when showChannelOnMobile) */}
      {((agentMobile && !hideChannelOnMobile) || showChannelOnMobile) && (
        <div className="ml-auto shrink-0 md:hidden">
          <ChannelSelect
            channel={channel}
            onChannelChange={onChannelChange}
            unread={unread}
            allowedChannels={allowedChannels}
          />
        </div>
      )}

      {/* Right section */}
      <div
        className={
          agentMobile && !profileInline
            ? `${
                hasMobileButtons ? "flex" : "hidden"
              } order-3 w-full shrink-0 items-center justify-end gap-2 md:order-none md:flex md:w-auto md:gap-4`
            : "flex shrink-0 items-center gap-2 md:gap-4"
        }
      >
        {showAddContact &&
          (agentMobile ? (
            <div className="hidden md:block">
              <AddContactButton onAddContact={onAddContact} />
            </div>
          ) : (
            <AddContactButton onAddContact={onAddContact} />
          ))}

        {actions}

        {/* Profile Dropdown */}
        <div
          ref={profileRef}
          className={`relative ${showProfileOnMobile ? "" : "hidden md:block"}`}
        >
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-label="User profile menu"
            aria-expanded={profileOpen}
            className="flex max-w-[230px] items-center gap-2 rounded-full bg-[#F1F3F5] py-1 pl-2 pr-3 text-left transition hover:bg-slate-100"
          >
            {/* Avatar */}
            <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0A6BFB] text-[11px] font-semibold text-white">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                currentUser.initials
              )}
            </span>

            {/* User information */}
            <div className="hidden min-w-0 leading-tight md:block">
              <p className="truncate text-[12px] font-semibold text-slate-900">
                {currentUser.name}
              </p>
              <p className="truncate text-[10px] text-slate-600">
                {currentUser.email}
              </p>
            </div>

            <ChevronUp
              size={14}
              className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                profileOpen ? "" : "rotate-180"
              }`}
            />
          </button>

          {/* Dropdown */}
          {profileOpen && (
            <div className="absolute right-0 top-full z-[100] mt-2 w-[190px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.15)]">

              {/* My Profile */}
              <button
                type="button"
                onClick={openProfile}
                className="flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-left text-[12px] font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <UserRound size={15} />
                My Profile
              </button>

              {/* Logout */}
              <button
                type="button"
                onClick={logout}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 text-[12px] font-medium text-slate-800 transition hover:bg-slate-50"
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}