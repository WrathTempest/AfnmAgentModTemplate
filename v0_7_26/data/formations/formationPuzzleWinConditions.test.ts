import { describe, test, expect } from 'vitest';
import { glob } from 'glob';
import { readFile } from 'fs/promises';
import { mapInBatches } from '../../test/mapInBatches';

// Validates every formationPuzzle step authored in the source tree: each win
// condition glyph must be satisfiable, i.e. enough placements of that glyph's
// grid symbol must be available from the layout (pre-placed) plus the pool
// glyphs. A win condition referencing a glyph that exists nowhere makes the
// puzzle impossible to solve.
//
// This walks the raw source rather than importing typed data because the
// puzzles are buried inside event step trees across many location/character
// files; a text sweep is the simplest way to cover them all.

// Glyph node ids are:
//   absorber{All|One}{1-9}                          -- grid symbol a{n} / o{n}
//   absorberEach{1-9}                                -- grid symbol e{n}  (all 4 sides)
//   absorberEach(T|B|LR|TB|TBL|...){1-9}            -- grid symbol eT{n}, eTB{n}, etc.
//   absorberEach{S}{Ns}                             -- per-side thresholds, one digit per
//                                                      side in the same order as {S}
//                                                      (e.g. absorberEachLR68 -> L=6, R=8)
// See formationNodes.tsx (MODE_PREFIX + EACH_SUBSET_SIDES).
const glyphIdToSymbol = (id: string): string | null => {
  const m = id.match(/^absorber(All|One|Each(?:[TBLR]{1,4})?)([1-9]+)$/);
  if (!m) return null;
  if (m[1] === 'All') return 'a' + m[2];
  if (m[1] === 'One') return 'o' + m[2];
  return 'e' + m[1].slice(4) + m[2];
};

// Glyph grid symbols: a{n} | o{n} | e{n} | eT{n} | eTB{n} | eTBL{n} | ...
// Per-side thresholds extend the digit run: eLR68, eTBL321, eLTRB4499, etc.
// Up to four sides are supported (L, T, R, B in any combination).
const isGlyphToken = (base: string): boolean =>
  /^[ao][1-9]$/.test(base) || /^e([TBLR]{1,4})?[1-9]+$/.test(base);

interface Problem {
  file: string;
  detail: string;
}

const checkFile = async (filePath: string): Promise<Problem[]> => {
  const content = await readFile(filePath, 'utf8');
  if (!content.includes("kind: 'formationPuzzle'")) return [];

  // Collect each occurrence of layout / pool glyphs / winCondition with its
  // source offset so they can be paired by document order: within one puzzle a
  // layout is followed by its pool glyphs, then its winCondition, before the
  // next layout begins.
  const layouts = [...content.matchAll(/layout:\s*`([^`]*)`/g)].map((m) => ({
    i: m.index ?? 0,
    v: m[1],
  }));
  const glyphArrays = [...content.matchAll(/glyphs:\s*\[([^\]]*)\]/g)].map((m) => ({
    i: m.index ?? 0,
    v: m[1],
  }));
  const wins = [...content.matchAll(/winCondition:\s*\[([^\]]*)\]/g)].map((m) => ({
    i: m.index ?? 0,
    v: m[1],
  }));

  const problems: Problem[] = [];

  for (let li = 0; li < layouts.length; li++) {
    const layout = layouts[li];
    const nextLayoutI = li + 1 < layouts.length ? layouts[li + 1].i : Infinity;
    const glyphArr = glyphArrays.find((x) => x.i > layout.i && x.i < nextLayoutI);
    const win = wins.find((x) => x.i > layout.i && x.i < nextLayoutI);
    if (!win) continue; // layout not tied to a win condition

    // Count pre-placed glyph tokens in the layout, e.g. `o5`, `a7:<`.
    const layoutCount: Record<string, number> = {};
    for (const line of layout.v.split('\n')) {
      for (const token of line.trim().split(/\s+/).filter(Boolean)) {
        const base = token.split(':')[0];
        if (isGlyphToken(base)) layoutCount[base] = (layoutCount[base] ?? 0) + 1;
      }
    }

    // Count glyphs supplied by the pool.
    const poolCount: Record<string, number> = {};
    if (glyphArr) {
      for (const entry of glyphArr.v.matchAll(/nodeId:\s*'([^']+)'\s*,\s*count:\s*(\d+)/g)) {
        const sym = glyphIdToSymbol(entry[1]);
        if (sym) poolCount[sym] = (poolCount[sym] ?? 0) + Number(entry[2]);
      }
    }

    const winConditions = [
      ...win.v.matchAll(/glyph:\s*'([^']+)'\s*,\s*minActivated:\s*(\d+)/g),
    ].map((m) => ({ glyph: m[1], min: Number(m[2]) }));

    for (const wc of winConditions) {
      const inLayout = layoutCount[wc.glyph] ?? 0;
      const inPool = poolCount[wc.glyph] ?? 0;
      const available = inLayout + inPool;
      if (available < wc.min) {
        problems.push({
          file: filePath,
          detail: `glyph '${wc.glyph}' needs ${wc.min} activated, but only ${available} available (layout ${inLayout} + pool ${inPool})`,
        });
      }
    }
  }

  return problems;
};

describe('Formation puzzles', () => {
  test('every win-condition glyph is satisfiable from the layout and pool', async () => {
    const files = await glob('src/**/*.{ts,tsx}', {
      ignore: ['**/*.d.ts', '**/*.test.ts'],
    });

    const results = await mapInBatches(files, checkFile);
    const failures = results.flat();

    if (failures.length > 0) {
      console.error('Unsatisfiable formation puzzle win conditions:');
      failures.forEach((f) => console.error(` - ${f.file}: ${f.detail}`));
    }

    expect(failures).toEqual([]);
  }, 50000);
});
