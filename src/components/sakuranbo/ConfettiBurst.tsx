"use client";

import { motion } from "framer-motion";

interface Particle {
  id: number;
  x: number;
  y: number;
  rotate: number;
  color: string;
  size: number;
  shape: "circle" | "pill" | "star";
}

const PARTICLES: Particle[] = [
  { id: 0, x: -120, y: -95, rotate: -45, color: "#fb7185", size: 12, shape: "circle" },
  { id: 1, x: -85, y: -130, rotate: 60, color: "#fbbf24", size: 14, shape: "star" },
  { id: 2, x: -45, y: -110, rotate: 120, color: "#38bdf8", size: 11, shape: "pill" },
  { id: 3, x: 0, y: -140, rotate: -30, color: "#34d399", size: 14, shape: "star" },
  { id: 4, x: 45, y: -115, rotate: 95, color: "#f472b6", size: 12, shape: "circle" },
  { id: 5, x: 90, y: -125, rotate: -70, color: "#a78bfa", size: 13, shape: "pill" },
  { id: 6, x: 125, y: -90, rotate: 45, color: "#fbbf24", size: 14, shape: "star" },
  { id: 7, x: -135, y: -35, rotate: 150, color: "#34d399", size: 10, shape: "pill" },
  { id: 8, x: 135, y: -30, rotate: -110, color: "#fb7185", size: 11, shape: "circle" },
  { id: 9, x: -95, y: 25, rotate: 80, color: "#38bdf8", size: 10, shape: "circle" },
  { id: 10, x: 100, y: 20, rotate: -80, color: "#f472b6", size: 12, shape: "star" },
  { id: 11, x: -30, y: -75, rotate: 40, color: "#fb923c", size: 10, shape: "pill" },
  { id: 12, x: 35, y: -70, rotate: -55, color: "#38bdf8", size: 11, shape: "circle" },
  { id: 13, x: -65, y: -60, rotate: 110, color: "#a78bfa", size: 12, shape: "star" },
];

export default function ConfettiBurst() {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden z-20"
      aria-hidden="true"
    >
      {PARTICLES.map((p) => (
        <motion.div
          key={p.id}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
          animate={{
            x: p.x,
            y: [0, p.y, p.y + 45],
            scale: [0, 1.15, 0.85],
            opacity: [1, 1, 0],
            rotate: p.rotate,
          }}
          transition={{
            duration: 1.05,
            ease: [0.2, 0.8, 0.3, 1],
          }}
          className="absolute"
        >
          {p.shape === "star" ? (
            <span
              style={{ color: p.color, fontSize: p.size + 4 }}
              className="leading-none block"
            >
              ★
            </span>
          ) : p.shape === "pill" ? (
            <span
              style={{
                backgroundColor: p.color,
                width: p.size + 4,
                height: p.size * 0.55,
              }}
              className="block rounded-full"
            />
          ) : (
            <span
              style={{
                backgroundColor: p.color,
                width: p.size,
                height: p.size,
              }}
              className="block rounded-full"
            />
          )}
        </motion.div>
      ))}
    </div>
  );
}
