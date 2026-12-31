import { describe, expect, it } from 'vitest';
import { sectBreakthroughDeaths } from '../data/sect/sectBreakthroughDeaths';
import { realms } from '../types/realm';
import { sectHistoryDeathCauses, sectHistoryText } from '../data/sect/sectHistoryText';
import { sectPopulationEventKinds } from '../types/sect';
import type { SectHistoryEntry, SectHistoryEntryKind } from './sectHistory';
import { describeSectHistory, formatSectHistoryRealm } from './sectHistoryDescription';

const entry: SectHistoryEntry = {
  id: 'test-history',
  kind: 'realmAdvanced',
  memberId: 'disciple-1',
  memberName: 'Li Wen',
  at: { year: 1067, month: 3, day: 1 },
  fromRealm: 'bodyForging',
  toRealm: 'bodyForging',
  fromRealmProgress: 'Early',
  toRealmProgress: 'Middle',
  toRank: 'innerDisciple',
};

describe('sect history descriptions', () => {
  it('formats realm stages with their tier and keeps the wording stable', () => {
    expect(formatSectHistoryRealm('bodyForging', 'Middle')).toBe('Body Forging (I) Middle');
    const first = describeSectHistory(entry);
    expect(first).toContain('Body Forging (I) Early');
    expect(first).toContain('Body Forging (I) Middle');
    expect(describeSectHistory(structuredClone(entry))).toBe(first);
    expect(
      new Set(
        Array.from({ length: 60 }, (_, i) => describeSectHistory({ ...entry, id: `entry-${i}` })),
      ).size,
    ).toBeGreaterThan(10);
  });

  it('offers varied descriptions for each recurring category and missing incident', () => {
    const historyPools = Object.values(sectHistoryText).flatMap((pool) =>
      Array.isArray(pool) ? [pool] : Object.values(pool),
    );
    for (const pool of [
      ...historyPools,
      ...Object.values(sectHistoryDeathCauses),
      ...Object.values(sectBreakthroughDeaths),
    ]) {
      expect(new Set(pool.map((line) => line.key)).size).toBe(pool.length);
      expect(pool.length).toBeGreaterThanOrEqual(12);
      for (const line of pool) expect(line.key).not.toMatch(/[;:]/);
    }
  });

  it('matches lost and returned stories to their original incident', () => {
    const incidents: Array<{
      cause: NonNullable<SectHistoryEntry['deathCause']>;
      fromRealm: SectHistoryEntry['fromRealm'];
      coreCompressions?: number;
      story: keyof typeof sectHistoryText.lost;
    }> = [
      { cause: 'duty', fromRealm: 'bodyForging', story: 'duty' },
      { cause: 'yinyingMine', fromRealm: 'meridianOpening', story: 'yinyingMine' },
      { cause: 'breakthrough', fromRealm: 'bodyForging', story: 'breakthrough' },
      {
        cause: 'breakthrough',
        fromRealm: 'coreFormation',
        coreCompressions: 4,
        story: 'compression',
      },
    ];

    for (const [index, incident] of incidents.entries()) {
      const lost: SectHistoryEntry = {
        ...entry,
        id: `lost-${index}`,
        kind: 'lost',
        deathCause: incident.cause,
        fromRealm: incident.fromRealm,
        coreCompressions: incident.coreCompressions,
      };
      const returned: SectHistoryEntry = {
        ...lost,
        id: `returned-${index}`,
        kind: 'returned',
        presumedDeathRescinded: true,
      };
      const lostDescription = describeSectHistory(lost);
      const returnDescription = describeSectHistory(returned);

      expect(
        sectHistoryText.lost[incident.story].some(
          (line) => line.key.replaceAll('{name}', lost.memberName) === lostDescription,
        ),
      ).toBe(true);
      expect(
        sectHistoryText.presumedDeathReturn[incident.story].some(
          (line) => line.key.replaceAll('{name}', returned.memberName) === returnDescription,
        ),
      ).toBe(true);
    }
  });

  it('renders every event category as plain text with resolved placeholders', () => {
    const kinds: SectHistoryEntryKind[] = [
      ...sectPopulationEventKinds,
      'joined',
      'absent',
      'departed',
      'returned',
    ];
    for (const kind of kinds) {
      for (let i = 0; i < 100; i += 1) {
        const text = describeSectHistory({
          ...entry,
          kind,
          id: `${kind}-${i}`,
          deathCause: 'duty',
        });
        expect(text).not.toMatch(/[{}]/);
        expect(text).toMatch(/^\w/);
        expect(text).not.toMatch(/[;:]/);
        expect(text).not.toContain('a Inner Disciple');
      }
    }
  });

  it('uses the attempted realm for fatal breakthroughs and infers it for older records', () => {
    for (const target of realms) {
      const pool = sectBreakthroughDeaths[target];
      if (!pool) continue;
      const fromRealm = realms[realms.indexOf(target) - 1];
      const rendered = new Set<string>();
      for (let i = 0; i < 100; i += 1) {
        const fatal: SectHistoryEntry = {
          ...entry,
          id: `fatal-${i}`,
          kind: 'died',
          deathCause: 'breakthrough',
          fromRealm,
          fromRealmProgress: 'Late',
          toRealm: target,
          coreCompressions: 9,
        };
        const text = describeSectHistory(fatal);
        expect(pool.some((line) => line.key.replaceAll('{name}', entry.memberName) === text)).toBe(
          true,
        );
        expect(describeSectHistory({ ...fatal, toRealm: undefined })).toBe(text);
        expect(text).not.toMatch(/[{};:]/);
        rendered.add(text);
      }
      expect(rendered.size).toBeGreaterThan(10);
    }
  });

  it('describes tournament standing and sect life for every promotion variant', () => {
    for (const toRank of ['innerDisciple', 'coreDisciple'] as const) {
      for (let i = 0; i < 100; i += 1) {
        const promotion: SectHistoryEntry = {
          ...entry,
          id: `promotion-${i}`,
          kind: 'rankAdvanced',
          toRank,
          tournamentPlacement: 2,
        };
        const text = describeSectHistory(promotion);
        expect(text).toContain('in second place');
        expect(text).toContain('promotion tournament');
        expect(text.split('. ').length).toBeGreaterThan(1);
        expect(text).not.toMatch(/requirements|[{};:]/);
        const legacy = describeSectHistory({ ...promotion, tournamentPlacement: undefined });
        expect(legacy).toContain(
          toRank === 'innerDisciple' ? 'in the top eight' : 'in the top three',
        );
      }
    }
  });

  it('keeps ambiguous old core deaths general', () => {
    const text = describeSectHistory({
      ...entry,
      kind: 'died',
      deathCause: 'breakthrough',
      fromRealm: 'coreFormation',
      toRealm: undefined,
    });
    expect(text).not.toMatch(/nine|pillar|altar/i);
  });

  it('distinguishes a failed compression from a failed realm breakthrough', () => {
    const compression: SectHistoryEntry = {
      ...entry,
      kind: 'breakthroughFailed',
      fromRealm: 'coreFormation',
      coreCompressions: 4,
    };
    expect(describeSectHistory(compression)).toContain('core compression at a Compression Altar');
    expect(describeSectHistory({ ...compression, coreCompressions: 9 })).toContain(
      'breakthrough beyond Core Formation (IV)',
    );
    expect(
      describeSectHistory({ ...compression, kind: 'died', deathCause: 'breakthrough' }),
    ).not.toContain('breakthrough');
  });

  it("reports discovery of the Forgelord's fate instead of inventing a new death", () => {
    const text = describeSectHistory({
      ...entry,
      kind: 'died',
      memberId: 'character:Forgelord',
      memberName: 'Forgelord',
    });
    expect(text).toContain('investigation of the Wasteland Workshop confirmed');
    expect(text).not.toContain('sect assignment');
  });
});
