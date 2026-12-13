"use client";

import React, { useState } from "react";
import {
  Users,
  Search,
  BookOpen,
  MessageSquare,
  CalendarCheck,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Menu,
  X,
  Star,
  GraduationCap,
  CheckCircle2,
  Globe, // ← Facebook er bodole
  Share2, // ← Github er bodole
  MessageCircle, // ← Linkedin er bodole
  Mail,
  TrendingUp,
  Clock,
} from "lucide-react";
import AllGroups from "./components/AllGroups";
import Banner from "./components/home/Banner";
import MenuCard from "./components/home/MenuCard";
import CategoryCards from "./components/home/CategoryCard";
import FavoritePizzas from "./components/home/FavoritePizzas";
import WhyChoose from "./components/home/WhyChoose";
import Testimonials from "./components/home/Testimonials";

/* ----------------------------- DATA ----------------------------- */

const navLinks = [
  { name: "Home", href: "#home" },
  { name: "Features", href: "#features" },
  { name: "Groups", href: "#groups" },
  { name: "How it works", href: "#how" },
];

const stats = [
  { label: "Active Students", value: "12,500+" },
  { label: "Study Groups", value: "850+" },
  { label: "Subjects", value: "40+" },
  { label: "Avg. Rating", value: "4.9/5" },
];

const features = [
  {
    icon: Users,
    title: "Join Any Group",
    desc: "Find and join study groups by interest, subject or university — completely free.",
    color: "from-indigo-500 to-blue-600",
  },
  {
    icon: MessageSquare,
    title: "Real-time Discussion",
    desc: "Chat live with group members, clear doubts and share notes in one place.",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: CalendarCheck,
    title: "Scheduled Sessions",
    desc: "Schedule group study sessions, quizzes and exam prep in a few clicks.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: BookOpen,
    title: "Shared Resources",
    desc: "Share notes, PDFs and past-year questions with the whole group.",
    color: "from-orange-500 to-amber-600",
  },
  {
    icon: ShieldCheck,
    title: "Safe & Moderated",
    desc: "Verified moderators keep every group spam-free and friendly.",
    color: "from-rose-500 to-pink-600",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    desc: "Track your study streak, completed sessions and progress on the dashboard.",
    color: "from-cyan-500 to-sky-600",
  },
];

const steps = [
  {
    step: "01",
    title: "Create Your Account",
    desc: "Create a free account with your email — it takes 30 seconds.",
  },
  {
    step: "02",
    title: "Find Your Group",
    desc: "Search by subject or university and find your perfect group.",
  },
  {
    step: "03",
    title: "Start Learning",
    desc: "Join with one click and start learning right away.",
  },
];

const groups = [
  {
    name: "CSE 3rd Year — Data Structures",
    subject: "Computer Science",
    members: 248,
    tags: ["DSA", "Weekly Quiz"],
    gradient: "from-indigo-500 to-blue-600",
    online: 34,
  },
  {
    name: "HSC Physics Crash Course",
    subject: "Physics",
    members: 512,
    tags: ["HSC", "MCQ Practice"],
    gradient: "from-emerald-500 to-teal-600",
    online: 76,
  },
  {
    name: "IELTS Band 8 Preparation",
    subject: "English",
    members: 189,
    tags: ["IELTS", "Speaking"],
    gradient: "from-orange-500 to-amber-600",
  },
  {
    name: "Medical Admission Biology",
    subject: "Biology",
    members: 634,
    tags: ["Medical", "Daily Test"],
    gradient: "from-rose-500 to-pink-600",
    online: 91,
  },
  {
    name: "UI/UX Design Beginners",
    subject: "Design",
    members: 157,
    tags: ["Figma", "Portfolio"],
    gradient: "from-violet-500 to-purple-600",
    online: 22,
  },
  {
    name: "Math Olympiad Squad",
    subject: "Mathematics",
    members: 321,
    tags: ["Olympiad", "Problem Solving"],
    gradient: "from-cyan-500 to-sky-600",
    online: 48,
  },
];

const testimonials = [
  {
    name: "Nusrat Jahan",
    role: "CSE Student, BUET",
    text: "Joining a StudyCircle group made clearing my DSA doubts easy — the members are incredibly helpful!",
    initials: "NJ",
    gradient: "from-indigo-500 to-blue-600",
  },
  {
    name: "Rakib Hasan",
    role: "HSC Candidate 2025",
    text: "The weekly Physics quizzes made my prep so much stronger. The best platform for group study!",
    initials: "RH",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    name: "Tania Akter",
    role: "IELTS Aspirant",
    text: "Finding a speaking practice partner was hard — joining a group here solved everything.",
    initials: "TA",
    gradient: "from-rose-500 to-pink-600",
  },
];

/* ----------------------------- COMPONENT ----------------------------- */

const HomePage = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div id="home" className="min-h-screen bg-white text-slate-800 antialiased">
      <main>
        <Banner />
        <CategoryCards />
        <FavoritePizzas />
        <WhyChoose />
        <Testimonials />
        <MenuCard />
      </main>
    </div>
  );
};

export default HomePage;
