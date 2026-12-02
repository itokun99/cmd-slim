/**
 * Hand-rolled ModApi types: `@commandcode/harness` is not published on npm, so
 * the mod declares the surface it uses, mirroring the host's bundled
 * `mod-builder/reference/api.md`.
 */

export type ToolResult =
	| { ok: true; content: unknown[] }
	| { ok: false; error: string };

export type ToolModule = {
	schema: {
		name: string;
		description: string;
		input_schema: Record<string, unknown>;
	};
	readOnly?: boolean;
	run: (args: {
		input: Record<string, unknown>;
		signal?: AbortSignal;
	}) => Promise<ToolResult>;
};

export type CommandHandlerResult =
	| { message: string }
	| { prompt: string }
	| undefined;

export type CommandModule = {
	name: string;
	description?: string;
	argumentHint?: string;
	handler: (args: {
		args: string;
		cwd: string;
		exec: (spec: {
			command: string;
			args?: string[];
		}) => Promise<{ stdout: string; stderr: string; code: number }>;
	}) => CommandHandlerResult | Promise<CommandHandlerResult>;
};

export type ModHooks = {
	appendSystemPrompt?: (args: { state: unknown }) => string | undefined;
	beforeToolCall?: (args: {
		toolName: string;
		input: Record<string, unknown>;
	}) =>
		| { block?: boolean; additionalContext?: string }
		| undefined
		| Promise<unknown>;
	onSessionStart?: (args: unknown) => void;
};

export type AgentModule = {
	name: string;
	description: string;
	systemPrompt: string;
	tools?: '*' | readonly string[];
	model?: string;
};

export type FlagSpec = {
	type: 'boolean' | 'string';
	default?: boolean | string;
	description?: string;
};

export type ModApi = {
	readonly name: string;
	readonly cwd: string;
	addAgent: (agent: AgentModule) => unknown;
	addTool: (tool: ToolModule) => unknown;
	addCommand: (command: CommandModule) => unknown;
	addFlag: (name: string, spec: FlagSpec) => unknown;
	addRenderer: (
		customType: string,
		render: (data: unknown) => readonly string[],
	) => unknown;
	addSkillsPath: (path: string) => unknown;
	store: {
		get: (key: string) => unknown;
		set: (key: string, value: string) => Promise<void>;
		delete: (key: string) => Promise<void>;
	};
	hooks: (hooks: ModHooks) => unknown;
	on: (event: string, handler: (payload: unknown) => void) => unknown;
	getFlag: (name: string) => boolean | string | undefined;
	showEntry: (customType: string, data?: unknown) => void;
	exec: (spec: { command: string; args?: string[]; cwd?: string }) => Promise<{
		stdout: string;
		stderr: string;
		code: number;
	}>;
	ui: {
		notify: (message: string, level?: 'info' | 'warning' | 'error') => void;
		setStatus: (text: string) => void;
	};
};
