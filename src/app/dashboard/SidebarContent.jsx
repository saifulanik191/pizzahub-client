"use client";

import Link from "next/link";

import {
  LayoutDashboard,
  Home,
  LogOut,
  X,
  ChevronRight,
} from "lucide-react";

import Logo from "../components/brand/Logo";

const SidebarContent = ({
  pathname,
  currentNavItems,
  user,
  formattedRole,
  roleBadgeStyle,
  setMobileOpen,
  handleLogout,
  loggingOut,
}) => {
  return (
    <div className="flex h-full flex-col">
      {/* LOGO */}
      <div className="flex h-20 items-center justify-between border-b border-line px-5">
        <Link
          href="/dashboard"
          onClick={() => setMobileOpen(false)}
          aria-label="BechaKena.com dashboard"
          className="rounded-xl"
        >
          <Logo size="sm" />
        </Link>

        {/* MOBILE CLOSE BUTTON */}
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-full p-2 text-muted transition hover:bg-paper-deep hover:text-brand-700 lg:hidden"
          aria-label="Close dashboard menu"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      {/* NAVIGATION */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <p className="mb-3 px-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-subtle">
          Dashboard
        </p>

        {/* DASHBOARD HOME */}
        <Link
          href="/dashboard"
          onClick={() => setMobileOpen(false)}
          className={`mb-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${
            pathname === "/dashboard"
              ? "bg-brand-700 text-white shadow-sm"
              : "text-ink/80 hover:bg-brand-50 hover:text-brand-800"
          }`}
        >
          <LayoutDashboard aria-hidden="true" className="h-5 w-5" />
          Dashboard
        </Link>

        {/* ROLE BASED NAV ITEMS */}
        <div className="space-y-1">
          {currentNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm font-bold transition ${
                  isActive
                    ? "bg-brand-700 text-white shadow-sm"
                    : "text-ink/80 hover:bg-brand-50 hover:text-brand-800"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon aria-hidden="true" className="h-5 w-5" />
                  {item.name}
                </span>

                {isActive && <ChevronRight aria-hidden="true" className="h-4 w-4" />}
              </Link>
            );
          })}
        </div>

        {/* EXTRA INFORMATION */}
        <p className="mt-6 px-3 text-xs leading-5 text-subtle">
          More dashboard features are on the way.
        </p>
      </div>

      {/* BOTTOM SECTION */}
      <div className="border-t border-line p-4">
        {/* BACK TO HOME */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="mb-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink/80 transition hover:bg-brand-50 hover:text-brand-800"
        >
          <Home aria-hidden="true" className="h-5 w-5" />
          Back to Home
        </Link>

        {/* USER PROFILE POPOVER */}
        <div className="relative mb-4">
          <details className="group relative">
            {/* PROFILE TRIGGER */}
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl bg-paper p-2 ring-1 ring-line transition hover:ring-brand-300 [&::-webkit-details-marker]:hidden">
              {/* PROFILE IMAGE */}
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-brand-700">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name || "User"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-bold text-white">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </div>
                )}
              </div>

              {/* USER NAME */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink">
                  {user.name || "User"}
                </p>
                <p className="text-xs text-muted">View profile</p>
              </div>

              <ChevronRight
                aria-hidden="true"
                className="h-4 w-4 text-subtle transition group-open:rotate-90"
              />
            </summary>

            {/* POPOVER */}
            <div className="absolute bottom-1 left-full z-50 ml-3 hidden w-64 rounded-2xl border border-line bg-white p-4 shadow-lift group-open:block">
              {/* PROFILE INFO */}
              <div className="flex items-center gap-3 border-b border-line-soft pb-4">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-brand-700">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={user.name || "User"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm font-bold text-white">
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">
                    {user.name || "User"}
                  </p>
                  <p className="mb-2 truncate text-xs text-muted">
                    {user.email}
                  </p>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${roleBadgeStyle}`}
                  >
                    {formattedRole}
                  </span>
                </div>
              </div>

              {/* LOGOUT */}
              <div className="pt-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-danger transition hover:bg-danger-soft disabled:opacity-50"
                >
                  <LogOut aria-hidden="true" className="h-4 w-4" />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
};

export default SidebarContent;
