import { expect, it } from 'vitest';
import { soulShardDelveConfigs } from '../../data/soulShardDelve/soulShardDelves';
import { generateDelveGrid } from './generateDelveGrid';

it.each(soulShardDelveConfigs)(
  'routes power to every open tile in $key at every threshold',
  (config) => {
    const max = config.thresholdEvents.length;
    for (let threshold = 0; threshold <= max; threshold++) {
      const { gridCells, fixedCells } = generateDelveGrid(config, threshold, max, 1);
      const source = Object.entries(fixedCells).find(([, cell]) => cell.isSource);
      if (!source || !source[1].output) throw new Error('Missing source output');
      const [sx, sy] = source[0].split('-').map(Number);
      const { left = 0, right = 0, top = 0, bottom = 0 } = source[1].output;
      const reached = new Set<string>();
      const pending = [`${sx + right - left}-${sy + bottom - top}`];
      while (pending.length) {
        const key = pending.pop()!;
        if (reached.has(key) || !gridCells.has(key) || fixedCells[key]) continue;
        reached.add(key);
        const [x, y] = key.split('-').map(Number);
        pending.push(`${x - 1}-${y}`, `${x + 1}-${y}`, `${x}-${y - 1}`, `${x}-${y + 1}`);
      }
      if (config.key === 'ghoulShard') expect(reached.has('53-49')).toBe(true);
      expect(reached.size).toBe(gridCells.size - Object.keys(fixedCells).length);
    }
  },
);
