"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";

const SLANG_NORMAL = ["THWIP!", "WEB-ZIP!", "SNAP!", "SWING!",l.style
                      "POW!", "WHOOSH!", "SPIDEY-SENSE!"];
const SLANG_DARK = ["THWIP!", "VENOM!", "SLASH!", "SHRIEK!", "TENDRIL!", "SYMBIOTE!", "CRASH!"];

export default function SpidermanOverlay() {
  const { resolvedTheme } = useTheme();
  const router = useRouter();
  const isDarkRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const slangLayerRef = useRef<HTMLDivElement | null>(null);
  const swingerRef = useRef<HTMLDivElement | null>(null);
  const ropeRef = useRef<SVGLineElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    isDarkRef.current = resolvedTheme === "dark";
  }, [resolvedTheme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const slangLayer = slangLayerRef.current;
    const swinger = swingerRef.current;
    const rope = ropeRef.current;
    const curtain = curtainRef.current;
    if (!canvas || !slangLayer) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };
    const webBursts: { x: number; y: number; cx: number; cy: number; t: number }[] = [];
    let cursorRaf = 0;
    let isSwinging = false;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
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
      while (slangLayer.children.length >= 5) {
        slangLayer.firstElementChild?.remove();
      }
      const isDark = isDarkRef.current;
      const pool = isDark ? SLANG_DARK : SLANG_NORMAL;
      const el = document.createElement("div");
      el.className = "spidey-slang-pop";
      el.textContent = pool[Math.floor(Math.random() * pool.length)];
      el.style.setProperty("--rot", `${(Math.random() * 24 - 12).toFixed(1)}deg`);
      el.style.left = `${Math.max(90, Math.min(window.innerWidth - 90, x + (Math.random() * 36 - 18)))}px`;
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
      setTimeout(() => el.remove(), 820);
    };

    const scheduleDraw = () => {
      if (!cursorRaf) cursorRaf = requestAnimationFrame(draw);
    };

    const draw = () => {
      cursorRaf = 0;
      if (document.hidden) return;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const now = performance.now();
      const isDark = isDarkRef.current;

      if (stateActive() && mouse.active) {
        ctx.save();
        ctx.translate(mouse.x, mouse.y);
        const legCol = isDark ? "#f8fafc" : "#0f172a";
        const bodyCol = isDark ? "#ff2a5f" : "#e11d48";

        ctx.strokeStyle = legCol;
        ctx.lineWidth = 1.4;
        ctx.lineCap = "round";
        const legs = [
          [-2, -2, -7, -6, -9, -3],
          [-3, 0, -8, -1, -10, 2],
          [-3, 2, -7, 4, -8, 8],
          [-2, 3, -5, 7, -5, 10],
          [2, -2, 7, -6, 9, -3],
          [3, 0, 8, -1, 10, 2],
          [3, 2, 7, 4, 8, 8],
          [2, 3, 5, 7, 5, 10],
        ];
        for (const [x0, y0, x1, y1, x2, y2] of legs) {
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        ctx.fillStyle = bodyCol;
        ctx.strokeStyle = legCol;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 2.5, 3.5, 4.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = legCol;
        ctx.beginPath();
        ctx.arc(0, -2.5, 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-0.9, -3.2, 0.65, 0, Math.PI * 2);
        ctx.arc(0.9, -3.2, 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (let i = webBursts.length - 1; i >= 0; i--) {
        const b = webBursts[i];
        const age = (now - b.t) / 420;
        if (age >= 1) {
          webBursts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = 1 - age;
        ctx.strokeStyle = isDark ? "#f8fafc" : "#e11d48";
        ctx.lineWidth = 3 * (1 - age * 0.5);
        ctx.beginPath();
        ctx.moveTo(b.cx, b.cy);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(b.x, b.y, 10 + age * 30, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (webBursts.length > 0) scheduleDraw();
    };

    const stateActive = () => window.matchMedia("(pointer: fine)").matches;

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      scheduleDraw();
    };

    const onDown = (e: MouseEvent) => {
      const corner = getNearestCorner(e.clientX, e.clientY);
      webBursts.push({ x: e.clientX, y: e.clientY, cx: corner.x, cy: corner.y, t: performance.now() });
      throwSlang(e.clientX, e.clientY, true);
      scheduleDraw();
    };

    // Spider-Man swing transition on internal #hash or /route clicks
    const onLinkClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const link = target?.closest("a") as HTMLAnchorElement | null;
      if (!link || !swinger || !rope || !curtain || isSwinging) return;

      const href = link.getAttribute("href");
      if (!href || (!href.startsWith("#") && !href.startsWith("/"))) return;
      if (link.target === "_blank") return;

      e.preventDefault();
      isSwinging = true;

      const clickX = e.clientX || window.innerWidth / 2;
      const clickY = e.clientY || window.innerHeight / 2;
      const corner = getNearestCorner(clickX, clickY);

      rope.setAttribute("x1", String(corner.x));
      rope.setAttribute("y1", String(corner.y));
      rope.setAttribute("x2", String(corner.x));
      rope.setAttribute("y2", String(corner.y));
      rope.setAttribute("opacity", "1");

      swinger.style.transition = "none";
      swinger.style.left = `${corner.x}px`;
      swinger.style.top = `${corner.y}px`;
      swinger.style.opacity = "1";
      swinger.style.transform = "translate(-50%, -50%) scale(0.55) rotate(-18deg)";

      requestAnimationFrame(() => {
        swinger.style.transition =
          "left 0.26s cubic-bezier(0.22, 1, 0.36, 1), top 0.26s cubic-bezier(0.22, 1, 0.36, 1), transform 0.26s ease";
        swinger.style.left = `${clickX}px`;
        swinger.style.top = `${clickY}px`;
        swinger.style.transform = "translate(-50%, -50%) scale(1.15) rotate(8deg)";
        rope.setAttribute("x2", String(clickX));
        rope.setAttribute("y2", String(clickY));

        setTimeout(() => {
          throwSlang(clickX, clickY, true);
          curtain.style.opacity = "1";

          setTimeout(() => {
            if (href.startsWith("#")) {
              document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
            } else {
              router.push(href);
            }
            swinger.style.transition = "top 0.22s ease-in, opacity 0.22s ease";
            swinger.style.top = "-90px";
            swinger.style.opacity = "0";
            rope.setAttribute("opacity", "0");

            setTimeout(() => {
              curtain.style.opacity = "0";
              isSwinging = false;
            }, 220);
          }, 200);
        }, 240);
      });
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    document.addEventListener("click", onLinkClick);

    return () => {
      if (cursorRaf) cancelAnimationFrame(cursorRaf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      document.removeEventListener("click", onLinkClick);
    };
  }, [router]);

  return (
    <>
      <div
        ref={curtainRef}
        className="fixed inset-0 pointer-events-none z-[10000] opacity-0 transition-opacity duration-200 bg-[radial-gradient(circle_at_center,rgba(225,29,72,0.22)_0%,rgba(15,23,42,0.72)_100%)] dark:bg-[radial-gradient(circle_at_center,rgba(255,42,95,0.28)_0%,rgba(0,0,0,0.88)_100%)]"
      />
      <div className="fixed inset-0 pointer-events-none z-[10001] overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" fill="none">
          <line
            ref={ropeRef}
            x1="0"
            y1="0"
            x2="0"
            y2="0"
            className="stroke-[#e11d48] dark:stroke-[#ff2a5f]"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0"
          />
        </svg>
        <div ref={swingerRef} className="absolute w-20 h-20 opacity-0 -translate-x-1/2 -translate-y-1/2">
          <svg viewBox="0 0 64 64" className="w-full h-full" fill="none">
            <ellipse cx="32" cy="44" rx="11" ry="12" className="fill-[#1d4ed8] dark:fill-[#ff2a5f]" stroke="#0f172a" strokeWidth="2" />
            <path d="M26 36 Q32 42 38 36 L36 52 L28 52 Z" className="fill-[#e11d48] dark:fill-[#09090d]" />
            <ellipse cx="32" cy="24" rx="13" ry="15" className="fill-[#e11d48] dark:fill-[#09090d]" stroke="#0f172a" strokeWidth="2.2" />
            <path d="M22 21 Q27 18 30 25 Q25 28 22 21 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <path d="M42 21 Q37 18 34 25 Q39 28 42 21 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
          </svg>
        </div>
      </div>
      <canvas ref={canvasRef} className="fixed inset-0 w-screen h-screen pointer-events-none z-[9998]" />
      <div ref={slangLayerRef} className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden" />
    </>
  );
}
