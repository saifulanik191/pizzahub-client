"use client";

import Link from "next/link";

import { Home, LogOut, X, ChevronRight } from "lucide-react";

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
  showBrand = false,
}) => {
  return (
    <div className="flex h-full flex-col">
      {/* MOBILE HEADER */}
      {showBrand && (
        <div className="mb-2 flex h-16 items-center justify-between border-b border-line px-2">
          <Link
            href="/dashboard"
            onClick={() => setMobileOpen(false)}
            aria-label="BechaKena.com dashboard"
            className="rounded-xl"
          >
            <Logo size="sm" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-full p-2 text-muted transition hover:bg-paper-deep hover:text-brand-700 lg:hidden"
            aria-label="Close dashboard menu"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Dashboard">
        {currentNavItems.map((item) => {
          const Icon = item.icon;
          const isRootLink = item.href.split("/").filter(Boolean).length <= 2;
          const isActive =
            pathname === item.href ||
            (!isRootLink && pathname?.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? "bg-brand-50 text-brand-800"
                  : "text-ink/75 hover:bg-brand-50/60 hover:text-brand-800"
              }`}
            >
              <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* BOTTOM SECTION */}
      <div className="mt-4 border-t border-line-soft pt-3">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-ink/75 transition hover:bg-brand-50/60 hover:text-brand-800"
        >
          <Home aria-hidden="true" className="h-[18px] w-[18px]" />
          Back to Home
        </Link>

        {/* USER PROFILE POPOVER */}
        <details className="group relative mt-2">
          <summary className="flex cursor-pointer list-none items-center gap-2.5 rounded-xl px-2 py-2 transition hover:bg-paper [&::-webkit-details-marker]:hidden">
            <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-brand-700">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name || "User"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs font-bold text-white">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">
                {user.name || "User"}
              </p>
            </div>

            <ChevronRight
              aria-hidden="true"
              className="h-4 w-4 text-subtle transition group-open:rotate-90"
            />
          </summary>

          <div className="absolute bottom-1 left-full z-50 ml-3 hidden w-64 rounded-2xl border border-line bg-white p-4 shadow-lift group-open:block">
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
  );
};

export default SidebarContent;
