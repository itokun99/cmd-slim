import type { ModApi } from './mod-api';

const SPECIALIST_LIST =
  'explorer · oracle · designer · fixer · observer · council · councillor';

export function registerCommands(cmd: ModApi): void {
  cmd.addCommand({
    name: 'cmd-slim',
    description:
      'Show cmd-slim status: registered specialists and active flags',
    handler: () => {
      const council = cmd.getFlag('council-reminder') === true ? 'on' : 'off';
      const phase = cmd.getFlag('phase-reminder') === true ? 'on' : 'off';
      cmd.showEntry('cmd-slim-status', {
        agents: SPECIALIST_LIST.split(' · '),
      });
      return {
        message: `cmd-slim — specialists: ${SPECIALIST_LIST}\nflags: council-reminder=${council} phase-reminder=${phase}`,
      };
    },
  });

  cmd.addCommand({
    name: 'cmd-slim-agents',
    description: 'List the specialists this mod registers',
    handler: () => ({ message: `cmd-slim specialists: ${SPECIALIST_LIST}` }),
  });
}
