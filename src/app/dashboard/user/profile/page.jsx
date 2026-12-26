"use client";

// ============================================================
// BUYER DASHBOARD — PROFILE MANAGEMENT  (/dashboard/user/profile)
// Update name, profile image, phone number and address.
// Persists through Better Auth (authClient.updateUser) using the
// additional fields declared in src/app/lib/auth.js.
// ============================================================

import Link from "next/link";
import toast, { Toaster } from "react-hot-toast";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import {
  ROLE_BADGE_STYLES,
  ROLE_LABELS,
  isApprovedSeller,
  normalizeRole,
  normalizeSellerStatus,
} from "@/app/lib/roles";
import { formatDate } from "@/app/lib/buyer";
import {
  BuyerLoading,
  BuyerPageHeader,
} from "@/app/components/buyer/BuyerUI";
import { InfoItem } from "@/app/components/admin/AdminUI";
import ProfileForm from "@/app/components/buyer/ProfileForm";

const BuyerProfilePage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  if (isPending || !user) {
    return <BuyerLoading label="Loading your profile..." />;
  }

  const userRole = normalizeRole(user.role);
  const formattedRole =
    userRole === "seller" && !isApprovedSeller(user)
      ? normalizeSellerStatus(user) === "rejected"
        ? "Seller (Rejected)"
        : "Seller (Pending)"
      : ROLE_LABELS[userRole] || "Buyer";
  const roleBadgeStyle = ROLE_BADGE_STYLES[userRole] || ROLE_BADGE_STYLES.user;
  const userInitial =
    user.name?.charAt(0).toUpperCase() ||
    user.email?.charAt(0).toUpperCase() ||
    "U";

  const completionItems = [
    { label: "Full name", done: Boolean(user.name) },
    { label: "Profile image", done: Boolean(user.image) },
    { label: "Phone number", done: Boolean(user.phone) },
    { label: "Address", done: Boolean(user.address) },
  ];
  const completedCount = completionItems.filter((item) => item.done).length;
  const completionPercent = Math.round(
    (completedCount / completionItems.length) * 100,
  );

  return (
    <div className="mx-auto max-w-6xl">
      <Toaster position="top-center" />

      <BuyerPageHeader
        title="Profile Management"
        description="Keep your contact details up to date so sellers can reach you about deliveries and orders."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:items-start">
        {/* ============ LEFT: ACCOUNT SUMMARY ============ */}
        <aside className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-[#E3DCD0] bg-white">
            <div className="h-20 bg-gradient-to-r from-[#15493A] to-[#1D7A4C]" />

            <div className="px-5 pb-5">
              <div className="-mt-10 flex items-end justify-between gap-3">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#EEF5F2] text-2xl font-extrabold text-[#15493A] shadow-sm">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={user.name || "Profile"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    userInitial
                  )}
                </div>

                <span
                  className={`mb-1 inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-bold ${roleBadgeStyle}`}
                >
                  {formattedRole}
                </span>
              </div>

              <h2 className="mt-3 truncate text-lg font-extrabold text-[#14201C]">
                {user.name || "Unnamed buyer"}
              </h2>
              <p className="truncate text-sm text-[#5C6B65]">{user.email}</p>

              <div className="mt-4 grid gap-3">
                <InfoItem label="Phone number">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#15493A]" />
                    {user.phone || "Not added yet"}
                  </span>
                </InfoItem>
                <InfoItem label="Address">
                  <span className="inline-flex items-start gap-1.5">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15493A]" />
                    {user.address || "Not added yet"}
                  </span>
                </InfoItem>
                <InfoItem label="Email">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#15493A]" />
                    {user.email}
                  </span>
                </InfoItem>
                <InfoItem label="Member since">
                  {formatDate(user.createdAt)}
                </InfoItem>
              </div>
            </div>
          </section>

          {/* ============ PROFILE COMPLETION ============ */}
          <section className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
                Profile completion
              </h2>
              <span className="text-sm font-extrabold text-[#15493A]">
                {completionPercent}%
              </span>
            </div>

            <div
              className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EFEBE3]"
              role="progressbar"
              aria-valuenow={completionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Profile completion"
            >
              <div
                className="h-full rounded-full bg-[#15493A] transition-all"
                style={{ width: `${completionPercent}%` }}
              />
            </div>

            <ul className="mt-4 space-y-2">
              {completionItems.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="text-[#5C6B65]">{item.label}</span>
                  {item.done ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Added
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Clock className="h-3.5 w-3.5" />
                      Missing
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          {/* ============ QUICK LINKS ============ */}
          <section className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
              Quick links
            </h2>
            <div className="mt-3 flex flex-col gap-2">
              <Link
                href="/dashboard/user/orders"
                className="inline-flex items-center gap-2 rounded-xl border border-[#EFEBE3] px-4 py-2.5 text-sm font-bold text-[#15493A] transition hover:border-[#15493A] hover:bg-[#EEF5F2]"
              >
                <ShieldCheck className="h-4 w-4" />
                My Orders
              </Link>
              <Link
                href="/dashboard/user/become-seller"
                className="inline-flex items-center gap-2 rounded-xl border border-[#EFEBE3] px-4 py-2.5 text-sm font-bold text-[#15493A] transition hover:border-[#15493A] hover:bg-[#EEF5F2]"
              >
                <BadgeCheck className="h-4 w-4" />
                Become a Seller
              </Link>
            </div>
          </section>
        </aside>

        {/* ============ RIGHT: EDIT FORM ============ */}
        <section className="rounded-2xl border border-[#E3DCD0] bg-white">
          <div className="flex items-center gap-3 border-b border-[#EFEBE3] px-5 py-4 sm:px-6">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EEF5F2] text-[#15493A]">
              <UserRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-[#14201C]">
                Edit profile
              </h2>
              <p className="text-xs text-[#8A9691]">
                Changes are saved to your account immediately.
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <ProfileForm
              user={user}
              onSaved={() => toast.success("Profile updated successfully!")}
            />
          </div>
        </section>
      </div>
    </div>
  );
};

export default BuyerProfilePage;
