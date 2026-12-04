import express from "express";
import cors from "cors";
import { GoogleGenAI, Type, type Content, type FunctionDeclaration } from "@google/genai";
import { listProjectFiles, readProjectFile, writeProjectFile } from "./projectFiles.js";
import type { Message, ProjectSnapshot } from "./types.js";
import { executeTool, fileTools } from "./tools.js";

const app = express();
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true // Optional: allows cookies and auth headers
}));

const PORT = Number(process.env.PORT ?? 8787);
const PREVIEW_URL = process.env.PREVIEW_URL ?? "http://localhost:5174";
const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

let summary = "Ready to update your React project.";
const messageHistory: Message[] = [];

const SYSTEM_INSTRUCTION = `You are a coding assistant updating a React + Vite app inside project/.
Most edits should happen in project/src/App.tsx and project/src/styles.css.
Use listProjectFiles, readProjectFile, and writeProjectFile to inspect and update files inside project/.
Always write complete, valid file contents—never placeholders or partial diffs.
After making changes, respond with a short, clear summary of what you updated.`;

async function buildSnapshot(): Promise<ProjectSnapshot> {
  const files = await listProjectFiles();
  return {
    summary,
    messageHistory,
    files,
    updatedAt: new Date().toISOString(),
    previewUrl: PREVIEW_URL,
  };
}

async function runGeminiAgent(userMessage: string): Promise<string> {
  if (!apiKey) {
    return "Mock mode: GEMINI_API_KEY is not configured, so no files were changed.";
  }

  const ai = new GoogleGenAI({ apiKey });
  const files = await listProjectFiles();
  const projectContext = files
    .map((f) => `--- ${f.path} ---\n${f.content}`)
    .join("\n\n");

  const contents: Content[] = [
    ...messageHistory.slice(0, -1).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    {
      role: "user",
      parts: [
        {
          text: `Current project files:\n${projectContext}\n\nUser request:\n${userMessage}`,
        },
      ],
    },
  ];

  for (let turn = 0; turn < 100; turn++) {
    const response = await ai.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ functionDeclarations: fileTools }],
      },
    });

    const candidateContent = response.candidates?.[0]?.content;
    if (candidateContent) {
      contents.push(candidateContent);
    }

    const calls = response.functionCalls;
    if (!calls || calls.length === 0) {
      return response.text?.trim() || "Updated project files.";
    }

    const toolResponses = [];
    for (const call of calls) {
      let result: unknown;
      try {
        const args = (call.args ?? {}) as Record<string, string>;
        result = executeTool(call.name!,args);
      } catch (err: any) {
        result = { error: err?.message ?? String(err) };
      }

      toolResponses.push({
        functionResponse: {
          name: call.name!,
          response: { result },
        },
      });
    }

    contents.push({
      role: "user",
      parts: toolResponses,
    });
  }

  return "Reached maximum tool steps while updating the project.";
}

app.get("/api/project", async (_req, res) => {
  try {
    const snapshot = await buildSnapshot();
    res.json(snapshot);
  } catch (err: any) {
    res.status(500).json({ error: err?.message ?? "Failed to load project" });
  }
});

app.post("/api/messages", async (req, res) => {
  const userText = String(req.body?.message ?? req.body?.content ?? req.body?.prompt ?? "").trim();
  if (!userText) {
    return res.status(400).json({ error: "Message is required" });
  }

  messageHistory.push({
    role: "user",
    content: userText,
    createdAt: new Date().toISOString(),
  });

  try {
    summary = await runGeminiAgent(userText);

    messageHistory.push({
      role: "assistant",
      content: summary,
      createdAt: new Date().toISOString(),
    });

    const snapshot = await buildSnapshot();
    res.json(snapshot);
  } catch (err: any) {
    res.status(500).json({ error: err?.message ?? "Failed to process message" });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});