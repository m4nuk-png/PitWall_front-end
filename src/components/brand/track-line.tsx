"use client";

import { motion } from "motion/react";

// Traçado estilizado de um circuito, desenhado com animação de "volta lançada".
const TRACADO =
  "M60 260 C 40 200, 70 140, 130 130 L 250 112 C 300 104, 320 70, 370 64 C 430 58, 470 96, 452 150 C 440 186, 400 190, 380 214 C 360 238, 390 270, 350 292 C 300 318, 230 300, 180 306 C 120 312, 80 300, 60 260 Z";

export function TrackLine({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 360" className={className} fill="none" aria-hidden>
      <path d={TRACADO} stroke="oklch(1 0 0 / 7%)" strokeWidth={18} strokeLinejoin="round" />
      <motion.path
        d={TRACADO}
        stroke="var(--primary)"
        strokeWidth={3}
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 2.4, ease: "easeInOut" }}
        style={{ filter: "drop-shadow(0 0 8px var(--primary))" }}
      />
      <motion.circle
        r={6}
        fill="white"
        initial={{ offsetDistance: "0%" }}
        animate={{ offsetDistance: "100%" }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear", delay: 2.4 }}
        style={{ offsetPath: `path("${TRACADO}")`, filter: "drop-shadow(0 0 6px white)" }}
      />
      {/* Setores */}
      {[
        { x: 250, y: 112, cor: "var(--timing-purple)", rotulo: "S1" },
        { x: 452, y: 150, cor: "var(--timing-green)", rotulo: "S2" },
        { x: 180, y: 306, cor: "var(--timing-yellow)", rotulo: "S3" },
      ].map((s, i) => (
        <motion.g
          key={s.rotulo}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 + i * 0.6 }}
        >
          <circle cx={s.x} cy={s.y} r={7} fill={s.cor} />
          <text
            x={s.x + 12}
            y={s.y - 10}
            fill={s.cor}
            fontSize={13}
            fontWeight={700}
            fontFamily="var(--font-mono)"
          >
            {s.rotulo}
          </text>
        </motion.g>
      ))}
    </svg>
  );
}
