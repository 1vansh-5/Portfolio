import type { ComponentType } from "react";
import { Network, Search } from "lucide-react";
import {
  SiNextdotjs,
  SiTypescript,
  SiReact,
  SiThreedotjs,
  SiPrisma,
  SiCloudflare,
  SiLangchain,
  SiNodedotjs,
  SiFramer,
  SiTailwindcss,
  SiBun,
  SiEslint,
  SiRadixui,
  SiChartdotjs,
  SiGithub,
  SiFastapi,
  SiRedis,
  SiCelery,
  SiTldraw,
  SiCss,
  SiPython,
  SiAnthropic,
  SiClaude,
  SiGooglegemini,
  SiMeta,
} from "react-icons/si";

export type TechIcon = ComponentType<{ className?: string }>;
export type TechKey =
  | "next" | "ts" | "react" | "three" | "prisma" | "cloud" | "langchain" | "langgraph" | "rag"
  | "node" | "motion" | "tailwind" | "bun" | "eslint" | "radixui" | "charts" | "github" | "fastapi"
  | "redis" | "celery" | "tldraw" | "css3" | "python" | "anthropic" | "claude" | "gemini" | "llama";

export type TechItem = TechKey | { label: string; tooltip?: string; };

export interface Project {
  slug: string;
  title: string;
  imageTitle: string;
  src: string;
  lightModeSrc?: string;
  video: string;
  description: string;
  tech: TechItem[];
  github: string;
  live: string;
  starsText?: string;
  backgroundImage?: string;
  hasPin: boolean;
}

export const iconMap: Record<TechKey, TechIcon> = {
  next: SiNextdotjs, ts: SiTypescript, react: SiReact, three: SiThreedotjs, prisma: SiPrisma,
  cloud: SiCloudflare, langchain: SiLangchain, langgraph: Network, rag: Search, node: SiNodedotjs,
  motion: SiFramer, tailwind: SiTailwindcss, bun: SiBun, eslint: SiEslint, radixui: SiRadixui,
  charts: SiChartdotjs, github: SiGithub, fastapi: SiFastapi, redis: SiRedis, celery: SiCelery,
  tldraw: SiTldraw, css3: SiCss, python: SiPython, anthropic: SiAnthropic, claude: SiClaude,
  gemini: SiGooglegemini, llama: SiMeta,
};

export const techNames: Record<TechKey, string> = {
  next: "Next.js", ts: "TypeScript", react: "React", three: "Three.js", prisma: "Prisma",
  cloud: "Cloudflare", langchain: "LangChain", langgraph: "LangGraph", rag: "RAG",
  node: "Node.js", motion: "Framer Motion", tailwind: "Tailwind CSS", bun: "Bun", eslint: "ESLint",
  radixui: "Radix UI", charts: "Charts", github: "GitHub API", fastapi: "FastAPI", redis: "Redis",
  celery: "Celery", tldraw: "tldraw", css3: "CSS3", python: "Python", anthropic: "Anthropic",
  claude: "Claude", gemini: "Gemini", llama: "LLaMA",
};

export const projectsData: Project[] = [
  {
    slug: "sentinelops-soc-2",
    title: "SentinelOps SOC 2.0",
    imageTitle: "Security Operations Dashboard",
    src: "/project-placeholder.svg",
    lightModeSrc: "/project-placeholder.svg",
    video: "",
    description:
      "A Python and FastAPI security operations prototype for synthetic attack generation, alert ingestion, incident investigation, evidence collection, and SQLite-backed assessment traces. It uses a bounded investigation workflow with tool allowlisting, API-key checks, configurable CORS, and simulation-only response recommendations.",
    tech: [
      "python",
      "fastapi",
      { label: "Cybersecurity" },
      { label: "SOC Automation" },
      { label: "Incident Response" },
      { label: "SQLite" },
    ],
    github: "https://github.com/1vansh-5/SentinelOpsSOC-1",
    live: "",
    hasPin: true,
  },
  {
    slug: "agrivision-ai",
    title: "AgriVision AI",
    imageTitle: "Crop Disease Detection",
    src: "/project-placeholder.svg",
    lightModeSrc: "/project-placeholder.svg",
    video: "",
    description:
      "A crop disease detection web application built with HTML, CSS, JavaScript, and a Python FastAPI backend. It accepts leaf images and uses a pretrained Hugging Face Vision Transformer with PyTorch and Pillow to return disease predictions, confidence scores, and label-based treatment guidance. The reported experimental model accuracy is 50.4%, so predictions are not presented as production-grade diagnoses.",
    tech: [
      "python",
      "fastapi",
      "css3",
      { label: "JavaScript" },
      { label: "PyTorch" },
      { label: "Hugging Face Transformers" },
      { label: "Computer Vision" },
    ],
    github: "https://github.com/1vansh-5/workai",
    live: "",
    hasPin: false,
  },
];
