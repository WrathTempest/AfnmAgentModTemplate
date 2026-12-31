import { describe, expect, it } from 'vitest';

import { CRAFT_STATE_LINES, HARMONY_LINES } from '../../data/tournament/craftCommentary';
import {
  buildStates,
  harmonyStates,
  newestRoll,
  potStates,
  rollState,
  type CraftMetrics,
} from './useCraftCommentary';
import type { ActionTracking, HarmonyData } from '../../types/craftingState';
import type { CraftingBuff } from '../../types/craftingBuff';
import type { CraftingEntity } from '../../types/entity';
import type { RecipeHarmonyType } from '../../types/crafting';

const data = (partial: Partial<HarmonyData>): HarmonyData => ({
  recommendedTechniqueTypes: [],
  ...partial,
});

/** A pot in no notable state at all: nothing for the stands to remark on. */
const calm: CraftMetrics = {
  step: 8,
  stabilityFrac: 1,
  poolFrac: 1,
  toxicityFrac: 0,
  completionFrac: 0.2,
  quality: 3,
  required: 3,
  harmony: 50,
  condition: 'neutral',
  harmonyType: 'formless',
  harmonyData: undefined,
  pillsTaken: 0,
};

describe('harmonyStates: forge works', () => {
  const heat = (h: number) => harmonyStates('forge', data({ forgeWorks: { heat: h } }));

  it('reads the rewarding band as the flame sitting right', () => {
    // Forge rewards 4-6 and punishes either side of it.
    expect(heat(4)).toEqual(['forgeHeatPerfect']);
    expect(heat(6)).toEqual(['forgeHeatPerfect']);
  });

  it('separates a dying fire from a dead one', () => {
    expect(heat(3)).toEqual(['forgeHeatLow']);
    expect(heat(0)).toEqual(['forgeHeatFrozen']);
  });

  it('separates a fire running hot from one running away', () => {
    expect(heat(7)).toEqual(['forgeHeatHigh']);
    expect(heat(10)).toEqual(['forgeHeatOverblown']);
  });

  it('says nothing when the pot has no heat recorded yet', () => {
    expect(harmonyStates('forge', undefined)).toEqual([]);
  });
});

describe('harmonyStates: the other disciplines', () => {
  it('calls an alchemical pot one charge short, then calls the reaction', () => {
    expect(
      harmonyStates('alchemical', data({ alchemicalArts: { charges: ['fusion', 'refine'], lastCombo: [] } })),
    ).toEqual(['alchemicalCharging']);

    expect(
      harmonyStates(
        'alchemical',
        data({ alchemicalArts: { charges: [], lastCombo: ['fusion', 'refine', 'support'] } }),
      ),
    ).toEqual(['alchemicalReaction']);
  });

  it('calls an inscribed block one mark from closing', () => {
    // A block is five actions; four in is a stroke away.
    expect(
      harmonyStates(
        'inscription',
        data({
          inscribedPatterns: {
            currentBlock: ['fusion', 'refine', 'refine', 'support'],
            completedBlocks: 0,
            stacks: 0,
          },
        }),
      ),
    ).toContain('inscriptionBlockClosing');
  });

  it('calls closed blocks and held pattern stacks together', () => {
    const states = harmonyStates(
      'inscription',
      data({
        inscribedPatterns: { currentBlock: [], completedBlocks: 3, stacks: 12 },
      }),
    );
    expect(states).toContain('inscriptionBlocks');
    expect(states).toContain('inscriptionStacks');
  });

  it('hears a resonance building, then deepening', () => {
    const res = (strength: number) =>
      harmonyStates('resonance', data({ resonance: { resonance: 'fusion', strength, pendingCount: 0 } }));
    expect(res(1)).toEqual([]);
    expect(res(5)).toEqual(['resonanceBuilding']);
    expect(res(12)).toEqual(['resonanceDeep']);
  });

  it('hears a resonance breaking over how deep it was', () => {
    expect(
      harmonyStates(
        'resonance',
        data({
          resonance: {
            resonance: 'fusion',
            strength: 14,
            pendingResonance: 'refine',
            pendingCount: 1,
          },
        }),
      ),
    ).toEqual(['resonanceBreaking']);
  });

  it('separates a matched echo from a broken one, and calls a half-pair', () => {
    expect(
      harmonyStates('enhancingEcho', data({ enhancingEcho: { attunedType: undefined, lastOutcome: 'echo' } })),
    ).toEqual(['echoLanded']);
    expect(
      harmonyStates('enhancingEcho', data({ enhancingEcho: { attunedType: undefined, lastOutcome: 'discord' } })),
    ).toEqual(['echoDiscord']);
    expect(
      harmonyStates('enhancingEcho', data({ enhancingEcho: { attunedType: 'fusion' } })),
    ).toEqual(['echoAttuned']);
  });

  it('names which bar the decree wants, and calls a stray over a hit', () => {
    expect(
      harmonyStates(
        'eccentricDecree',
        data({
          eccentricDecree: { focusedBar: 'perfection', lastCompletion: 0, lastPerfection: 0 },
        }),
      ),
    ).toEqual(['decreePerfection']);

    // A stroke that landed on the wrong bar is what the crowd sees, not the one that landed.
    expect(
      harmonyStates(
        'eccentricDecree',
        data({
          eccentricDecree: {
            focusedBar: 'completion',
            lastCompletion: 0,
            lastPerfection: 0,
            pulseBar: 'completion',
            crackBar: 'perfection',
          },
        }),
      ),
    ).toEqual(['decreeStray', 'decreeCompletion']);
  });

  it('always has something to say about formless work, which keeps no data', () => {
    expect(harmonyStates('formless', undefined)).toEqual(['formlessGrind']);
  });
});

