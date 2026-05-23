import { type Plugin, tool } from '@opencode-ai/plugin';

export const SessionContextPlugin: Plugin = async () => ({
  tool: {
    session_context: tool({
      description:
        "Get the current opencode session metadata: session ID, working directory, and worktree root.",
      args: {},
      async execute(_args, context) {
        const { sessionID, directory, worktree } = context;

        return [
          `Session ID: ${sessionID}`,
          `Working Directory: ${directory}`,
          `Worktree Root: ${worktree || directory}`,
        ].join('\n');
      },
    }),
  },
});
