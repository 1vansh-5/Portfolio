import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatMessage = { role: "user" | "assistant"; content: string };

const KNOWLEDGE = {
  intro: "Vansh Mani Tiwari is a B.Tech Computer Science and Engineering student at Sarala Birla University (expected graduation: 2030). He is interested in AI and agentic systems, backend development, cybersecurity, and open-source software.",
  skills: "Vansh's programming languages include Python, C, C++, JavaScript, and Kotlin, with HTML and CSS for web development. Technologies used across his projects include FastAPI, REST APIs, SQLite, PostgreSQL, Git, GitHub, Uvicorn, PyTorch, Hugging Face Transformers, Pillow, and local Ollama.",
  sentinel: "SentinelOps SOC 2.0 is a Python and FastAPI security operations prototype. It brings together simulated network/security alerts, asset and vulnerability context, evidence collection, incident investigation, attack-outcome assessment, and simulated response recommendations followed by verification. It is a prototype and does not perform real production firewall changes. GitHub: https://github.com/1vansh-5/SentinelOpsSOC-1",
  agrivision: "AgriVision AI is an agricultural assistant and crop disease detection web application. It uses a web frontend with FastAPI and machine-learning components including PyTorch, Hugging Face Transformers, and Pillow to process leaf images and provide predicted disease labels and guidance. The reported experimental model accuracy is 50.4%; this is not a production-grade diagnostic system. GitHub: https://github.com/1vansh-5/AgriVisionAi",
  netcoop: "NetCoop AI is a multi-agent network fault-diagnosis and telemetry intelligence project presented for the IIT Bhubaneswar Agentic AI Hackathon finals. Specialist agents independently analyze network performance, infrastructure/device health, and connectivity. Their structured findings are validated and correlated to rank possible root causes, show supporting evidence and alternatives, estimate confidence, and recommend next steps. The project includes MCP diagnostic tools, a browser dashboard with an illustrative 3D campus view, and optional Groq/Gemini integrations. Its bundled telemetry is simulated, it does not monitor real network equipment, and recommendations require human review; it does not execute repairs. GitHub: https://github.com/1vansh-5/NetCoop-AI Live demo: https://netcoop-ai-35th.onrender.com/netcoop.html",
  achievements: "Vansh's listed achievements include placing in the top 10 in the finals of the Agentic AI Hackathon at IIT Bhubaneswar (LinkedIn post: https://lnkd.in/p/dxqG2nNR), a top-10% result in IIT Guwahati's Mergers & Acquisitions Case Competition 2026, rank 735 of 4,096 (top 18%) in HackerRank Orchestrate November 2026, and participation in QuizOff 2026.",
  education: "Vansh is pursuing a B.Tech in Computer Science and Engineering at Sarala Birla University, with expected graduation in 2030. He completed Class XII at S P I College, Garhwa (64.4%, 2025) and Class X at Shanti Niwas High School, Garhwa (88.6%, 2023).",
  contact: "You can reach Vansh at vanshmanitiwari3@gmail.com, connect on LinkedIn at https://www.linkedin.com/in/vansh-mani-tiwari, or explore GitHub at https://github.com/1vansh-5.",
};

function answerFromKnowledge(question: string): string {
  const q = question.toLowerCase();
  if (/net.?coop|network fault|network diagnosis|campus network|iit bhubaneswar project/.test(q)) return KNOWLEDGE.netcoop;
  if (/sentinel|soc|security|cyber|incident|siem/.test(q)) return KNOWLEDGE.sentinel;
  if (/agri|plant|crop|disease|leaf|50\.4|accuracy/.test(q)) return KNOWLEDGE.agrivision;
  if (/achievement|rank|hackathon|finalist|iit|hackerrank|quizoff|certificate|top.?10/.test(q)) return KNOWLEDGE.achievements;
  if (/skill|stack|technolog|program|language|framework/.test(q)) return KNOWLEDGE.skills;
  if (/education|college|university|degree|study|student/.test(q)) return KNOWLEDGE.education;
  if (/contact|email|linkedin|hire|connect|reach/.test(q)) return KNOWLEDGE.contact;
  if (/project|built|build|portfolio|work|github/.test(q)) return `Vansh's featured projects are:\n\n1. SentinelOps SOC 2.0: security operations investigation and response prototype.\n2. AgriVision AI: crop disease detection application (experimental model accuracy 50.4%).\n3. NetCoop AI: multi-agent network fault diagnosis system presented at the IIT Bhubaneswar Agentic AI Hackathon finals.\n\nAsk me about any project for its architecture, features, limitations, and links.\n\nGitHub: https://github.com/1vansh-5`;
  if (/who are you|about vansh|introduce|tell me about/.test(q)) return KNOWLEDGE.intro + "\n\n" + KNOWLEDGE.skills + "\n\nFeatured projects: SentinelOps SOC 2.0, AgriVision AI, and NetCoop AI.";
  return "I can answer using the portfolio's built-in knowledge about Vansh's three projects (SentinelOps SOC 2.0, AgriVision AI, and NetCoop AI), skills, education, achievements, open-source work, and contact details. Try asking: “Explain NetCoop AI”, “What did he achieve at IIT Bhubaneswar?”, or “Compare his three projects.”";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (!message) return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    if (message.length > 1200) return NextResponse.json({ error: "Please keep your message under 1,200 characters." }, { status: 413 });
    const history: ChatMessage[] = Array.isArray(body?.history)
      ? body.history.filter((item: unknown): item is ChatMessage => !!item && typeof item === "object" && ((item as ChatMessage).role === "user" || (item as ChatMessage).role === "assistant") && typeof (item as ChatMessage).content === "string").slice(-8).map((item: ChatMessage) => ({ role: item.role, content: item.content.slice(0, 1200) }))
      : [];
    const reply = answerFromKnowledge(message);
    return NextResponse.json({ reply, mode: "knowledge", history_messages_received: history.length });
  } catch {
    return NextResponse.json({ error: "Unable to process that message right now. Please try again." }, { status: 500 });
  }
}
