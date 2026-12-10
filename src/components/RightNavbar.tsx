"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";

export function RightNavbar() {
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0.1 }
    );

    const sections = ["experience", "projects", "opensource", "skills", "blogs", "highlights"];
    sections.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const links = [
    { name: "Experience", href: "#experience" },
    { name: "Projects", href: "#projects" },
    { name: "Open Source", href: "#opensource" },
    { name: "Skills", href: "#skills" },
    { name: "Blog", href: "#blogs" },
    { name: "Highlights", href: "#highlights" },
  ];

  if (pathname !== "/") return null;

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none hidden lg:block"
      style={{ width: "calc(100vw - var(--removed-body-scroll-bar-size, 0px))" }}
    >
      <nav className="absolute top-[22vh] left-[calc(69%+32px)] pointer-events-auto flex flex-col gap-4 mt-2">
        <h3 className="text-[10px] font-bold tracking-[0.2em] text-zinc-400 dark:text-zinc-600 uppercase mb-1">
          Index
        </h3>
        {links.map((link) => {
          const isActive = activeSection === link.href.slice(1);
          return (
            <Link
              key={link.name}
              href={link.href}
              className={`text-[12px] font-medium tracking-[0.05em] transition-all duration-300 ease-out flex items-center gap-3 ${
                isActive
                  ? "text-[#e11d48] dark:text-[#ff2a5f]"
                  : "text-zinc-400 dark:text-zinc-600 hover:text-zinc-600 dark:hover:text-zinc-400"
              }`}
            >
              <span
                className={`h-[1px] transition-all duration-300 ease-out ${
                  isActive ? "w-3 bg-[#e11d48] dark:bg-[#ff2a5f]" : "w-0 bg-transparent"
                }`}
              />
              {link.name}
            </Link>
          );
        })}

        <div className="pt-3 mt-1 border-t border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col gap-1.5">
          <h3 className="text-[10px] font-bold tracking-[0.2em] text-zinc-400 dark:text-zinc-600 uppercase mb-0.5">
            Theme
          </h3>
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`text-left text-[11px] font-semibold px-2.5 py-1 rounded-md border transition-colors ${
              mounted && resolvedTheme === "light"
                ? "bg-[#e11d48] text-white border-[#e11d48]"
                : "border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
            }`}
          >
            🕷️ Normal
          </button>
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`text-left text-[11px] font-semibold px-2.5 py-1 rounded-md border transition-colors ${
              mounted && resolvedTheme === "dark"
                ? "bg-[#ff2a5f] text-white border-[#ff2a5f]"
                : "border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
            }`}
          >
            🕸️ Symbiote Dark
          </button>
        </div>
      </nav>
    </div>
  );
}
