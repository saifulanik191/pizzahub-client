"use client";

import React from "react";
import Link from "next/link";
import {
  Tag,
  ClipboardList,
  LayoutGrid,
  Store,
  PlusCircle,
  ShoppingBag,
  Crown,
  ShieldCheck,
  Users,
  Banknote,
  Star,
  ArrowRight,
  Handshake,
} from "lucide-react";

import { authClient } from "../lib/auth-client";
import {
  isApprovedSeller,
  normalizeRole,
  normalizeSellerStatus,
} from "../lib/roles";

const Dashboard = () => {
  const { data: session } = authClient.useSession();

  const user = session?.user;
  const role = normalizeRole(user?.role);
  const sellerApproved = isApprovedSeller(user);
  const sellerStatus = normalizeSellerStatus(user);
  const isPendingSeller = role === "seller" && !sellerApproved;

  const dashboardContent = {
    user: {
      title: "Welcome, Buyer!",
      description:
        "Track your orders, manage delivery details and discover new and used finds.",
      action: { name: "Buyer Dashboard", href: "/dashboard/user" },
    },

    seller: {
      title: "Welcome, Seller!",
      description:
        "Manage your listings, handle buyer orders and grow your seller presence.",
      action: { name: "Seller Dashboard", href: "/dashboard/vendor" },
    },

    admin: {
      title: "Welcome, Admin!",
      description:
        "Oversee users, review listings and monitor platform transactions.",
      action: { name: "Admin Dashboard", href: "/dashboard/admin" },
    },
  };

  const pendingSellerContent =
    sellerStatus === "rejected"
      ? {
          title: "Seller Application Not Approved",
          description:
            "Review your application status and re-apply when you're ready. Buyer features remain available.",
          action: { name: "Review Application", href: "/become-seller" },
        }
      : {
          title: "Seller Application Pending",
          description:
            "Your application is waiting for admin approval. You can log in and browse, but seller tools unlock after approval.",
          action: { name: "View Application Status", href: "/become-seller" },
        };

  const content = isPendingSeller
    ? pendingSellerContent
    : dashboardContent[role] || dashboardContent.user;

  // ============ QUICK ACCESS CARDS PER ROLE ============
  const quickLinks = {
    user: [
      {
        name: "My Orders",
        href: "/dashboard/user/orders",
        icon: ClipboardList,
        tint: "bg-brand-50 text-brand-700 ring-brand-100",
        description: "View your orders, track deliveries and download receipts.",
      },
      {
        name: "My Reviews",
        href: "/dashboard/user/reviews",
        icon: Star,
        tint: "bg-accent-50 text-accent-600 ring-accent-100",
        description: "Manage the reviews you left for delivered orders.",
      },
      {
        name: "Browse Listings",
        href: "/dashboard/user/menu",
        icon: LayoutGrid,
        tint: "bg-brand-50 text-brand-700 ring-brand-100",
        description: "Explore new and used finds and place a new order.",
      },
      {
        name: "Become a Seller",
        href: "/dashboard/user/become-seller",
        icon: Store,
        tint: "bg-paper-deep text-ink ring-line",
        description: "Apply to start selling and track your application status.",
      },
      {
        name: "Profile",
        href: "/dashboard/user/profile",
        icon: Users,
        tint: "bg-paper-deep text-ink ring-line",
        description: "Update your name, photo, phone number and address.",
      },
    ],

    seller: [
      {
        name: "Add Listing",
        href: "/dashboard/vendor/add-menu-item",
        icon: PlusCircle,
        tint: "bg-brand-50 text-brand-700 ring-brand-100",
        description: "Publish a new item to your seller listings.",
      },
      {
        name: "My Listings",
        href: "/dashboard/vendor/menu-items",
        icon: Tag,
        tint: "bg-brand-50 text-brand-700 ring-brand-100",
        description: "Update, remove and manage your listing availability.",
      },
      {
        name: "Orders",
        href: "/dashboard/vendor/orders",
        icon: ShoppingBag,
        tint: "bg-paper-deep text-ink ring-line",
        description: "Accept or decline incoming buyer orders.",
      },
      {
        name: "Subscription",
        href: "/dashboard/vendor/subscription",
        icon: Crown,
        tint: "bg-accent-50 text-accent-600 ring-accent-100",
        description: "View your plan and manage your seller subscription.",
      },
    ],

    admin: [
      {
        name: "Manage Users",
        href: "/dashboard/admin/users",
        icon: Users,
        tint: "bg-brand-50 text-brand-700 ring-brand-100",
        description: "View users, review seller applications and filter roles.",
      },
      {
        name: "Manage Listings",
        href: "/dashboard/admin/menu-items",
        icon: Tag,
        tint: "bg-brand-50 text-brand-700 ring-brand-100",
        description: "Approve, reject, feature or remove marketplace listings.",
      },
      {
        name: "Manage Sellers",
        href: "/dashboard/admin/sellers",
        icon: Store,
        tint: "bg-brand-50 text-brand-700 ring-brand-100",
        description: "Review seller applications and suspend or reinstate sellers.",
      },
      {
        name: "Manage Categories",
        href: "/dashboard/admin/categories",
        icon: LayoutGrid,
        tint: "bg-paper-deep text-ink ring-line",
        description: "Create, rename, hide or delete marketplace categories.",
      },
      {
        name: "Manage Orders",
        href: "/dashboard/admin/orders",
        icon: ShoppingBag,
        tint: "bg-brand-50 text-brand-700 ring-brand-100",
        description: "Inspect orders and handle buyer refund requests.",
      },
      {
        name: "Manage Transactions",
        href: "/dashboard/admin/transactions",
        icon: Banknote,
        tint: "bg-paper-deep text-ink ring-line",
        description: "Review Stripe payments and transaction summaries.",
      },
      {
        name: "Manage Reviews",
        href: "/dashboard/admin/reviews",
        icon: Star,
        tint: "bg-accent-50 text-accent-600 ring-accent-100",
        description: "Moderate reviews and remove abusive comments.",
      },
    ],
  };

  const pendingSellerLinks = [
    {
      name: "Application Status",
      href: "/become-seller",
      icon: ClipboardList,
      tint:
        sellerStatus === "rejected"
          ? "bg-red-50 text-red-700 ring-red-100"
          : "bg-accent-50 text-accent-600 ring-accent-100",
      description:
        sellerStatus === "rejected"
          ? "See your application outcome and re-apply."
          : "Check the status of your seller application.",
    },
    {
      name: "Browse Listings",
      href: "/alllisting",
      icon: LayoutGrid,
      tint: "bg-brand-50 text-brand-700 ring-brand-100",
      description: "Browse the marketplace while you wait for approval.",
    },
  ];

  const links = isPendingSeller
    ? pendingSellerLinks
    : quickLinks[role] || quickLinks.user;

  return (
    <div className="mx-auto max-w-7xl">
      {/* PAGE HEADER */}
      <div className="mb-8">
        <p className="eyebrow">BechaKena.com Dashboard</p>

        <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.035em] text-ink">
          {content.title}
        </h1>

        <p className="mt-2 max-w-2xl text-muted">{content.description}</p>
      </div>

      {/* WELCOME CARD */}
      <div className="relative isolate overflow-hidden rounded-3xl bg-brand-900 p-8 text-paper shadow-lift sm:p-10">
        {/* Flat geometric accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-12 h-52 w-52 rounded-full border border-accent-400/20"
        />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-400 text-ink">
            <Handshake aria-hidden="true" className="h-6 w-6" />
          </div>

          <h2 className="text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
            Hello, {user?.name || "there"}!
          </h2>

          <p className="mt-3 leading-7 text-paper/70">
            Manage your orders, listings and account from one place. Everything
            BechaKena.com has to offer is just a click away.
          </p>

          <Link
            href={content.action.href}
            className="btn btn-accent mt-6 h-11 px-5"
          >
            {content.action.name}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <Store
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -right-8 h-64 w-64 text-white/[0.06]"
        />
      </div>

      {/* QUICK ACCESS */}
      <div className="mt-10">
        <h2 className="text-xl font-extrabold tracking-[-0.02em] text-ink">
          Quick Access
        </h2>

        <p className="mt-1 text-sm text-muted">
          Jump straight to your most important sections.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <Link
                key={link.name}
                href={link.href}
                className="group rounded-3xl border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-card"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${link.tint}`}
                >
                  <Icon aria-hidden="true" className="h-5 w-5" />
                </div>

                <h3 className="mt-5 font-extrabold text-ink">{link.name}</h3>

                <p className="mt-2 text-sm leading-6 text-muted">
                  {link.description}
                </p>

                <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-700">
                  Open
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 transition group-hover:translate-x-1"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
