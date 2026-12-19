"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/* ---- Land mask (generated from Natural Earth, inlined so no extra file is needed) ---- */
// Generated land mask: 200 cols x 79 rows, 1.8° cells, lat 84° to -58.20000000000002°.
// Each row is [start, length, start, length, ...] runs of land cells.
const COLS = 200;
const ROWS = 79;
const STEP = 1.8;
const TOP_LAT = 84;
const LAND_RUNS = [[56,6,75,12],[50,13,65,22,88,5],[47,12,64,26,106,5,112,2,152,4],[37,2,46,2,51,1,53,4,60,29,108,2,112,1],[35,3,39,2,43,3,48,2,67,22,133,4,152,11,176,3],[31,4,47,2,69,19,130,2,148,13],[30,12,43,3,47,1,50,5,56,2,69,17,87,1,129,2,138,2,145,27,177,5],[11,5,37,6,46,3,51,11,70,16,113,4,137,3,141,48],[8,28,37,2,48,3,52,3,58,4,71,14,109,12,129,1,132,1,134,3,138,3,142,58],[0,5,9,45,59,6,70,11,108,15,127,13,141,59],[2,2,7,46,57,6,64,1,71,7,88,4,106,6,114,5,122,78],[5,1,10,40,52,1,60,2,63,1,72,5,104,7,112,87],[8,40,57,3,73,3,103,7,112,75,189,1,191,5],[10,5,16,1,22,25,57,4,103,7,116,70,189,2],[12,2,26,22,57,8,97,1,106,3,114,64,187,3],[11,1,27,24,57,9,97,1,105,1,107,1,112,64,186,4],[27,27,56,12,95,2,98,2,105,1,109,67,187,2],[29,26,56,13,95,1,98,3,102,78,187,1],[30,37,68,1,97,2,101,77,179,1],[30,1,32,30,63,1,67,3,99,79],[31,33,70,1,99,22,122,55,179,1],[31,35,99,8,108,8,118,2,121,5,129,47],[31,30,95,2,99,5,106,2,109,7,122,4,128,47,179,2],[31,30,95,7,107,2,111,5,118,2,123,4,130,42],[31,28,95,5,111,2,115,13,130,36,168,3,178,1],[32,25,95,5,108,1,112,1,115,12,130,36,169,3,177,1],[32,26,100,6,116,1,118,1,120,47,170,2,176,2],[33,24,96,10,120,47,170,1,173,3],[35,21,95,13,119,48,172,1],[35,1,37,18,95,15,111,57],[36,1,38,9,54,1,94,33,128,40],[36,2,39,7,54,1,93,26,120,7,129,38],[39,7,92,27,121,8,133,33],[41,5,91,29,121,11,138,27,167,1],[41,5,55,2,91,29,122,11,139,10,151,12],[13,1,41,5,50,1,57,2,91,30,122,10,140,8,152,7],[42,5,48,3,59,2,63,1,91,30,123,8,141,6,152,7,167,1],[45,6,91,31,124,5,141,5,152,8,167,1],[49,5,90,33,124,4,141,3,154,7,167,1],[51,3,91,34,142,3,155,6],[52,1,59,1,61,1,92,32,126,2,142,2,157,3],[53,1,56,1,58,8,92,36,142,3,158,1],[57,10,93,35,144,1,155,1,168,2],[57,13,94,6,103,24,156,1,164,2],[57,15,105,21,154,1,156,1,163,2],[56,16,105,20,155,1,157,1,162,4],[56,16,105,19,155,3,161,4],[55,20,105,18,156,2,161,4,166,2,173,2],[55,23,106,16,157,2,162,3,166,2,170,3,174,5,184,1],[55,25,107,15,158,1,166,1,176,5,184,1],[55,26,107,15,159,3,177,5],[56,25,107,15,165,1,167,1,169,1,178,2,181,1],[57,23,107,15,183,1],[57,22,107,16,173,3,179,1],[58,20,107,16,127,1,170,1,172,3,179,1],[59,19,107,15,125,3,169,7,179,2],[60,18,107,14,124,3,168,13],[61,17,107,13,125,2,167,15],[61,16,108,12,124,3,164,19],[61,15,108,12,124,3,163,21],[61,13,108,11,124,2,163,22],[61,12,108,10,163,22],[60,13,109,9,164,21],[60,12,110,7,164,21],[60,11,110,6,164,7,174,11],[60,10,110,2,113,1,164,3,168,1,175,9],[60,8,177,7,196,1],[59,9,178,5,197,1],[59,6,197,1],[59,6,180,2,196,2],[60,4,181,1,195,1],[59,5,193,2],[58,5,193,1],[58,5],[58,4],[58,4,66,2],[59,3],[],[]];

