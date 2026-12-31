import { describe, test, expect } from 'vitest';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

import { ORIGINAL_SNAPSHOT_VARS, createOriginalSnapshot } from './originalSnapshotVars';
import { combatStatistics, type CombatStatsMap } from '../types/stat';
import type { CombatEntity } from '../types/entity';
import type { Buff } from '../types/buff';

/**
 * Only the stat half of `original_*` is a list that can fall behind content, and a
 * stat missing from it evaluates as 0 rather than erroring.
 *
 * The scan reads source text, so it sees `original_hp` but not the far more common
 * `original_${flag(buff.name)}`. That blind spot is why an earlier version of this
 * file reported `hp` as the only `original_*` in the game, and the buff-count half of
 * the namespace was dropped on that evidence. The template form is asserted on
 * directly below.
 */
const repoRoot = join(__dirname, '..', '..');

const ORIGINAL_TOKEN = /original_([A-Za-z_][A-Za-z0-9_]*)/g;
/** The `original_${flag(...)}` form, which resolves to a buff name at runtime. */
const ORIGINAL_TEMPLATE = /original_\$\{/g;
const COMBAT_STATS = new Set<string>(combatStatistics);

interface Usage {
  /** Repo-relative path, e.g. `src/data/techniques/blood/2/bleedingMark.ts`. */
  file: string;
  line: number;
  /** The variable name without the `original_` prefix. */
  name: string;
}

const collectSourceFiles = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(full, out);
    } else if (/\.(ts|tsx|json)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) {
      out.push(full);
    }
  }
  return out;
};

const findUsages = (files: string[]): Usage[] => {
  const usages: Usage[] = [];
  for (const file of files) {
    const lines = readFileSync(file, 'utf8').split('\n');
    for (let i = 0; i < lines.length; i++) {
      ORIGINAL_TOKEN.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = ORIGINAL_TOKEN.exec(lines[i])) !== null) {
        usages.push({
          file: file.slice(repoRoot.length + 1).replace(/\\/g, '/'),
          line: i + 1,
          name: match[1],
        });
      }
    }
  }
  return usages;
};

/** Files under `src/data` containing at least one `original_${...}` template. */
const findTemplateFiles = (files: string[]): string[] =>
  files
    .filter((file) => {
      ORIGINAL_TEMPLATE.lastIndex = 0;
      return ORIGINAL_TEMPLATE.test(readFileSync(file, 'utf8'));
    })
    .map((file) => file.slice(repoRoot.length + 1).replace(/\\/g, '/'));

describe('original_* variables available to content', () => {
  const contentFiles = collectSourceFiles(join(repoRoot, 'src', 'data'));
  const contentUsages = findUsages(contentFiles);

  test('every original_<stat> referenced by content is captured by executeTechnique', () => {
    const provided = new Set(ORIGINAL_SNAPSHOT_VARS);
    // A literal name that is not a stat is a buff name, which the aggregation half
    // of the snapshot serves without registration.
    const unsupported = contentUsages.filter(
      (u) => COMBAT_STATS.has(u.name) && !provided.has(u.name),
    );

    expect(
      unsupported.map((u) => `${u.file}:${u.line} references original_${u.name}`),
      'Content references an original_<stat> that executeTechnique does not capture, ' +
        'so it evaluates as 0. Add the name to ORIGINAL_SNAPSHOT_VARS in ' +
        'src/util/originalSnapshotVars.ts, and inject it alongside original_hp in ' +
        'dealDamage.ts and damageSelf.ts so triggered effects see it too.',
    ).toEqual([]);
  });

  test('the literal original_hp consumers are still found, so the scan has not gone blind', () => {
    // A scan that silently matches nothing would make the test above pass forever.
    expect(contentUsages.filter((u) => u.name === 'hp').length).toBeGreaterThan(0);
  });

  test('the template consumers are seen too', () => {
    // These files are the reason the buff-count half of the snapshot exists.
    const templateFiles = findTemplateFiles(contentFiles);

    expect(templateFiles.length).toBeGreaterThan(5);
    expect(templateFiles).toContain('src/data/techniques/weapon/1/forgeDart.ts');
    expect(templateFiles).toContain('src/data/techniques/celestial/5/astralConvergence.ts');
    expect(templateFiles).toContain('src/data/techniques/blossom/5/crosspollination.ts');
  });
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (buffs: Buff[]): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'bodyForging',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 500, maxhp: 1000 },
    stance: { name: '', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs,
    artefacts: [],
    messages: [],
    animations: [],
    renderScale: 1,
    effectTracking: {},
  }) as unknown as CombatEntity;

const buff = (name: string, stacks: number, extra: Record<string, unknown> = {}): Buff =>
  ({
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks,
    ...extra,
  }) as unknown as Buff;

describe('the snapshot serves any buff count, with no list to keep in step', () => {
  test('resolves a buff by name, by flagged name and by flag', () => {
    const entity = makeEntity([
      buff('Metal Shard', 20),
      buff('Razor Blossom', 4, { flag: 'Blossom' }),
      buff('Iron Blossom', 3, { flag: 'Blossom' }),
    ]);
    const snapshot = createOriginalSnapshot(entity, { hp: 500 });

    expect(snapshot.get('original_Metal Shard')).toBe(20);
    expect(snapshot.get('original_Metal_Shard')).toBe(20);
    expect(snapshot.get('original_Razor_Blossom')).toBe(4);
    expect(snapshot.get('original_Blossom')).toBe(7);
  });

  test('freezes the counts against later buff changes', () => {
    // What the whole namespace is for: the technique's own effects consume the buff
    // between the capture and the read.
    const entity = makeEntity([buff('Sunlight', 40)]);
    const snapshot = createOriginalSnapshot(entity, { hp: 500 });

    entity.buffs[0] = buff('Sunlight', 0);

    expect(snapshot.get('original_Sunlight')).toBe(40);
  });

  test('captures the listed stats eagerly, and reads an unlisted one as absent', () => {
    const entity = makeEntity([]);
    const snapshot = createOriginalSnapshot(entity, { hp: 500, power: 90 });

    expect(snapshot.get('original_hp')).toBe(500);
    expect(snapshot.get('original_power')).toBeUndefined();
  });

  test('leaves every name outside the namespace to the scope below it', () => {
    const snapshot = createOriginalSnapshot(makeEntity([buff('Poison', 3)]), { hp: 500 });

    expect(snapshot.get('Poison')).toBeUndefined();
    expect(snapshot.get('hp')).toBeUndefined();
    expect(snapshot.get('originality')).toBeUndefined();
  });
});

describe('original_* variables injected by the damage effects', () => {
  // dealDamage and damageSelf build their own scope for triggered effects rather
  // than reusing the technique-level layer, so they inject `original_hp` (the value
  // before that specific damage instance) by hand. A name added to
  // ORIGINAL_SNAPSHOT_VARS but not here would resolve inside a technique's effects
  // and silently read 0 inside a triggered effect.
  const injectorFiles = ['src/combat/effects/dealDamage.ts', 'src/combat/effects/damageSelf.ts'];

  for (const file of injectorFiles) {
    test(`${file} injects every captured original_* variable`, () => {
      const source = readFileSync(join(repoRoot, file), 'utf8');
      const missing = ORIGINAL_SNAPSHOT_VARS.filter(
        (name) => !new RegExp(`original_${name}\\s*:`).test(source),
      );
      expect(
        missing,
        `${file} does not inject original_${missing.join(', original_')} into the ` +
          'scope it gives triggered effects, so those effects would read 0.',
      ).toEqual([]);
    });
  }
});
