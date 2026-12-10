"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

const SLANG_NORMAL = ["THWIP!", "WEB-ZIP!", "SNAP!", "SWING!", "POW!", "WHOOSH!", "SPIDEY-SENSE!"];
const SLANG_DARK = ["THWIP!", "VENOM!", "SLASH!", "SHRIEK!", "TENDRIL!", "SYMBIOTE!", "CRASH!"];

export default function SpidermanOverlay() {
  const { resolvedTheme } = useTheme();
  const isDarkRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const slangLayerRef = useRef<HTMLDivElement | null>(null);
  const cornerRefs = useRef<Record<string, SVGSVGElement | null>>({});

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
  }, [resolvedTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const slangLayer = slangLayerRef.current;
    if (!canvas || !slangLayer) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };
    let prevCorner = "tl";
    let lastSlangTime = 0;
    let lastSlangPos = { x: 0, y: 0 };
    const webBursts: { x: number; y: number; cx: number; cy: number; t: number }[] = [];
    let rafId = 0;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const getNearestCorner = (x: number, y: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const corners = [
        { id: "tl", x: 0, y: 0 },
        { id: "tr", x: w, y: 0 },
        { id: "bl", x: 0, y: h },
        { id: "br", x: w, y: h },
      ];
      return corners.reduce((best, c) =>
        Math.hypot(x - c.x, y - c.y) < Math.hypot(x - best.x, y - best.y) ? c : best
      );
    };

    const throwSlang = (x: number, y: number, isBig = false) => {
      const isDark = isDarkRef.current;
      const pool = isDark ? SLANG_DARK : SLANG_NORMAL;
      const word = pool[Math.floor(Math.random() * pool.length)];

      const el = document.createElement("div");
      el.textContent = word;
      el.className = "spidey-slang-pop";
      el.style.setProperty("--rot", `${(Math.random() * 24 - 12).toFixed(1)}deg`);
      el.style.left = `${Math.max(60, Math.min(window.innerWidth - 60, x + (Math.random() * 36 - 18)))}px`;
      el.style.top = `${Math.max(40, Math.min(window.innerHeight - 40, y - 24))}px`;

      if (isDark) {
        el.style.backgroundColor = Math.random() > 0.5 ? "#ff2a5f" : "#7c3aed";
        el.style.color = "#ffffff";
      } else {
        const bg = Math.random() > 0.5 ? "#facc15" : "#e11d48";
        el.style.backgroundColor = bg;
        el.style.color = bg === "#facc15" ? "#0f172a" : "#ffffff";
      }
      if (isBig) el.style.fontSize = "2rem";

      slangLayer.appendChild(el);
      setTimeout(() => el.remove(), 860);
    };

    const draw = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const now = performance.now();
      const isDark = isDarkRef.current;

      if (mouse.active) {
        const corner = getNearestCorner(mouse.x, mouse.y);
        (["tl", "tr", "bl", "br"] as const).forEach((id) => {
          const el = cornerRefs.current[id];
          if (!el) return;
          const active = id === corner.id;
          if (active) {
            const rect = el.getBoundingClientRect();
            const deg = Math.atan2(mouse.y - (rect.top + rect.height / 2), mouse.x - (rect.left + rect.width / 2)) * (180 / Math.PI) * 0.18;
            el.style.opacity = "1";
            el.style.transform = `scale(1.16) rotate(${deg.toFixed(1)}deg)`;
          } else {
            el.style.opacity = "0.5";
            el.style.transform = "scale(0.95)";
          }
        });

        const mx = (corner.x + mouse.x) / 2;
        const my = (corner.y + mouse.y) / 2 + Math.sin(now * 0.012) * 8;

        ctx.save();
        ctx.shadowColor = isDark ? "rgba(192,132,252,0.7)" : "rgba(29,78,216,0.4)";
        ctx.shadowBlur = isDark ? 12 : 6;
        ctx.strokeStyle = isDark ? "rgba(248,250,252,0.85)" : "rgba(225,29,72,0.85)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(corner.x, corner.y);
        ctx.quadraticCurveTo(mx, my, mouse.x, mouse.y);
        ctx.stroke();
        ctx.restore();

        // Spider reticle
        ctx.save();
        ctx.translate(mouse.x, mouse.y);
        ctx.strokeStyle = isDark ? "#ff2a5f" : "#0f172a";
        ctx.fillStyle = isDark ? "#38bdf8" : "#e11d48";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (let i = webBursts.length - 1; i >= 0; i--) {
        const b = webBursts[i];
        const age = (now - b.t) / 450;
        if (age >= 1) { webBursts.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = 1 - age;
        ctx.strokeStyle = isDark ? "#f8fafc" : "#e11d48";
        ctx.lineWidth = 3 * (1 - age * 0.5);
        ctx.beginPath();
        ctx.moveTo(b.cx, b.cy);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(b.x, b.y, 10 + age * 32, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;

      const corner = getNearestCorner(e.clientX, e.clientY);
      const now = performance.now();
      const moved = Math.hypot(e.clientX - lastSlangPos.x, e.clientY - lastSlangPos.y);

      if (corner.id !== prevCorner || (now - lastSlangTime > 320 && moved > 75)) {
        prevCorner = corner.id;
        throwSlang(e.clientX, e.clientY);
        lastSlangTime = now;
        lastSlangPos = { x: e.clientX, y: e.clientY };
      }
    };

    const onDown = (e: MouseEvent) => {
      const corner = getNearestCorner(e.clientX, e.clientY);
      webBursts.push({ x: e.clientX, y: e.clientY, cx: corner.x, cy: corner.y, t: performance.now() });
      throwSlang(e.clientX, e.clientY, true);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mousedown", onDown);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
    };
  }, []);

  const corners = [
    { id: "tl", pos: "top-1.5 left-1.5" },
    { id: "tr", pos: "top-1.5 right-1.5" },
    { id: "bl", pos: "bottom-1.5 left-1.5" },
    { id: "br", pos: "bottom-1.5 right-1.5" },
  ];

  return (
    <>
      {corners.map((c) => (
        <svg
          key={c.id}
          ref={(el) => { cornerRefs.current[c.id] = el; }}
          className={`fixed ${c.pos} w-[68px] h-[68px] pointer-events-none z-[9997] transition-all duration-200 opacity-50`}
          viewBox="0 0 64 64"
          fill="none"
        >
          <path d="M32 32 L4 4 M32 32 L60 4 M32 32 L4 60 M32 32 L60 60" stroke="currentColor" strokeWidth="1.4" opacity="0.4" />
          <ellipse cx="32" cy="44" rx="11" ry="12" className="fill-[#1d4ed8] dark:fill-[#ff2a5f] transition-colors" stroke="#0f172a" strokeWidth="2" />
          <path d="M26 36 Q32 42 38 36 L36 52 L28 52 Z" className="fill-[#e11d48] dark:fill-[#0f172a] transition-colors" />
          <ellipse cx="32" cy="24" rx="13" ry="15" className="fill-[#e11d48] dark:fill-[#0f172a] transition-colors" stroke="#0f172a" strokeWidth="2.2" />
          <path d="M22 21 Q27 18 30 25 Q25 28 22 21 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
          <path d="M42 21 Q37 18 34 25 Q39 28 42 21 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
        </svg>
      ))}
      <canvas ref={canvasRef} className="fixed inset-0 w-screen h-screen pointer-events-none z-[9998]" />
      <div ref={slangLayerRef} className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden" />
    </>
  );
}
