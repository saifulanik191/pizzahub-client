"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Pizza,
  Menu,
  X,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  Settings,
  UserRound,
  ArrowRight,
} from "lucide-react";

import { authClient } from "../lib/auth-client";
import Image from "next/image";
import ProfileSettingsModal from "./ProfileSettingsModal";

const Navbar = () => {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileSettingsOpen, setProfileSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  // ============ BETTER AUTH SESSION ============
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  // ============ USER ROLE ============
  const userRole = user?.role || "customer";

  const formattedRole = userRole.charAt(0).toUpperCase() + userRole.slice(1);

  // ============ ROLE-BASED DASHBOARD ============
  const dashboardRoutes = {
    customer: "/dashboard/customer",
    vendor: "/dashboard/vendor",
    admin: "/dashboard/admin",
  };

  const dashboardLink = dashboardRoutes[userRole] || "/dashboard";

  // ============ ROLE-BASED NAVIGATION ============
  const roleLinks = {
    customer: [{ name: "My Orders", href: "/dashboard/customer" }],
    vendor: [{ name: "Vendor Panel", href: "/dashboard/vendor" }],
    admin: [{ name: "Admin Panel", href: "/dashboard/admin" }],
  };

  const userNavLinks = roleLinks[userRole] || [];

  // ============ PUBLIC NAVIGATION ============
  const publicLinks = [
    { name: "Home", href: "/" },
    { name: "Browse Menu", href: "/menu" },
  ];

  // ============ LOGOUT FUNCTION ============
  const handleLogout = async () => {
    setLoading(true);

    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            setProfileOpen(false);
            setIsOpen(false);

            router.replace("/login");
            router.refresh();
          },
        },
      });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoading(false);
    }
  };

  // ============ ROLE BADGE COLORS ============
  const roleBadgeStyle =
    userRole === "vendor"
      ? "bg-orange-100 text-orange-700"
      : userRole === "admin"
        ? "bg-red-100 text-red-700"
        : "bg-green-100 text-green-700";

  // ============ PROFILE IMAGE FALLBACK ============
  const userInitial =
    user?.name?.charAt(0).toUpperCase() ||
    user?.email?.charAt(0).toUpperCase() ||
    "U";

  // ============ SHARED NAV LINK STYLE ============
  const navLinkStyle =
    "text-[13px] font-semibold uppercase tracking-wide text-[#242424] transition-colors duration-200 hover:text-[#B92D24]";

  return (
    <header className="sticky top-0 z-50 border-b border-[#E9DDCA] bg-[#F5EDDF]">
      <nav className="mx-auto container grid min-h-21  grid-cols-3 items-center px-4 sm:px-6 lg:px-10">
        {/* ============ LEFT: DESKTOP NAVIGATION ============ */}
        <div className="hidden items-center gap-7 md:flex">
          {publicLinks.map((link) => (
            <Link key={link.name} href={link.href} className={navLinkStyle}>
              {link.name}
            </Link>
          ))}

          {!isPending &&
            user &&
            userNavLinks.map((link) => (
              <Link key={link.name} href={link.href} className={navLinkStyle}>
                {link.name}
              </Link>
            ))}
        </div>

        {/* ============ MOBILE MENU TOGGLE ============ */}
        <div className="flex items-center md:hidden">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-lg p-2 text-[#242424] transition hover:bg-[#EDE1CF]"
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* ============ CENTER: PIZZAHUB LOGO ============ */}
        <Link
          href="/"
          className="flex items-center justify-center gap-2 justify-self-center"
          onClick={() => setIsOpen(false)}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFC107] text-[#B92D24] shadow-sm">
            <Pizza className="h-7 w-7" strokeWidth={2.2} />
          </span>

          <span className="text-2xl font-extrabold tracking-tight text-[#242424] sm:text-3xl">
            Pizza<span className="text-[#B92D24]">Hub</span>
          </span>
        </Link>

        {/* ============ RIGHT: AUTH / PROFILE ============ */}
        <div className="flex items-center justify-end gap-2 sm:gap-4">
          {/* LOADING STATE */}
          {isPending && (
            <div className="h-10 w-24 animate-pulse rounded-lg bg-[#E9DDCA]" />
          )}

          {/* ============ LOGGED OUT ============ */}
          {!isPending && !user && (
            <div className="hidden items-center gap-3 sm:flex">
              <Link
                href="/login"
                className="px-3 py-2 text-sm font-bold text-[#242424] transition hover:text-[#B92D24]"
              >
                Sign In
              </Link>

              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-[#B92D24] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#98231D]"
              >
                Sign Up
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {/* ============ LOGGED IN: PROFILE DROPDOWN ============ */}
          {!isPending && user && (
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-full border border-[#E2D5C2] bg-white/80 p-1.5 pr-2 transition hover:border-[#B92D24] sm:pr-3"
                aria-expanded={profileOpen}
                aria-label="Open profile menu"
              >
                {/* PROFILE IMAGE */}
                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#B92D24] text-sm font-bold text-white">
                  {user.image && !imageError ? (
                    <Image
                      width={400}
                      height={500}
                      src={user.image}
                      alt={user.name || "User"}
                      onError={() => setImageError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    userInitial
                  )}
                </span>

                <span className="hidden max-w-[100px] truncate text-sm font-semibold text-[#242424] sm:block">
                  {user.name?.split(" ")[0] || "User"}
                </span>

                <ChevronDown
                  className={`h-4 w-4 text-[#77716C] transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* ============ DROPDOWN CONTENT ============ */}
              {profileOpen && (
                <div className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-xl border border-[#EDE3D9] bg-white shadow-xl">
                  {/* USER INFORMATION */}
                  <div className="border-b border-[#EDE3D9] px-4 py-4">
                    <p className="truncate text-sm font-bold text-[#242424]">
                      {user.name || "User"}
                    </p>

                    <p className="mt-1 truncate text-xs text-[#77716C]">
                      {user.email}
                    </p>

                    <span
                      className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold ${roleBadgeStyle}`}
                    >
                      {formattedRole}
                    </span>
                  </div>

                  {/* DROPDOWN LINKS */}
                  <div className="p-2">
                    <Link
                      href={dashboardLink}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#242424] transition hover:bg-[#FFF1E2] hover:text-[#B92D24]"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        setProfileSettingsOpen(true);
                      }}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#242424] transition hover:bg-[#FFF1E2] hover:text-[#B92D24]"
                    >
                      <Settings className="h-4 w-4" />
                      Profile Settings
                    </button>

                    <div className="my-1 border-t border-[#EDE3D9]" />

                    <button
                      onClick={handleLogout}
                      disabled={loading}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#B92D24] transition hover:bg-[#FCE8E5] disabled:opacity-50"
                    >
                      <LogOut className="h-4 w-4" />
                      {loading ? "Signing out..." : "Logout"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* ============ MOBILE NAVIGATION ============ */}
      {isOpen && (
        <div className="border-t border-[#E9DDCA] bg-[#F5EDDF] md:hidden">
          <div className="space-y-1 px-4 py-4">
            {/* PUBLIC LINKS */}
            {publicLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="block rounded-lg px-4 py-3 text-sm font-semibold text-[#242424] transition hover:bg-white hover:text-[#B92D24]"
              >
                {link.name}
              </Link>
            ))}

            {/* AUTHENTICATED ROLE LINKS */}
            {!isPending &&
              user &&
              userNavLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="block rounded-lg px-4 py-3 text-sm font-semibold text-[#242424] transition hover:bg-white hover:text-[#B92D24]"
                >
                  {link.name}
                </Link>
              ))}

            {/* MOBILE PROFILE INFORMATION */}
            {!isPending && user && (
              <div className="my-3 rounded-xl border border-[#E9DDCA] bg-white p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#B92D24] text-sm font-bold text-white">
                    {user.image && !imageError ? (
                      <Image
                        src={user.image}
                        alt={user.name || "User"}
                        onError={() => setImageError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      userInitial
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#242424]">
                      {user.name || "User"}
                    </p>

                    <p className="truncate text-xs text-[#77716C]">
                      {user.email}
                    </p>
                  </div>
                </div>

                <span
                  className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold ${roleBadgeStyle}`}
                >
                  {formattedRole}
                </span>
              </div>
            )}

            {/* MOBILE AUTH BUTTONS */}
            {!isPending && !user && (
              <div className="flex flex-col gap-2 pt-3">
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg border border-[#DCCDB8] px-4 py-3 text-center text-sm font-bold text-[#242424]"
                >
                  Sign In
                </Link>

                <Link
                  href="/signup"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg bg-[#B92D24] px-4 py-3 text-center text-sm font-bold text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* MOBILE PROFILE ACTIONS */}
            {!isPending && user && (
              <div className="space-y-1 border-t border-[#E9DDCA] pt-3">
                <Link
                  href={dashboardLink}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-[#242424] hover:bg-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setProfileSettingsOpen(true);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-[#242424] hover:bg-white"
                >
                  <UserRound className="h-4 w-4" />
                  Profile Settings
                </button>

                <button
                  onClick={handleLogout}
                  disabled={loading}
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-bold text-[#B92D24] hover:bg-[#FCE8E5] disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" />
                  {loading ? "Signing out..." : "Logout"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============ PROFILE SETTINGS POPUP ============ */}
      {profileSettingsOpen && user && (
        <ProfileSettingsModal
          user={user}
          onClose={() => setProfileSettingsOpen(false)}
        />
      )}
    </header>
  );
};

export default Navbar;
