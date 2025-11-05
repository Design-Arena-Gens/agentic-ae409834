"use client";

import { motion } from "framer-motion";
import React from "react";

export function AnimatedBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <motion.div
        className="absolute -top-40 left-1/2 h-[60rem] w-[60rem] -translate-x-1/2 rounded-full bg-gradient-to-tr from-indigo-500/20 via-fuchsia-500/20 to-emerald-500/20 blur-3xl dark:from-indigo-400/15 dark:via-fuchsia-400/15 dark:to-emerald-400/15"
        initial={{ opacity: 0.4, scale: 0.9 }}
        animate={{ opacity: 0.7, scale: 1 }}
        transition={{ duration: 6, repeat: Infinity, repeatType: "reverse" }}
      />

      <motion.svg
        width="100%"
        height="100%"
        viewBox="0 0 1440 900"
        className="absolute inset-0 opacity-30 dark:opacity-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2 }}
      >
        <motion.path
          d="M0 450 Q 360 350 720 450 T 1440 450"
          fill="none"
          stroke="url(#grad)"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />
        <defs>
          <linearGradient id="grad" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="50%" stopColor="#a21caf" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
      </motion.svg>
    </div>
  );
}
