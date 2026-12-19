"use client";

import { Star } from "lucide-react";

const Rating = ({ value, size = 14 }) => {
  const count = typeof value === "number" && isFinite(value) ? Math.round(Math.max(0, Math.min(5, value))) : 0;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={i < count ? "fill-primary text-primary" : "fill-none text-foreground/20"}
        />
      ))}
    </div>
  );
};

export default Rating;
