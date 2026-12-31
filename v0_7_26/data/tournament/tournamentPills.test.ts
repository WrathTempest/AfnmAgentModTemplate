import { describe, expect, it } from 'vitest';

import {
  BOOST_PER_STACK,
  TOURNAMENT_PILLS,
  availablePills,
  buildTournamentCraftPillBuff,
  buildTournamentCraftPillBuffs,
  buildTournamentPillBuff,
  buildTournamentPillBuffs,
  chooseEnemyPill,
  combatPillStacks,
  craftPillStackTotal,
  pillEffectLine,
  pillStacksFromQuality,
} from './tournamentPills';
import { maxCraftQuality } from './tournamentCraftRound';

describe('availablePills', () => {
  it('offers only the fighting tray while the rest of the card is fought', () => {
    const offered = availablePills(['combat']);
    expect(offered).toContain('recover');
    expect(offered).toContain('damage');
    expect(offered).not.toContain('intensity');
  });

  it('offers only the bench tray while the rest of the card is crafted', () => {
    const offered = availablePills(['crafting']);
    expect(offered).toEqual(['intensity', 'control', 'pool', 'precision']);
  });

  it('offers both trays on a card with both still to come', () => {
    const offered = availablePills(['combat', 'crafting']);
    expect(offered).toContain('recover');
    expect(offered).toContain('intensity');
  });

  it('offers nothing once the card is over', () => {
    expect(availablePills([])).toEqual([]);
  });

  it('drops the recovery pill from the tray when the player is already at full health', () => {
    expect(availablePills(['combat'], { hp: 100, maxHp: 100 })).not.toContain('recover');
    expect(availablePills(['combat', 'crafting'], { hp: 87551, maxHp: 87551 })).not.toContain(
      'recover',
    );
  });

  it('keeps the recovery pill on the tray whenever it would still heal', () => {
    expect(availablePills(['combat'], { hp: 99, maxHp: 100 })).toContain('recover');
    expect(availablePills(['combat'], { hp: 1, maxHp: 100 })).toContain('recover');
  });

  it('still offers the lasting pills when the recovery pill is filtered out', () => {
    const offered = availablePills(['combat', 'crafting'], { hp: 100, maxHp: 100 });
    expect(offered).toContain('damage');
    expect(offered).toContain('intensity');
    expect(offered).not.toContain('recover');
  });

  it('treats a missing HP argument as before: recovery stays on the tray', () => {
    expect(availablePills(['combat'])).toContain('recover');
    expect(availablePills(['combat'], {})).toContain('recover');
  });
});

describe('pill buffs', () => {
  it('gives a combat pill its boost stat, scaled by the stacks taken', () => {
    const buff = buildTournamentPillBuff('damage', 3);
    expect(buff.stacks).toBe(3);
    expect(buff.stats?.damageBoost).toEqual({
      value: BOOST_PER_STACK,
      stat: undefined,
      scaling: 'stacks',
    });
  });

  it('materialises only the combat pills a fighter actually holds', () => {
    const buffs = buildTournamentPillBuffs({ damage: 2, barrier: 0, intensity: 5 });
    expect(buffs.map((b) => b.stacks)).toEqual([2]);
    expect(buffs[0].stats?.damageBoost).toBeDefined();
  });

  it('gives a crafting pill its crafting stat, scaled by the stacks taken', () => {
    const buff = buildTournamentCraftPillBuff('control', 4);
    expect(buff.stacks).toBe(4);
    expect(buff.stats?.control?.scaling).toBe('stacks');
    expect(buff.stats?.control?.value).toBeGreaterThan(0);
  });

  it('takes a share of the crafter’s own figure rather than a flat number', () => {
    // Scaling off the stat itself is what makes the pill worth the same at every realm. A
    // flat value baked at build time was worth a fortune early and nothing later.
    const buff = buildTournamentCraftPillBuff('control', 1);
    expect(buff.stats?.control?.stat).toBe('control');
    expect(buff.stats?.control?.value).toBeLessThan(1);
  });

  it('grants a stat that is already a percentage outright, not as a share of itself', () => {
    const buff = buildTournamentCraftPillBuff('precision', 1);
    expect(buff.stats?.successChanceBonus?.stat).toBeUndefined();
  });

  it('materialises only the crafting pills a fighter actually holds', () => {
    const buffs = buildTournamentCraftPillBuffs({ damage: 3, intensity: 2 });
    expect(buffs).toHaveLength(1);
    expect(buffs[0].stats?.intensity).toBeDefined();
  });

  it('counts crafting stacks and ignores fighting ones', () => {
    expect(craftPillStackTotal({ damage: 4, intensity: 2, control: 3 })).toBe(5);
    expect(craftPillStackTotal(undefined)).toBe(0);
  });
});