/** A crafting buff carrying only the two fields the build reader looks at. */
const buff = (name: string, stacks = 1): CraftingBuff => ({
  name,
  icon: '',
  canStack: true,
  stats: undefined,
  effects: [],
  stacks,
  displayLocation: 'avatar',
});

/** A crafter whose loadout has put the given buffs on them. */
const crafter = (buffs: CraftingBuff[]): CraftingEntity =>
  ({ buffs, stats: {} }) as unknown as CraftingEntity;

/** Cost lines with nothing bought or sold: the untouched baseline. */
const plainStats: Record<string, number> = {
  qiCostReduction: 0,
  qiCostPenalty: 0,
  stabilityCostReduction: 0,
  stabilityCostPenalty: 0,
  successChanceBonus: 0,
  critchance: 0,
};

const build = (
  buffs: CraftingBuff[],
  stats: Record<string, number> = {},
  poolFrac = 0.5,
  step = 6,
  focusDropped = false,
) => buildStates(crafter(buffs), { ...plainStats, ...stats }, poolFrac, step, focusDropped);

describe('buildStates: the player’s own loadout', () => {
  it('says nothing about a crafter running nothing in particular', () => {
    expect(build([])).toEqual([]);
  });

  it('separates a banked reserve from that reserve being spent', () => {
    expect(build([buff('Focus', 4)])).toEqual(['buildFocus']);
    // The spend is the moment, so it wins over the reserve that is left.
    expect(build([buff('Focus', 1)], {}, 0.5, 6, true)).toEqual(['buildFocusSpent']);
  });

  it('ignores a single point of focus, which is not a bank', () => {
    expect(build([buff('Focus', 1)])).toEqual([]);
  });

  it('reads insight and pressure at two depths each', () => {
    expect(build([buff('Insight', 4)])).toEqual(['buildInsight']);
    expect(build([buff('Insight', 12)])).toEqual(['buildInsightDeep']);
    expect(build([buff('Pressure', 4)])).toEqual(['buildPressure']);
    expect(build([buff('Pressure', 12)])).toEqual(['buildPressureDeep']);
  });

  it('reads what the build has done to the price of a stroke', () => {
    expect(build([], { qiCostReduction: 30 })).toContain('buildCheap');
    expect(build([], { qiCostPenalty: 40 })).toContain('buildDear');
    expect(build([], { stabilityCostReduction: 30 })).toContain('buildStabilityCheap');
  });

  it('spots a build that refills itself, by the well or by its buffs', () => {
    // Still nearly full a long way in: the qi is coming back faster than it goes out.
    expect(build([], {}, 0.9, 12)).toContain('buildSustain');
    // Early on, a full well is just a full well.
    expect(build([], {}, 0.9, 3)).not.toContain('buildSustain');
    expect(build([buff('Resourceful Manipulation')])).toContain('buildSustain');
  });

  it('spots a build that has bought its way out of risk, and one landing outsized results', () => {
    expect(build([], { successChanceBonus: 0.3 })).toContain('buildSure');
    expect(build([], { successChanceBonus: 0.05 })).not.toContain('buildSure');
    expect(build([], { critchance: 80 })).toContain('buildCrit');
  });

  it('reads the structural archetypes off the markers their buffs carry', () => {
    expect(build([buff('Suspended Fusion')])).toContain('buildDelayed');
    expect(build([buff('Delayed Refine')])).toContain('buildDelayed');
    expect(build([buff('Cascading Fusion')])).toContain('buildCascading');
    expect(build([buff('Cycling Refine')])).toContain('buildCascading');
    expect(build([buff('Golden Path: Third Peak')])).toContain('buildGoldenPath');
    expect(build([buff('Controlled Chaos')])).toContain('buildReckless');
    expect(build([buff('Corrupted Blessing')])).toContain('buildReckless');
    expect(build([buff('Harmonious Precision')])).toContain('buildHarmonious');
    expect(build([buff('Brilliant Fusion')])).toContain('buildHarmonious');
  });

  it('reads several archetypes at once from a build running more than one', () => {
    const states = build([buff('Pressure', 10), buff('Cascading Fusion')], {
      qiCostReduction: 40,
    });
    expect(states).toContain('buildPressureDeep');
    expect(states).toContain('buildCascading');
    expect(states).toContain('buildCheap');
  });
});

