
## 플러그인 소개

cmd-slim은 OpenCode에서 여러 전문 에이전트의 작업을 조율하는 오케스트레이션 플러그인입니다. 코드베이스 탐색, 최신 문서 조회, 아키텍처 검토, UI 작업, 범위가 명확한 구현 작업을 담당하는 에이전트 팀을 제공합니다. Orchestrator가 팀 전체의 작업을 조율합니다.

하나의 모델에 모든 작업을 맡기는 대신, 각 작업을 가장 적합한 에이전트에게 맡겨 **품질, 속도, 비용**의 균형을 맞춥니다. Orchestrator는 작업 순서와 의존 관계를 계획하고, 전문 에이전트에게 백그라운드 작업을 배정합니다. 각 에이전트의 결과를 검토하고 종합한 뒤 다음 작업을 진행합니다.

### ✨ 주요 특징

- **[6개의 전문 에이전트](#meet-the-pantheon)** - Orchestrator, Explorer,
  Oracle, Council, Designer, Fixer. 작업의 각 부분을 가장 적합한
  에이전트에게 맡기며, 서로 다른 프로바이더의 모델을 자유롭게 조합할 수 있습니다.
- **[백그라운드 오케스트레이션](docs/background-orchestration.md)** -
  Orchestrator가 전문 에이전트에게 백그라운드 작업을 배정하고 진행 상황을
  추적합니다. 결과를 검토하고 종합한 뒤 다음 작업을 진행하며, 기본적으로
  병렬로 작업합니다. 작업이 최종 결과를 내면 대기 중인 Orchestrator를 깨우고,
  작업이 다시 열리면 상태를 갱신합니다.
- **[번들 스킬](#skills)** - `deepwork`, `codemap`,
  `verification-planning`, `reflect` 같은 프롬프트 기반 워크플로를 에이전트별로
  할당합니다.
- **[Council](docs/council.md)** - `@council`로 같은 질문을 여러 모델에 보내
  병렬로 답변을 받고, 하나의 답변으로 종합합니다.
- **[Companion](docs/companion.md)** - 병렬 백그라운드 전문 에이전트를 포함해
  현재 작업 중인 에이전트를 보여 주는 데스크톱 플로팅 창입니다.
  필요에 따라 활성화할 수 있습니다.
- **[멀티플렉서 통합](docs/multiplexer-integration.md)** - Tmux, Zellij,
  Herdr, cmux, kitty 또는 WezTerm 분할 창(페인)에서 에이전트 작업을 실시간으로 확인합니다.
- **[프리셋 전환](docs/presets/preset-switching.md)** - `/preset`으로 실행 중에 팀 전체의
  모델을 교체합니다. 하나의 기본 프리셋을 상속하는 기능도 지원합니다.
- **[코드 인텔리전스 도구](docs/tools.md)** - 언어 서버 프로토콜(LSP) 도구,
  25개 언어의 추상 구문 트리(AST) 기반 검색, 문서·GitHub 코드 검색용
  내장 MCP를 제공합니다.
- **[폭넓은 사용자 지정](docs/configuration.md)** - 사용자 지정 에이전트,
  프롬프트 재정의, 에이전트별 스킬/MCP 권한 및
  [프로젝트 로컬 사용자 지정](docs/project-local-customization.md)을 지원합니다.
  도구, MCP, 에이전트, 스킬, 훅, 슬래시 명령을 전역 설정으로 비활성화할 수도 있습니다.
- **[마켓플레이스 패키지](docs/marketplace.md)** - 커뮤니티 에이전트를 설치하고
  관리합니다. 패키지 변경은 OpenCode를 다시 로드한 뒤 적용됩니다.

### 빠른 시작

다음 프롬프트를 복사해 대규모 언어 모델(LLM) 에이전트(Claude Code, AmpCode, Cursor 등)에 붙여 넣으세요:


```
Install and configure cmd-slim: https://raw.githubusercontent.com/itokun99/cmd-slim/refs/heads/master/README.md
```


### 수동 설치

```bash
bunx cmd-slim@latest install
```

배포된 CLI는 Node.js 호환 번들이므로 Bun이 설치되어 있지 않다면 `npx`도
사용할 수 있습니다:

```bash
npx cmd-slim@latest install
```

### master 브랜치에서 실행하기

최신 코드를 사용하거나, 버그를 고치거나, 로컬에서 개발하고 기여하려면 이
방식을 사용하세요:

```bash
git clone https://github.com/itokun99/cmd-slim.git ~/repos/cmd-slim
cd ~/repos/cmd-slim
bun install
bun run build
bun dist/cli/index.js install
```

설치 프로그램은 로컬 저장소 경로를 `~/.config/opencode/opencode.json`의
`plugin` 배열에 추가하므로, OpenCode는 해당 폴더에서 플러그인을 로드합니다.
나중에 업데이트하려면:

```bash
cd ~/repos/cmd-slim
git pull
bun install
bun run build
```

### 시작하기

설치 프로그램은 OpenAI와 OpenCode Go 프리셋을 모두 생성하며, 기본적으로 OpenAI 프리셋을 활성화합니다.

> [!TIP]
> 모델과 에이전트를 자신의 워크플로에 맞게 조정하세요. 기본 프리셋은 시작점일 뿐이며, 필요에 맞게 폭넓게 조정할 수 있습니다.

설치 중 OpenCode Go를 활성화하려면 `bunx cmd-slim@latest install --preset=opencode-go`를 실행하거나, 설치 후 `~/.config/opencode/cmd-slim.json`에서 기본 프리셋 이름을 변경하세요.

그다음 아래 절차를 따르세요.

1. **아직 로그인하지 않았다면, 사용할 프로바이더에 로그인하세요**:

   ```bash
   opencode auth login
   ```
2. **OpenCode에서 사용할 수 있는 모델 목록을 새로고침하고 확인하세요**:

   ```bash
   opencode models
   ```
3. **플러그인 설정 파일**인 `~/.config/opencode/cmd-slim.json`을 여세요.

4. **각 에이전트가 사용할 모델을 설정하세요.**

> [!TIP]
> **백그라운드 오케스트레이션의 작동 방식을 살펴보세요.** **[Orchestrator 프롬프트](https://github.com/itokun99/cmd-slim/blob/master/src/agents/orchestrator.ts#L28)**에는 작업 배정 규칙, 전문 에이전트 선택 로직, 백그라운드 작업 위임 기준이 담겨 있습니다. `@agentName <task>`로 서브에이전트를 호출해 직접 작업을 위임할 수도 있습니다.

> [!TIP]
> 기본 워크플로는 백그라운드 에이전트를 사용하므로 **[멀티플렉서 통합](docs/multiplexer-integration.md)을 활성화하는 것을 권장합니다.** 각 에이전트를 전용 Tmux, Zellij, Herdr, cmux, kitty 또는 WezTerm 분할 창에서 자동으로 엽니다. Orchestrator가 세션을 조율하는 동안 전문 에이전트의 작업을 실시간으로 확인할 수 있습니다.
>
> OpenCode v2에서는 공유 백그라운드 서비스나 명시적인 `--server` 옵션을 사용할 때 분할 창을 지원합니다. `--standalone`에서는 분할 창을 지원하지 않으며, 프로세스마다 진단 메시지를 한 번 표시합니다. 이 경우 v2의 기본 서브에이전트 화면을 사용하세요.

기본 생성 설정에는 `openai`와 `opencode-go` 프리셋이 모두 포함됩니다. 아래는 `openai` 프리셋 예시입니다.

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

`extends`를 사용하면 하나의 기본 프리셋을 상속할 수 있습니다. 예를 들어
`design` 프리셋이 `base`를 상속하고 Designer 모델만 재정의할 수 있습니다.
`/preset`으로 변경한 설정은 파일에 저장됩니다.

OpenCode v2에서는 서버의 설정 감시 기능이 변경을 반영한 뒤, 저장·적용한
프리셋의 추론 설정(`model`, `variant`, `temperature`, `options`)이 새로
실행하는 서브에이전트와 사이드바에 적용됩니다. 각 서브에이전트의 추론 설정은
첫 요청 전에 확정되며 이후에는 바뀌지 않습니다. 잘못된 설정 파일을 감지하면
마지막으로 확인한 정상 설정을 유지합니다. 기존 세션의 설정과 프롬프트, 도구,
정책, 스킬, MCP 변경은 OpenCode를 완전히 다시 로드해야 반영됩니다.
v1에서도 변경 사항을 적용하려면 OpenCode를 다시 로드하세요.
상속 예시와 우선순위는 **[설정 문서](docs/configuration.md#preset-inheritance)**를
참고하세요.

### 프리셋 문서

프리셋 문서가 최신 상태가 아닐 수 있으므로, 구성 방향을 참고하는 용도로 사용하세요.

- **[OpenAI 프리셋](docs/presets/openai-preset.md)** — 기본으로 생성되는 프리셋으로, 모든 에이전트가 OpenAI 모델을 사용합니다.
- **[OpenCode Go 프리셋](docs/presets/opencode-go-preset.md)** — 에이전트가 OpenCode Go 모델을 사용합니다. Orchestrator 모델이 멀티모달이 아니므로 시각 분석용 Observer 에이전트를 활성화합니다.
- **[작성자 프리셋](docs/presets/authors-preset.md)** — 작성자가 매일 사용하는 설정으로, 외부 스킬도 포함합니다.
- **[$30 프리셋](docs/presets/thirty-dollars-preset.md)** — 월 약 $30로 Codex Plus와 GitHub Copilot Pro를 중심으로 구성한 혼합 프로바이더 설정입니다.

### 대체 프로바이더 사용하기

사용자 지정 프로바이더나 여러 프로바이더를 조합해 사용하려면 **[설정 문서](docs/configuration.md)**를 참고하세요.

### ✅ 설정 확인하기

설치와 인증을 마치면 OpenCode를 실행해 모든 에이전트가 올바르게 설정되어 응답하는지 확인하세요.

```bash
opencode
```

그다음 아래 메시지를 입력하세요.

```
ping all agents
```

<div align="center">
  <img src="img/ping.png" alt="모든 에이전트 핑" width="600">
  <p><i>설정된 모든 에이전트가 온라인 상태임을 확인할 수 있습니다.</i></p>
</div>

응답하지 않는 에이전트가 있다면 프로바이더 인증과 설정 파일을 확인하세요.

---

<a id="meet-the-pantheon"></a>

## 🏛️ 판테온 만나보기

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

## 선택적으로 활성화하는 에이전트

### Observer: 침묵의 증인

> [!NOTE]
> **Observer를 별도 에이전트로 제공하는 이유는 무엇인가요?** Orchestrator 모델이 멀티모달이 아니라면 Observer를 활성화해 이미지, 스크린샷 등 시각 자료를 처리할 수 있습니다. Observer는 기본적으로 비활성화되어 있습니다. 활성화하면 주 추론 모델을 바꾸지 않고도 전용 멀티모달 에이전트를 사용할 수 있습니다. 설정 파일에서 `disabled_agents: []`와 `observer` 모델을 지정하세요. `opencode-go` 설치 프리셋은 Orchestrator 모델이 멀티모달이 아니므로 Observer를 자동으로 활성화합니다.
>
> `image_routing`을 생략하면 기존의 조건부 Observer 동작을 유지합니다. `"auto"`로 설정하면 첨부 파일을 `.opencode/images/<session>/`에 저장하고 경로로 위임합니다. `"direct"`는 이미지 자체를 메시지에 유지해 모델의 기본 이미지 인식 기능을 사용합니다.
>
> 저장된 이미지는 자동으로 삭제되지 않습니다. 더 이상 필요하지 않으면 `.opencode/images/` 전체나 특정 세션의 하위 디렉터리를 직접 삭제하세요. 삭제하면 이전 대화에서 해당 이미지 경로를 더 이상 사용할 수 없습니다. 세션이 없는 메시지의 이미지는 `.opencode/images/` 바로 아래에 저장됩니다.

<table>
  <tr>
    <td width="30%" align="center" valign="top">
      <br><sub><i>다른 이가 읽지 못하는 것을 읽는 눈.</i></sub>
    </td>
    <td width="70%" valign="top">

**읽기 전용 시각 분석** - 이미지, 스크린샷, PDF, 다이어그램을 해석합니다. 원본 파일의 바이트를 주 컨텍스트에 직접 넣지 않고, 구조화된 관찰 결과를 Orchestrator에게 전달합니다.

- 이미지, 스크린샷, 다이어그램 → `read` 도구(네이티브 이미지 지원)
- PDF → `read` 도구(PDF 미디어로 모델에 전달되며 텍스트 추출은 하지 않음)
- **기본적으로 비활성화** - `"disabled_agents": []`와 비전 지원 모델을 설정해 활성화하세요. `--preset=opencode-go`로 설치하면 `opencode-go/mimo-v2.5` 모델로 활성화됩니다. `"auto"`는 모델 능력에 따라 분기합니다. 비전 지원 모델은 첨부를 인라인으로 읽고, 비전이 아닌 체인만 저장 후 경로로 Observer에게 전달합니다. 이미지 자체를 Orchestrator의 메시지에 유지하려면 `"image_routing": "direct"`로 설정하세요. 자동 저장은 붙여넣은 PNG/JPEG/GIF/WebP만 대상으로 하며, PDF와 도구가 생성한 이미지는 자동 전달되지 않으므로 경로로 직접 위임하세요.

    </td>
  </tr>
  <tr>
    <td colspan="2">
      <b>프롬프트:</b> <a href="src/agents/observer.ts"><code>observer.ts</code></a>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <b>기본 모델:</b> <code>openai/gpt-6-luna</code> - <i>비전 지원 모델을 구성하여 활성화</i>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <b>추천 모델:</b> <code>mimo-v2.5</code> <code>qwen3.5-plus</code>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <b>모델 가이드:</b> 에이전트가 스크린샷, 이미지, PDF 및 기타 시각 파일을 읽게 하려면 비전 지원 모델을 선택하세요.
    </td>
  </tr>
</table>

---

<a id="skills"></a>

## 🧩 스킬

스킬은 에이전트의 시스템 프롬프트에 주입되어 판단, 워크플로, 도구 사용을
안내하는 지침입니다. 모델 컨텍스트 프로토콜(MCP) 서버와 달리 별도 프로세스를
실행하지 않으며, 에이전트가 작업에 맞춰 활성화하는 지침 모음입니다.

플러그인은 로드될 때 프로세스 내에 번들 스킬 8개를 등록합니다. 스킬 파일을
디스크에 복사하지 않으며, 업데이트는 재시작 후 적용됩니다.
`~/.config/opencode/skills/`에 같은 이름의 스킬 디렉터리가 있으면
번들 버전보다 로컬 스킬을 우선 사용합니다.

| 스킬 | 용도 | 기본 에이전트 | 호출 방법 |
|:----:|------|---------------|-----------|
| [`codemap`](src/skills/codemap/SKILL.md) | 코드베이스 전체를 다시 읽지 않고 구조를 파악하도록 돕는 계층형 코드맵 | `orchestrator` | `run codemap` |
| [`deepwork`](src/skills/deepwork/SKILL.md) | 단계별 검토를 포함한 대규모·고위험·다단계 코딩 워크플로 | `orchestrator` | `/deepwork <task>` |
| [`verification-planning`](src/skills/verification-planning/SKILL.md) | 단순하지 않은 변경에 앞서 프로젝트에 맞는 검증 방법과 근거를 계획 | `orchestrator` | 단순하지 않은 작업 전에 자동 활성화 |
| [`simplify`](src/skills/simplify/SKILL.md) | 기존 동작을 유지하면서 코드를 단순화해 가독성과 유지보수성을 개선 | `oracle` | 단순화를 요청하거나 코드 검토 중 활성화 |
| [`worktrees`](src/skills/worktrees/SKILL.md) | Git worktree로 고위험·병렬 작업을 위한 안전하고 독립된 작업 공간 구성 | `orchestrator` | `work in a worktree` |
| [`clonedeps`](src/skills/clonedeps/SKILL.md) | 에이전트가 라이브러리 내부를 검사하도록 의존성 소스를 로컬에 복제 | `orchestrator` | `clone dependencies` |
| [`reflect`](src/skills/reflect/SKILL.md) | 작업 과정에서 반복되는 불편을 재사용 가능한 스킬, 에이전트 또는 설정으로 해결 | `orchestrator` | `/reflect` |
| [`cmd-slim`](src/skills/cmd-slim/SKILL.md) | 플러그인 설정 자체를 안전하게 구성하고 개선 | `orchestrator` | 설정 조정을 요청 |

에이전트는 사용 권한을 부여받은 스킬만 활성화할 수 있습니다.
`~/.config/opencode/cmd-slim.json`의 에이전트별 `skills` 배열에서
허용할 스킬을 지정하세요. 스킬 이름을 나열하거나, `"*"`로 전체를 허용하고
`"!skill-name"`으로 특정 스킬을 제외할 수 있습니다.

자세한 내용은 **[스킬 문서](docs/skills.md)**를 참고하세요. 그림이 포함된 개요는

---

<a id="companion"></a>

## 🖥️ Companion

네이티브 소스와 릴리스는 **[oh-my-opencode-companion](https://github.com/itokun99/oh-my-opencode-companion)** 저장소로 분리되었습니다. 설치, 업데이트, 상태 연동은 플러그인에 남으며 기존 명령과 설정은 변경되지 않습니다.

Companion은 선택적으로 사용하는 데스크톱 플로팅 상태 창입니다.
현재 세션 상태와 작업 중인 에이전트를 실시간으로 표시하므로,
백그라운드 작업을 한눈에 파악할 수 있습니다.

<div align="center">
  <img src="img/companion.gif" alt="활성 에이전트를 보여 주는 Companion" width="600">
  <p><i>화면 왼쪽 아래에 표시되는 Companion.</i></p>
</div>

대화형 설치에서는 Companion 활성화 여부를 묻습니다. 기본값은 `no`입니다.
자동 설치에서는 다음 옵션으로 활성화하세요.

```bash
bunx cmd-slim@latest companion install
```

설정, 위치, 크기, 설치에 관한 자세한 내용은 **[Companion 문서](docs/companion.md)**를 참고하세요.

---

## 📚 문서

설치 문서부터 시작한 뒤, 필요한 기능이나 설정, 예시 프리셋 문서를 참고하세요.

<a id="features-and-workflows"></a>

### ✨ 기능과 워크플로

| 문서 | 내용 |
|-----|------|
| **[Council](docs/council.md)** | 키워드로 Orchestrator의 Council 모드를 활성화해 여러 모델을 병렬 실행하고 답변을 종합 |
| **[사용자 지정 에이전트](docs/configuration.md#custom-agents)** | 프롬프트, 모델, MCP 접근 권한, Orchestrator 위임 규칙을 지정해 전문 에이전트 정의 |
| **[ACP 에이전트](docs/acp-agents.md)** | Claude Code ACP, Gemini ACP 등 Agent Client Protocol(ACP) 호환 외부 에이전트에 작업을 위임하고, 도구 실행과 계획 진행 상황을 터미널 UI(TUI)에서 실시간으로 확인 |
| **[멀티플렉서 통합](docs/multiplexer-integration.md)** | Tmux, Zellij, Herdr, cmux, kitty 또는 WezTerm 분할 창에서 에이전트 작업을 실시간으로 확인 |
| **[Codemap](docs/codemap.md)** | 계층형 코드맵을 생성하여 대규모 코드베이스를 빠르게 파악 |
| **[Clonedeps](docs/clonedeps.md)** | 선택한 의존성 소스를 Git 추적에서 제외된 로컬 작업 공간에 복제해 내부 구현 확인 |
| **[Worktrees](docs/worktrees.md)** | `.slim/worktrees/`의 독립된 작업 공간에서 병렬·고위험 코딩 작업 수행 |
| **[프리셋 전환](docs/presets/preset-switching.md)** | `/preset`으로 실행 중에 에이전트 모델 프리셋 전환 |
| **[Interview](docs/interview.md)** | 브라우저 기반 질의응답으로 아직 구체화되지 않은 아이디어를 구조화된 마크다운 명세로 변환 |
| **[Companion](docs/companion.md)** | 파싱, 도움말, 타입을 위한 플로팅 창 Companion |

### ⚙️ 설정과 참고 문서

| 문서 | 내용 |
|-----|------|
| **[설치 가이드](docs/installation.md)** | 플러그인 설치, 명령줄 인터페이스(CLI) 옵션 사용, 설정 초기화, 설치 문제 해결 |
| **[OpenCode v2 호환성](docs/opencode-v2-compatibility.md)** | `opencode`에서 플러그인 실행, 기능 지원표, v2.3.0+ 호환 기준, 버전 고정 |
| **[설정](docs/configuration.md)** | 설정 파일 위치, 주석을 지원하는 JSON(JSONC), 프롬프트 재정의, 전체 옵션 설명 |
| **[마켓플레이스](docs/marketplace.md)** | 마켓플레이스 에이전트 패키지 설치, 확인, 활성화, 업데이트 |
| **[프로젝트별 사용자 지정](docs/project-local-customization.md)** | 저장소별 사용자 지정 에이전트, 프롬프트 재정의, 에이전트별 스킬 및 설정 우선순위 |
| **[백그라운드 오케스트레이션](docs/background-orchestration.md)** | 기본 백그라운드 서브에이전트 기능을 활용하는 작업 배정 중심의 Orchestrator 운영 방식 |
| **[유지보수 가이드](docs/maintainers.md)** | 이슈 분류 규칙, 라벨 의미, 지원 요청 전달 경로, 저장소 유지보수 워크플로 |
| **[스킬](docs/skills.md)** | `simplify`, `codemap`, `clonedeps`, `deepwork`, `verification-planning`, `reflect`, `worktrees`, `cmd-slim` 등 번들 스킬 |
| **[MCPs](docs/mcps.md)** | `context7`, `gh_grep` 및 에이전트별 MCP 권한 동작 방식 |
| **[도구](docs/tools.md)** | `webfetch`, LSP 도구, 코드 검색, 포매터 등 내장 도구 기능 |

---

## 🏛️ Contributors

See the list of contributors on GitHub:
[github.com/itokun99/cmd-slim/graphs/contributors](https://github.com/itokun99/cmd-slim/graphs/contributors).

## 📄 라이선스

MIT

---
