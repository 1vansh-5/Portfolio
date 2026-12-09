export type Highlight = {
  id: string; title: string; badge: string; image: string; imageWidth: number; imageHeight: number;
  imageFit?: "cover" | "contain"; cardWidth?: number; link?: string;
};
export const highlightsData: Highlight[] = [
  { id: "iit-guwahati-ma-2026", title: "Top 10% in the Mergers & Acquisitions Case Competition", badge: "IIT Guwahati · 2026", image: "/achievement-placeholder.svg", imageWidth: 1200, imageHeight: 675, imageFit: "contain", link: "https://certificate.givemycertificate.com/c/424305b1-199b-434c-a696-16c386779f67" },
  { id: "hackerrank-orchestrate-2026", title: "Ranked 735 of 4,096 participants, placing in the top 18%", badge: "HackerRank · Nov 2026", image: "/achievement-placeholder.svg", imageWidth: 1200, imageHeight: 675, imageFit: "contain", link: "https://lnkd.in/p/dzuWdNHb" },
  { id: "quizoff-ai-2026", title: "Participated in QuizOff 2026, an AI quiz organized by CampusCrew", badge: "QuizOff · Jul 2026", image: "/achievement-placeholder.svg", imageWidth: 1200, imageHeight: 675, imageFit: "contain" },,
  { id: "iit-bhubaneswar-agentic-ai-2026", title: "Top 10 in the finals of the Agentic AI Hackathon", badge: "IIT Bhubaneswar · 2026", image: "/achievement-placeholder.svg", imageWidth: 1200, imageHeight: 675, imageFit: "contain", link: "https://lnkd.in/p/dxqG2nNR" },
];