describe('newestRoll and rollState', () => {
  const tracking = (name: string, attempts: { p: number; success: boolean }[]) =>
    ({
      [name]: { name, count: attempts.length, chanceTrials: attempts.length, chanceSuccesses: 0, attempts },
    }) as Record<string, ActionTracking>;

  it('finds the roll that has landed since the stands last spoke', () => {
    const seen: Record<string, number> = {};
    const first = tracking('Rapid Fusion', [{ p: 0.4, success: true }]);
    expect(newestRoll(first, seen)).toEqual({ p: 0.4, success: true });
  });

  it('reacts to each roll exactly once', () => {
    const seen: Record<string, number> = {};
    const attempts = [{ p: 0.4, success: true }];
    const actions = tracking('Rapid Fusion', attempts);
    expect(newestRoll(actions, seen)).not.toBeNull();
    // Nothing new has happened, so there is nothing to answer.
    expect(newestRoll(actions, seen)).toBeNull();
    // A second roll on the same action is a fresh one.
    attempts.push({ p: 0.9, success: false });
    expect(newestRoll(actions, seen)).toEqual({ p: 0.9, success: false });
  });

  it('finds the roll whichever technique made it', () => {
    const seen: Record<string, number> = { 'Rapid Fusion': 1 };
    const actions = {
      ...tracking('Rapid Fusion', [{ p: 0.4, success: true }]),
      ...tracking('Unstable Refine', [{ p: 0.3, success: false }]),
    };
    expect(newestRoll(actions, seen)).toEqual({ p: 0.3, success: false });
  });

  it('calls a failure whatever the odds were', () => {
    expect(rollState({ p: 0.95, success: false })).toBe('gambleMissed');
    expect(rollState({ p: 0.2, success: false })).toBe('gambleMissed');
  });

  it('separates a long shot from an ordinary gamble, and stays quiet on a sure thing', () => {
    expect(rollState({ p: 0.3, success: true })).toBe('gambleLongHit');
    expect(rollState({ p: 0.6, success: true })).toBe('gambleHit');
    // A near-certain action landing is not a story.
    expect(rollState({ p: 0.95, success: true })).toBeNull();
    expect(rollState(null)).toBeNull();
  });
});

describe('potStates', () => {
  it('says nothing about a calm pot', () => {
    expect(potStates(calm)).toEqual([]);
  });

  it('names each condition the cauldron can turn', () => {
    expect(potStates({ ...calm, condition: 'veryPositive' })).toEqual(['conditionBrilliant']);
    expect(potStates({ ...calm, condition: 'positive' })).toEqual(['conditionHarmonious']);
    expect(potStates({ ...calm, condition: 'negative' })).toEqual(['conditionResistant']);
    expect(potStates({ ...calm, condition: 'veryNegative' })).toEqual(['conditionCorrupted']);
  });

  it('hears the harmony held at either end', () => {
    expect(potStates({ ...calm, harmony: 90 })).toEqual(['harmonyHigh']);
    expect(potStates({ ...calm, harmony: 10 })).toEqual(['harmonyLow']);
  });

  it('stacks every danger the pot is in at once', () => {
    const states = potStates({
      ...calm,
      condition: 'veryNegative',
      harmony: 5,
      stabilityFrac: 0.1,
      poolFrac: 0.05,
      toxicityFrac: 0.9,
      completionFrac: 0.95,
    });
    expect(states).toEqual([
      'conditionCorrupted',
      'harmonyLow',
      'stabilityLow',
      'poolLow',
      'toxicityHigh',
      'closing',
    ]);
  });
});

