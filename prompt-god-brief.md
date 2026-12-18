# Prompt God: Project Brief

What Prompt God is, every decision behind it, and the plan. This is the only place decisions are written out; other docs link here. Items are marked **Decided** (chosen by the owner), **Leaning**, **Proposed** or **Open**. Only the owner marks something Decided.

Source: the 2026-12-17 grill and design sessions. The original plan is kept in [archive/PLAN.md](archive/PLAN.md).

## 1. Vision

Turn sloppy prompting into "God prompting". You dump raw ideas in, shape them with Claude, and leave with a senior-developer kickoff prompt you can paste into a fresh Claude Code session.

- **Decided:** a personal tool for the owner only, at least to start, used on a Google Pixel (Android, Chrome) and on a computer.
- **Decided:** ideas move through stages: **Raw → Grill → Translate → Building → Parked / Done**. An idea can drop back to Grill.
- **Decided:** the owner promotes ideas between stages by hand. The app only suggests.
- **Decided:** no paid Anthropic API (the owner can't afford per-use cost). All Claude work runs in Claude Code on the owner's subscription. The app only captures, stores and shows ideas.
- **Decided:** three Claude Code commands do the Claude work, and they live in the ideas repo:
  - `/sort` files raw thoughts into ideas, in batches.
  - `/grill` asks one question at a time, each with a recommended answer (typed or spoken), and saves a questions-and-decisions log into the idea.
  - `/translate` writes the kickoff prompt plus a "words to learn" table (from `src/lib/translator-instructions.md`) and saves both back into the idea.

## 2. Design and features

Mockup: https://claude.ai/artifact/ASkqfq6JQoQPHFZ9dhv6nT. The "Posters" artboard is the chosen direction; "Main" (the card list) is kept only for comparison.

**Screens**
- **Decided:** the landing screen is a poster wall, two comic-book posters per row, one per idea. Tap a poster to open the idea.
- **Decided:** a floating plus button (bottom right) opens a quick-capture sheet. The thought lands in Raw as "unsorted" until `/sort` files it.
- **Decided:** a collapsible side rail lists the stages with a count for each. Tapping a stage filters the wall.
- **Decided:** idea pages match their stage:
  - Raw shows notes.
  - Grill shows past grill sessions as a questions, answers and decisions log (saved by `/grill` into the idea file).
  - Translate is an interactive builder: editable sections (goal, users, must-haves, constraints) you tick or tweak, then "Copy /translate" so Claude Code writes the polished prompt and saves it back.
  - Building, Parked and Done show the saved prompt and a "Send back to Grill" button.
- **Decided:** every idea page has a Promote button and a "Copy command" button (for example `/grill dog-walk-tracker`).

**Look**
- **Decided:** dark mode on a light, smoky charcoal grey with no blue tint: `#2E2D2B` ground, `#383735` surfaces. Never navy.
- **Decided:** comic-book posters (changed on 2026-12-17 from "calm notebook"; the owner wants the app to force and inspire creativity). Bangers display font, halftone dots, hard black shadows, a speech-bubble summary, a stage stamp top-right, full-width title, poster at 2:3. Issue numbers were dropped as meaningless.
- **Decided:** deep stage colours with cream (`#F7F3EA`) lettering: Raw `#7A5E00`, Grill `#A8441A`, Translate `#2F5FB3`, Building `#16735E`, Parked `#6E5E3E`, Done `#44701F`. Speech bubbles are a darker shade of the poster colour and stage stamps are dark. No white boxes. Colour sorting is what the owner likes most.
- **Decided:** a small inset (pressed-in) icon sits in each poster's top-left corner. The owner disliked big raised "bubble" icons.
- **Decided:** poster art defaults to the stage colour plus an icon; `/sort` or `/grill` picks the icon from a free icon library and saves its name in the idea file.
- **Decided:** later, the owner can add a cover picture. It sits inside the stage colour, so colour sorting keeps working.
- **Decided:** start from a clickable mockup, and keep refining the design over time.

## 3. Technical direction

- **Decided:** keep Prompt God as its own web app and reuse the React + TypeScript + Vite code.
- **Decided:** two GitHub repos:
  - the app repo is public, so GitHub Pages is free;
  - the ideas repo is private. Each idea is one Markdown file, with its stage in a frontmatter header.
- **Decided:** host on GitHub Pages.
- **Decided:** the app writes to the ideas repo with a fine-grained personal access token that can reach only that repo and has an expiry date. It is pasted once per device.
- **Decided:** offline capture: thoughts wait on the phone and upload once it is back online.
- **Decided:** remove `@anthropic-ai/sdk`, `src/lib/claude.ts` and the API-key screen. `translator-instructions.md` moves into `/translate`.
- **Decided:** browser speech recognition is fine for voice input (Pixel, Chrome).
- The code in this repo today is still the old API-key version. It stays until Phase 2 removes it.

## 4. Plan

Each phase is a minor version (Phase 1 = 0.1.0).

- **Phase 1: The brain (0.1.0).** The private ideas repo, the Markdown format, and `/sort`, `/grill` and `/translate`. Done when: a raw thought can be sorted into an idea file, grilled, and translated into a saved kickoff prompt, all from Claude Code.
- **Phase 2: The app (0.2.0).** The poster wall, side rail, idea pages, promote, and GitHub storage. The API code comes out. Done when: the owner can capture, browse and promote ideas on a computer, stored in the ideas repo, with no Anthropic key.
- **Phase 3: The phone (0.3.0).** GitHub Pages hosting, installing as a home-screen app (a PWA), and offline saving. Done when: the owner can capture an idea on the Pixel, offline or online, and see it in the ideas repo.

Parked ideas (not scheduled):
- A board view for the computer, and a free "draw me a cover" command. Both are open questions 2 and 3 below.
- **Proposed:** project context for `/sort`: a `projects/` folder in the ideas repo and a `/project` command that adds one project at a time, so shorthand like "m adds jobs" can be understood. The owner wants to add projects only after Prompt God is complete. It is built and left unmerged in `brntvns-hub/pg-ideas` PR 6. **Leaning:** instead of answering questions, the owner points `/project` at a project that is already on their computer, and it reads that project's own files (such as its CLAUDE.md, brief, PROGRESS.md and README) to fill in the project file, so `/sort` stays in touch with ongoing projects. The details are open question 4 below.

## 5. Open questions

Each with who answers it. When answered, it becomes a Decided line above and leaves this list in the same change.

1. Which icon style and set for the poster icons? (answers: owner)
2. Should the "draw me a cover" command be built, and when? (answers: owner)
3. Should the computer get a board view, one column per stage? (answers: owner)
4. How should projects stay in sync with the owner's ongoing projects: read each project's files once when it is added, or re-read them each time `/sort` runs? Which files count (CLAUDE.md, brief, PROGRESS.md, README)? Local folder or GitHub repo? (answers: owner)
