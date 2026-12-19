"use client";

import { motion } from "framer-motion";

const RED = "#D72D43"; // kept as concrete value for framer-motion color animation

const nodes = [
  { id: "co", x: 160, y: 36, label: "Company" },
  { id: "h1", x: 75, y: 128, label: "Holding" },
  { id: "h2", x: 245, y: 128, label: "Holding" },
  { id: "p1", x: 75, y: 218, label: "PEP", risk: true },
  { id: "p2", x: 245, y: 218, label: "Director" },
];
const links = [
  ["co", "h1"],
  ["co", "h2"],
  ["h1", "p1"],
  ["h2", "p2"],
];

export const KycScene = ({ loop }) => {
  const get = (id) => nodes.find((n) => n.id === id);
  return (
    <svg viewBox="0 0 320 260" className="mx-auto h-full w-full max-w-md">
      {links.map(([a, b], i) => {
        const A = get(a);
        const B = get(b);
        return (
          <motion.line
            key={a + b}
            x1={A.x} y1={A.y} x2={B.x} y2={B.y}
            stroke={b === "p1" ? RED : "rgba(255,255,255,0.18)"}
            strokeWidth="1.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.3 + i * 0.35, duration: 0.6 }}
          />
        );
      })}

      {nodes.map((n, i) => (
        <motion.g
          key={n.id}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.3, type: "spring", stiffness: 260, damping: 18 }}
          style={{ transformOrigin: `${n.x}px ${n.y}px` }}
        >
          {n.risk && (
            <motion.circle
              cx={n.x} cy={n.y} r="16"
              fill="none" stroke={RED} strokeWidth="1.5"
              animate={{ r: [16, 34], opacity: [0.8, 0] }}
              transition={{ duration: 1.8, delay: 1.8, ...loop }}
            />
          )}
          <circle
            cx={n.x} cy={n.y} r="16"
            fill={n.risk ? "rgba(215,45,67,0.25)" : "#0D1016"}
            stroke={n.risk ? RED : "rgba(255,255,255,0.25)"}
            strokeWidth="1.5"
          />
          <circle cx={n.x} cy={n.y} r="4" fill={n.risk ? RED : "rgba(255,255,255,0.55)"} />
          <text
            x={n.x} y={n.y + 32}
            textAnchor="middle"
            className="fill-foreground/50"
            style={{ fontSize: 11 }}
          >
            {n.label}
          </text>
        </motion.g>
      ))}
    </svg>
  );
};
