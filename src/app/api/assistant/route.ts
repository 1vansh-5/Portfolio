import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatMessage = { role: "user" | "assistant"; content: string };

const PROFILE_CONTEXT = `
You are the portfolio assistant for Vansh Mani Tiwari. Answer only questions about Vansh, his education, skills, projects, achievements, open-source work, and contact details. Be concise, friendly, and accurate. Never invent employment, internships, awards, metrics, dates, project capabilities, or links. If information is not in this context, say you do not have that detail and point visitors to LinkedIn or email.

PROFILE
- B.Tech Computer Science and Engineering student at Sarala Birla University; expected graduation 2030.
- Interested in AI systems, agentic AI, backend development, cybersecurity, and open source.
- Programming: Python, C, C++, JavaScript, Kotlin. Web: HTML and CSS.
- Tools and technologies used in projects: FastAPI, REST APIs, SQLite, PostgreSQL, Git, GitHub, Uvicorn, PyTorch, Hugging Face Transformers, Pillow, local Ollama.
- Open-source: OSS member and contributor. Has worked on GitHub codebases and pull requests. Do not claim formal employment or GSoC selection.
PROJECTS
1. SentinelOps SOC 2.0: Python/FastAPI security operations prototype for synthetic attack generation, alert ingestion, investigation, evidence collection, SQLite assessment traces, bounded tool allowlisting, and simulation-only response recommendations. Repo: https://github.com/1vansh-5/SentinelOpsSOC-1
2. AgriVision AI: crop disease detection web application using HTML, CSS, JavaScript, FastAPI, PyTorch, Hugging Face Transformers, and Pillow. Reported experimental model accuracy is 50.4%; explicitly state this is experimental and not production-grade diagnosis. Repo: https://github.com/1vansh-5/AgriVisionAi
EDUCATION
- Sarala Birla University, B.Tech CSE, expected 2030.
- S P I College, Garhwa, Class XII, 64.4%, 2025.
- Shanti Niwas High School, Garhwa, Class X, 88.6%, 2023.
ACHIEVEMENTS
- Top 10% in IIT Guwahati Finance and Economics Club Mergers & Acquisitions Case Competition 2026.
- HackerRank Orchestrate November 2026: rank 735 of 4,096, top 18%.
- QuizOff 2026 AI quiz participant, organized by CampusCrew and hosted on Unstop.
CONTACT
- GitHub: https://github.com/1vansh-5
- LinkedIn: https://www.linkedin.com/in/vansh-mani-tiwari
- Email: vanshmanitiwari3@gmail.com
`;

function fallbackAnswer(question: string) {
  const q = question.toLowerCase();
  if (/sentinel|soc|security|cyber|incident|siem/.test(q)) return "SentinelOps SOC 2.0 is a Python and FastAPI security operations prototype. It brings together synthetic attack generation, alert ingestion, investigation, evidence collection, and SQLite-backed assessment traces. Its response actions are simulations, not production firewall changes. Explore the code: https://github.com/1vansh-5/SentinelOpsSOC-1";
  if (/agri|plant|crop|disease|50\.4|accuracy/.test(q)) return "AgriVision AI is a crop disease detection web application built with FastAPI, PyTorch, Hugging Face Transformers, and a web frontend. Its reported experimental model accuracy is 50.4%, so it should not be treated as a production-grade diagnosis. Repository: https://github.com/1vansh-5/AgriVisionAi";
  if (/skill|stack|technolog|program|language/.test(q)) return "Vansh works with Python, C, C++, JavaScript, Kotlin, HTML, and CSS. Project technologies include FastAPI, REST APIs, SQLite, PostgreSQL, Git, GitHub, Uvicorn, PyTorch, Hugging Face Transformers, Pillow, and local Ollama.";
  if (/education|college|university|degree|study|student/.test(q)) return "Vansh is pursuing a B.Tech in Computer Science and Engineering at Sarala Birla University, with expected graduation in 2030. He completed Class XII at S P I College, Garhwa (64.4%, 2025) and Class X at Shanti Niwas High School, Garhwa (88.6%, 2023).";
  if (/achievement|rank|hackerrank|iit|quizoff|certificate/.test(q)) return "His listed achievements include a top-10% result in IIT Guwahati's Mergers & Acquisitions Case Competition 2026, rank 735 of 4,096 (top 18%) in HackerRank Orchestrate November 2026, and participation in QuizOff 2026.";
  if (/open.?source|contribut|github|pull request|pr/.test(q)) return "Vansh is an OSS member and open-source contributor. He explores codebases, works on debugging and code quality, and uses Git and GitHub collaboration workflows. See his public work at https://github.com/1vansh-5.";
  if (/contact|email|linkedin|hire|connect|reach/.test(q)) return "You can reach Vansh at vanshmanitiwari3@gmail.com, connect on LinkedIn at https://www.linkedin.com/in/vansh-mani-tiwari, or explore GitHub at https://github.com/1vansh-5.";
  if (/who are you|about vansh|introduce|tell me about/.test(q)) return "I'm the portfolio assistant for Vansh Mani Tiwari, a B.Tech Computer Science and Engineering student interested in AI, backend development, cybersecurity, and open source. Ask me about his projects, skills, education, or achievements.";
  return "I can help with questions about Vansh's projects, technical skills, education, achievements, open-source contributions, and contact details. Try asking: “Tell me about SentinelOps”, “What technologies does he use?”, or “How can I contact him?”";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const history = Array.isArray(body?.history) ? body.history : [];

    if (!message) return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    if (message.length > 1200) return NextResponse.json({ error: "Please keep your message under 1,200 characters." }, { status: 413 });

    const safeHistory: ChatMessage[] = history
      .filter((item: unknown): item is ChatMessage =>
        !!item && typeof item === "object" &&
        ((item as ChatMessage).role === "user" || (item as ChatMessage).role === "assistant") &&
        typeof (item as ChatMessage).content === "string"
      )
      .slice(-8)
      .map((item) => ({ role: item.role, content: item.content.slice(0, 1200) }));

    const apiKey = process.env.OLLAMA_API_KEY;
    const model = process.env.OLLAMA_MODEL;
    if (!apiKey || !model) {
      return NextResponse.json({ reply: fallbackAnswer(message), mode: "knowledge" });
    }

    const endpoint = process.env.OLLAMA_BASE_URL || "https://ollama.com";
    const response = await fetch(`${endpoint.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        stream: false,
        messages: [
          { role: "system", content: PROFILE_CONTEXT },
          ...safeHistory,
          { role: "user", content: message },
        ],
        options: { temperature: 0.25 },
      }),
      signal: AbortSignal.timeout(25000),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json({ error: "The AI assistant is temporarily unavailable. Please try again shortly." }, { status: 502 });
    }

    const data = await response.json();
    const reply = typeof data?.message?.content === "string" ? data.message.content.trim() : "";
    if (!reply) return NextResponse.json({ error: "The assistant returned an empty response. Please try again." }, { status: 502 });
    return NextResponse.json({ reply, mode: "ollama" });
  } catch (error) {
    console.error("Portfolio assistant request failed:", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ error: "Unable to process that message right now. Please try again." }, { status: 500 });
  }
}
