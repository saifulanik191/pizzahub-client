"use client";

import Link from "next/link";

import {
  GraduationCap,
  LayoutDashboard,
  Home,
  LogOut,
  X,
  ChevronRight,
} from "lucide-react";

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
      <div className="flex h-20 items-center justify-between border-b border-slate-200 px-5">
        <Link
          href="/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg">
            <GraduationCap className="h-6 w-6" />
          </span>

          <span className="text-xl font-bold text-slate-900">
            Study<span className="text-indigo-600">Circle</span>
          </span>
        </Link>

        {/* MOBILE CLOSE BUTTON */}
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* NAVIGATION */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          Main Menu
        </p>

        {/* DASHBOARD HOME */}
        <Link
          href="/dashboard"
          onClick={() => setMobileOpen(false)}
          className={`mb-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
            pathname === "/dashboard"
              ? "bg-indigo-50 text-indigo-600"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <LayoutDashboard className="h-5 w-5" />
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
                className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5" />
                  {item.name}
                </span>

                {isActive && <ChevronRight className="h-4 w-4" />}
              </Link>
            );
          })}
        </div>

        {/* EXTRA INFORMATION */}
        <p className="mt-6 px-3 text-xs leading-5 text-slate-400">
          More dashboard features will be available soon.
        </p>
      </div>

      {/* BOTTOM SECTION */}
      <div className="border-t border-slate-200 p-4">
        {/* BACK TO HOME */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="mb-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600"
        >
          <Home className="h-5 w-5" />
          Back to Home
        </Link>

        {/* USER PROFILE */}

        {/* USER PROFILE POPOVER */}
        <div className="relative mb-10">
          <details className="group relative">
            {/* PROFILE TRIGGER */}
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl p-2 transition hover:bg-slate-100 [&::-webkit-details-marker]:hidden">
              {/* PROFILE IMAGE */}
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-indigo-100">
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || "User"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-lg font-bold text-indigo-600">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </div>
                )}
              </div>

              {/* USER NAME */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {user.name || "User"}
                </p>
                <p className="text-xs text-slate-500">View profile</p>
              </div>

              <ChevronRight className="h-4 w-4 text-slate-400 transition group-open:rotate-90" />
            </summary>

            {/* POPOVER */}
            <div className="absolute bottom-1 left-full z-50 ml-3 hidden w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl group-open:block">
              {/* PROFILE INFO */}
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-indigo-100">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name || "User"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg font-bold text-indigo-600">
                      {user.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {user.name || "User"}
                  </p>
                  <p className="truncate text-xs text-slate-500 mb-2">
                    {user.email}
                  </p>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${roleBadgeStyle}`}
                  >
                    {formattedRole}
                  </span>
                </div>
              </div>

              {/* ROLE */}

              {/* LOGOUT */}
              <div className="border-t border-slate-100 pt-3">
                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" />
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
