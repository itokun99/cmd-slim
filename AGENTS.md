# Agent Guidelines

## Project

**cmd-slim** is an agent orchestration **mod for Command Code** — one
TypeScript file that registers an Orchestrator prompt overlay, seven specialist
sub-agents, two tools, two slash commands, and a skills path through the host's
`ModApi`.

## Hard constraints

- **ModApi only.** The mod is loaded by Command Code (`cmd`). Do not add a
  plugin build, a bundler step, or an OpenCode dependency; jiti loads the
  TypeScript at session start.
- **Declare host types locally.** `@commandcode/harness` is not published on
  npm; `src/mod/mod-api.ts` holds the structural types the mod uses, mirroring
  the host's bundled `mod-builder/reference/api.md`.
- **Prompt bytes are a budget.** The Orchestrator overlay is appended to every
  request in every session. Additions must pay for themselves; deletion is the
  preferred change.
- **Prompt must stay byte-stable.** `buildOrchestratorPrompt()` output carries
  no time, randomness, or per-request state, so provider caches keep hitting.
  `src/mod/cmd-slim.test.ts` pins this.
- **Dropped on purpose.** Presets, model pins, TUI sidebar, multiplexer panes,
  the desktop Companion, the marketplace, and the Interview server were part of
  the old OpenCode plugin and are not ported. Do not reintroduce them.

## Commands

| Command | Purpose |
|---------|---------|
| `bun run typecheck` | `tsc --noEmit` |
| `bun test` | factory contract tests |
| `bun run check:ci` | biome check (no autofix) |
| `bun run format` | biome format |
| `bun run verify:mod` | offline required-surface gate |
| `cmd mods inspect ./src/mod/cmd-slim.ts` | static host view |
| `cmd --mod ./src/mod/cmd-slim.ts` | load the mod for one session |

## Layout

```
src/mod/cmd-slim.ts               factory: agents, flags, skills path, wiring
src/mod/mod-api.ts             structural ModApi types
src/mod/orchestrator-prompt.ts Orchestrator overlay + routing lines
src/mod/prompts.ts             specialist system prompts
src/mod/tools.ts               addTool registrations
src/mod/hooks.ts               appendSystemPrompt + observers
src/mod/commands.ts            slash commands
src/skills/                    bundled skills
scripts/verify-mod.ts          required-surface gate
```

## Workflow

1. Change the mod under `src/mod/`.
2. `bun run typecheck && bun test && bun run check:ci && bun run verify:mod`.
3. For a user-visible change, prove it with `cmd --mod ./src/mod/cmd-slim.ts`
   (`inspect` for the static view, a session for the live surface).
4. Update `README.md` when a registered surface, flag, or install step changes.

## Git

Use the repo-local identity `itokun99 <itodev@proton.me>`. Default branch is
`main`.
