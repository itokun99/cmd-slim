/**
 * Offline verification of the packed mod: runs the factory against a recording
 * API and fails when a required surface is missing from the registration list.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import cmdSlimMod from '../src/mod/cmd-slim';
import type { ModApi } from '../src/mod/mod-api';

const REQUIRED_AGENTS = [
	'explorer',
	'oracle',
	'designer',
	'fixer',
	'observer',
	'council',
	'councillor',
];
const REQUIRED_COMMANDS = ['cmd-slim', 'cmd-slim-agents'];
const REQUIRED_TOOLS = ['cmd_slim_changed_files', 'cmd_slim_worktree_list'];

const seen = {
	agents: [] as string[],
	commands: [] as string[],
	tools: [] as string[],
	renderers: [] as string[],
	skillsPaths: [] as string[],
	hooks: 0,
};

const api = {
	name: 'cmd-slim',
	cwd: process.cwd(),
	addAgent: (a: { name: string }) => seen.agents.push(a.name),
	addCommand: (c: { name: string }) => seen.commands.push(c.name),
	addTool: (t: { schema: { name: string } }) => seen.tools.push(t.schema.name),
	addFlag: () => undefined,
	addRenderer: (type: string) => seen.renderers.push(type),
	addSkillsPath: (p: string) => seen.skillsPaths.push(p),
	hooks: () => {
		seen.hooks += 1;
	},
	on: () => undefined,
	getFlag: () => undefined,
	showEntry: () => undefined,
	exec: async () => ({ stdout: '', stderr: '', code: 0 }),
	ui: { notify: () => undefined, setStatus: () => undefined },
} as unknown as ModApi;

cmdSlimMod(api);

const failures: string[] = [];
for (const name of REQUIRED_AGENTS) {
	if (!seen.agents.includes(name)) failures.push(`missing agent: ${name}`);
}
for (const name of REQUIRED_COMMANDS) {
	if (!seen.commands.includes(name)) failures.push(`missing command: ${name}`);
}
for (const name of REQUIRED_TOOLS) {
	if (!seen.tools.includes(name)) failures.push(`missing tool: ${name}`);
}
if (seen.hooks < 1) failures.push('no hooks registered');
if (seen.skillsPaths.length < 1) failures.push('no skills path registered');
// The host resolves skills paths against the factory file's directory.
const factoryDir = new URL('../src/mod/', import.meta.url);
for (const skillsPath of seen.skillsPaths) {
	const resolved = new URL(skillsPath, factoryDir);
	if (!existsSync(resolved)) {
		failures.push(
			`skills path does not exist from src/mod: ${skillsPath} -> ${fileURLToPath(resolved)}`,
		);
	}
}
if (seen.renderers.length < 1) failures.push('no renderer registered');

if (failures.length > 0) {
	console.error(`verify:mod FAILED\n${failures.join('\n')}`);
	process.exit(1);
}

const parts = [
	`${seen.agents.length} agents`,
	`${seen.commands.length} commands`,
	`${seen.tools.length} tools`,
	`${seen.renderers.length} renderers`,
	`${seen.hooks} hook set`,
];
console.log(`verify:mod PASSED — ${parts.join(', ')}`);
