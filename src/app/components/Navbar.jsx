"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Home,
  Info,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  PackageOpen,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  UserRound,
  X,
} from "lucide-react";

import { authClient } from "../lib/auth-client";
import {
  ROLE_BADGE_STYLES,
  ROLE_HOME,
  ROLE_LABELS,
  isApprovedSeller as isApprovedSellerUser,
  normalizeRole,
} from "../lib/roles";
import Logo from "./brand/Logo";
import ProfileSettingsModal from "./ProfileSettingsModal";

// ============================================================
// BECHAKENA.COM — SITE NAVBAR
// Desktop / tablet: logo + search + auth, with a secondary link row.
// Mobile: hamburger drawer + profile menu, with a compact search row.
// ============================================================

const PUBLIC_LINKS = [
  { name: "Home", href: "/", icon: Home },
  { name: "Browse Listings", href: "/alllisting", icon: Tag },
  { name: "Categories", href: "/categories", icon: LayoutGrid },
  { name: "About Us", href: "/about", icon: Info },
  { name: "Contact", href: "/contact", icon: Mail },
];

function SearchForm({ id, value, onChange, onSubmit, className = "" }) {
  return (
    <form role="search" onSubmit={onSubmit} className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Search listings
      </label>

      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
      />

      <input
        id={id}
        type="search"
        name="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search cameras, furniture, bikes…"
        autoComplete="off"
        className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-[52px] text-sm text-ink shadow-[0_1px_0_rgba(20,32,28,0.02)] outline-none transition placeholder:text-subtle hover:border-brand-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 sm:pr-[96px]"
      />

      <button
        type="submit"
        className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center gap-1.5 rounded-full bg-brand-700 text-xs font-bold text-white transition hover:bg-brand-800 sm:w-auto sm:px-3.5"
      >
        <Search aria-hidden="true" className="h-3.5 w-3.5 sm:hidden" />
        <span className="hidden sm:inline">Search</span>
        <span className="sr-only sm:hidden">Search listings</span>
      </button>
    </form>
  );
}

