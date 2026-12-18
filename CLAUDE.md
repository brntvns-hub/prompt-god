# Prompt God

Idea-inbox web app: capture thoughts, auto-organize into projects with Claude, generate kickoff prompts.

- Stack: React 19 + TypeScript + Vite. No backend; state in localStorage (`src/lib/store.ts`).
- Claude calls live only in `src/lib/claude.ts` (Anthropic TypeScript SDK, browser mode with the user's own key).
- The kickoff prompt's system prompt is `src/lib/translator-instructions.md`; edit that file to change its style.
- Check changes with `npm run build` (type-checks and bundles).
- The owner is learning prompt vocabulary: when explaining changes, briefly name the technical terms used.
