Archived 2026-12-18: replaced by prompt-god-brief.md.

# Prompt God: plan from the 2026-12-17 grill session

The one-liner: turn sloppy prompting into "God prompting". You dump raw ideas in, shape them with Claude, and leave with a senior-developer kickoff prompt.

## What the app does

- A personal tool, for the owner only to start, on a Google Pixel (Android, Chrome) and a computer.
- Ideas move through stages: **Raw → Grill → Translate → Building → Parked / Done**. An idea can drop back to Grill.
- The owner promotes ideas by hand. The app only suggests.
- **No paid API.** All Claude work runs in Claude Code on the owner's subscription. The app only captures, stores and shows ideas.
  - `/sort` files raw thoughts into ideas, in batches.
  - `/grill` asks one question at a time, each with a recommended answer (typed or spoken). It saves a questions-and-decisions log into the idea.
  - `/translate` writes the kickoff prompt plus a "words to learn" table (from `src/lib/translator-instructions.md`) and saves both back into the idea.

## Foundation

- Keep this React + TypeScript + Vite app. Remove the Anthropic SDK, `src/lib/claude.ts` and the API-key screen.
- Two GitHub repos:
  - **App repo:** public, hosted free on GitHub Pages.
  - **Ideas repo:** private. Each idea is one Markdown file, with its stage in a frontmatter header. The `/sort`, `/grill` and `/translate` commands live here.
- The app writes to the ideas repo with a fine-grained personal access token that can reach only that repo and has an expiry date. You paste it once per device.
- Offline capture: thoughts wait on the phone and upload once it's back online.

## Screens

Mockup: https://claude.ai/artifact/ASkqfq6JQoQPHFZ9dhv6nT. The "comic poster wall" artboard is the chosen direction. The card list is kept only for comparison.

- **Landing:** a poster wall, two comic-book posters per row, one per idea. Tap a poster to open the idea.
- **Plus button** (bottom right): opens a quick-capture sheet. The thought lands in Raw as "unsorted".
- **Collapsible side rail:** the stages with a count for each. Tapping a stage filters the wall.
- **Idea pages match their stage:**
  - Raw shows notes.
  - Grill shows the decisions log and open questions.
  - Translate is a builder where you tick sections, then press "Copy /translate".
  - Building, Parked and Done show the saved prompt and a "Send back to Grill" button.
- Every idea page has a **Promote** button and a **Copy command** button (for example `/grill dog-walk-tracker`).
- **Look:**
  - Dark mode on a smoky charcoal grey (`#2E2D2B` ground, `#383735` surfaces), never navy.
  - The posters use deep stage colours: Raw `#7A5E00`, Grill `#A8441A`, Translate `#2F5FB3`, Building `#16735E`, Parked `#6E5E3E`, Done `#44701F`. They have cream (`#F7F3EA`) lettering in the Bangers font, halftone dots, hard black shadows, speech bubbles in a darker shade, and dark stage stamps.
  - A small **inset** (pressed-in) icon sits in each poster's top-left corner. Exactly which icons to use is still open.
  - Later, you'll be able to add a cover picture. It sits inside the stage colour, so colour sorting keeps working.

## Build order

1. `/project-setup`: git, CI, changelog, and a roadmap with these phases.
2. **Phase 1, the brain:** the private ideas repo, the Markdown format, and `/sort`, `/grill` and `/translate`.
3. **Phase 2, the app:** the poster wall, side rail, idea pages, promote, and GitHub storage. The API code comes out.
4. **Phase 3, the phone:** GitHub Pages hosting, installing as a home-screen app (a PWA), and offline saving.

## Still open

- The icon style and set.
- Whether to add a free "draw me a cover" command, where Claude Code draws an SVG cover.
- A board view for the computer, with one column per stage.
