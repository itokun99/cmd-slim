---
name: release-smoke-test
description: Smoke-test the cmd-slim Command Code mod before publishing. Use when validating a packed artifact, a version bump, a crash fix, or compatibility with a new Command Code release.
---

# cmd-slim release smoke test

Prove the mod loads and its registered surface works, on a clean install, before
publishing.

## 1. Static surface

```bash
bun install
bun run typecheck
bun run check:ci
bun test
bun run verify:mod
```

`verify:mod` fails when an agent, command, tool, renderer, hook, or skills path
is missing from the factory's registration list.

## 2. Host load

```bash
cmd mods inspect ./src/mod/cmd-slim.ts
cmd --mod ./src/mod/cmd-slim.ts -p "say OK only"
```

Expected: `inspect` exits 0 and lists the surfaces it can see from the entry
file; the headless run loads the mod with no `mod_error` and prints `OK`.

`cmd mods inspect` is static and does not follow imports, so the imported
specialists, tools, and commands do not appear there — section 1 is what proves
those.

## 3. Live surface

In an interactive session with `--mod`:

- `/cmd-slim` → specialist list plus flag values.
- `/cmd-slim-agents` → the seven agent names.
- Ask "use explorer to find where the mod factory is defined" → delegation to
  `explorer` through the host's `task` tool.
- `cmd_slim_changed_files` is callable by the model by name.

## 4. Packaged install

```bash
bun pack                       # or npm pack
mkdir -p "$SMOKE/app" && cd "$SMOKE/app"
cmd mods add /path/to/cmd-slim-4.0.0.tgz
cmd mods list                  # shows cmd-slim, zero load warnings
```

Record the artifact name, Command Code version, the exact commands run, and the
observed result in the release notes.
