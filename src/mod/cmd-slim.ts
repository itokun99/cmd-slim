import { registerCommands } from './commands';
import { registerHooks } from './hooks';
import type { AgentModule, ModApi } from './mod-api';
import { readAgentModels } from './model-config';
import { AGENT_DESCRIPTIONS } from './orchestrator-prompt';
import {
	COUNCIL_AGENT_PROMPT,
	COUNCILLOR_PROMPT,
	DESIGNER_PROMPT,
	EXPLORER_PROMPT,
	FIXER_PROMPT,
	OBSERVER_PROMPT,
	ORACLE_PROMPT,
} from './prompts';
import { registerTools } from './tools';

const READ_ONLY_TOOLS = [
	'read_file',
	'read_directory',
	'grep',
	'glob',
	'web_search',
	'web_fetch',
] as const;

const SPECIALISTS: readonly Omit<AgentModule, 'model'>[] = [
	{
		name: 'explorer',
		description: AGENT_DESCRIPTIONS.explorer,
		systemPrompt: EXPLORER_PROMPT,
		tools: READ_ONLY_TOOLS,
	},
	{
		name: 'oracle',
		description: AGENT_DESCRIPTIONS.oracle,
		systemPrompt: ORACLE_PROMPT,
		tools: READ_ONLY_TOOLS,
	},
	{
		name: 'designer',
		description: AGENT_DESCRIPTIONS.designer,
		systemPrompt: DESIGNER_PROMPT,
		tools: '*',
	},
	{
		name: 'fixer',
		description: AGENT_DESCRIPTIONS.fixer,
		systemPrompt: FIXER_PROMPT,
		tools: '*',
	},
	{
		name: 'observer',
		description: AGENT_DESCRIPTIONS.observer,
		systemPrompt: OBSERVER_PROMPT,
		tools: ['read_file', 'read_directory'],
	},
	{
		name: 'council',
		description: AGENT_DESCRIPTIONS.council,
		systemPrompt: COUNCIL_AGENT_PROMPT,
		tools: [],
	},
	{
		name: 'councillor',
		description: AGENT_DESCRIPTIONS.councillor,
		systemPrompt: COUNCILLOR_PROMPT,
		tools: READ_ONLY_TOOLS,
	},
];

export default function cmdSlimMod(cmd: ModApi): void {
	const models = readAgentModels(cmd.store);
	for (const agent of SPECIALISTS) {
		const model = models[agent.name as keyof typeof models];
		cmd.addAgent(model ? { ...agent, model } : agent);
	}

	cmd.addFlag('council-reminder', {
		type: 'boolean',
		default: true,
		description: 'Remind the Orchestrator that @council is never the only lane',
	});
	cmd.addFlag('phase-reminder', {
		type: 'boolean',
		default: false,
		description: 'Append the scheduler phase reminder to every request',
	});

	cmd.addSkillsPath('../skills');

	registerTools(cmd);
	registerHooks(cmd);
	registerCommands(cmd);

	cmd.addRenderer('cmd-slim-status', (data) => {
		const payload = data as { agents?: readonly string[] } | undefined;
		const names = payload?.agents?.join(', ') ?? 'orchestrator';
		return [`◆ cmd-slim · specialists: ${names}`];
	});
}

export type { ModHooks } from './mod-api';
