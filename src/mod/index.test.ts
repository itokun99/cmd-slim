import { describe, expect, test } from 'bun:test';
import cmdSlimMod from './index';
import type { ModApi } from './mod-api';

type Registered = {
  agents: string[];
  tools: string[];
  commands: string[];
  flags: string[];
  renderers: string[];
  skillsPaths: string[];
  hooks: number;
  events: string[];
};

function createRecordingApi(): {
  api: ModApi;
  seen: Registered;
  prompt: () => string;
} {
  const seen: Registered = {
    agents: [],
    tools: [],
    commands: [],
    flags: [],
    renderers: [],
    skillsPaths: [],
    hooks: 0,
    events: [],
  };
  const flagValues = new Map<string, boolean | string>();
  let systemPrompt = '';

  const api = {
    name: 'cmd-slim',
    cwd: '/tmp',
    addAgent: (agent: { name: string }) => {
      seen.agents.push(agent.name);
      return {};
    },
    addTool: (tool: { schema: { name: string } }) => {
      seen.tools.push(tool.schema.name);
      return {};
    },
    addCommand: (command: { name: string }) => {
      seen.commands.push(command.name);
      return {};
    },
    addFlag: (name: string, spec: { default?: boolean | string }) => {
      seen.flags.push(name);
      flagValues.set(name, spec.default ?? false);
      return {};
    },
    addRenderer: (type: string) => {
      seen.renderers.push(type);
      return {};
    },
    addSkillsPath: (path: string) => {
      seen.skillsPaths.push(path);
      return {};
    },
    hooks: (hooks: {
      appendSystemPrompt?: (a: { state: unknown }) => string | undefined;
    }) => {
      seen.hooks += 1;
      systemPrompt = hooks.appendSystemPrompt?.({ state: {} }) ?? '';
      return {};
    },
    on: (event: string) => {
      seen.events.push(event);
      return {};
    },
    getFlag: (name: string) => flagValues.get(name),
    showEntry: () => {},
    exec: async () => ({ stdout: '', stderr: '', code: 0 }),
    ui: { notify: () => {}, setStatus: () => {} },
  } as unknown as ModApi;

  return { api, seen, prompt: () => systemPrompt };
}

describe('cmd-slim mod factory', () => {
  test('registers every specialist agent', () => {
    const { api, seen } = createRecordingApi();
    cmdSlimMod(api);
    expect(seen.agents).toEqual([
      'explorer',
      'oracle',
      'designer',
      'fixer',
      'observer',
      'council',
      'councillor',
    ]);
  });

  test('registers tools, commands, renderer, flags, skills path, hooks', () => {
    const { api, seen } = createRecordingApi();
    cmdSlimMod(api);
    expect(seen.tools).toContain('cmd_slim_changed_files');
    expect(seen.tools).toContain('cmd_slim_worktree_list');
    expect(seen.commands).toContain('cmd-slim');
    expect(seen.commands).toContain('cmd-slim-agents');
    expect(seen.renderers).toContain('cmd-slim-status');
    expect(seen.flags).toContain('council-reminder');
    expect(seen.flags).toContain('phase-reminder');
    expect(seen.skillsPaths).toContain('./skills');
    expect(seen.hooks).toBe(1);
    expect(seen.events).toContain('subagent_start');
  });

  test('system prompt carries orchestrator routing for every specialist', () => {
    const { api, prompt } = createRecordingApi();
    cmdSlimMod(api);
    const text = prompt();
    expect(text).toContain('You are Orchestrator');
    for (const name of [
      'explorer',
      'oracle',
      'designer',
      'fixer',
      'council',
      'observer',
    ]) {
      expect(text).toContain(`@${name}`);
    }
    expect(text).not.toContain('opencode');
  });

  test('system prompt is byte-stable across calls', () => {
    const first = createRecordingApi();
    cmdSlimMod(first.api);
    const second = createRecordingApi();
    cmdSlimMod(second.api);
    expect(first.prompt()).toBe(second.prompt());
  });
});
