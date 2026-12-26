"use client";

// ============================================================
// BUYER DASHBOARD — OVERVIEW  (/dashboard/user)
// GET /buyer/overview (auth required, scoped to the verified buyer)
// Shows: Total Orders, Total Amount Spent, Wishlist Count,
// Recent Orders and Recent Reviews.
// ============================================================

import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Heart,
  LayoutGrid,
  MessageSquareText,
  ShoppingBag,
  Star,
  Tag,
  Wallet,
} from "lucide-react";

import StatCard from "../StatCard";
import { StatusDonut } from "../Charts";
import { authClient } from "@/app/lib/auth-client";
import { formatDate, useBuyerData } from "@/app/lib/buyer";
import { formatTaka } from "@/app/lib/currency";
import {
  BuyerErrorState,
  BuyerLoading,
  BuyerPageHeader,
  RatingStars,
  StatusBadge,
} from "@/app/components/buyer/BuyerUI";

const BuyerOverviewPage = () => {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const enabled = Boolean(user) && !isPending;

  const { data, loading, error, reload } = useBuyerData("/buyer/overview", {
    enabled,
  });

  if (isPending || loading) {
    return <BuyerLoading label="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl">
        <BuyerPageHeader
          title="Overview"
          description="Your orders, spending, wishlist and reviews at a glance."
        />
        <BuyerErrorState
          title="We couldn't load your dashboard"
          message={error}
          onRetry={reload}
        />
      </div>
    );
  }

  const stats = data?.stats || {};
  const recentOrders = data?.recentOrders || [];
  const recentReviews = data?.recentReviews || [];
  const statusCounts = data?.statusCounts || {};

  const donutData = [
    { name: "pending", value: statusCounts.pending || 0 },
    { name: "confirmed", value: statusCounts.confirmed || 0 },
    { name: "accepted", value: statusCounts.accepted || 0 },
    { name: "shipped", value: statusCounts.shipped || 0 },
    { name: "delivered", value: statusCounts.delivered || 0 },
    { name: "rejected", value: statusCounts.rejected || 0 },
    { name: "cancelled", value: statusCounts.cancelled || 0 },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <BuyerPageHeader
        title={`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}!`}
        description="Your orders, spending, wishlist and reviews at a glance."
      >
        <Link
          href="/dashboard/user/menu"
          className="inline-flex items-center gap-2 rounded-full bg-[#15493A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#103A2F]"
        >
          <ShoppingBag className="h-4 w-4" />
          Browse Listings
        </Link>
      </BuyerPageHeader>

      {/* ============ OVERVIEW STATS ============ */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={ClipboardList}
          label="Total Orders"
          value={stats.totalOrders ?? 0}
          hint="All orders you have placed"
        />
        <StatCard
          icon={Wallet}
          label="Total Amount Spent"
          value={formatTaka(stats.totalSpent || 0)}
          hint="Active and completed orders"
          tone="green"
        />
        <StatCard
          icon={Heart}
          label="Wishlist Count"
          value={stats.wishlistCount ?? 0}
          hint="Items saved to your wishlist"
          tone="amber"
        />
        <StatCard
          icon={Star}
          label="My Reviews"
          value={stats.totalReviews ?? 0}
          hint={
            stats.totalReviews
              ? `${stats.averageRating || 0} average rating given`
              : "Reviews you have submitted"
          }
          tone="dark"
        />
      </div>

      {/* ============ STATUS CHART + RECENT ORDERS ============ */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)]">
        <StatusDonut title="Orders by status" data={donutData} />

        <div className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
              Recent Orders
            </h2>
            <Link
              href="/dashboard/user/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#15493A] transition hover:underline"
            >
              View all orders
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="mt-4 grid place-items-center rounded-xl border border-dashed border-[#E3DCD0] bg-[#F7F4EE] px-6 py-10 text-center">
              <ClipboardList className="h-9 w-9 text-[#D9C9B0]" />
              <p className="mt-3 text-sm font-semibold text-[#14201C]">
                No orders yet
              </p>
              <p className="mt-1 max-w-sm text-sm text-[#5C6B65]">
                Browse listings and place your first order — it will show up
                here right away.
              </p>
              <Link
                href="/dashboard/user/menu"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#15493A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#103A2F]"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Browse Listings
              </Link>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[#EFEBE3]">
              {recentOrders.map((order) => {
                const status = order.status || "pending";
                return (
                  <li
                    key={order._id}
                    className="flex flex-wrap items-center gap-3 py-3"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F7F4EE]">
                      {order.listingImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={order.listingImage}
                          alt={order.listingTitle || "Ordered listing"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Tag className="h-5 w-5 text-[#15493A]/50" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/dashboard/user/orders/${order._id}`}
                        className="block truncate text-sm font-bold text-[#14201C] transition hover:text-[#15493A]"
                      >
                        {order.listingTitle || "Listing"}
                      </Link>
                      <p className="mt-0.5 text-xs text-[#8A9691]">
                        {formatDate(order.createdAt)} ·{" "}
                        {formatTaka(order.amount ?? order.total)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={status} />
                      <StatusBadge
                        status={order.paymentStatus || "unpaid"}
                        kind="payment"
                      />
                    </div>

                    <Link
                      href={`/dashboard/user/orders/${order._id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E3DCD0] px-3.5 py-1.5 text-xs font-bold text-[#15493A] transition hover:border-[#15493A] hover:bg-[#EEF5F2]"
                    >
                      Details
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* ============ RECENT REVIEWS ============ */}
      <div className="mt-6 rounded-2xl border border-[#E3DCD0] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-[#5C6B65]">
            Recent Reviews
          </h2>
          <Link
            href="/dashboard/user/reviews"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#15493A] transition hover:underline"
          >
            View all reviews
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentReviews.length === 0 ? (
          <div className="mt-4 grid place-items-center rounded-xl border border-dashed border-[#E3DCD0] bg-[#F7F4EE] px-6 py-10 text-center">
            <MessageSquareText className="h-9 w-9 text-[#D9C9B0]" />
            <p className="mt-3 text-sm font-semibold text-[#14201C]">
              No reviews yet
            </p>
            <p className="mt-1 max-w-md text-sm text-[#5C6B65]">
              Once an order is marked as delivered, open its details page to
              leave a review.
            </p>
            <Link
              href="/dashboard/user/orders"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#15493A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#103A2F]"
            >
              View my orders
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {recentReviews.map((review) => (
              <li
                key={review._id}
                className="rounded-xl border border-[#EFEBE3] bg-[#FBFAF8] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {review.listingAvailable && review.listingId ? (
                      <Link
                        href={`/alllisting/${review.listingId}`}
                        className="block truncate text-sm font-bold text-[#14201C] transition hover:text-[#15493A]"
                      >
                        {review.listingTitle || "Listing"}
                      </Link>
                    ) : (
                      <p className="truncate text-sm font-bold text-[#14201C]">
                        {review.listingTitle || "Listing"}
                      </p>
                    )}
                    <p className="mt-0.5 text-xs text-[#8A9691]">
                      {formatDate(review.createdAt)}
                    </p>
                  </div>
                  <RatingStars rating={review.rating} size="h-3.5 w-3.5" />
                </div>

                {review.comment && (
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-6 text-[#5C6B65]">
                    {review.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default BuyerOverviewPage;
