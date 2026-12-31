// @vitest-environment node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { transformSync } from '@babel/core';
import compiler, { type LoggerEvent } from 'babel-plugin-react-compiler';
import { expect, it } from 'vitest';

// Ref reads during render and mismatched manual dependencies silently disable
// every compiler cache in these frequently updated presentation components.
it.each(['AvatarComponent', 'CombatEntityComponent', 'BuffArc', 'BuffFloat', 'BuffGround'])(
  'keeps React compiler optimization enabled for %s',
  (component) => {
    const url = new URL(`./${component}.tsx`, import.meta.url);
    const events: LoggerEvent[] = [];
    transformSync(readFileSync(url, 'utf8'), {
      filename: fileURLToPath(url),
      configFile: false,
      babelrc: false,
      parserOpts: { plugins: ['typescript', 'jsx'] },
      plugins: [
        [
          compiler,
          {
            logger: {
              logEvent: (_filename: string | null, event: LoggerEvent) => events.push(event),
            },
          },
        ],
      ],
    });
    expect(
      events.filter((event) =>
        ['CompileError', 'CompileSkip', 'PipelineError'].includes(event.kind),
      ),
    ).toEqual([]);
    expect(events.some((event) => event.kind === 'CompileSuccess' && event.memoBlocks > 0)).toBe(
      true,
    );
  },
);
