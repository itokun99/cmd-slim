/**
 * Per-agent model config, read from the host's per-mod store
 * (`~/.commandcode/mods/.store/<mod>.json`), so it can be edited as plain JSON
 * without the CLI. Values must be strings; objects are JSON-encoded.
 */

export const AGENT_NAMES = [
	'explorer',
	'oracle',
	'designer',
	'fixer',
	'observer',
	'council',
	'councillor',
] as const;

export type AgentName = (typeof AGENT_NAMES)[number];

export type AgentModelConfig = Partial<Record<AgentName, string>>;

export const MODELS_KEY = 'models';

export function parseAgentModels(raw: unknown): AgentModelConfig {
	if (typeof raw !== 'string' || raw.trim() === '') return {};
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return {};
	}
	if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
		return {};
	}
	const out: AgentModelConfig = {};
	for (const name of AGENT_NAMES) {
		const value = (parsed as Record<string, unknown>)[name];
		if (typeof value === 'string' && value.trim() !== '') {
			out[name] = value.trim();
		}
	}
	return out;
}

export function readAgentModels(
	store: { get: (key: string) => unknown } | undefined,
): AgentModelConfig {
	return parseAgentModels(store?.get(MODELS_KEY));
}

export function serializeAgentModels(config: AgentModelConfig): string {
	const clean: Record<string, string> = {};
	for (const name of AGENT_NAMES) {
		const value = config[name];
		if (typeof value === 'string' && value.trim() !== '')
			clean[name] = value.trim();
	}
	return JSON.stringify(clean, null, 2);
}

export type SetModelResult =
	| { ok: true; config: AgentModelConfig }
	| { ok: false; error: string };

export function applyModelEdit(
	config: AgentModelConfig,
	agent: string,
	model: string | undefined,
): SetModelResult {
	if (!AGENT_NAMES.includes(agent as AgentName)) {
		return {
			ok: false,
			error: `unknown agent "${agent}" (known: ${AGENT_NAMES.join(', ')})`,
		};
	}
	const next: AgentModelConfig = { ...config };
	if (model === undefined || model.trim() === '') {
		delete next[agent as AgentName];
		return { ok: true, config: next };
	}
	next[agent as AgentName] = model.trim();
	return { ok: true, config: next };
}

export function describeModels(config: AgentModelConfig): string {
	const lines = AGENT_NAMES.map(
		(name) => `  ${name}: ${config[name] ?? '(inherit)'}`,
	);
	return lines.join('\n');
}
