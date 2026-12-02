import type { ModApi } from './mod-api';
import {
	AGENT_NAMES,
	applyModelEdit,
	describeModels,
	MODELS_KEY,
	readAgentModels,
	serializeAgentModels,
} from './model-config';

const SPECIALIST_LIST =
	'explorer · oracle · designer · fixer · observer · council · councillor';

export function registerCommands(cmd: ModApi): void {
	cmd.addCommand({
		name: 'cmd-slim',
		description: 'Show cmd-slim status: specialists, model overrides and flags',
		handler: () => {
			const council = cmd.getFlag('council-reminder') === true ? 'on' : 'off';
			const phase = cmd.getFlag('phase-reminder') === true ? 'on' : 'off';
			const models = readAgentModels(cmd.store);
			cmd.showEntry('cmd-slim-status', {
				agents: SPECIALIST_LIST.split(' · '),
			});
			return {
				message: [
					`cmd-slim — specialists: ${SPECIALIST_LIST}`,
					'models:',
					describeModels(models),
					`flags: council-reminder=${council} phase-reminder=${phase}`,
					'store: ~/.commandcode/mods/.store/cmd-slim.json',
				].join('\n'),
			};
		},
	});

	cmd.addCommand({
		name: 'cmd-slim-agents',
		description: 'List the specialists this mod registers',
		handler: () => ({ message: `cmd-slim specialists: ${SPECIALIST_LIST}` }),
	});

	cmd.addCommand({
		name: 'cmd-slim-model',
		description:
			'Set or clear a specialist model, e.g. /cmd-slim-model oracle claude-opus-5-5',
		argumentHint: '<agent> [model|clear]',
		handler: async ({ args }) => {
			const [agent, ...rest] = args.trim().split(/\s+/).filter(Boolean);
			if (!agent) {
				return {
					message: [
						`agents: ${AGENT_NAMES.join(', ')}`,
						'models:',
						describeModels(readAgentModels(cmd.store)),
					].join('\n'),
				};
			}
			const model = rest.join(' ');
			const result = applyModelEdit(
				readAgentModels(cmd.store),
				agent,
				model === '' || model === 'clear' || model === 'inherit'
					? undefined
					: model,
			);
			if (!result.ok) return { message: `cmd-slim: ${result.error}` };
			await cmd.store.set(MODELS_KEY, serializeAgentModels(result.config));
			return {
				message: `saved. restart the session (or /reload) to apply.\nmodels:\n${describeModels(result.config)}`,
			};
		},
	});
}
