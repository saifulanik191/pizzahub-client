import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "./app/lib/auth";
import { ROLE_HOME, isApprovedSeller, normalizeRole } from "./app/lib/roles";

// Routes that require an APPROVED seller. Pending/rejected sellers may log
// in and view their application status, but cannot open seller tools.
const SELLER_ONLY_PREFIXES = [
  "/dashboard/vendor/add-menu-item",
  "/dashboard/vendor/menu-items",
  "/dashboard/vendor/orders",
  "/dashboard/vendor/subscription",
];

const matchesPrefix = (pathname, prefix) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

const requiredRoleFor = (pathname) => {
  if (matchesPrefix(pathname, "/dashboard/admin")) return "admin";
  if (matchesPrefix(pathname, "/dashboard/vendor")) return "seller";
  // Phase 07 canonical buyer dashboard. Legacy /dashboard/customer is
  // permanently redirected in next.config.mjs; keep the guard as a fallback.
  if (
    matchesPrefix(pathname, "/dashboard/user") ||
    matchesPrefix(pathname, "/dashboard/customer")
  ) {
    return "user";
  }
  return null;
};

export async function proxy(request) {
  const pathname = request.nextUrl.pathname;

  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const user = session?.user;

    if (!user) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const role = normalizeRole(user.role);
    const requiredRole = requiredRoleFor(pathname);

    // Secure role-based route protection (server-side, before render).
    // Wrong-role URLs always redirect to the user's own dashboard.
    // Pending/rejected seller applicants keep access to the buyer dashboard
    // (their orders, reviews, profile and application status stay available).
    const isPendingSeller = role === "seller" && !isApprovedSeller(user);
    const buyerAreaAllowed =
      requiredRole === "user" && isPendingSeller;

    if (requiredRole && role !== requiredRole && !buyerAreaAllowed) {
      return NextResponse.redirect(
        new URL(ROLE_HOME[role] || "/dashboard", request.url),
      );
    }

    // Pending / rejected sellers cannot access seller-only dashboard tools.
    if (
      role === "seller" &&
      !isApprovedSeller(user) &&
      SELLER_ONLY_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix))
    ) {
      return NextResponse.redirect(
        new URL("/dashboard/vendor", request.url),
      );
    }

    return NextResponse.next();
  } catch (error) {
    // Fail closed on auth/database errors. Never let a cookie alone bypass
    // role checks; the backend APIs also verify JWT + DB on every call.
    console.error("Proxy auth check failed:", error);
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    // Checkout (buyer order form) is private; the public listing details
    // page at /alllisting/[id] is intentionally open to all visitors.
    "/checkout/:id",
    // Existing buyers apply to become sellers here (auth required).
    "/become-seller",
  ],
};
