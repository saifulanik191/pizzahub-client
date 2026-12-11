"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import {
  Menu,
  Users,
  BookOpen,
  PlusCircle,
  Settings,
  ClipboardList,
} from "lucide-react";

import SidebarContent from "./SidebarContent";
import { authClient } from "../lib/auth-client";

const DashboardLayout = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // ============ BETTER AUTH SESSION ============
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const userRole = user?.role;

  // ============ REDIRECT IF NOT LOGGED IN ============
  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login");
    }
  }, [isPending, user, router]);

  // ============ ROLE BASED NAVIGATION ============
  const navItems = {
    student: [
      {
        name: "My Groups",
        href: "/dashboard/my-groups",
        icon: Users,
      },
      {
        name: "Explore Groups",
        href: "/groups",
        icon: BookOpen,
      },
    ],

    teacher: [
      {
        name: "My Groups",
        href: "/dashboard/my-groups",
        icon: Users,
      },
      {
        name: "Explore Groups",
        href: "/groups",
        icon: BookOpen,
      },
      {
        name: "Add Group",
        href: "/dashboard/add-group",
        icon: PlusCircle,
      },
      {
        name: "Manage Groups",
        href: "/dashboard/manage-groups",
        icon: Settings,
      },
    ],

    admin: [
      {
        name: "My Groups",
        href: "/dashboard/my-groups",
        icon: Users,
      },
      {
        name: "Explore Groups",
        href: "/dashboard/groups",
        icon: BookOpen,
      },

      {
        name: "Add Group",
        href: "/dashboard/add-group",
        icon: PlusCircle,
      },
      {
        name: "Manage Groups",
        href: "/dashboard/manage-groups",
        icon: Settings,
      },
      {
        name: "Group Requests",
        href: "/dashboard/group-requests",
        icon: ClipboardList,
      },
    ],
  };

  // ============ GET ROLE NAV ITEMS ============
  const currentNavItems = navItems[userRole] || [];

  // ============ ROLE LABEL ============
  const formattedRole = userRole
    ? userRole.charAt(0).toUpperCase() + userRole.slice(1)
    : "";

  // ============ ROLE BADGE STYLE ============
  const roleBadgeStyle =
    userRole === "teacher"
      ? "bg-purple-100 text-purple-700"
      : userRole === "admin"
        ? "bg-rose-100 text-rose-700"
        : "bg-indigo-100 text-indigo-700";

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

  // ============ LOADING STATE ============
  if (isPending || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* MOBILE TOPBAR */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-slate-900">
            Study<span className="text-indigo-600">Circle</span>
          </span>
        </div>

        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* DESKTOP SIDEBAR */}
      <aside className="fixed bottom-0 left-0 top-0 z-40 hidden w-72 border-r border-slate-200 bg-white lg:block">
        <SidebarContent
          pathname={
            typeof window !== "undefined" ? window.location.pathname : ""
          }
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

          <aside className="fixed bottom-0 left-0 top-0 z-50 w-72 bg-white shadow-xl lg:hidden">
            <SidebarContent
              pathname={
                typeof window !== "undefined" ? window.location.pathname : ""
              }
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
