"use client";

// ============================================================
// SHARED MOTION WRAPPER (Framer Motion)
// Doc: "Implement Framer Motion / Motion animations on suitable
// homepage sections. They must be smooth and must not hurt the
// user experience." — ei component subtle fade + slide-up dey,
// shudhu porbar por ekbar (scroll e jawa por abar animate na).
// ============================================================

import { motion } from "framer-motion";

const Reveal = ({
  children,
  delay = 0,
  y = 24,
  className = "",
  once = true,
}) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once, amount: 0.2 }}
    transition={{ duration: 0.55, delay, ease: [0.22, 0.61, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

export default Reveal;