describe('pillEffectLine', () => {
  it('states a combat pill’s boost per pill taken', () => {
    expect(pillEffectLine('damage')).toContain(`+${BOOST_PER_STACK}%`);
    expect(pillEffectLine('damage')).toContain('Damage Boost');
  });

  it('states the health a recovery pill actually restores', () => {
    expect(pillEffectLine('recover')).toContain('100%');
  });

  it('states a crafting pill as the percentage it grants, never a raw figure', () => {
    const line = pillEffectLine('intensity');
    expect(line).toContain('Qi Intensity');
    // The figure shown is the one the buff will actually grant per stack.
    const perStack = buildTournamentCraftPillBuff('intensity', 1).stats!.intensity!.value;
    expect(line).toBe(`+${Math.round(perStack * 100)}% Qi Intensity`);
  });

  it('shows a fraction-encoded stat as the percentage it really is', () => {
    // successChanceBonus is stored as a fraction (0.03 is 3%). Reading it as whole percentage
    // points once made the precision pill worth +300% action success per stack.
    const perStack = buildTournamentCraftPillBuff('precision', 1).stats!.successChanceBonus!.value;
    expect(perStack).toBeLessThan(1);
    expect(pillEffectLine('precision')).toContain(`${Math.round(perStack * 100)}%`);
  });
});

describe('pillStacksFromQuality', () => {
  it('is worth one stack for every whole star stamped on the pill', () => {
    expect(pillStacksFromQuality(3)).toBe(3);
    expect(pillStacksFromQuality(3.9)).toBe(3);
    expect(pillStacksFromQuality(7)).toBe(7);
  });

  it('is never worth nothing, even for a craft that barely scored', () => {
    expect(pillStacksFromQuality(0)).toBe(1);
    expect(pillStacksFromQuality(0.4)).toBe(1);
  });
});

describe('chooseEnemyPill', () => {
  it('takes the recovery pill when wounded with fighting still to come', () => {
    expect(chooseEnemyPill(20, 100, ['combat'])).toEqual({ pill: 'recover' });
  });

  it('never takes the recovery pill when only the bench is left', () => {
    const choice = chooseEnemyPill(20, 100, ['crafting']);
    expect(choice.pill).not.toBe('recover');
    expect(TOURNAMENT_PILLS[choice.pill].helps).toBe('crafting');
  });

  it('takes a fighting pill when healthy on a card that is only fought', () => {
    expect(chooseEnemyPill(100, 100, ['combat'])).toEqual({ pill: 'damage' });
  });

  it('only ever takes a pill that is actually on the tray', () => {
    for (const kinds of [['combat'], ['crafting'], ['combat', 'crafting']] as const) {
      const offered = availablePills([...kinds]);
      expect(offered).toContain(chooseEnemyPill(60, 100, [...kinds]).pill);
    }
  });

  it('alternates between hitting harder and taking a hit', () => {
    // A field that only ever took the damage boost walked into the late rounds as glass, and
    // every bout was decided on who swung first.
    expect(chooseEnemyPill(100, 100, ['combat'], {}).pill).toBe('damage');
    expect(chooseEnemyPill(100, 100, ['combat'], { damage: 3 }).pill).toBe('protection');
    expect(chooseEnemyPill(100, 100, ['combat'], { damage: 3, protection: 3 }).pill).toBe('damage');
    expect(chooseEnemyPill(100, 100, ['combat'], { damage: 6, protection: 3 }).pill).toBe(
      'protection',
    );
  });

  it('still heals first, whatever it is carrying', () => {
    expect(chooseEnemyPill(20, 100, ['combat'], { damage: 9 }).pill).toBe('recover');
  });
});

describe('combatPillStacks', () => {
  it('pays a fought round about half of what a bench pays', () => {
    // A mixed card that paid only at the cauldron made the fought rounds worth skipping.
    for (const realm of ['qiCondensation', 'coreFormation', 'pillarCreation'] as const) {
      expect(combatPillStacks(realm)).toBe(Math.round(maxCraftQuality(realm) / 2));
    }
  });

  it('is always worth taking, even at the lowest realm a card can run at', () => {
    expect(combatPillStacks('mundane')).toBeGreaterThan(0);
  });
});
