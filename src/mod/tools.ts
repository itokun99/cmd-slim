import type { ModApi, ToolModule } from './mod-api';

const CHANGED_FILES: ToolModule = {
  schema: {
    name: 'cmd_slim_changed_files',
    description:
      'List files changed in the working tree (git status), with a one-line count. Read-only.',
    input_schema: { type: 'object', properties: {}, required: [] },
  },
  readOnly: true,
  run: async () => ({
    ok: true,
    content: [{ type: 'text', text: 'registered at factory time' }],
  }),
};

export function registerTools(cmd: ModApi): void {
  cmd.addTool({
    schema: CHANGED_FILES.schema,
    readOnly: true,
    run: async () => {
      const { stdout, stderr, code } = await cmd.exec({
        command: 'git',
        args: ['status', '--porcelain'],
      });
      if (code !== 0) {
        return { ok: false, error: stderr.trim() || `git exited ${code}` };
      }
      const files = stdout.split('\n').filter(Boolean);
      const list = files.length > 0 ? files.join('\n') : '(clean working tree)';
      return {
        ok: true,
        content: [{ type: 'text', text: `${files.length} changed\n${list}` }],
      };
    },
  });

  cmd.addTool({
    schema: {
      name: 'cmd_slim_worktree_list',
      description:
        'List git worktrees with their branch and path, to pick an isolated lane. Read-only.',
      input_schema: { type: 'object', properties: {}, required: [] },
    },
    readOnly: true,
    run: async () => {
      const { stdout, stderr, code } = await cmd.exec({
        command: 'git',
        args: ['worktree', 'list', '--porcelain'],
      });
      if (code !== 0) {
        return { ok: false, error: stderr.trim() || `git exited ${code}` };
      }
      return { ok: true, content: [{ type: 'text', text: stdout.trim() }] };
    },
  });
}
