import { describe, it, expect } from 'vitest';
import { getUpgradeCost, getMasteryQiCost, getMasteryRealm, rollMasteries } from './masteryUtils';
import { getBreakthroughQi } from './getMaxQi';
import { getFullMasteryPool } from '../data/techniques/mastery/mastery';
import { qiPunch } from '../data/techniques/none/newGame';

// rarities (0-indexed): mundane=0, qitouched=1, empowered=2, resplendent=3, incandescent=4, transcendent=5
// factor = sum(0..5) = 15, perRarity = 150/15 = 10
// rarityVal = rIndex * 10 * (1 + rIndex * 0.17)
// realmScaled = rarityVal * (1 + (realmIndex - 1) * 0.1)

describe('getUpgradeCost', () => {
  it('mundane rarity, mundane realm (realmIndex 0 → multiplier 0.9)', () => {
    // rIndex=1, rarityVal=1*10*(1.17)=11.7, realmScaled=11.7*0.9=10.53, floor=10
    expect(getUpgradeCost('mundane', 'mundane')).toBe(10);
  });

  it('mundane rarity, bodyForging realm (realmIndex 1 → multiplier 1.0)', () => {
    // rarityVal=11.7, realmScaled=11.7*1.0=11.7, floor=11
    expect(getUpgradeCost('mundane', 'bodyForging')).toBe(11);
  });

  it('qitouched rarity, mundane realm', () => {
    // rIndex=2, rarityVal=2*10*(1+0.34)=26.8, realmScaled=26.8*0.9=24.12, floor=24
    expect(getUpgradeCost('qitouched', 'mundane')).toBe(24);
  });

  it('empowered rarity, coreFormation realm', () => {
    // rIndex=3, rarityVal=3*10*(1+0.51)=45.3, realmIndex=4, realmScaled=45.3*(1+(4-1)*0.1)=45.3*1.3=58.89, floor=58
    expect(getUpgradeCost('empowered', 'coreFormation')).toBe(58);
  });

  it('resplendent rarity, pillarCreation realm', () => {
    // rIndex=4, rarityVal=4*10*(1+0.68)=67.2, realmIndex=5, realmScaled=67.2*(1+(5-1)*0.1)=67.2*1.4=94.08, floor=94
    expect(getUpgradeCost('resplendent', 'pillarCreation')).toBe(94);
  });

  it('incandescent rarity, worldShaping realm', () => {
    // rIndex=5, rarityVal=5*10*(1+0.85)=92.5, realmIndex=7, realmScaled=92.5*(1+(7-1)*0.1)=92.5*1.6=148, floor=148
    expect(getUpgradeCost('incandescent', 'worldShaping')).toBe(148);
  });

  it('transcendent rarity, soulAscension realm (maximum)', () => {
    // rIndex=6, rarityVal=6*10*(1+1.02)=121.2, realmIndex=9, realmScaled=121.2*(1+(9-1)*0.1)=121.2*1.8=218.16, floor=218
    expect(getUpgradeCost('transcendent', 'soulAscension')).toBe(218);
  });

  it('higher rarity always costs more within the same realm', () => {
    const costs = (
      ['mundane', 'qitouched', 'empowered', 'resplendent', 'incandescent', 'transcendent'] as const
    ).map((r) => getUpgradeCost(r, 'qiCondensation'));
    for (let i = 1; i < costs.length; i++) {
      expect(costs[i]).toBeGreaterThan(costs[i - 1]);
    }
  });

  it('higher realm always costs more for the same rarity', () => {
    const costs = (
      [
        'mundane',
        'bodyForging',
        'meridianOpening',
        'qiCondensation',
        'coreFormation',
        'pillarCreation',
        'lifeFlourishing',
        'worldShaping',
        'innerGenesis',
        'soulAscension',
      ] as const
    ).map((r) => getUpgradeCost('empowered', r));
    for (let i = 1; i < costs.length; i++) {
      expect(costs[i]).toBeGreaterThan(costs[i - 1]);
    }
  });
});

describe('getMasteryQiCost', () => {
  it('returns floor of 30% of breakthrough Qi for each realm', () => {
    const realmsToTest = [
      'mundane',
      'bodyForging',
      'meridianOpening',
      'qiCondensation',
      'coreFormation',
      'pillarCreation',
    ] as const;
    for (const realm of realmsToTest) {
      const expected = Math.floor(getBreakthroughQi(realm, 'Early') * 0.3);
      expect(getMasteryQiCost(realm)).toBe(expected);
    }
  });

  it('cost increases with realm progression', () => {
    const costs = (
      [
        'bodyForging',
        'meridianOpening',
        'qiCondensation',
        'coreFormation',
        'pillarCreation',
      ] as const
    ).map((r) => getMasteryQiCost(r));
    for (let i = 1; i < costs.length; i++) {
      expect(costs[i]).toBeGreaterThan(costs[i - 1]);
    }
  });

  it('mundane characters can roll a Body Forging mastery', () => {
    const masteryRealm = getMasteryRealm('mundane');
    const rolled = rollMasteries(1, (realm) => getFullMasteryPool(qiPunch, realm), masteryRealm);
    expect(masteryRealm).toBe('bodyForging');
    expect(getMasteryQiCost('mundane')).toBeLessThan(getMasteryQiCost('bodyForging'));
    expect(rolled).toHaveLength(1);
    expect(rolled[0].realm).toBe('bodyForging');
  });
});
