# Prompt God progress

Where we are, and what happened each session. Claude reads it first every session. "Where we are now" is rewritten each session; the log only grows at the top. Decisions live in [prompt-god-brief.md](prompt-god-brief.md); this file only links to them.

## Where we are now

_Updated 2026-12-18._

- **Current focus:** Phase 1, the brain. In the private `brntvns-hub/pg-ideas` repo, `/sort` is merged and tested; `/grill` and `/translate` are merged but untested. The app code here is still the old API-key version.
- **Up next, in order:** run the chain once on a real idea (`/grill asteroid-field-flight`, then `/translate asteroid-field-flight`) to finish Phase 1, then release 0.1.0, then Phase 2 (the app).
- **Waiting on owner:** running that test; three open questions in the brief (icon style, "draw me a cover", board view).
- **Open branches:** this update only. `pg-ideas` PR 6 (`/project` and projects context) is open and deliberately unmerged until the app is complete; see the brief's parked list.

## Session log

### 2026-12-18 · Phase 1: the brain (in progress)

**Done**
- Merged the backbone setup PR (`prompt-god` PR 1).
- Created the private ideas repo `brntvns-hub/pg-ideas` with the layout and idea file format, and merged its `/sort`, `/grill` and `/translate` commands.
- Tested `/sort` on real thoughts; it filed them correctly and left an unclear one in the inbox. The owner's first ideas (`asteroid-field-flight`, `magic-world`) are merged.
- Built a `/project` command and `projects/` folder (`pg-ideas` PR 6), left unmerged on purpose.

**Decided**
- The ideas repo is named `pg-ideas`, with no sample ideas.
- Projects are added one at a time, by the owner's choice, and only after the app is complete. See the brief's parked list.

**Learned**
- *Slash command.* A saved prompt in `.claude/commands/` that you run by typing `/name`; the repo's `/sort`, `/grill` and `/translate` are these.
- *Frontmatter.* The settings block at the top of an idea file, between `---` lines.

**Loose ends**
- `/grill` and `/translate` have not been run yet.
- Release 0.1.0 waits for that test.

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
