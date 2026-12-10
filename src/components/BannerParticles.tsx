"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

const LEAF_PALETTES = {
  normal: [
    "rgba(255,255,255,0.78)",
    "rgba(254,202,202,0.82)",
    "rgba(250,204,21,0.75)",
    "rgba(147,197,253,0.78)",
    "rgba(244,63,94,0.80)",
  ],
  dark: [
    "rgba(255,42,95,0.85)",
    "rgba(56,189,248,0.80)",
    "rgba(192,132,252,0.75)",
    "rgba(226,232,240,0.55)",
    "rgba(244,114,182,0.70)",
  ],
};

export function BannerParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef(false);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
  }, [resolvedTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.parentElement) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let bw = 0;
    let bh = 0;
    let rafId = 0;

    const resize = () => {
      if (!canvas.parentElement) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      bw = rect.width;
      bh = rect.height;
      canvas.width = bw * dpr;
      canvas.height = bh * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const leaves = Array.from({ length: 22 }, (_, i) => ({
      x: Math.random() * (bw || 640),
      y: Math.random() * (bh || 180),
      size: 5 + Math.random() * 6,
      vx: 0.9 + Math.random() * 1.35,
      vy: -0.15 + Math.random() * 0.4,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.04,
      phase: Math.random() * Math.PI * 2,
      idx: i % 5,
      depth: 0.6 + Math.random() * 0.4,
    }));

    const gusts = Array.from({ length: 4 }, (_, i) => ({
      x: Math.random() * (bw || 640),
      y: 22 + i * 34,
      len: 80 + Math.random() * 80,
      speed: 1.8 + Math.random() * 1.2,
      amp: 4 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2,
    }));

    const render = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, bw, bh);
        const now = performance.now() * 0.001;
        const isDark = isDarkRef.current;
        const pal = isDark ? LEAF_PALETTES.dark : LEAF_PALETTES.normal;
        const gust = Math.sin(now * 0.85) * 0.45 + 1.0;

        for (const g of gusts) {
          g.x += g.speed * gust;
          if (g.x - g.len > bw + 20) {
            g.x = -g.len - Math.random() * 50;
            g.y = 18 + Math.random() * Math.max(40, bh - 36);
          }
          const grad = ctx.createLinearGradient(g.x - g.len, g.y, g.x, g.y);
          grad.addColorStop(0, "rgba(255,255,255,0)");
          grad.addColorStop(0.5, isDark ? "rgba(56,189,248,0.22)" : "rgba(255,255,255,0.22)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          for (let px = 0; px <= g.len; px += 12) {
            const sx = g.x - g.len + px;
            const sy = g.y + Math.sin(now * 2.2 + g.phase + px * 0.05) * g.amp;
            if (px === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        }

        for (const lf of leaves) {
          lf.x += lf.vx * gust * lf.depth;
          lf.y += (lf.vy + Math.sin(now * 1.8 + lf.phase) * 0.26) * lf.depth;
          lf.rot += lf.rotSpeed;
          lf.phase += 0.05;
          if (lf.x > bw + 20) {
            lf.x = -20;
            lf.y = Math.random() * bh;
          }
          if (lf.y < -15) lf.y = bh + 10;
          if (lf.y > bh + 15) lf.y = -10;

          ctx.save();
          ctx.translate(lf.x, lf.y);
          ctx.rotate(lf.rot);
          ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(lf.phase)));
          ctx.fillStyle = pal[lf.idx];
          const sz = lf.size * lf.depth;
          ctx.beginPath();
          ctx.moveTo(-sz, 0);
          ctx.quadraticCurveTo(0, -sz * 0.72, sz, 0);
          ctx.quadraticCurveTo(0, sz * 0.72, -sz, 0);
          ctx.fill();
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}

export default BannerParticles;
