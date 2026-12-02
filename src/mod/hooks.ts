import type { ModApi } from './mod-api';
import { buildOrchestratorPrompt } from './orchestrator-prompt';

const ORCHESTRATOR_PROMPT = buildOrchestratorPrompt();

const PHASE_REMINDER_TEXT =
  'Scheduler workflow: pick the lightest workflow that fits. Direct work: execute and verify proportionately. Otherwise: plan lanes, dispatch background specialists, track task IDs, await completion, reconcile results, verify.';

export function registerHooks(cmd: ModApi): void {
  cmd.hooks({
    appendSystemPrompt: () => {
      const parts = [ORCHESTRATOR_PROMPT];
      if (cmd.getFlag('phase-reminder') === true)
        parts.push(PHASE_REMINDER_TEXT);
      return parts.join('\n\n');
    },
  });

  cmd.on('subagent_start', (payload) => {
    if (cmd.getFlag('council-reminder') !== true) return;
    const data = payload as { subagentType?: string } | undefined;
    if (data?.subagentType !== 'council') return;
    cmd.ui.notify(
      'council started as a standalone lane; confirm scope',
      'info',
    );
  });
}
