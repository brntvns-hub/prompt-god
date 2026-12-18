import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import translatorInstructions from "./translator-instructions.md?raw";
import type { Project, Thought } from "./store";

const MODEL = "claude-opus-5-5";
// Server-side fallback: if a request is declined by a safety classifier,
// the API retries it on a suitable fallback model within the same call.
const FALLBACK_BETA = "server-side-fallback-2026-07-01";

function client(apiKey: string) {
  // The key is the user's own and stays in their browser.
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
}

const OrganizeResult = z.object({
  project_id: z
    .string()
    .describe("id of the existing project this thought belongs to, or empty string for a new project"),
  new_project_name: z
    .string()
    .describe("short name for a new project if project_id is empty, otherwise empty string"),
  updated_summary: z
    .string()
    .describe("the project's running summary, rewritten to include this thought (3-6 sentences)"),
  open_questions: z
    .array(z.string())
    .describe("up to 5 open questions that must be answered before building can start"),
  readiness: z
    .number()
    .describe("0-100, how ready the idea is to turn into a kickoff prompt"),
});
export type OrganizeResult = z.infer<typeof OrganizeResult>;

const ORGANIZE_SYSTEM = `You are the organizer inside "Prompt God", an idea inbox. The user throws in random, half-formed thoughts about things they want to build. Your job is to file each new thought under the right project and keep that project's notes tidy.

Rules:
- Put the thought in an existing project if it is clearly about the same idea. Otherwise start a new project with a short, plain name (2-4 words).
- Rewrite the project's summary so it captures everything known so far, in plain words. Keep the user's ideas; don't invent features.
- List the open questions that still block building (who it's for, platform, must-have features, data, etc.). Drop questions the notes now answer.
- Readiness: under 30 = a spark, 30-69 = taking shape, 70+ = enough to write a kickoff prompt.`;

export async function organizeThought(
  apiKey: string,
  thought: string,
  projects: Project[],
  thoughts: Thought[],
  forceProjectId?: string,
): Promise<OrganizeResult> {
  const projectList = projects.length
    ? projects
        .map((p) => {
          const notes = thoughts
            .filter((t) => t.projectId === p.id)
            .slice(-8)
            .map((t) => `  - ${t.text}`)
            .join("\n");
          return `<project id="${p.id}" name="${p.name}">\nSummary: ${p.summary}\nOpen questions: ${p.openQuestions.join("; ") || "none"}\nRecent notes:\n${notes}\n</project>`;
        })
        .join("\n\n")
    : "(no projects yet)";

  const response = await client(apiKey).beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: [FALLBACK_BETA],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(OrganizeResult) },
    system: ORGANIZE_SYSTEM,
    messages: [
      {
        role: "user",
        content:
          `Existing projects:\n${projectList}\n\nNew thought:\n${thought}` +
          (forceProjectId ? `\n\nThe user filed this thought under project id ${forceProjectId}; use that project_id.` : ""),
      },
    ],
  });

  if (response.stop_reason === "refusal") throw new Error("Claude declined to organize this thought.");
  if (!response.parsed_output) throw new Error("Claude's answer couldn't be read. Try again.");
  return response.parsed_output;
}

export async function buildKickoffPrompt(
  apiKey: string,
  project: Project,
  thoughts: Thought[],
  onText: (soFar: string) => void,
): Promise<string> {
  const notes = thoughts.map((t) => `- ${t.text}`).join("\n");
  const request = `I want to start building this project in Claude Code. Turn my notes into a kickoff prompt I can paste as the very first message in a new, empty repository. The prompt should ask Claude Code to propose a plan and a minimal first version before writing lots of code.

Project: ${project.name}
Summary: ${project.summary}
Still open: ${project.openQuestions.join("; ") || "nothing listed"}

My raw notes:
${notes}`;

  const stream = client(apiKey).beta.messages.stream({
    model: MODEL,
    max_tokens: 64000,
    betas: [FALLBACK_BETA],
    fallbacks: "default",
    output_config: { effort: "high" },
    system: translatorInstructions,
    messages: [{ role: "user", content: request }],
  });

  let text = "";
  stream.on("text", (delta) => {
    text += delta;
    onText(text);
  });
  const final = await stream.finalMessage();
  if (final.stop_reason === "refusal") throw new Error("Claude declined to write this prompt.");
  return text;
}
