# Prompt God

An idea inbox for turning sloppy prompting into "God prompting". Capture raw thoughts (typed or spoken), shape them through stages (Raw, Grill, Translate, Building, Parked, Done), and end with a senior-developer kickoff prompt you can paste into Claude Code.

The app is mid-rebuild. The code in `src/` is still the first version, which called the Anthropic API from the browser. The new plan has no paid API: Claude work moves into Claude Code commands. See the brief.

## Run it

```bash
npm install
npm run dev
```

Open the URL it prints (usually http://localhost:5173).

## Docs

- [prompt-god-brief.md](prompt-god-brief.md): what the app is, every decision, the phase plan and open questions.
- [PROGRESS.md](PROGRESS.md): where we are now and the session log.
- [CLAUDE.md](CLAUDE.md): how Claude works on this project (stack, commands, rules).
- [archive/PLAN.md](archive/PLAN.md): the original plan, replaced by the brief.
