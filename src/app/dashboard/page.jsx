"use client";

import React from "react";
import { GraduationCap, Users, BookOpen, ArrowRight } from "lucide-react";
import Link from "next/link";
import { authClient } from "../lib/auth-client";

const Dashboard = () => {
  const { data: session } = authClient.useSession();

  const user = session?.user;
  const role = user?.role || "student";

  const dashboardContent = {
    student: {
      title: "Welcome, Student!",
      description:
        "Explore learning groups, connect with others, and continue your learning journey.",
    },

    teacher: {
      title: "Welcome, Teacher!",
      description:
        "Create learning groups, manage your groups, and help students learn together.",
    },

    admin: {
      title: "Welcome, Admin!",
      description:
        "Manage the platform, explore groups, and oversee the StudyCircle community.",
    },
  };

  const content = dashboardContent[role] || dashboardContent.student;

  return (
    <div className="mx-auto max-w-7xl">
      {/* PAGE HEADER */}
      <div className="mb-8">
        <p className="text-sm font-medium text-indigo-600">
          StudyCircle Dashboard
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          {content.title}
        </h1>

        <p className="mt-2 max-w-2xl text-slate-500">{content.description}</p>
      </div>

      {/* WELCOME CARD */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 p-8 text-white shadow-xl shadow-indigo-500/10 sm:p-10">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <GraduationCap className="h-8 w-8" />
          </div>

          <h2 className="text-2xl font-bold sm:text-3xl">
            Hello, {user?.name || "User"}!
          </h2>

          <p className="mt-3 leading-7 text-indigo-100">
            Welcome to your personal dashboard. Manage your learning activities
            and explore everything StudyCircle has to offer.
          </p>

          <Link
            href="/groups"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
          >
            Explore Groups
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <GraduationCap className="absolute -bottom-10 -right-8 h-64 w-64 text-white/10" />
      </div>

      {/* QUICK ACCESS */}
      <div className="mt-10">
        <h2 className="text-xl font-bold text-slate-900">Quick Access</h2>

        <p className="mt-1 text-sm text-slate-500">
          Quickly access your important sections.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* MY GROUPS */}
          <Link
            href="/my-groups"
            className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users className="h-6 w-6" />
            </div>

            <h3 className="mt-5 font-bold text-slate-900">My Groups</h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              View and manage your joined groups.
            </p>

            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
              View Groups
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>

          {/* EXPLORE GROUPS */}
          <Link
            href="/groups"
            className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <BookOpen className="h-6 w-6" />
            </div>

            <h3 className="mt-5 font-bold text-slate-900">Explore Groups</h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Discover new groups and learning opportunities.
            </p>

            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
              Explore Now
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>

          {/* ROLE BASED QUICK ACCESS */}
          {role !== "student" && (
            <Link
              href="/add-group"
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <GraduationCap className="h-6 w-6" />
              </div>

              <h3 className="mt-5 font-bold text-slate-900">Add New Group</h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Create a new learning group for your community.
              </p>

              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
                Create Group
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
