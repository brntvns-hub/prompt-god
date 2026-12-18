# Prompt God

@~/.claude/backbone/BACKBONE.md

Idea-inbox web app for the owner: capture thoughts, shape them through stages, and end with a kickoff prompt for Claude Code. Start with PROGRESS.md. Product decisions live in [prompt-god-brief.md](prompt-god-brief.md), not here.

## Stack (decided)
- React 19 + TypeScript + Vite, linted with oxlint. No backend.
- Today's code is the old API-key version (state in localStorage in `src/lib/store.ts`, Claude calls in `src/lib/claude.ts`). Phase 2 replaces it; see the brief.
- Held on purpose: none.

## Commands
- Install: `npm install`
- Run: `npm run dev`
- Check: `npm run lint`, `npm run build` (type-checks and bundles). There are no tests yet.

## Project-specific rules
- The owner is learning prompt vocabulary: when explaining changes, briefly name the technical terms used.
- The kickoff prompt's system prompt is `src/lib/translator-instructions.md`; edit that file to change its style.
