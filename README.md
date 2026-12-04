# cmd-slim

Agent orchestration mod for [Command Code](https://commandcode.ai): a routing
**Orchestrator** prompt overlay plus seven specialists that the host's `task`
tool can delegate to.

One package, one mod. No plugin host, no separate build step — Command Code
loads the TypeScript directly.

## What it adds

| Surface | What you get |
|---------|--------------|
| Specialists (`addAgent`) | `explorer`, `oracle`, `designer`, `fixer`, `observer`, `council`, `councillor` |
| Orchestrator overlay | Routing rules appended to the main agent prompt each request |
| Tools (`addTool`) | `cmd_slim_changed_files`, `cmd_slim_worktree_list` |
| Commands (`addCommand`) | `/cmd-slim`, `/cmd-slim-agents`, `/cmd-slim-model` |
| Skills (`addSkillsPath`) | `ai-estimates`, `deanchor`, `deepwork`, `step-back`, `verification-planning`, `worktrees` |
| Flags | `--mod-option council-reminder=<bool>`, `--mod-option phase-reminder=<bool>` |
| Config | Per-agent models in `~/.commandcode/mods/.store/cmd-slim.json` |

The specialists are sub-agent types, not replacements for General: Command Code
keeps General as the primary agent, and the mod adds Orchestrator instructions
on top of it.

## Install

Requires Command Code (`cmd`) 1.93 or newer.

```bash
# from a checkout
git clone https://github.com/itokun99/cmd-slim.git
cd cmd-slim
bun install
cmd mods add "$PWD"
cmd mods list
```

Or, once published to npm:

```bash
cmd mods add cmd-slim --global
cmd mods update
```

Start a new session (or `/reload`) to load the mod.

### Try it without installing

```bash
cmd --mod ./src/mod/cmd-slim.ts
```

`cmd --mod` loads the mod for that session only and records nothing in your
settings.

## Verify the install

```bash
cmd mods inspect ./src/mod/cmd-slim.ts   # static: shared surfaces it can see
bun run verify:mod                    # offline: every required surface registers
bun test                              # factory contract tests
```

Then, in a live session, confirm the surface actually works:

- `/cmd-slim` prints the specialist list and the active flags.
- Ask Command Code to "use explorer to find where X is defined" — it delegates
  through the host's `task` tool to `explorer`.
- Ask for a codebase review — the routing rules steer it to `oracle`.

`cmd mods inspect` is static and only reports what the entry file itself
registers; it does not follow imports (the specialists, tools, and commands are
registered from imported modules). `bun run verify:mod` and `bun test` cover
that registration list.

## Configuration

Two levels, both editable as plain JSON — no CLI required.

### Per-agent models (this mod)

`~/.commandcode/mods/.store/cmd-slim.json`:

```json
{
  "models": "{\"oracle\":\"anthropic/claude-opus-5-5\",\"explorer\":\"deepseek/Claude Opus 5.5.1-flash-fast\"}"
}
```

The `models` value is a JSON **string** (the host store stores strings), containing an
object keyed by agent name. Any agent you omit inherits — first from
`featureModels.subagents` in `~/.commandcode/config.json`, then the user default model.

Edit it by hand and restart the session (or `/reload`). In a session you can also use:

```
/cmd-slim-model                       # show current overrides
/cmd-slim-model oracle claude-opus-5-5 # pin one agent
/cmd-slim-model oracle clear          # back to inherit
```

### Everything else (the host)

`~/.commandcode/config.json` holds `model`, `featureModels.subagents`, and the rest; it is
also plain JSON and hand-editable. `model` is user-scope only.

### Flags

| Flag | Type | Default | Effect |
|------|------|---------|--------|
| `council-reminder` | boolean | `true` | Notify when `@council` runs as a standalone lane |
| `phase-reminder` | boolean | `false` | Append the scheduler phase reminder to every request |

```bash
cmd --mod ./src/mod/cmd-slim.ts --mod-option phase-reminder=true
```

## How routing works

The Orchestrator overlay adds an `<Agents>` catalog to the system prompt. Each
specialist has one routing line saying when to delegate and when not to.
`explorer`, `oracle`, `council`, and `councillor` are read-only; `designer` and
`fixer` can write; `observer` only reads files for visual analysis.

Presets, model pins, multiplexer panes, and the desktop Companion from the old
plugin are not part of this mod — Command Code owns model selection and the TUI.

## Development

```bash
bun install
bun run typecheck     # tsc --noEmit
bun run check:ci      # biome check
bun test              # factory tests
bun run verify:mod    # required-surface gate
```

## Releasing

Releases are automated. On every push to `main`, `.github/workflows/release.yml`
runs the gates and publishes only when `package.json` names a version that is not
yet on npm, then tags it `v<version>`. A push that does not bump the version is a
no-op.

To cut a release:

```bash
npm version minor --no-git-tag-version   # or major / patch
bun run typecheck && bun run check:ci && bun test && bun run verify:mod
git commit -am "chore(release): $(node -p require\('./package.json'\).version)"
git push
```

Required repository secret: `NPM_TOKEN`, a **granular access token** scoped to the
`cmd-slim` package with *read and write* and **Bypass 2FA** enabled (classic
automation tokens are rejected by npm for publish when the account enforces 2FA).
Set it at Settings -> Secrets and variables -> Actions.

`ci.yml` runs typecheck, biome, tests, and `verify:mod` on every push and pull
request to `main`.

Source layout:

```
src/mod/
  cmd-slim.ts            # the mod factory: agents, flags, skills path, wiring
  mod-api.ts             # hand-rolled ModApi types (host ships no npm types)
  orchestrator-prompt.ts # the Orchestrator overlay + routing lines
  prompts.ts             # specialist system prompts
  model-config.ts        # per-agent model config (host store JSON)
  tools.ts               # addTool registrations
  hooks.ts               # appendSystemPrompt + event observers
  commands.ts            # /cmd-slim, /cmd-slim-agents, /cmd-slim-model
src/skills/              # skills the mod adds a path to
scripts/verify-mod.ts    # offline required-surface verification
```

## License

MIT

## Changelog

### 4.1.1

- Bundled skills are discoverable again: the registered skills path resolves to
  `src/skills` instead of the nonexistent `src/mod/skills`, and `verify:mod`
  fails when a registered path does not exist.
- `deanchor`, `step-back`, and `ai-estimates` frontmatter parses: quoted the
  descriptions js-yaml rejected.

### 4.1.0

- Per-agent model config, edited as plain JSON in
  `~/.commandcode/mods/.store/cmd-slim.json`; agents you omit inherit.
- `/cmd-slim-model <agent> [model|clear]` and `/cmd-slim` show the active overrides.
- Mod entry renamed `index.ts` -> `cmd-slim.ts`, because the host names the store
  file after the mod file: a generic `index` would share `index.json` with other mods.
- Factory is deterministic under the host's formatter: no ambiguous `{ }` blocks.
