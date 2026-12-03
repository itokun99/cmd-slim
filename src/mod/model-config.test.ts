import { describe, expect, test } from 'bun:test';
import cmdSlimMod from './cmd-slim';
import type { ModApi } from './mod-api';
import {
	applyModelEdit,
	parseAgentModels,
	serializeAgentModels,
} from './model-config';

type Recorder = {
	agents: Array<{ name: string; model?: string }>;
	commands: string[];
	store: Map<string, string>;
};

function createApi(seed?: Record<string, string>): {
	api: ModApi;
	seen: Recorder;
} {
	const seen: Recorder = {
		agents: [],
		commands: [],
		store: new Map(Object.entries(seed ?? {})),
	};
	const flags = new Map<string, boolean | string>();
	const api = {
		name: 'cmd-slim',
		cwd: '/tmp',
		addAgent: (agent: { name: string; model?: string }) => {
			seen.agents.push({ name: agent.name, model: agent.model });
			return {};
		},
		addTool: () => ({}),
		addCommand: (c: { name: string }) => {
			seen.commands.push(c.name);
			return {};
		},
		addFlag: (name: string, spec: { default?: boolean | string }) => {
			flags.set(name, spec.default ?? false);
			return {};
		},
		addRenderer: () => ({}),
		addSkillsPath: () => ({}),
		store: {
			get: (key: string) => seen.store.get(key),
			set: async (key: string, value: string) => {
				seen.store.set(key, value);
			},
			delete: async (key: string) => {
				seen.store.delete(key);
			},
		},
		hooks: () => ({}),
		on: () => ({}),
		getFlag: (name: string) => flags.get(name),
		showEntry: () => undefined,
		exec: async () => ({ stdout: '', stderr: '', code: 0 }),
		ui: { notify: () => undefined, setStatus: () => undefined },
	} as unknown as ModApi;
	return { api, seen };
}

describe('per-agent model config', () => {
	test('parse rejects malformed and non-string values', () => {
		expect(parseAgentModels(undefined)).toEqual({});
		expect(parseAgentModels('not json')).toEqual({});
		expect(parseAgentModels('[1,2]')).toEqual({});
		expect(
			parseAgentModels('{"oracle":42,"explorer":"  a/b  ","junk":"x"}'),
		).toEqual({
			explorer: 'a/b',
		});
	});

	test('edit sets and clears a model, rejecting unknown agents', () => {
		const set = applyModelEdit({}, 'oracle', 'claude-opus-5-5');
		expect(set).toEqual({ ok: true, config: { oracle: 'claude-opus-5-5' } });
		const cleared = applyModelEdit({ oracle: 'x' }, 'oracle', undefined);
		expect(cleared).toEqual({ ok: true, config: {} });
		expect(applyModelEdit({}, 'nope', 'x').ok).toBe(false);
	});

	test('serialized output round-trips', () => {
		const text = serializeAgentModels({ oracle: 'a/b', fixer: 'c/d' });
		expect(parseAgentModels(text)).toEqual({ oracle: 'a/b', fixer: 'c/d' });
	});

	test('agents inherit when no store entry exists', () => {
		const { api, seen } = createApi();
		cmdSlimMod(api);
		expect(seen.agents.every((a) => a.model === undefined)).toBe(true);
	});

	test('store models are applied to the matching agents only', () => {
		const { api, seen } = createApi({
			models: JSON.stringify({
				oracle: 'anthropic/claude-opus-5-5',
				fixer: 'x/y',
			}),
		});
		cmdSlimMod(api);
		const byName = Object.fromEntries(
			seen.agents.map((a) => [a.name, a.model]),
		);
		expect(byName.oracle).toBe('anthropic/claude-opus-5-5');
		expect(byName.fixer).toBe('x/y');
		expect(byName.explorer).toBeUndefined();
	});

	test('registers the model command', () => {
		const { api, seen } = createApi();
		cmdSlimMod(api);
		expect(seen.commands).toContain('cmd-slim-model');
	});
});
