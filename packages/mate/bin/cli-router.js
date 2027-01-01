const JS_COMMANDS = new Set(['create', 'dev', 'build', 'preview', 'view']);
const VERSION_ALIASES = new Set(['version', '--version', '-V']);

export function parseCliArgs(argv) {
  const [first = ''] = argv;

  if (VERSION_ALIASES.has(first)) {
    return { type: 'version' };
  }

  if (first === 'manifest') {
    return { type: 'delegate', args: ['--manifest', ...argv.slice(1)] };
  }

  if (JS_COMMANDS.has(first)) {
    return {
      type: 'js-command',
      command: first,
      args: argv.slice(1),
    };
  }

  return {
    type: 'delegate',
    args: argv,
  };
}

export { JS_COMMANDS, VERSION_ALIASES };
