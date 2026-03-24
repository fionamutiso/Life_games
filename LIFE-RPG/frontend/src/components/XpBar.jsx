import React from "react";
import { motion } from "framer-motion";

export function XpBar({ level, levelXp, nextLevelXp }) {
  const progress = nextLevelXp ? Math.min(1, levelXp / nextLevelXp) : 0;
  return (
    <div className="card p-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="font-display text-lg font-bold">Level {level}</div>
        <div className="text-xs opacity-70">
          {levelXp} / {nextLevelXp} XP
        </div>
      </div>
      <div className="relative h-3 overflow-hidden rounded-full bg-white/60 dark:bg-white/10">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-blush-500 via-lilac-500 to-blush-400"
          initial={false}
          animate={{ width: `${progress * 100}%` }}
          transition={{ type: "spring", stiffness: 180, damping: 22 }}
        />
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-1/3 top-0 h-full w-1/3 bg-white/25 blur-[2px] animate-shimmer" />
        </div>
      </div>
    </div>
  );
}

