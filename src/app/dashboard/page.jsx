"use client";

import React from "react";
import Link from "next/link";
import {
  Pizza,
  ClipboardList,
  Utensils,
  Store,
  PlusCircle,
  ShoppingBag,
  Crown,
  ShieldCheck,
  Users,
  Salad,
  Banknote,
  ArrowRight,
} from "lucide-react";

import { authClient } from "../lib/auth-client";

const Dashboard = () => {
  const { data: session } = authClient.useSession();

  const user = session?.user;
  const role = user?.role || "customer";

  const dashboardContent = {
    customer: {
      title: "Welcome, Customer!",
      description:
        "Track your pizza orders, manage delivery details, and discover new menu items.",
      action: { name: "My Orders", href: "/dashboard/customer" },
    },

    vendor: {
      title: "Welcome, Vendor!",
      description:
        "Manage your restaurant menu, handle customer orders, and grow your subscription.",
      action: { name: "Vendor Dashboard", href: "/dashboard/vendor" },
    },

    admin: {
      title: "Welcome, Admin!",
      description:
        "Oversee users, review menu items, and monitor platform transactions.",
      action: { name: "Admin Dashboard", href: "/dashboard/admin" },
    },
  };

  const content = dashboardContent[role] || dashboardContent.customer;

  // ============ QUICK ACCESS CARDS PER ROLE ============
  const quickLinks = {
    customer: [
      {
        name: "My Orders",
        href: "/dashboard/customer",
        icon: ClipboardList,
        tint: "bg-[#FCE8E5] text-[#B92D24]",
        description: "View your orders and track their status.",
      },
      {
        name: "Browse Menu",
        href: "/dashboard/customer/menu",
        icon: Utensils,
        tint: "bg-[#FFF3D1] text-[#B07C00]",
        description: "Explore pizzas and place a new order.",
      },
    ],

    vendor: [
      {
        name: "Add Menu Item",
        href: "/dashboard/vendor/add-menu-item",
        icon: PlusCircle,
        tint: "bg-[#FCE8E5] text-[#B92D24]",
        description: "Publish a new item to your restaurant menu.",
      },
      {
        name: "My Menu Items",
        href: "/dashboard/vendor/menu-items",
        icon: Salad,
        tint: "bg-[#E7F6EC] text-[#157F3D]",
        description: "Update, delete, and manage item availability.",
      },
      {
        name: "Customer Orders",
        href: "/dashboard/vendor/orders",
        icon: ShoppingBag,
        tint: "bg-[#F5EDDF] text-[#242424]",
        description: "Accept or reject incoming customer orders.",
      },
      {
        name: "Subscription",
        href: "/dashboard/vendor/subscription",
        icon: Crown,
        tint: "bg-[#FFF3D1] text-[#B07C00]",
        description: "View your plan and upgrade to Premium.",
      },
    ],

    admin: [
      {
        name: "Manage Users",
        href: "/dashboard/admin/users",
        icon: Users,
        tint: "bg-[#FCE8E5] text-[#B92D24]",
        description: "View, search, block, and unblock users.",
      },
      {
        name: "Manage Menu Items",
        href: "/dashboard/admin/menu-items",
        icon: Salad,
        tint: "bg-[#E7F6EC] text-[#157F3D]",
        description: "Approve, reject, or remove menu items.",
      },
      {
        name: "Transactions",
        href: "/dashboard/admin/transactions",
        icon: Banknote,
        tint: "bg-[#F5EDDF] text-[#242424]",
        description: "Review subscription payments on the platform.",
      },
    ],
  };

  const links = quickLinks[role] || quickLinks.customer;

  return (
    <div className="mx-auto max-w-7xl">
      {/* PAGE HEADER */}
      <div className="mb-8">
        <p className="text-sm font-medium text-[#B92D24]">PizzaHub Dashboard</p>

        <h1 className="mt-2 text-3xl font-bold text-[#242424]">
          {content.title}
        </h1>

        <p className="mt-2 max-w-2xl text-[#77716C]">{content.description}</p>
      </div>

      {/* WELCOME CARD */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#B92D24] to-[#7E1A15] p-8 text-white shadow-xl shadow-[#B92D24]/10 sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFC107] text-[#B92D24]">
            <Pizza className="h-8 w-8" strokeWidth={2.2} />
          </div>

          <h2 className="text-2xl font-bold sm:text-3xl">
            Hello, {user?.name || "User"}!
          </h2>

          <p className="mt-3 leading-7 text-white/80">
            Manage your orders, menu, and account from one place. Everything
            PizzaHub has to offer is just a click away.
          </p>

          <Link
            href={content.action.href}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#B92D24] transition hover:bg-[#FFF1E2]"
          >
            {content.action.name}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Pizza className="absolute -bottom-10 -right-8 h-64 w-64 text-white/10" />
      </div>

      {/* QUICK ACCESS */}
      <div className="mt-10">
        <h2 className="text-xl font-bold text-[#242424]">Quick Access</h2>

        <p className="mt-1 text-sm text-[#77716C]">
          Quickly access your important sections.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((link) => {
            const Icon = link.icon;

            return (
              <Link
                key={link.name}
                href={link.href}
                className="group rounded-2xl border border-[#E9DDCA] bg-white p-6 transition hover:-translate-y-1 hover:border-[#B92D24] hover:shadow-lg"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${link.tint}`}
                >
                  <Icon className="h-6 w-6" />
                </div>

                <h3 className="mt-5 font-bold text-[#242424]">{link.name}</h3>

                <p className="mt-2 text-sm leading-6 text-[#77716C]">
                  {link.description}
                </p>

                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#B92D24]">
                  Open
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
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