/* Accent #D72D43 · highlight #FF8794
   Land is a real dot-matrix of the Natural Earth coastline (see worldMapData.js).
   Markers and arcs use the same projection, so they sit on the right coordinates. */

const W = 1000;
const CELL = W / COLS;
const H = ROWS * CELL;

const project = (lat, lng) => [
  ((lng + 180) / 360) * W,
  ((TOP_LAT - lat) / (ROWS * STEP)) * H,
];

const HUB = { name: "Sharjah", country: "UAE", lat: 25.35, lng: 55.4 };

const CITIES = [
  { name: "London", country: "United Kingdom", lat: 51.5, lng: -0.12 },
  { name: "Frankfurt", country: "Germany", lat: 50.1, lng: 8.7 },
  { name: "New York", country: "United States", lat: 40.7, lng: -74 },
  { name: "Toronto", country: "Canada", lat: 43.7, lng: -79.4 },
  { name: "São Paulo", country: "Brazil", lat: -23.5, lng: -46.6 },
  { name: "Lagos", country: "Nigeria", lat: 6.5, lng: 3.4 },
  { name: "Johannesburg", country: "South Africa", lat: -26.2, lng: 28 },
  { name: "Nairobi", country: "Kenya", lat: -1.3, lng: 36.8 },
  { name: "Cairo", country: "Egypt", lat: 30, lng: 31.2 },
  { name: "Riyadh", country: "Saudi Arabia", lat: 24.7, lng: 46.7 },
  { name: "Karachi", country: "Pakistan", lat: 24.9, lng: 67 },
  { name: "Mumbai", country: "India", lat: 19.1, lng: 72.9 },
  { name: "Singapore", country: "Singapore", lat: 1.35, lng: 103.8 },
  { name: "Hong Kong", country: "Hong Kong", lat: 22.3, lng: 114.2 },
  { name: "Manila", country: "Philippines", lat: 14.6, lng: 121 },
  { name: "Sydney", country: "Australia", lat: -33.9, lng: 151.2 },
];

const [HX, HY] = project(HUB.lat, HUB.lng);

const places = CITIES.map((c) => {
  const [x, y] = project(c.lat, c.lng);
  const dist = Math.hypot(x - HX, y - HY);
  const cy = (HY + y) / 2 - Math.min(dist * 0.32, 95);
  return { ...c, x, y, d: `M${HX} ${HY} Q${(HX + x) / 2} ${cy} ${x} ${y}` };
});

const pct = (v, total) => `${(v / total) * 100}%`;

