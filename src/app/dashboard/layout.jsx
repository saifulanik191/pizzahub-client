"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

import {
  Menu,
  Users,
  ClipboardList,
  PlusCircle,
  Store,
  ShoppingBag,
  Crown,
  ShieldCheck,
  Tag,
  Banknote,
  LayoutGrid,
  LayoutDashboard,
  Clock,
  Star,
  UserRound,
} from "lucide-react";

import SidebarContent from "./SidebarContent";
import Logo from "../components/brand/Logo";
import { authClient } from "../lib/auth-client";
import {
  ROLE_BADGE_STYLES,
  ROLE_HOME,
  ROLE_LABELS,
  isApprovedSeller,
  normalizeRole,
  normalizeSellerStatus,
} from "../lib/roles";

const DashboardLayout = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // ============ BETTER AUTH SESSION ============
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const userRole = normalizeRole(user?.role);
  const sellerStatus = normalizeSellerStatus(user);
  const sellerApproved = isApprovedSeller(user);
  const isSellerPending = userRole === "seller" && !sellerApproved;

  // ============ ROLE ROUTE GUARD ============
  // Each role has a fixed dashboard prefix. Wrong-role URLs redirect
  // back to the user's own dashboard. /dashboard/user is the canonical
  // buyer dashboard (legacy /dashboard/customer redirects there).
  const isBuyerArea = Boolean(
    pathname?.startsWith("/dashboard/user") ||
      pathname?.startsWith("/dashboard/customer"),
  );
  const canUseBuyerArea =
    userRole === "user" || (userRole === "seller" && !sellerApproved);

  const requiredRole = pathname?.startsWith("/dashboard/admin")
    ? "admin"
    : pathname?.startsWith("/dashboard/vendor")
      ? "seller"
      : isBuyerArea
        ? "user"
        : null;

  // Pending/rejected seller applicants keep access to the buyer dashboard.
  const isWrongRole =
    Boolean(user) &&
    Boolean(requiredRole) &&
    userRole !== requiredRole &&
    !(requiredRole === "user" && canUseBuyerArea);

  // Pending/rejected sellers cannot open seller-only tools (also enforced
  // server-side by proxy.js and the API role middleware).
  const isBlockedSellerRoute =
    Boolean(user) &&
    isSellerPending &&
    Boolean(pathname?.startsWith("/dashboard/vendor/"));

  // ============ REDIRECT IF NOT LOGGED IN / WRONG ROLE ============
  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (
      requiredRole &&
      userRole !== requiredRole &&
      !(requiredRole === "user" && canUseBuyerArea)
    ) {
      router.replace(ROLE_HOME[userRole] || "/dashboard");
      return;
    }

    if (isBlockedSellerRoute) {
      router.replace("/dashboard/vendor");
    }
  }, [
    isPending,
    user,
    userRole,
    requiredRole,
    canUseBuyerArea,
    isBlockedSellerRoute,
    router,
  ]);

  // ============ ROLE BASED NAVIGATION ============
  const navItems = {
    user: [
      {
        name: "Overview",
        href: "/dashboard/user",
        icon: LayoutDashboard,
      },
      {
        name: "My Orders",
        href: "/dashboard/user/orders",
        icon: ClipboardList,
      },
      {
        name: "My Reviews",
        href: "/dashboard/user/reviews",
        icon: Star,
      },
      {
        name: "Browse Listings",
        href: "/dashboard/user/menu",
        icon: LayoutGrid,
      },
      {
        name: "Become a Seller",
        href: "/dashboard/user/become-seller",
        icon: Store,
      },
      {
        name: "Profile",
        href: "/dashboard/user/profile",
        icon: UserRound,
      },
    ],

    seller: [
      {
        name: "Overview",
        href: "/dashboard/vendor",
        icon: Store,
      },
      {
        name: "Add Listing",
        href: "/dashboard/vendor/add-menu-item",
        icon: PlusCircle,
      },
      {
        name: "My Listings",
        href: "/dashboard/vendor/menu-items",
        icon: Tag,
      },
      {
        name: "Orders",
        href: "/dashboard/vendor/orders",
        icon: ShoppingBag,
      },
      {
        name: "Subscription",
        href: "/dashboard/vendor/subscription",
        icon: Crown,
      },
    ],

    admin: [
      {
        name: "Overview",
        href: "/dashboard/admin",
        icon: ShieldCheck,
      },
      {
        name: "Manage Users",
        href: "/dashboard/admin/users",
        icon: Users,
      },
      {
        name: "Manage Sellers",
        href: "/dashboard/admin/sellers",
        icon: Store,
      },
      {
        name: "Manage Listings",
        href: "/dashboard/admin/menu-items",
        icon: Tag,
      },
      {
        name: "Manage Categories",
        href: "/dashboard/admin/categories",
        icon: LayoutGrid,
      },
      {
        name: "Manage Orders",
        href: "/dashboard/admin/orders",
        icon: ShoppingBag,
      },
      {
        name: "Manage Transactions",
        href: "/dashboard/admin/transactions",
        icon: Banknote,
      },
      {
        name: "Manage Reviews",
        href: "/dashboard/admin/reviews",
        icon: Star,
      },
    ],
  };

  // ============ GET ROLE NAV ITEMS ============
  // Pending/rejected sellers see the buyer navigation inside /dashboard/user
  // (so their orders, reviews and application status stay reachable) and the
  // application-only navigation inside /dashboard/vendor.
  const currentNavItems = isBuyerArea
    ? navItems.user
    : isSellerPending
      ? [
          { name: "Overview", href: "/dashboard/vendor", icon: Store },
          { name: "Application Status", href: "/become-seller", icon: Clock },
        ]
      : navItems[userRole] || [];

  // ============ ROLE LABEL ============
  const formattedRole = ROLE_LABELS[userRole] || "Buyer";

  // ============ ROLE BADGE STYLE (matches Navbar) ============
  const roleBadgeStyle = ROLE_BADGE_STYLES[userRole] || ROLE_BADGE_STYLES.user;

  // ============ LOGOUT FUNCTION ============
  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.replace("/login");
            router.refresh();
          },
        },
      });
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  // ============ LOADING / REDIRECTING STATE ============
  if (isPending || !user || isWrongRole || isBlockedSellerRoute) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-brand-700 border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-muted">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* MOBILE TOPBAR */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-paper/95 px-4 backdrop-blur lg:hidden">
        <Link
          href="/dashboard"
          aria-label="BechaKena.com dashboard"
          className="rounded-xl"
        >
          <Logo size="sm" />
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-full p-2 text-ink transition hover:bg-paper-deep hover:text-brand-700"
          aria-label="Open dashboard menu"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* MOBILE SIDEBAR */}
      {mobileOpen && (
        <>
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-ink/50 backdrop-blur-[2px] lg:hidden"
          />

          <aside className="fixed bottom-0 left-0 top-0 z-50 w-72 overflow-visible bg-white p-3 shadow-2xl lg:hidden">
            <SidebarContent
              pathname={pathname}
              currentNavItems={currentNavItems}
              user={user}
              formattedRole={formattedRole}
              roleBadgeStyle={roleBadgeStyle}
              setMobileOpen={setMobileOpen}
              handleLogout={handleLogout}
              loggingOut={loggingOut}
              showBrand
            />
          </aside>
        </>
      )}

      {/* MAIN CONTENT */}
      <main className="min-h-[calc(100vh-64px)] lg:min-h-screen">
        <div className="container-page py-6 sm:py-8 lg:py-10">
          <div className="flex items-start gap-6 xl:gap-8">
            {/* DESKTOP SIDEBAR */}
            <aside className="sticky top-6 hidden w-60 shrink-0 lg:block">
              <div className="rounded-2xl border border-line bg-white p-3 shadow-sm">
                <SidebarContent
                  pathname={pathname}
                  currentNavItems={currentNavItems}
                  user={user}
                  formattedRole={formattedRole}
                  roleBadgeStyle={roleBadgeStyle}
                  setMobileOpen={setMobileOpen}
                  handleLogout={handleLogout}
                  loggingOut={loggingOut}
                />
              </div>
            </aside>

            <div className="min-w-0 flex-1">
              {isSellerPending && !isBuyerArea && (
                <div
                  role="status"
                  className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent-200 bg-accent-50 px-5 py-4 text-sm text-ink"
                >
                  <p className="flex items-start gap-2 font-semibold">
                    <Clock
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent-600"
                    />
                    {sellerStatus === "rejected"
                      ? "Your seller application was not approved. You can update and re-apply from the application page."
                      : "Your seller account is pending admin approval. Listing and seller tools unlock once approved."}
                  </p>

                  <Link
                    href="/become-seller"
                    className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-800"
                  >
                    Application status
                  </Link>
                </div>
              )}

              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
