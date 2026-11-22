
## 什么是该插件？

cmd-slim 是一个用于 OpenCode 的智能体编排插件。它内置了一支专业的智能体团队，可以在同一个编排者（Orchestrator）下，完成侦察代码库、查询最新文档、审查架构、处理 UI 工作以及执行范围明确的实现任务。

其核心理念非常简单：与其强迫单个模型做所有事情，本插件会将工作的每个部分路由到最适合它的智能体，从而平衡**质量、速度和成本**。Orchestrator 负责规划工作图，将专家作为后台任务派发，并在继续前整合它们的结果。

### ✨ 亮点

- **[六个专业智能体](#meet-the-pantheon)** —— Orchestrator、Explorer、Oracle、Council、Designer 和 Fixer。每部分工作都会交给最适合的智能体；可跨任意提供商混用任意模型。
- **[后台编排](docs/background-orchestration.md)** —— Orchestrator 将专家作为后台任务派发、跟踪并整合结果后再继续；默认并行工作。
- **[内置 Skills](#skills)** —— 如 `deepwork`、`codemap`、`verification-planning` 和 `reflect` 等基于提示词的工作流，按智能体分配。
- **[Council](docs/council.md)** —— 使用 `@council` 针对同一问题并行运行多个模型，并综合为一个答案。
- **[Companion](docs/companion.md)** —— 可选的浮动桌面窗口，显示哪些智能体正在运行，包括并行后台专家。
- **[多路复用器集成](docs/multiplexer-integration.md)** —— 在 Tmux、Zellij、Herdr 或 cmux 窗格中实时观察智能体工作。
- **[预设切换](docs/presets/preset-switching.md)** —— 使用 `/preset` 在运行时更换整支团队的模型。
- **[代码智能工具](docs/tools.md)** —— LSP 工具、支持 25 种语言的 AST 感知搜索，以及用于文档和 GitHub 代码搜索的内置 MCP。
- **[完全可定制](docs/configuration.md)** —— 自定义智能体、提示词覆盖、按智能体控制的 Skill/MCP 权限，以及[项目本地定制](docs/project-local-customization.md)。

### OpenAI GPT-6

<p align="center">
</p>

默认的 [OpenAI 预设](docs/presets/openai-preset.md) 将 Terra 映射为 Orchestrator、Sol 映射为 Oracle、Luna 映射为快速专家通道。

### 快速开始

将此提示词复制并粘贴到您的 LLM 智能体中（例如 Claude Code、AmpCode、Cursor 等）：

```
Install and configure cmd-slim: https://raw.githubusercontent.com/itokun99/cmd-slim/refs/heads/master/README.md
```

### 手动安装

```bash
bunx cmd-slim@latest install
```

### 从 Master 分支运行

如果您想使用最新代码、方便修复问题，或进行本地开发和贡献，可以使用这种方式：

```bash
git clone https://github.com/itokun99/cmd-slim.git ~/repos/cmd-slim
cd ~/repos/cmd-slim
bun install
bun run build
bun dist/cli/index.js install
```

安装程序会把本地仓库路径加入 `~/.config/opencode/opencode.json` 的
`plugin` 数组，因此 OpenCode 会从该文件夹加载插件。之后要更新：

```bash
cd ~/repos/cmd-slim
git pull
bun install
bun run build
```

### 入门指南

安装程序会同时生成 OpenAI 和 OpenCode Go 预设，默认启用 OpenAI。

> [!TIP]
> 根据自己的工作流自由微调模型和智能体。默认预设只是起点；本插件的目标是为用户提供深度灵活性和可定制性。

要在安装期间启用 OpenCode Go，请运行 `bunx cmd-slim@latest install --preset=opencode-go`，或在安装后修改 `~/.config/opencode/cmd-slim.json` 中的默认预设名称。

然后：

1. **登录您想要使用的模型服务商账户（如果您还没有登录的话）**：

   ```bash
   opencode auth login
   ```
2. **刷新并列出 OpenCode 可以调用的模型**：

   ```bash
   opencode models
   ```
3. **打开您的插件配置文件**，路径为 `~/.config/opencode/cmd-slim.json`

4. **为您要分配的每个智能体更新模型配置**

> [!TIP]
> **建议**了解后台编排的工作原理。**[编排者提示词 (Orchestrator prompt)](https://github.com/itokun99/cmd-slim/blob/master/src/agents/orchestrator.ts#L28)** 包含调度规则、专家路由逻辑，以及何时应把工作分配给后台智能体的阈值。您始终可以通过以下方式手动委派任务：`@智能体名称 <任务内容>`

> [!TIP]
> 由于后台智能体现在是默认工作流，**强烈建议**启用并配置 **[Multiplexer Integration](docs/multiplexer-integration.md)**。它会自动在专用的 Tmux、Zellij、Herdr 或 cmux 窗格中打开每个智能体，让您在 Orchestrator 继续协调会话时，实时跟进各个专家智能体的工作。

默认生成的配置包含 `openai` 和 `opencode-go` 两个预设：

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
    },
    "opencode-go": {
      "orchestrator": { "model": "opencode-go/minimax-m3", "variant": "thinking" },
      "oracle": { "model": "opencode-go/qwen3.8-max", "variant": "xhigh" },
      "explorer": { "model": "opencode-go/deepseek-v4.1-flash", "variant": "high" },
      "designer": { "model": "opencode-go/kimi-k2.7-code" },
      "fixer": { "model": "opencode-go/deepseek-v4.1-flash", "variant": "high" },
      "observer": { "model": "opencode-go/mimo-v2.5" }
    }
  }
}
```

### 预设文档

- **[OpenAI 预设](docs/presets/openai-preset.md)** —— 默认生成的预设；所有智能体均使用 OpenAI 模型。
- **[OpenCode Go 预设](docs/presets/opencode-go-preset.md)** —— 智能体使用 OpenCode Go 模型；由于其 Orchestrator 模型不支持多模态，因此启用 Observer 进行视觉分析。
- **[作者的预设](docs/presets/authors-preset.md)** —— 作者日常使用的精确配置，包含第三方 Skills。
- **[$30 预设](docs/presets/thirty-dollars-preset.md)** —— 围绕 Codex Plus 和 GitHub Copilot Pro 构建的混合服务商方案，每月约 30 美元。
- **[$40 预设](docs/presets/forty-dollars-preset.md)** —— 围绕 Claude Pro 和 ChatGPT Plus 构建的双订阅黄金方案，每月约 40 美元。

### 针对其他服务商

要使用自定义模型提供商或混合服务商配置，请参阅完整参考 **[配置](docs/configuration.md)**。

### ✅ 验证您的安装

在完成安装与认证后，请验证所有智能体是否已正确配置并能够响应：

```bash
opencode
```

然后运行：

```
ping all agents
```

<div align="center">
  <img src="img/ping.png" alt="Ping all agents" width="600">
  <p><i>确认所有配置的智能体均在线并准备就绪。</i></p>
</div>

如果任何智能体未能响应，请检查您的服务商认证状态和配置文件。

---

<a id="meet-the-pantheon"></a>

## 🏛️ 认识众神殿

<a id="agents"></a>

## 🏛️ Agents

| Agent | Role | Prompt | Default model | Recommended models |
|-------|------|--------|---------------|--------------------|
| **Orchestrator** | Master delegator and strategic coordinator | [`orchestrator.ts`](src/agents/orchestrator.ts) | `openai/gpt-6.1-sol (medium)` | `claude-opus-5-5` `gemini-4-argon` `claude-fable-5.1` `glm-5.3` `mimo-v2.6` `minimax-m3.1` `qwen3.8-plus` |
| **Explorer** | Codebase reconnaissance and external research | [`explorer.ts`](src/agents/explorer.ts) | `openai/gpt-6-luna` | `gpt-6-luna` `deepseek-flash` |
| **Oracle** | Strategic advisor and debugger of last resort | [`oracle.ts`](src/agents/oracle.ts) | `openai/gpt-6.1-sol (high)` | `gpt-6-astra` `claude-opus-5-5` `claude-fable-5.1` `kimi-k3.1` `deepseek-flash` `glm-5.3` `qwen3.8-max` |
| **Council** | Multi-LLM consensus and synthesis | [`council.ts`](src/agents/council.ts) | — | — |
| **Designer** | UI/UX implementation and visual excellence | [`designer.ts`](src/agents/designer.ts) | `openai/gpt-6-luna` | `claude-opus-5-5` `gemini-4-argon` `gemini-3.8-flash` `kimi-k2.7-code` `minimax-m3.1` |
| **Fixer** | Fast implementation specialist | [`fixer.ts`](src/agents/fixer.ts) | `openai/gpt-6.1-sol (low)` | `gpt-6.1-sol` `claude-opus-5-5` `deepseek-flash` |

**Model guidance**

- **Orchestrator** — Choose your strongest planning and judgment model. Orchestrator is the workflow manager: it plans, schedules background specialists, reconciles results, and verifies outcomes.
- **Explorer** — Choose a fast, low-cost model. Explorer handles broad scouting work, so speed and efficiency matter more than using your strongest reasoning model.
- **Oracle** — Choose your strongest high-reasoning model for architecture, hard debugging, trade-offs, and code review.
- **Council** — Use a strong synthesis model for the Council agent and diverse models as councillors. The value comes from comparing different model perspectives.
- **Designer** — Choose a model strong at UI/UX judgment, frontend implementation, and visual polish.
- **Fixer** — Choose a reliable coding model for scoped implementation work.

## 可选智能体

### Observer：静默的见证者

> [!NOTE]
> **为什么要独立出一个智能体？** 如果您的 Orchestrator 模型不是多模态模型，可以启用 Observer 来处理图像、屏幕截图和其他视觉文件。Observer 默认是禁用的，它在无需您更改核心推理模型的情况下，为 Orchestrator 赋予了专用的多模态读取能力。只需在您的配置中设置 `disabled_agents: []` 并指定一个 `observer` 模型即可。自带的 `opencode-go` 安装预设会自动执行此操作，因为其 GLM Orchestrator 不是多模态模型。省略 `image_routing` 会保留现有的条件式 Observer 行为。`image_routing: "auto"` 具备能力感知：接受图片输入的模型将附件内联保留（原生视觉直读）；非视觉链路则将附件存入 `.opencode/images/<session>/` 并按路径委派 Observer。`"direct"` 则始终将图片附件内联直达。

> [!TIP]
> **子代理读取图片。** 顾问型子代理（explorer、oracle、designer、councillor）可自行调度 `@observer` 读取磁盘上的图片文件。在 OpenCode v2 宿主上这需要放开一层嵌套，而宿主默认是关闭的——请在 opencode 配置中设置 `"experimental": { "subagent_depth": 2 }` 以启用。fixer、observer 自身与 council 合成代理按设计不可派生。

<table>
  <tr>
    <td width="30%" align="center" valign="top">
      <br><sub><i>洞悉他人所不及的慧眼。</i></sub>
    </td>
    <td width="70%" valign="top">

**只读视觉分析** -- 解读图像、屏幕截图、PDF 和图表。将结构化的观察结果返回给 Orchestrator，而无需将原始文件字节加载到主上下文窗口中。

- 图像、屏幕截图、图表 → `read` 工具（原生图像支持）
- PDF → `read` 工具（以 PDF 媒体形式交给模型，不做文本提取）
- **默认禁用** -- 通过设置 `"disabled_agents": []` 和配置具有视觉能力的模型来启用；若使用 `--preset=opencode-go` 预设安装，将自动使用 `opencode-go/mimo-v2.5` 启用它。启用时，`"auto"` 按模型能力分流：视觉模型内联直读，非视觉链路存盘并路由至 Observer；设置 `"image_routing": "direct"` 可始终保留给 Orchestrator。自动存盘仅覆盖粘贴的 PNG/JPEG/GIF/WebP；PDF 与工具产出的图像不会被自动转交，需自行按路径委派。

    </td>
  </tr>
  <tr>
    <td colspan="2">
      <b>提示词源码：</b> <a href="src/agents/observer.ts"><code>observer.ts</code></a>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <b>默认模型：</b> <code>openai/gpt-6-luna</code> - <i>需配置具有视觉能力的模型以启用</i>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <b>模型选用指南：</b> 如果您希望智能体读取屏幕截图、图片、PDF 和其他视觉文件，请选择具备视觉能力的模型。
    </td>
  </tr>
</table>

---

<a id="skills"></a>

## 🧩 Skills

Skills 是注入智能体系统提示词的、基于提示词的指令，用于引导决策、工作流和工具使用。与 MCP（运行中的服务器）不同，Skill 不运行任何进程——它是智能体在任务需要时激活的专用操作手册。安装程序内置八个 Skill，并在插件自动更新时保持更新；本地自定义内容会被保留。

| Skill | 用途 | 默认智能体 | 调用方式 |
|:-----:|------|------------|----------|
| [`codemap`](src/skills/codemap/SKILL.md) | 分层仓库地图，让智能体无需反复阅读全部内容也能理解代码库 | `orchestrator` | `run codemap` |
| [`deepwork`](src/skills/deepwork/SKILL.md) | 面向大型、高风险、多阶段编码会话的结构化工作流，包含审查关卡 | `orchestrator` | `/deepwork <task>` |
| [`verification-planning`](src/skills/verification-planning/SKILL.md) | 在非平凡变更前规划项目特定的证据路径 | `orchestrator` | 非平凡工作前自动调用 |
| [`simplify`](src/skills/simplify/SKILL.md) | 保持行为不变地简化代码，提升可读性和可维护性 | `oracle` | 请求简化或在审查期间调用 |
| [`worktrees`](src/skills/worktrees/SKILL.md) | 将 Git worktree 用作安全、隔离的编码通道，适合高风险或并行工作 | `orchestrator` | `work in a worktree` |
| [`clonedeps`](src/skills/clonedeps/SKILL.md) | 在本地克隆依赖源码，供智能体检查库内部实现 | `orchestrator` | `clone dependencies` |
| [`reflect`](src/skills/reflect/SKILL.md) | 将重复的工作流摩擦转化为可复用的 Skill、智能体或配置 | `orchestrator` | `/reflect` |
| [`cmd-slim`](src/skills/cmd-slim/SKILL.md) | 配置并安全改进插件设置本身 | `orchestrator` | 请求调整您的设置 |

Skill 分配即权限授予——智能体只能激活被授予的 Skill。请在 `~/.config/opencode/cmd-slim.json` 中通过每个智能体的 `skills` 数组进行配置：显式列表、`"*"` 表示全部，或 `"!skill-name"` 用于拒绝某个 Skill。


---

<a id="companion"></a>

## 🖥️ Companion

原生源码和发布版本已迁移至 **[oh-my-opencode-companion](https://github.com/itokun99/oh-my-opencode-companion)**。插件保留安装器、更新器和状态集成，现有命令与配置不变。

可选的 Companion 是一个用于展示实时智能体活动的浮动桌面状态窗口。它显示当前会话状态和哪些智能体正在运行，让后台工作一目了然。

<div align="center">
  <img src="img/companion.gif" alt="Companion showing active agents" width="600">
  <p><i>左下角视觉伴侣。</i></p>
</div>

交互式安装期间，安装器会询问是否启用 Companion，并默认选择 `no`。自动化安装可显式启用：

```bash
bunx cmd-slim@latest companion install
```

配置、位置、尺寸和安装详情见 **[Companion](docs/companion.md)**。

---

## 📚 文档

请将本节作为地图：先从安装开始，再根据需要跳转到特性、配置或示例预设。

<a id="features-and-workflows"></a>

### ✨ 特性与工作流

| 文档 | 涵盖内容 |
|-----|----------------|
| **[Council](docs/council.md)** | 使用 `@council` 并行运行多个模型并合成单一答案 |
| **[自定义智能体](docs/configuration.md#custom-agents)** | 使用自定义提示词、模型、MCP 访问和 Orchestrator 委派规则定义自己的专家 |
| **[ACP Agents](docs/acp-agents.md)** | 将 Claude Code ACP 或 Gemini ACP 等外部 ACP 兼容智能体连接为可委派子智能体 |
| **[多路复用器集成](docs/multiplexer-integration.md)** | 在 Tmux、Zellij、Herdr 或 cmux 窗格中实时观看智能体工作 |
| **[Codemap](docs/codemap.md)** | 生成层级代码地图，更快理解大型代码库 |
| **[Clonedeps](docs/clonedeps.md)** | 将选定的依赖源码克隆到被忽略的本地工作区中以供检查 |
| **[Worktrees](docs/worktrees.md)** | 使用 `.slim/worktrees/` 通道进行隔离的并行或高风险编码工作 |
| **[预设切换](docs/presets/preset-switching.md)** | 使用 `/preset` 在运行时切换智能体模型预设 |
| **[Interview](docs/interview.md)** | 通过基于浏览器的问答流程，将粗略想法转成结构化 markdown 规格 |
| **[Companion](docs/companion.md)** | 用于解析、帮助和类型信息的浮动窗口 companion |

### ⚙️ 配置与参考

| 文档 | 涵盖内容 |
|-----|----------------|
| **[安装指南](docs/installation.md)** | 安装插件、使用 CLI 标志、重置配置并排查设置问题 |
| **[配置](docs/configuration.md)** | 配置文件位置、JSONC 支持、提示词覆盖和完整选项参考 |
| **[项目定制](docs/project-local-customization.md)** | 仓库特定的自定义智能体、提示词覆盖、按智能体分配的 Skill 以及优先级 |
| **[后台编排](docs/background-orchestration.md)** | 围绕原生后台子智能体构建的调度器优先 Orchestrator 模型 |
| **[维护者指南](docs/maintainers.md)** | issue 分流规则、标签含义、支持路由和仓库维护工作流 |
| **[Skills](docs/skills.md)** | `simplify`、`codemap`、`clonedeps`、`deepwork`、`verification-planning`、`reflect`、`worktrees` 和 `cmd-slim` 等捆绑技能 |
| **[MCPs](docs/mcps.md)** | `context7`、`gh_grep` 以及每个智能体的 MCP 权限机制 |
| **[Tools](docs/tools.md)** | `webfetch`、LSP 工具、代码搜索和格式化工具等内置工具能力 |

### 💡 预设配置

| 文档 | 涵盖内容 |
|-----|----------------|
| **[作者的预设配置](docs/presets/authors-preset.md)** | 作者日常使用的混合服务商配置方案 |
| **[$30 预设配置](docs/presets/thirty-dollars-preset.md)** | 每月约 30 美元的预算型混合服务商配置方案 |
| **[$40 预设配置](docs/presets/forty-dollars-preset.md)** | 每月约 40 美元的 Claude Pro + ChatGPT Plus 双订阅配置方案 |
| **[OpenCode Go 预设](docs/presets/opencode-go-preset.md)** | 安装程序生成的捆绑 `opencode-go` 预设 |

---

## 🏛️ Contributors

See the list of contributors on GitHub:
[github.com/itokun99/cmd-slim/graphs/contributors](https://github.com/itokun99/cmd-slim/graphs/contributors).

## 支持动物福利

cmd-slim 免费并采用 MIT 许可证，今后也会保持如此。我们不收取费用，而是请觉得它有用的用户支持动物福利。推荐的慈善机构致力于终结动物在农场和屠宰过程中遭受的最痛苦的做法：未经适当致晕的宰杀、不使用止痛的手术，以及狭小的禁闭。捐款直接交给这些机构。

- **商业使用**：许可证不附带任何义务。我们请依赖 cmd-slim 的公司每年捐款一次。

---

## 📄 许可证

MIT
