<div align="center">
  <h1>cmd-slim</h1>

  <p><b>OpenCode Multi Agent Suite</b> · Mix any models · Auto delegate tasks</p>

  <p>
    <b>English</b> | <a href="README.zh-CN.md">简体中文</a> | <a href="README.zh-TW.md">繁體中文</a> | <a href="README.ja-JP.md">日本語</a> | <a href="README.ko-KR.md">한국어</a> | <a href="README.fa-IR.md">فارسی</a>
  </p>
</div>

## What's This Plugin

cmd-slim is an agent orchestration plugin for OpenCode. It includes a built-in team of specialized agents that can scout a codebase, look up fresh documentation, review architecture, handle UI work, and execute well-scoped implementation tasks under one orchestrator.

The main idea is simple: instead of forcing one model to do everything, the plugin routes each part of the job to the agent best suited for it, balancing **quality, speed and cost**. The Orchestrator plans the work graph, dispatches specialists as background tasks, and reconciles their results before continuing.

### Command Code Mod

This package also ships an optional Command Code mod built from the current
agent prompts and skills. Command Code's Mod API keeps General as the primary
agent and uses the Orchestrator prompt as an overlay. See the
[Command Code guide](docs/commandcode.md) for installation and its supported
surface.

### ✨ Highlights

- **[Deepwork](src/skills/deepwork/SKILL.md)** for heavy programming sessions.
  Big projects get built in phases, with an Oracle review between each one.