describe('the pools behind the states', () => {
  it('has lines for every state the readers can produce', () => {
    const produced = new Set<string>();
    for (const heat of [0, 2, 5, 8, 10]) {
      harmonyStates('forge', data({ forgeWorks: { heat } })).forEach((s) => produced.add(s));
    }
    harmonyStates(
      'alchemical',
      data({ alchemicalArts: { charges: ['fusion'], lastCombo: ['fusion', 'refine', 'support'] } }),
    ).forEach((s) => produced.add(s));
    harmonyStates(
      'inscription',
      data({
        inscribedPatterns: {
          currentBlock: ['fusion', 'refine', 'refine', 'support'],
          completedBlocks: 3,
          stacks: 12,
        },
      }),
    ).forEach((s) => produced.add(s));
    [1, 5, 12].forEach((strength) =>
      harmonyStates('resonance', data({ resonance: { resonance: 'fusion', strength, pendingCount: 0 } })).forEach((s) =>
        produced.add(s),
      ),
    );
    harmonyStates(
      'resonance',
      data({
        resonance: { resonance: 'fusion', strength: 14, pendingResonance: 'refine', pendingCount: 1 },
      }),
    ).forEach((s) => produced.add(s));
    (['echo', 'discord'] as const).forEach((lastOutcome) =>
      harmonyStates('enhancingEcho', data({ enhancingEcho: { attunedType: 'fusion', lastOutcome } })).forEach(
        (s) => produced.add(s),
      ),
    );
    (['completion', 'perfection'] as const).forEach((focusedBar) =>
      harmonyStates(
        'eccentricDecree',
        data({
          eccentricDecree: {
            focusedBar,
            lastCompletion: 0,
            lastPerfection: 0,
            pulseBar: focusedBar,
            crackBar: focusedBar === 'completion' ? 'perfection' : 'completion',
          },
        }),
      ).forEach((s) => produced.add(s)),
    );
    harmonyStates('formless', undefined).forEach((s) => produced.add(s));

    (['veryPositive', 'positive', 'negative', 'veryNegative'] as const).forEach((condition) =>
      potStates({ ...calm, condition }).forEach((s) => produced.add(s)),
    );
    potStates({
      ...calm,
      harmony: 5,
      stabilityFrac: 0.1,
      poolFrac: 0.05,
      toxicityFrac: 0.9,
      completionFrac: 0.95,
    }).forEach((s) => produced.add(s));
    potStates({ ...calm, harmony: 95 }).forEach((s) => produced.add(s));

    build([buff('Focus', 4)]).forEach((s) => produced.add(s));
    build([buff('Focus', 1)], {}, 0.5, 6, true).forEach((s) => produced.add(s));
    [
      [buff('Insight', 4)],
      [buff('Insight', 12)],
      [buff('Pressure', 4)],
      [buff('Pressure', 12)],
      [buff('Resourceful Manipulation')],
      [buff('Suspended Fusion')],
      [buff('Cascading Fusion')],
      [buff('Golden Path: Third Peak')],
      [buff('Controlled Chaos')],
      [buff('Harmonious Precision')],
    ].forEach((buffs) => build(buffs).forEach((s) => produced.add(s)));
    const statCases: Record<string, number>[] = [
      { qiCostReduction: 30 },
      { qiCostPenalty: 40 },
      { stabilityCostReduction: 30 },
      { successChanceBonus: 0.3 },
      { critchance: 80 },
    ];
    statCases.forEach((stats) => build([], stats).forEach((s) => produced.add(s)));
    build([], {}, 0.9, 12).forEach((s) => produced.add(s));

    [
      { p: 0.3, success: true },
      { p: 0.6, success: true },
      { p: 0.6, success: false },
    ].forEach((roll) => {
      const state = rollState(roll);
      if (state) produced.add(state);
    });

    // Plus the states the hook adds directly rather than through a reader.
    ['opening', 'ahead', 'behind', 'steady', 'pillTaken'].forEach((s) => produced.add(s));

    for (const state of produced) {
      expect(CRAFT_STATE_LINES[state], state).toBeDefined();
      expect(CRAFT_STATE_LINES[state].length, state).toBeGreaterThan(0);
    }
  });

  it('gives every harmony its own lines, and no two harmonies the same ones', () => {
    const harmonies = Object.keys(HARMONY_LINES) as RecipeHarmonyType[];
    for (const harmony of harmonies) {
      expect(HARMONY_LINES[harmony].length, harmony).toBeGreaterThan(0);
    }
    const all = harmonies.flatMap((h) => HARMONY_LINES[h]);
    expect(new Set(all).size).toBe(all.length);
  });
});
