// ============================================================
// Shared role helpers (safe for both client and server code).
// Canonical Phase 03 roles: user, seller, admin.
// Legacy marketplace values (customer, vendor) are normalized so
// existing accounts keep working until the database migration.
// ============================================================

export const ROLES = Object.freeze({
  USER: "user",
  SELLER: "seller",
  ADMIN: "admin",
});

export const SELLER_STATUS = Object.freeze({
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
});

export const ROLE_HOME = Object.freeze({
  user: "/dashboard/customer",
  seller: "/dashboard/vendor",
  admin: "/dashboard/admin",
});

export const ROLE_LABELS = Object.freeze({
  user: "Buyer",
  seller: "Seller",
  admin: "Admin",
});

export const ROLE_BADGE_STYLES = Object.freeze({
  admin: "bg-accent-100 text-accent-600 ring-1 ring-accent-200",
  seller: "bg-brand-100 text-brand-800 ring-1 ring-brand-200",
  user: "bg-paper-deep text-ink/75 ring-1 ring-line",
});

/**
 * Map any stored role value to a canonical role.
 * Unknown values fail closed to the least-privileged role ("user").
 */
export function normalizeRole(role) {
  if (role === ROLES.ADMIN) return ROLES.ADMIN;
  if (role === ROLES.SELLER || role === "vendor") return ROLES.SELLER;
  return ROLES.USER;
}

/**
 * Resolve the effective seller status.
 * - Non-sellers have no seller status (null).
 * - Legacy "vendor" accounts (no sellerStatus) are grandfathered as approved.
 * - New "seller" accounts without a valid status fail closed to pending.
 */
export function normalizeSellerStatus(user) {
  if (!user || normalizeRole(user.role) !== ROLES.SELLER) return null;

  if (
    user.sellerStatus === SELLER_STATUS.APPROVED ||
    user.sellerStatus === SELLER_STATUS.PENDING ||
    user.sellerStatus === SELLER_STATUS.REJECTED
  ) {
    return user.sellerStatus;
  }

  if (user.role === "vendor") return SELLER_STATUS.APPROVED;

  return SELLER_STATUS.PENDING;
}

export function isApprovedSeller(user) {
  return (
    Boolean(user) &&
    normalizeRole(user.role) === ROLES.SELLER &&
    normalizeSellerStatus(user) === SELLER_STATUS.APPROVED
  );
}

export function getRoleHome(roleOrUser) {
  const role =
    typeof roleOrUser === "string"
      ? normalizeRole(roleOrUser)
      : normalizeRole(roleOrUser?.role);

  return ROLE_HOME[role] || "/dashboard";
}
