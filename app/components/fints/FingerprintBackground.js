"use client";

import { motion } from "framer-motion";

/* ── ring definitions: rx, ry, rotation (deg) ─────────────────── */
const RINGS = [
  { rx: 26,  ry: 20,  rot: 0  },
  { rx: 54,  ry: 42,  rot: 4  },
  { rx: 84,  ry: 65,  rot: 7  },
  { rx: 116, ry: 90,  rot: 10 },
  { rx: 150, ry: 117, rot: 12 },
  { rx: 186, ry: 145, rot: 14 },
  { rx: 225, ry: 175, rot: 15 },
  { rx: 266, ry: 207, rot: 16 },
  { rx: 309, ry: 241, rot: 17 },
  { rx: 355, ry: 277, rot: 17 },
  { rx: 403, ry: 315, rot: 18 },
  { rx: 453, ry: 354, rot: 18 },
  { rx: 505, ry: 395, rot: 18 },
  { rx: 559, ry: 438, rot: 19 },
];

/* ── place evenly-spaced dots around an ellipse ───────────────── */
function ringDots(cx, cy, rx, ry, rotDeg, spacing = 18) {
  const approxCirc = Math.PI * Math.sqrt(2 * (rx * rx + ry * ry));
  const n = Math.max(6, Math.round(approxCirc / spacing));
  const rotRad = (rotDeg * Math.PI) / 180;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const θ = (i / n) * 2 * Math.PI;
    const px = rx * Math.cos(θ);
    const py = ry * Math.sin(θ);
    pts.push({
      x: cx + px * Math.cos(rotRad) - py * Math.sin(rotRad),
      y: cy + px * Math.sin(rotRad) + py * Math.cos(rotRad),
    });
  }
  return pts;
}

const ALL_RINGS = RINGS.map((r) => ({
  ...r,
  dots: ringDots(500, 500, r.rx, r.ry, r.rot),
}));

/* ── component ────────────────────────────────────────────────── */
export const FingerprintBackground = () => (
  <div className="pointer-events-none fixed inset-0 overflow-hidden">

    {/* fingerprint SVG — dotted ridges, upper-right, radial fade */}
    <svg
      viewBox="0 0 1000 1000"
      xmlns="http://www.w3.org/2000/svg"
      className="absolute -right-[14%] -top-[20%] h-[88vh] w-auto max-w-none"
      style={{
        maskImage:
          "radial-gradient(ellipse 56% 56% at 56% 44%, black 5%, transparent 72%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 56% 56% at 56% 44%, black 5%, transparent 72%)",
      }}
    >
      {ALL_RINGS.map((ring, i) => (
        <motion.g
          key={i}
          initial={{ opacity: 0.05 }}
          animate={{ opacity: [0.05, 0.22, 0.05] }}
          transition={{
            duration: 5,
            delay: i * 0.28,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {ring.dots.map((d, j) => (
            <circle
              key={j}
              cx={d.x}
              cy={d.y}
              r={1.6}
              fill="hsl(var(--foreground))"
            />
          ))}
        </motion.g>
      ))}
    </svg>

    {/* warm primary glow behind the fingerprint */}
    <motion.div
      className="absolute right-[2%] top-[2%] size-[42vw] max-w-[640px] rounded-full"
      style={{
        background: "radial-gradient(circle, hsl(var(--primary) / 0.08), transparent 65%)",
        filter: "blur(90px)",
      }}
      animate={{ scale: [1, 1.06, 1], opacity: [0.8, 1, 0.8] }}
      transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
    />

    {/* cool blue haze — left mid-page */}
    <motion.div
      className="absolute left-[-8%] top-[35%] size-[36vw] max-w-[520px] rounded-full"
      style={{
        background: "radial-gradient(circle, hsl(220 55% 65% / 0.045), transparent 65%)",
        filter: "blur(90px)",
      }}
      animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
      transition={{ duration: 22, repeat: Infinity, ease: "easeInOut", delay: 3 }}
    />

    {/* bottom primary accent */}
    <motion.div
      className="absolute -bottom-24 left-[20%] size-[36vw] max-w-[500px] rounded-full"
      style={{
        background: "radial-gradient(circle, hsl(var(--primary) / 0.055), transparent 65%)",
        filter: "blur(90px)",
      }}
      animate={{ x: [0, -20, 0], y: [0, -15, 0] }}
      transition={{ duration: 26, repeat: Infinity, ease: "easeInOut", delay: 6 }}
    />

  </div>
);
