# Prompt God progress

Where we are, and what happened each session. Claude reads it first every session. "Where we are now" is rewritten each session; the log only grows at the top. Decisions live in [prompt-god-brief.md](prompt-god-brief.md); this file only links to them.

## Where we are now

_Updated 2026-12-18._

- **Current focus:** backbone setup done on `chore/backbone-setup` (PR open). The app code is still the old API-key version.
- **Up next, in order:** merge the setup PR, then Phase 1 (the private ideas repo, the Markdown format, `/sort`, `/grill`, `/translate`). See the brief's plan.
- **Waiting on owner:** the setup PR merge; three open questions in the brief (icon style, "draw me a cover", board view).
- **Open branches:** `chore/backbone-setup`.

## Session log

### 2026-12-18 · Backbone setup

**Done**
- Started git (first commit: `.gitattributes`), then added the existing code in its own commit.
- Turned PLAN.md into [prompt-god-brief.md](prompt-god-brief.md) and archived the old file.
- Rewrote CLAUDE.md and README, and added PROGRESS.md.
- Created the public GitHub repo `brntvns-hub/prompt-god` and opened a PR.

**Decided**
- Follow the slim backbone: no ROADMAP, GLOSSARY, CHANGELOG, issues, CI or Prettier for now. Phases live in the brief's plan.

**Learned**
- *Branch and pull request (PR).* Changes go on a separate branch, then a PR asks to merge them into `main`, so nothing lands on `main` without your OK.
- *`.gitattributes`.* A file that fixes line endings so text files look the same on Windows and elsewhere.

**Loose ends**
- The setup instructions changed mid-session (a fuller version, then a slimmer one); the slim one was used.
- The old API-key code stays until Phase 2.
- The three 2026-12-17 decision memories now duplicate the brief; offered for deletion.
