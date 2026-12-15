"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import {
  Menu,
  Users,
  ClipboardList,
  PlusCircle,
  Store,
  ShoppingBag,
  Crown,
  ShieldCheck,
  Salad,
  Banknote,
  Utensils,
  Pizza,
} from "lucide-react";

import SidebarContent from "./SidebarContent";
import { authClient } from "../lib/auth-client";

const ROLE_HOME = {
  customer: "/dashboard/customer",
  vendor: "/dashboard/vendor",
  admin: "/dashboard/admin",
};

const DashboardLayout = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // ============ BETTER AUTH SESSION ============
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const userRole = user?.role || "customer";

  // ============ ROLE ROUTE GUARD ============
  // Prottek role er dashboard prefix fixed. Wrong role URL e gele
  // nijer dashboard e redirect kora hoy.
  const requiredRole = pathname?.startsWith("/dashboard/admin")
    ? "admin"
    : pathname?.startsWith("/dashboard/vendor")
      ? "vendor"
      : pathname?.startsWith("/dashboard/customer")
        ? "customer"
        : null;

  const isWrongRole =
    Boolean(user) && Boolean(requiredRole) && userRole !== requiredRole;

  // ============ REDIRECT IF NOT LOGGED IN / WRONG ROLE ============
  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (requiredRole && userRole !== requiredRole) {
      router.replace(ROLE_HOME[userRole] || "/dashboard");
    }
  }, [isPending, user, userRole, requiredRole, router]);

  // ============ ROLE BASED NAVIGATION ============
  const navItems = {
    customer: [
      {
        name: "My Orders",
        href: "/dashboard/customer",
        icon: ClipboardList,
      },
      {
        name: "Browse Menu",
        href: "/dashboard/customer/menu",
        icon: Utensils,
      },
    ],

    vendor: [
      {
        name: "Overview",
        href: "/dashboard/vendor",
        icon: Store,
      },
      {
        name: "Add Menu Item",
        href: "/dashboard/vendor/add-menu-item",
        icon: PlusCircle,
      },
      {
        name: "My Menu Items",
        href: "/dashboard/vendor/menu-items",
        icon: Salad,
      },
      {
        name: "Customer Orders",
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
        name: "Manage Menu Items",
        href: "/dashboard/admin/menu-items",
        icon: Salad,
      },
      {
        name: "Transactions",
        href: "/dashboard/admin/transactions",
        icon: Banknote,
      },
    ],
  };

  // ============ GET ROLE NAV ITEMS ============
  const currentNavItems = navItems[userRole] || [];

  // ============ ROLE LABEL ============
  const formattedRole = userRole
    ? userRole.charAt(0).toUpperCase() + userRole.slice(1)
    : "";

  // ============ ROLE BADGE STYLE (matches Navbar) ============
  const roleBadgeStyle =
    userRole === "vendor"
      ? "bg-orange-100 text-orange-700"
      : userRole === "admin"
        ? "bg-red-100 text-red-700"
        : "bg-green-100 text-green-700";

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
  if (isPending || !user || isWrongRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6EE]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#B92D24] border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-[#77716C]">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6EE]">
      {/* MOBILE TOPBAR */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E9DDCA] bg-[#F5EDDF] px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFC107] text-[#B92D24]">
            <Pizza className="h-5 w-5" strokeWidth={2.2} />
          </span>

          <span className="text-lg font-extrabold tracking-tight text-[#242424]">
            Pizza<span className="text-[#B92D24]">Hub</span>
          </span>
        </div>

        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-[#242424] transition hover:bg-[#FFF1E2] hover:text-[#B92D24]"
          aria-label="Open dashboard menu"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* DESKTOP SIDEBAR */}
      <aside className="fixed bottom-0 left-0 top-0 z-40 hidden w-72 border-r border-[#E9DDCA] bg-[#F5EDDF] lg:block">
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
      </aside>

      {/* MOBILE SIDEBAR */}
      {mobileOpen && (
        <>
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />

          <aside className="fixed bottom-0 left-0 top-0 z-50 w-72 bg-[#F5EDDF] shadow-xl lg:hidden">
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
          </aside>
        </>
      )}

      {/* MAIN CONTENT */}
      <main className="min-h-[calc(100vh-64px)] p-4 sm:p-6 lg:ml-72 lg:min-h-screen lg:p-8">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
