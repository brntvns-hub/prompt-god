# Prompt God

An idea inbox. Throw in random thoughts (typed or spoken), and Claude files each one
under the right project with a running summary, open questions and a readiness score.
When an idea has enough shape, one button writes a senior-dev kickoff prompt you can
paste into a fresh Claude Code session, plus a "words to learn" table.

## Run it

```bash
npm install
npm run dev
```

Open the URL it prints (usually http://localhost:5173), go to **Settings**, and paste
an Anthropic API key from https://console.anthropic.com (API keys). The key is stored
only in your browser.

Voice input uses the browser's built-in speech recognition (Chrome, Edge or Safari).

## How it's built

- React + TypeScript + Vite, no backend.
- Data is saved in the browser's localStorage. Use **Settings → Export backup** now and then.
- `src/lib/claude.ts` makes two kinds of Claude calls (model `claude-opus-5-5`):
  - **Organize**: structured output that picks or creates a project and rewrites its summary.
  - **Kickoff prompt**: streams a prompt written with the translator instructions in
    `src/lib/translator-instructions.md`.
- Both requests turn on the API's server-side refusal fallback (`fallbacks: "default"`).

## Ideas for next steps

- Host it (e.g. Vercel) with a small server route so the API key isn't in the browser.
- Sync data across devices.
- A "glossary" page collecting every word-to-learn you've seen.