- **[Agent Marketplace](#marketplace)** is live, and it grows with the
  community. Suggest an agent or open a PR to help build it.
- **[OmniRoute](https://github.com/diegosouzapw/OmniRoute) is your friend.**
  One free gateway to hundreds of providers and models, with automatic
  fallback when a quota runs out. Mix models across the team without the
  account juggling.
- **Want to use Claude?** Check out [ACP support](docs/acp-agents.md): bring
  Claude Code in as a subagent the Orchestrator can delegate to.
- **Make it yours.** cmd-slim is built to be customized, globally
  or [per project](docs/project-local-customization.md): add
  [new agents](docs/configuration.md#custom-agents), override prompts, and
  [rewrite the delegation rules](docs/project-local-customization.md#custom-routing-guidance-orchestratorprompt)
  so the Orchestrator routes work your way.
- **Own your presets.** Model lineups change fast, so the
  [example presets](#preset-docs) go stale quickly. Use them for ideas, then
  build your own around the models you actually have.

### Quick Start

Copy and paste this prompt to your LLM agent (Claude Code, AmpCode, Cursor, etc.):


```
Install and configure cmd-slim: https://raw.githubusercontent.com/itokun99/cmd-slim/refs/heads/main/README.md
```


### Manual Installation

```bash
bunx cmd-slim@latest install
```

The published CLI is a Node-compatible bundle, so `npx` works too if you don't
have Bun installed:

```bash
npx cmd-slim@latest install
```

### Run from Source

Use this if you want the latest code, easier bug fixes, or a local setup for
development and contributions:

```bash
git clone https://github.com/itokun99/cmd-slim.git ~/repos/cmd-slim
cd ~/repos/cmd-slim
bun install
bun run build
bun dist/cli/index.js install
```

The installer adds the local repo path to the `plugin` array in
`~/.config/opencode/opencode.json`, so OpenCode loads the plugin from that
folder. To update later:

```bash
cd ~/repos/cmd-slim
git pull
bun install
bun run build
```

Upgrading from separate Librarian/Explorer agents? See the
[configuration update guide](docs/configuration.md#updating-configurations-after-the-librarian-merge)
for restored MCP defaults and custom model/skill precedence.

### Getting Started

cmd-slim requires OpenCode **2.3.0 or newer**. OpenCode delivers subagent completions to the parent. cmd-slim removed its five-minute idle TODO reminder. See the [upgrade guide](docs/v2-native-upgrade.md) for the host update and configuration changes.

The installer generates both OpenAI and OpenCode Go presets, with OpenAI active by default.

> [!TIP]
> Tune the models and agents for your own workflow. The defaults are only a
> starting point; the plugin is designed for deep flexibility and customization.

To make OpenCode Go active during install, run `bunx cmd-slim@latest install --preset=opencode-go` or change the default preset name in `~/.config/opencode/cmd-slim.json` after installation.

Then:

1. **Log in to the providers you want to use if you haven't already**:

   ```bash
   opencode auth login
   ```
2. **Refresh and list the models OpenCode can see**:

   ```bash
   opencode models
   ```
   On OpenCode v2, use `opencode models` instead.
3. **Open your plugin config** at `~/.config/opencode/cmd-slim.json`

4. **Update the models you want for each agent**

> [!TIP]
> It's **recommended** to understand how background orchestration works. The **[Orchestrator prompt](https://github.com/itokun99/cmd-slim/blob/master/src/agents/orchestrator.ts#L28)** contains the scheduler rules, specialist routing logic, and thresholds for when work should be assigned to background agents. You can always delegate manually by calling a subagent via: `@agentName <task>`

> [!TIP]
> Because background agents are now the default workflow, it is **highly recommended** to enable and configure **[Multiplexer Integration](docs/multiplexer-integration.md)**. It automatically opens each agent in a dedicated Tmux, Zellij, Herdr, cmux, kitty, WezTerm, or Orca pane, so you can watch specialists work live while the Orchestrator continues coordinating the session. On OpenCode v2 hosts, panes work with the shared background service or an explicit `--server`; `--standalone` hosts cannot host panes (one diagnostic per process; use v2's native subagent surfaces instead).

The default generated configuration includes both `openai` and `opencode-go` presets.

```jsonc
{
  "$schema": "https://unpkg.com/cmd-slim@latest/cmd-slim.schema.json",
  "preset": "openai",
  "presets": {
    "openai": {
      "orchestrator": { "model": "openai/gpt-6.1-sol", "variant": "medium", "skills": ["*"] },
      "oracle": { "model": "openai/gpt-6.1-sol", "variant": "high", "skills": ["simplify"] },
      "explorer": { "model": "openai/gpt-6-luna", "variant": "low", "skills": [] },
      "designer": { "model": "openai/gpt-6-luna", "variant": "medium", "skills": [] },
      "fixer": { "model": "openai/gpt-6.1-sol", "variant": "low", "skills": [] }
    }
  }
}
```

Presets can inherit from one base preset with `extends`: a `design` preset can
extend `base` and override only its designer model. On v2, `/preset` lets you
apply subagent inference settings to **Current session** or change the
**Global default**.
`/preset <name>` applies the preset to the session you are
in — no restart — while manual configuration edits change the default for
future sessions and refresh default-bound roots on their next admission.
Explicitly applied sessions keep their saved configuration until you reapply
the preset to that session.
After reapplying, explicitly continuing a bound child with the same agent
adopts the parent's updated inference settings while retaining its ID and
history. This is best-effort: a failed continuation can leave the native
model changed without saving the new team snapshot. Main-session models,
prompts, tools, skills and MCPs are not switched by the session action.
The sidebar shows the current session's saved team models and variants;
`/preset` marks its bound preset separately from the global default. In Web
and Desktop, bare `/preset` displays the session binding and configured defaults.
V2 defaults to `backgroundJobs.mode: "native"`: OpenCode owns the child Job
lifecycle, and cmd-slim keeps exact-ID status, cancellation, permission reply, and
child progress reporting. V2 applies the old `"managed"` mode as `"native"`
with a warning.
With `backgroundJobs.mode: "off"`, V2 delegation stays fully native: session
bindings and all cmd-slim task tools are disabled by default, while the configured
global preset still selects the agent settings registered at startup. Set
`"sessionPresetRouting": true` to keep per-session bindings with task tools
off.
See
[Preset Switching](docs/presets/preset-switching.md) for scope and timing, and
[Configuration](docs/configuration.md#preset-inheritance) for the inheritance
example and precedence rules.

### Preset Docs

Project settings in `.opencode/cmd-slim.json[c]` are inherited from
ancestor directories up to the filesystem root. `OPENCODE_DISABLE_PROJECT_CONFIG`
disables the project walk.
Closer settings override matching fields. Prompt files and the optional
`skills_include_local` grants also search ancestor `.opencode` directories,
following OpenCode's directory discovery. See
[Configuration](docs/configuration.md#config-files) for precedence and trust boundaries.

> [!TIP]
> **Treat these presets as starting points, not recipes.** Models change fast
> and presets go stale quickly. Build your own from the models you actually
> have access to rather than copy-pasting one blindly. The bundled
> `cmd-slim` skill can help: ask the Orchestrator to tune your setup.

- **[OpenAI Preset](docs/presets/openai-preset.md)** — the default generated preset; runs all agents on OpenAI models.
- **[OpenCode Go Preset](docs/presets/opencode-go-preset.md)** — runs the agents on OpenCode Go models; enables the Observer agent for visual analysis since its orchestrator model isn't multimodal.
- **[Author's Preset](docs/presets/authors-preset.md)** — the exact config the author runs day to day, with third-party skills.
- **[$30 Preset](docs/presets/thirty-dollars-preset.md)** — a mixed-provider setup built around Codex Plus and GitHub Copilot Pro for about $30/month.
- **[$40 Preset](docs/presets/forty-dollars-preset.md)** — a dual-subscription setup pairing Claude Pro and ChatGPT Plus for about $40/month.

### For Alternative Providers

To use custom providers or a mixed-provider setup, use **[Configuration](docs/configuration.md)** for the full reference.

### ✅ Verify Your Setup

After installation and authentication, verify all agents are configured and responding:

```bash
opencode
```

Then run:

```
ping all agents
```

<div align="center">
  <img src="img/ping.png" alt="Ping all agents" width="600">
  <p><i>Confirmation that all configured agents are online and ready.</i></p>
</div>

If any agent fails to respond, check your provider authentication and config file.

---

<a id="agents"></a>

## Agents

cmd-slim ships a built-in team of specialist agents. The Orchestrator plans
the work and delegates each part to the agent best suited for it.

| Agent | Role | Prompt | Default model | Recommended models |
|-------|------|--------|---------------|--------------------|
| **Orchestrator** | Master delegator and strategic coordinator | [`orchestrator.ts`](src/agents/orchestrator.ts) | `openai/gpt-6.1-sol (medium)` | `claude-opus-5-5` `gemini-4-argon` `claude-fable-5.1` `glm-5.3` `mimo-v2.6` `minimax-m3.1` `qwen3.8-plus` |
| **Explorer** | Codebase reconnaissance and external research | [`explorer.ts`](src/agents/explorer.ts) | `openai/gpt-6-luna` | `gpt-6-luna` `deepseek-flash` |
| **Oracle** | Strategic advisor and debugger of last resort | [`oracle.ts`](src/agents/oracle.ts) | `openai/gpt-6.1-sol (high)` | `gpt-6-astra` `claude-opus-5-5` `claude-fable-5.1` `kimi-k3.1` `deepseek-flash` `glm-5.3` `qwen3.8-max` |
| **Council** | Multi-LLM consensus and synthesis | [`council.ts`](src/agents/council.ts) | — (councillor models) | — |
| **Designer** | UI/UX implementation and visual excellence | [`designer.ts`](src/agents/designer.ts) | `openai/gpt-6-luna` | `claude-opus-5-5` `gemini-4-argon` `gemini-3.8-flash` `kimi-k2.7-code` `minimax-m3.1` |
| **Fixer** | Fast implementation specialist | [`fixer.ts`](src/agents/fixer.ts) | `openai/gpt-6.1-sol (low)` | `gpt-6.1-sol` `claude-opus-5-5` `deepseek-flash` |

**Model guidance**

- **Orchestrator** — Choose your strongest planning and judgment model. Orchestrator is the workflow manager: it plans, schedules background specialists, reconciles results, and verifies outcomes, so it needs reliable instruction-following and high-level technical judgment more than raw worker throughput.
- **Explorer** — Choose a fast, low-cost model. Explorer handles broad scouting work, so speed and efficiency usually matter more than using your strongest reasoning model.
- **Oracle** — Choose your strongest high-reasoning model for architecture, hard debugging, trade-offs, and code review.
- **Council** — Use a strong synthesis model for the Council agent and diverse models as councillors. The value of Council comes from comparing different model perspectives, not just picking the single strongest model everywhere.
- **Designer** — Choose a model that is strong at UI/UX judgment, frontend implementation, and visual polish.
- **Fixer** — Choose a reliable coding model for scoped implementation work. Fixer receives a concrete plan or bounded instructions from Orchestrator, making it a good place for efficient execution tasks and straightforward code changes.

---

<a id="marketplace"></a>

## 🛒 Marketplace

The Agent Marketplace hosts community-built specialist agents you can install
with one command and add to your team.

| Agent | By | Purpose | Package |
|-------|----|---------|---------|
| **Paladin** | stevio2d | Read-only security review for changes that cross a trust boundary | `alvin/paladin` |
| **Arbiter** | capyBearista | Evidence-backed merge-readiness review after real implementation work | `capybearista/arbiter` |
| **Hunter** | capyBearista | Hunts swallowed errors, misleading fallbacks, and hidden retry exhaustion | `capybearista/hunter` |
| **Proctor** | capyBearista | Checks whether a change has enough behavioral tests and ranks the gaps | `capybearista/proctor` |
| **Janitor** | hbollon | Read-only maintainability audit for when the repo is getting harder to change | `alvin/janitor` |
| **Documenter** | Alvin | Documentation architect for coherent, source-grounded docs | `alvin/documenter` |
| **Chronicler** | capyBearista | Durable docs, changelogs, architecture notes, and migration guides | `capybearista/chronicler` |

**Add one to your team.** Ask the Orchestrator ("install the Paladin agent
from the marketplace"), or use the CLI from your project directory:

```sh
bunx cmd-slim@latest marketplace install alvin/paladin
bunx cmd-slim@latest marketplace enable alvin/paladin
```

Restart OpenCode afterwards; new agents join the registry on the next plugin
load. Installed agents use your session model by default, and the Orchestrator
routes work to them the same way it routes to the built-in specialists. See
**[Marketplace packages](docs/marketplace.md)** for the full CLI, preset
activation, and update flow.

---

## Optional Agents

### Observer: The Silent Witness

> [!NOTE]
> **Why a separate agent?** If your Orchestrator model is not multimodal, enable Observer to handle images, screenshots, and other visual files. Observer is disabled by default and gives the Orchestrator a dedicated multimodal reader without forcing you to change your main reasoning model. Set `disabled_agents: []` and an `observer` model in your configuration. The bundled `opencode-go` install preset does this automatically because its GLM Orchestrator is not multimodal. Omitting `image_routing` preserves existing conditional Observer behavior. `"auto"` is capability-aware: models that accept image input keep attachments inline for native vision; non-vision chains get attachments saved under `.opencode/images/<session>/` with a delegation nudge by path. `"direct"` always keeps image parts inline. Saved workspace images are not automatically deleted. Remove the whole `.opencode/images/` directory or a single session subdirectory manually when no longer needed (references in old conversations then stop resolving); images from session-less messages are saved at the top level.

> [!TIP]
> **Subagents reading images.** Advisory subagents (explorer, oracle, designer, councillors) read visual files directly when they can and can delegate to `@observer` when they need help. On OpenCode v2 hosts this needs one extra hop of nesting, which the host denies by default — set `"experimental": { "subagent_depth": 2 }` in your opencode config to enable it. Fixer, observer itself, and the council synthesizer stay non-spawning by design.

**Read-only visual analysis** - interprets images, screenshots, PDFs, and diagrams. Returns structured observations to the orchestrator without loading raw file bytes into the main context window.

- Images, screenshots, diagrams → `read` tool (native image support)
- PDFs → `read` tool (passed to the model as PDF media, not text-extracted)
- **Disabled by default** - enable with `"disabled_agents": []` and configure a vision-capable model; installing with `--preset=opencode-go` enables it with `opencode-go/mimo-v2.5`. In `"auto"`, attachments ride the turn model's capabilities: vision-capable models read them inline, non-vision chains get attachments saved as workspace assets and routed to Observer by path; set `"image_routing": "direct"` to always keep them inline. The automatic save-and-route covers pasted images only (PNG/JPEG/GIF/WebP); PDFs and images produced by tools stay inline, so delegate those by path yourself.

- **Prompt:** [`observer.ts`](src/agents/observer.ts)
- **Default model:** `openai/gpt-6-luna` - configure a vision-capable model to enable
- **Recommended models:** `mimo-v2.5` `qwen3.5-plus`
- **Model guidance:** choose a vision-capable model if you want the agent to read screenshots, images, PDFs, and other visual files.

---

<a id="skills"></a>

## 🧩 Skills

Skills are prompt-based instructions injected into an agent's system prompt to
guide decisions, workflows, and tool use. Unlike MCPs (which are running
servers), a skill runs no process — it is a focused playbook an agent activates
when the task calls for it. The plugin registers its eight bundled skills
in-process at load — updates apply on restart, nothing is copied to disk. A
same-named skill directory under `~/.config/opencode/skills/` overrides the
bundled version.

| Skill | Purpose | Default agent | How to invoke |
|:-----:|---------|---------------|---------------|
| [`codemap`](src/skills/codemap/SKILL.md) | Hierarchical repository maps so agents understand codebases without re-reading everything | `orchestrator` | `run codemap` |
| [`deepwork`](src/skills/deepwork/SKILL.md) | Autonomous pass-by-pass workflow (sketch → structure → detail) for large, risky coding sessions, one review gate per pass | `orchestrator` | `/deepwork <task>` |
| [`verification-planning`](src/skills/verification-planning/SKILL.md) | Plans a project-specific evidence path before non-trivial changes | `orchestrator` | automatic before non-trivial work |
| [`simplify`](src/skills/simplify/SKILL.md) | Behavior-preserving simplification for readability and maintainability | `oracle` | ask for simplification or during review |
| [`worktrees`](src/skills/worktrees/SKILL.md) | Git worktrees as safe, isolated coding lanes for risky or parallel work | `orchestrator` | `work in a worktree` |
| [`clonedeps`](src/skills/clonedeps/SKILL.md) | Clones dependency source locally so agents can inspect library internals | `orchestrator` | `clone dependencies` |
| [`step-back`](src/skills/step-back/SKILL.md) | Pauses snowballing patches to reassess direction and propose a cleaner path | `orchestrator` | automatic when fixes start stacking |
| [`deanchor`](src/skills/deanchor/SKILL.md) | Generalizes from examples instead of copying them with light edits | `orchestrator` | automatic when a request includes examples |
| [`ai-estimates`](src/skills/ai-estimates/SKILL.md) | Estimates task duration for a human working with AI, not alone | `orchestrator` | ask how long something will take |
| [`reflect`](src/skills/reflect/SKILL.md) | Turns repeated workflow friction into reusable skills, agents, or config | `orchestrator` | `/reflect` |
| [`cmd-slim`](src/skills/cmd-slim/SKILL.md) | Configures and safely improves the plugin setup itself | `orchestrator` | ask to tune your setup |

Skill assignments are permission grants — an agent can only activate skills it
has been given. Configure them per agent with the `skills` array in
`~/.config/opencode/cmd-slim.json`: an explicit list, `"*"` for
everything, or `"!skill-name"` to deny one.

See **[Skills](docs/skills.md)** for full documentation.

---

<a id="companion"></a>

## 🖥️ Companion

Native source and releases: **[oh-my-opencode-companion](https://github.com/alvinunreal/oh-my-opencode-companion)**.
The plugin keeps the installer, updater, and state integration; existing commands
and configuration are unchanged.

The optional Companion is a floating desktop status window for live agent
activity. It shows the current session state and which agents are active, so
background work is easier to follow at a glance.

<div align="center">
  <img src="img/companion.gif" alt="Companion showing active agents" width="600">
  <p><i>Left bottom visual companion.</i></p>
</div>

Companion is not part of the regular install. Add it any time after installing
the plugin:

```bash
bunx cmd-slim@latest companion install
```

This downloads the native binary for your platform and sets
`"companion": { "enabled": true }` in your config. Restart OpenCode in an
interactive TUI session with the cmd-slim TUI plugin loaded and `tui` enabled;
headless server, `opencode run`, and ACP/editor sessions do not launch it.

See **[Companion](docs/companion.md)** for configuration, positions, sizes, and
install details.

---

## 📚 Documentation

Use this section as a map: start with installation, then jump to features, configuration, or example presets depending on what you need.

<a id="features-and-workflows"></a>

### ✨ Features & Workflows

| Doc | What it covers |
|-----|----------------|
| **[Council](docs/council.md)** | Run multiple models in parallel and synthesize a single answer — keyword-triggered via the orchestrator's Council Mode procedure |
| **[Custom Agents](docs/configuration.md#custom-agents)** | Define your own specialists with custom prompts, models, MCP access, and Orchestrator delegation rules |
| **[ACP Agents](docs/acp-agents.md)** | Connect external ACP-compatible agents such as Claude Code ACP or Gemini ACP as delegatable subagents; tool and plan progress streams to the TUI while they work |
| **[Multiplexer Integration](docs/multiplexer-integration.md)** | Watch agents work live in Tmux, Zellij, Herdr, cmux, kitty, WezTerm, or Orca panes |
| **[Codemap](docs/codemap.md)** | Generate hierarchical codemaps to understand large codebases faster |
| **[Clonedeps](docs/clonedeps.md)** | Clone selected dependency source into an ignored local workspace for inspection |
| **[Worktrees](docs/worktrees.md)** | Use `.slim/worktrees/` lanes for isolated parallel or risky coding work |
| **[Preset Switching](docs/presets/preset-switching.md)** | Switch agent model presets at runtime with `/preset` |
| **[Interview](docs/interview.md)** | Turn rough ideas into a structured markdown spec through a browser-based Q&A flow, then implement it with `/implement` |
| **[Companion](docs/companion.md)** | Floating window companion for parsing, help, and types |

### ⚙️ Config & Reference

| Doc | What it covers |
|-----|----------------|
| **[Installation Guide](docs/installation.md)** | Install the plugin, use CLI flags, reset config, and troubleshoot setup |
| **[OpenCode v2 Compatibility](docs/opencode-v2-compatibility.md)** | Host contracts, feature matrix, entrypoints and package loading |
| **[Runtime Efficiency](docs/runtime-efficiency.md)** | Shared configuration reads, request-local facts, optional implementation loading and verification |
| **[Configuration](docs/configuration.md)** | Config file locations, JSONC support, prompt overrides, and full option reference |
| **[Marketplace](docs/marketplace.md)** | Install, inspect, activate, and update marketplace agent packages |
| **[Project Customization](docs/project-local-customization.md)** | Repository-specific custom agents, prompt overrides, per-agent skills, and precedence |
| **[Background Orchestration](docs/background-orchestration.md)** | Scheduler-first orchestrator model built around native background subagents |
| **[Maintainer Guide](docs/maintainers.md)** | Issue triage rules, label meanings, support routing, and repo maintenance workflow |
| **[Developer Evals](docs/evals.md)** | Source-checkout routing/reliability harness, offline scoring, and advisory model judging |
| **[Skills](docs/skills.md)** | Bundled skills such as `simplify`, `codemap`, `clonedeps`, `deepwork`, `verification-planning`, `step-back`, `deanchor`, `ai-estimates`, `reflect`, `worktrees`, and `cmd-slim` |
| **[MCPs](docs/mcps.md)** | `context7`, `gh_grep`, and how MCP permissions work per agent |
| **[Tools](docs/tools.md)** | What cmd-slim adds: background task control, `ast_grep` search, and the enhanced `webfetch` |

---

## 🏛️ Contributors

See the list of contributors on GitHub:
[github.com/itokun99/cmd-slim/graphs/contributors](https://github.com/itokun99/cmd-slim/graphs/contributors).


---

## 📄 License

MIT

---