const WorldMap = () => {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(null);
  const [live, setLive] = useState(0);

  // land dots, drawn as one path of zero-length round-capped segments
  const dots = useMemo(() => {
    let d = "";
    LAND_RUNS.forEach((runs, r) => {
      for (let i = 0; i < runs.length; i += 2) {
        for (let k = 0; k < runs[i + 1]; k++) {
          d += `M${((runs[i] + k + 0.5) * CELL).toFixed(1)} ${((r + 0.5) * CELL).toFixed(1)}h0`;
        }
      }
    });
    return d;
  }, []);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setLive((i) => (i + 1) % places.length), 3200);
    return () => clearInterval(id);
  }, [reduce]);

  const active = hover ?? live;

  return (
    <div className="relative overflow-hidden">
      {/* On phones the map is wider than the screen and centred on the hub */}
      <div className="relative ml-[-48%] w-[150%] sm:ml-0 sm:w-full" style={{ aspectRatio: `${W} / ${H}` }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 size-full"
          style={{
            maskImage:
              "linear-gradient(to right, transparent, black 7%, black 93%, transparent), linear-gradient(to bottom, black 80%, transparent)",
            maskComposite: "intersect",
            WebkitMaskImage:
              "linear-gradient(to right, transparent, black 7%, black 93%, transparent), linear-gradient(to bottom, black 80%, transparent)",
            WebkitMaskComposite: "source-in",
          }}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="wm-dots" gradientUnits="userSpaceOnUse" cx={HX} cy={HY} r="650">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.8" />
              <stop offset="55%" stopColor="#fff" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0.12" />
            </radialGradient>
            <radialGradient id="wm-glow" gradientUnits="userSpaceOnUse" cx={HX} cy={HY} r="220">
              <stop offset="0%" stopColor="#D72D43" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#D72D43" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx={HX} cy={HY} r="220" fill="url(#wm-glow)" />

          <path d={dots} stroke="url(#wm-dots)" strokeWidth={CELL * 0.52} strokeLinecap="round" fill="none" />

          {places.map((p, i) => {
            const on = i === active;
            return (
              <g key={p.name}>
                <motion.path
                  d={p.d}
                  fill="none"
                  stroke={on ? "#FF5C72" : "#D72D43"}
                  strokeOpacity={on ? 1 : 0.38}
                  strokeWidth={on ? 1.8 : 1}
                  strokeLinecap="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, margin: "-10%" }}
                  transition={{ delay: 0.3 + i * 0.1, duration: 1.3, ease: "easeOut" }}
                  style={on ? { filter: "drop-shadow(0 0 4px rgba(215,45,67,0.9))" } : undefined}
                />
                {!reduce && (
                  <circle r="2.2" fill="#FF8794">
                    <animateMotion
                      dur={`${3.4 + (i % 4) * 0.5}s`}
                      begin={`${1.6 + i * 0.25}s`}
                      repeatCount="indefinite"
                      path={p.d}
                    />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>

        {/* hub */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: pct(HX, W), top: pct(HY, H) }}
        >
          {!reduce && (
            <>
              <span className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-[#D72D43]/60" />
              <span className="absolute left-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border border-[#D72D43]/40 [animation-delay:0.6s]" />
            </>
          )}
          <span className="relative block size-3 rounded-full bg-[#D72D43] shadow-[0_0_18px_#D72D43] ring-2 ring-white/70" />
          <span className="absolute left-5 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border border-white/10 bg-[#0D1016]/80 px-2 py-1 text-[0.65rem] font-medium text-white backdrop-blur sm:text-xs">
            Sharjah HQ
          </span>
        </div>

        {/* city markers */}
        {places.map((p, i) => {
          const on = i === active;
          const showTip = hover === i;
          return (
            <button
              key={p.name}
              type="button"
              aria-label={`${p.name}, ${p.country}`}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              onClick={() => setHover(hover === i ? null : i)}
              className="group absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full outline-none"
              style={{ left: pct(p.x, W), top: pct(p.y, H) }}
            >
              {on && !reduce && (
                <span className="absolute size-5 animate-ping rounded-full border border-[#FF8794]/70" />
              )}
              <span
                className={`block rounded-full transition-all group-focus-visible:ring-2 group-focus-visible:ring-[#FF8794] ${
                  on ? "size-2.5 bg-[#FF5C72] shadow-[0_0_12px_#D72D43]" : "size-1.5 bg-white/70"
                }`}
              />
              <AnimatePresence>
                {showTip && (
                  <motion.span
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="pointer-events-none absolute bottom-full z-20 mb-1 whitespace-nowrap rounded-lg border border-white/10 bg-[#0D1016]/95 px-2.5 py-1.5 text-left backdrop-blur"
                  >
                    <span className="block text-xs font-medium text-white">{p.name}</span>
                    <span className="block text-[0.65rem] text-white/45">{p.country}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          );
        })}
      </div>

      {/* live enrolment ticker */}
      <div className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4">
        <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-[#0D1016]/80 py-2 pl-3 pr-4 backdrop-blur-xl">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#D72D43] opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-[#D72D43]" />
          </span>
          <AnimatePresence mode="wait">
            <motion.span
              key={live}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="text-xs text-white/70"
            >
              <span className="font-medium text-white">{places[live].name}</span> just enrolled
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default WorldMap;