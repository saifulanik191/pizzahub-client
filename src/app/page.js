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
    desc: "Tometo interest, subject ba university onujayi study group khuje join koro — kono cost chara.",
    color: "from-indigo-500 to-blue-600",
  },
  {
    icon: MessageSquare,
    title: "Real-time Discussion",
    desc: "Group members der shathe live chat, doubt clearing ar note sharing koro ek jaygay.",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: CalendarCheck,
    title: "Scheduled Sessions",
    desc: "Group study sessions, quiz ar exam preparation er schedule set koro easily.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: BookOpen,
    title: "Shared Resources",
    desc: "Notes, PDF, previous year question — shob resource group e share koro.",
    color: "from-orange-500 to-amber-600",
  },
  {
    icon: ShieldCheck,
    title: "Safe & Moderated",
    desc: "Verified moderators ra group ke spam-free ar friendly rakhe.",
    color: "from-rose-500 to-pink-600",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    desc: "Nijer study streak, completed sessions ar performance dekho dashboard e.",
    color: "from-cyan-500 to-sky-600",
  },
];

const steps = [
  {
    step: "01",
    title: "Create Your Account",
    desc: "Email diye free account khulo — matro 30 seconds.",
  },
  {
    step: "02",
    title: "Find Your Group",
    desc: "Subject ba university diye search koro, perfect group khuje nao.",
  },
  {
    step: "03",
    title: "Start Learning",
    desc: "One click e join koro ar shathe shathe study shuru koro.",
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
    text: "StudyCircle er group e join kore amar DSA er doubt gulo khub easily clear hoyeche. Members ra khub helpful!",
    initials: "NJ",
    gradient: "from-indigo-500 to-blue-600",
  },
  {
    name: "Rakib Hasan",
    role: "HSC Candidate 2025",
    text: "Physics er weekly quiz na thakle amar prep eta eto strong hobe na. Best platform for group study!",
    initials: "RH",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    name: "Tania Akter",
    role: "IELTS Aspirant",
    text: "Speaking practice partner khuje pawya khub kothin chilo. Ekhane group e join kore shob solve hoye gese.",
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
        <MenuCard />
      </main>
    </div>
  );
};

export default HomePage;