const Navbar = () => {
  const router = useRouter();
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileSettingsOpen, setProfileSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const profileRef = useRef(null);

  // ============ BETTER AUTH SESSION ============
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  // ============ USER ROLE (canonical: user / seller / admin) ============
  const userRole = normalizeRole(user?.role);

  const formattedRole = ROLE_LABELS[userRole] || "Buyer";

  const roleBadgeStyle = ROLE_BADGE_STYLES[userRole] || ROLE_BADGE_STYLES.user;

  // ============ ROLE-BASED DASHBOARD ============
  const dashboardLink = ROLE_HOME[userRole] || "/dashboard";

  // ============ MY ORDERS LINK ============
  const ordersLink =
    userRole === "seller" ? "/dashboard/vendor/orders" : "/dashboard/user/orders";

  // ============ SELLER CHECK ============
  // Legacy "vendor" accounts without sellerStatus remain approved sellers;
  // new sellers need sellerStatus === "approved" (pending/rejected restricted).
  const isSellerRole = userRole === "seller";
  const isApprovedSeller = isApprovedSellerUser(user);

  // ============ ACCOUNT ACTIONS (shared by dropdown + mobile drawer) ============
  const accountActions = user
    ? [
        { name: "Dashboard", href: dashboardLink, icon: LayoutDashboard },
        ...(isApprovedSeller
          ? [
              {
                name: "My Listings",
                href: "/dashboard/vendor/menu-items",
                icon: PackageOpen,
              },
            ]
          : []),
        ...(userRole === "user"
          ? [{ name: "Become a Seller", href: "/become-seller", icon: Store }]
          : []),
        ...(isSellerRole && !isApprovedSeller
          ? [
              {
                name: "Seller Application",
                href: "/become-seller",
                icon: Store,
              },
            ]
          : []),
        ...(userRole !== "admin" &&
        (userRole === "user" || isApprovedSeller)
          ? [{ name: "My Orders", href: ordersLink, icon: ShoppingBag }]
          : []),
        { name: "Profile Settings", action: "profile", icon: Settings },
      ]
    : [];

  // ============ CLOSE POPOVERS ON ESCAPE ============
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // ============ CLOSE PROFILE DROPDOWN ON OUTSIDE CLICK ============
  useEffect(() => {
    if (!profileOpen) return;

    const handlePointerDown = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [profileOpen]);

  // ============ LOCK BACKGROUND SCROLL WHILE MOBILE DRAWER IS OPEN ============
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // ============ SEARCH ============
  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchQuery.trim();

    setIsOpen(false);
    setProfileOpen(false);
    router.push(query ? `/alllisting?search=${encodeURIComponent(query)}` : "/alllisting");
  };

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

  // ============ ACTIVE LINK ============
  const isActiveLink = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  // ============ PROFILE IMAGE FALLBACK ============
  const userInitial =
    user?.name?.charAt(0).toUpperCase() ||
    user?.email?.charAt(0).toUpperCase() ||
    "U";

  const firstName = user?.name?.split(" ")[0] || "Account";

  // ============ PROFILE SETTINGS ============
  const openProfileSettings = () => {
    setProfileOpen(false);
    setIsOpen(false);
    setProfileSettingsOpen(true);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-paper/95 backdrop-blur-md supports-[backdrop-filter]:bg-paper/85">
      <div className="container-page">
        {/* ============ MAIN ROW: HAMBURGER + LOGO + SEARCH + AUTH ============ */}
        <div className="flex h-16 items-center gap-3 md:h-[70px] md:gap-4 lg:gap-6">
          {/* MOBILE MENU TOGGLE */}
          <button
            type="button"
            onClick={() => {
              setProfileOpen(false);
              setIsOpen(true);
            }}
            className="-ml-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink transition hover:bg-paper-deep md:hidden"
            aria-label="Open navigation menu"
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* LOGO */}
          <Link
            href="/"
            aria-label="BechaKena.com — home"
            className="shrink-0 rounded-xl"
          >
            <Logo size="sm" />
          </Link>

          {/* DESKTOP / TABLET SEARCH */}
          <div className="hidden min-w-0 flex-1 justify-center md:flex">
            <SearchForm
              id="site-search"
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={handleSearch}
              className="w-full max-w-[320px] lg:max-w-[400px] xl:max-w-[500px]"
            />
          </div>

          {/* AUTH / PROFILE */}
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 md:ml-0">
            {isPending && (
              <span
                className="h-10 w-10 animate-pulse rounded-full bg-paper-deep sm:w-24"
                aria-hidden="true"
              />
            )}

            {/* UNAUTHENTICATED */}
            {!isPending && !user && (
              <>
                <Link
                  href="/login"
                  className="hidden h-10 items-center rounded-full px-3 text-sm font-bold text-ink transition hover:bg-paper-deep hover:text-brand-700 sm:inline-flex lg:px-4"
                >
                  Login
                </Link>

                <Link
                  href="/signup"
                  className="hidden h-10 items-center gap-1.5 rounded-full bg-brand-700 px-4 text-sm font-bold text-white shadow-[0_10px_24px_-14px_rgba(21,73,58,0.7)] transition hover:bg-brand-800 sm:inline-flex"
                >
                  Register
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden h-4 w-4 lg:block"
                  />
                </Link>

                {/* Compact login shortcut on phones; full buttons are in the drawer */}
                <Link
                  href="/login"
                  aria-label="Login"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-brand-300 hover:text-brand-700 sm:hidden"
                >
                  <UserRound aria-hidden="true" className="h-4 w-4" />
                </Link>
              </>
            )}

            {/* AUTHENTICATED PROFILE DROPDOWN */}
            {!isPending && user && (
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  className="flex h-10 items-center gap-2 rounded-full border border-line bg-white p-1 transition hover:border-brand-300 hover:shadow-sm sm:pr-2.5"
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  aria-label="Open profile menu"
                >
                  <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-brand-700 text-xs font-bold text-white">
                    {user.image && !imageError ? (
                      <Image
                        width={64}
                        height={64}
                        src={user.image}
                        alt={user.name || "User"}
                        onError={() => setImageError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      userInitial
                    )}
                  </span>

                  <span className="hidden max-w-[92px] truncate text-sm font-bold text-ink lg:block">
                    {firstName}
                  </span>

                  <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 text-muted transition-transform duration-200 ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    aria-label="Profile menu"
                    className="absolute right-0 top-[calc(100%+10px)] z-50 w-[min(18rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-white shadow-lift"
                  >
                    {/* USER INFORMATION */}
                    <div className="border-b border-line-soft bg-paper/60 px-4 py-4">
                      <p className="truncate text-sm font-bold text-ink">
                        {user.name || "Account"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {user.email}
                      </p>
                      <span
                        className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${roleBadgeStyle}`}
                      >
                        {formattedRole}
                      </span>
                    </div>

                    {/* LISTINGS */}
                    <div className="p-2">
                      {accountActions.map((item) =>
                        item.action === "profile" ? (
                          <button
                            key={item.name}
                            type="button"
                            role="menuitem"
                            onClick={openProfileSettings}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-ink transition hover:bg-brand-50 hover:text-brand-800"
                          >
                            <item.icon
                              aria-hidden="true"
                              className="h-4 w-4 text-muted"
                            />
                            {item.name}
                          </button>
                        ) : (
                          <Link
                            key={item.name}
                            href={item.href}
                            role="menuitem"
                            onClick={() => setProfileOpen(false)}
                            className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-50 hover:text-brand-800"
                          >
                            <span className="flex items-center gap-3">
                              <item.icon
                                aria-hidden="true"
                                className="h-4 w-4 text-muted"
                              />
                              {item.name}
                            </span>
                            <ChevronRight
                              aria-hidden="true"
                              className="h-3.5 w-3.5 text-subtle opacity-0 transition group-hover:opacity-100"
                            />
                          </Link>
                        ),
                      )}

                      <div className="my-1.5 border-t border-line-soft" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        disabled={loading}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-danger transition hover:bg-danger-soft disabled:opacity-50"
                      >
                        <LogOut aria-hidden="true" className="h-4 w-4" />
                        {loading ? "Signing out..." : "Logout"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ============ MOBILE SEARCH ROW ============ */}
        <div className="pb-3 md:hidden">
          <SearchForm
            id="site-search-mobile"
            value={searchQuery}
            onChange={setSearchQuery}
            onSubmit={handleSearch}
          />
        </div>

        {/* ============ DESKTOP / TABLET NAVIGATION ROW ============ */}
        <nav
          aria-label="Primary navigation"
          className="hidden border-t border-line-soft md:block"
        >
          <div className="flex items-center justify-between gap-4">
            <ul className="flex items-center gap-0.5 py-1.5">
              {PUBLIC_LINKS.map((link) => {
                const active = isActiveLink(link.href);

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex items-center rounded-full px-3.5 py-2 text-[13px] font-bold transition-colors ${
                        active
                          ? "bg-brand-50 text-brand-800"
                          : "text-ink/70 hover:bg-paper-deep hover:text-ink"
                      }`}
                    >
                      {link.name}
                      {link.isNew && (
                        <span className="ml-1.5 rounded-full bg-accent-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-accent-600">
                          AI
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <p className="hidden shrink-0 items-center gap-2 text-xs font-semibold text-muted lg:flex">
              <ShieldCheck
                aria-hidden="true"
                className="h-4 w-4 text-brand-600"
              />
              A trusted marketplace for new &amp; used goods
            </p>
          </div>
        </nav>
      </div>

      {/* ============ MOBILE NAVIGATION DRAWER ============ */}
      {/* Portaled to <body>: the sticky header's backdrop-filter would otherwise
          become the containing block for fixed-position overlays. */}
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-0 z-[70] md:hidden"
          >
          {/* BACKDROP */}
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-ink/55 backdrop-blur-[2px]"
          />

          {/* PANEL */}
          <div className="absolute inset-y-0 left-0 flex w-[min(88vw,360px)] flex-col overflow-hidden bg-paper shadow-2xl">
            {/* DRAWER HEADER */}
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <Link
                href="/"
                aria-label="BechaKena.com — home"
                onClick={() => setIsOpen(false)}
              >
                <Logo size="sm" />
              </Link>

              <button
                type="button"
                autoFocus
                onClick={() => setIsOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:bg-paper-deep"
                aria-label="Close navigation menu"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {/* MOBILE PROFILE CARD */}
              {!isPending && user && (
                <div className="mb-5 rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-700 text-sm font-bold text-white">
                      {user.image && !imageError ? (
                        <Image
                          width={88}
                          height={88}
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
                      <p className="truncate text-sm font-bold text-ink">
                        {user.name || "Account"}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${roleBadgeStyle}`}
                  >
                    {formattedRole}
                  </span>
                </div>
              )}

              {/* PUBLIC LINKS */}
              <nav aria-label="Mobile primary navigation">
                <p className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-subtle">
                  Explore BechaKena.com
                </p>

                <ul className="space-y-1">
                  {PUBLIC_LINKS.map((link) => {
                    const active = isActiveLink(link.href);

                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={() => setIsOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`flex items-center justify-between rounded-xl px-3 py-3 text-sm font-semibold transition ${
                            active
                              ? "bg-brand-50 text-brand-800"
                              : "text-ink hover:bg-white"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <link.icon
                              aria-hidden="true"
                              className={`h-4 w-4 ${
                                active ? "text-brand-700" : "text-muted"
                              }`}
                            />
                            {link.name}
                            {link.isNew && (
                              <span className="rounded-full bg-accent-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-accent-600">
                                AI
                              </span>
                            )}
                          </span>

                          <ChevronRight
                            aria-hidden="true"
                            className="h-4 w-4 text-subtle"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* AUTHENTICATED ACTIONS / GUEST BUTTONS */}
              {!isPending && user && (
                <div className="mt-5 border-t border-line pt-4">
                  <p className="px-3 pb-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-subtle">
                    Your account
                  </p>

                  <div className="space-y-1">
                    {accountActions.map((item) =>
                      item.action === "profile" ? (
                        <button
                          key={item.name}
                          type="button"
                          onClick={openProfileSettings}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-ink transition hover:bg-white"
                        >
                          <item.icon
                            aria-hidden="true"
                            className="h-4 w-4 text-muted"
                          />
                          {item.name}
                        </button>
                      ) : (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-ink transition hover:bg-white"
                        >
                          <item.icon
                            aria-hidden="true"
                            className="h-4 w-4 text-muted"
                          />
                          {item.name}
                        </Link>
                      ),
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loading}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-danger transition hover:bg-danger-soft disabled:opacity-50"
                    >
                      <LogOut aria-hidden="true" className="h-4 w-4" />
                      {loading ? "Signing out..." : "Logout"}
                    </button>
                  </div>
                </div>
              )}

              {!isPending && !user && (
                <div className="mt-5 grid gap-2.5 border-t border-line pt-5">
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="btn btn-secondary h-11 w-full"
                  >
                    Login
                  </Link>

                  <Link
                    href="/signup"
                    onClick={() => setIsOpen(false)}
                    className="btn btn-primary h-11 w-full"
                  >
                    Register
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>

                  <p className="pt-1 text-center text-xs leading-5 text-muted">
                    Join the community — buy smart, sell easy.
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-line px-5 py-3 text-xs text-muted">
              BechaKena.com — buy &amp; sell new and used.
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* ============ PROFILE SETTINGS POPUP ============ */}
      {profileSettingsOpen &&
        user &&
        typeof document !== "undefined" &&
        createPortal(
          <ProfileSettingsModal
            user={user}
            onClose={() => setProfileSettingsOpen(false)}
          />,
          document.body,
        )}
    </header>
  );
};

export default Navbar;
