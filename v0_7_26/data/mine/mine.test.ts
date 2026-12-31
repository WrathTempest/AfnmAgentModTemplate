import { describe, expect, it } from 'vitest';
import { getRealmQi } from '../../util/getMaxQi';
import { iiEarly, iiLate, iiMid } from './ii';
import { iiiEarly, iiiLate, iiiMid } from './iii';
import { ivEarly, ivLate, ivMid } from './iv';
import { vEarly, vLate, vMid } from './v';
import { viEarly, viLate, viMid } from './vi';
import type { MineChamber } from '../../types/mine';

/**
 * Extracts the qi amount (parsed as a number) from a MineChamber's event
 * steps, if the chamber is a Qi Pool (i.e. it contains a `kind: 'qi'` event
 * step). Returns null for chambers that are not Qi Pools.
 */
const extractQiAmount = (chamber: MineChamber): number | null => {
  if (chamber.kind !== 'event') return null;
  for (const step of chamber.event) {
    if (step.kind === 'qi') {
      return Number(step.amount);
    }
  }
  return null;
};

const findQiPoolAmounts = (chambers: MineChamber[]): number[] => {
  const amounts = chambers.map(extractQiAmount).filter((value): value is number => value !== null);
  if (amounts.length === 0) {
    throw new Error('No Qi Pool found in chamber array');
  }
  return amounts;
};

const findQiPoolAmount = (chambers: MineChamber[]): number => {
  return findQiPoolAmounts(chambers)[0]!;
};

describe('mine Qi Pool rewards', () => {
  // realmScaling:
  //   qiCondensation = 5, coreFormation = 8.5, pillarCreation = 13, lifeFlourishing = 18.5
  // baseQiPerBreakthrough = 1000
  // getRealmQi for a realm returns:
  //   Early:   prevTier + diff * 0.3
  //   Middle:  prevTier + diff * 0.6
  //   Late:    currentTier
  // So coreFormation.Early (~6050) is strictly greater than qiCondensation.Late
  // (~5000), and coreFormation.Late (~8500) is strictly greater than
  // coreFormation.Early.

  it('uses a flat 60% multiplier for every Yinying Qi Pool', () => {
    const realms = [
      {
        realm: 'meridianOpening',
        stages: [
          { progress: 'Early', chambers: iiEarly },
          { progress: 'Middle', chambers: iiMid },
          { progress: 'Late', chambers: iiLate },
        ],
      },
      {
        realm: 'qiCondensation',
        stages: [
          { progress: 'Early', chambers: iiiEarly },
          { progress: 'Middle', chambers: iiiMid },
          { progress: 'Late', chambers: iiiLate },
        ],
      },
      {
        realm: 'coreFormation',
        stages: [
          { progress: 'Early', chambers: ivEarly },
          { progress: 'Middle', chambers: ivMid },
          { progress: 'Late', chambers: ivLate },
        ],
      },
      {
        realm: 'pillarCreation',
        stages: [
          { progress: 'Early', chambers: vEarly },
          { progress: 'Middle', chambers: vMid },
          { progress: 'Late', chambers: vLate },
        ],
      },
      {
        realm: 'lifeFlourishing',
        stages: [
          { progress: 'Early', chambers: viEarly },
          { progress: 'Middle', chambers: viMid },
          { progress: 'Late', chambers: viLate },
        ],
      },
    ] as const;

    for (const { realm, stages } of realms) {
      for (const { progress, chambers } of stages) {
        const expected = Math.floor(getRealmQi(realm, progress) * 0.6);
        for (const amount of findQiPoolAmounts(chambers)) {
          expect(Number.isFinite(amount), `${realm}.${progress} Qi Pool is numeric`).toBe(true);
          expect(amount, `${realm}.${progress} Qi Pool`).toBe(expected);
        }
      }
    }
  });

  it('meridianOpening Late Qi Pool is greater than meridianOpening Middle Qi Pool', () => {
    const mid = findQiPoolAmount(iiMid);
    const late = findQiPoolAmount(iiLate);
    expect(late).toBeGreaterThan(mid);
  });

  it('qiCondensation Late Qi Pool is greater than qiCondensation Middle Qi Pool', () => {
    const mid = findQiPoolAmount(iiiMid);
    const late = findQiPoolAmount(iiiLate);
    expect(late).toBeGreaterThan(mid);
  });

  // Regression test for issue #7505 "Later Qi Pool gives less Qi". The Core
  // Formation Early Qi Pool was reported as giving less Qi than the Qi
  // Condensation Late Qi Pool, which is inverted from the realm progression.
  it('coreFormation Early Qi Pool is greater than qiCondensation Late Qi Pool', () => {
    const qiCondensationLate = findQiPoolAmount(iiiLate);
    const coreFormationEarly = findQiPoolAmount(ivEarly);
    expect(coreFormationEarly).toBeGreaterThan(qiCondensationLate);
  });

  it('coreFormation Late Qi Pool is greater than coreFormation Early Qi Pool', () => {
    const early = findQiPoolAmount(ivEarly);
    const late = findQiPoolAmount(ivLate);
    expect(late).toBeGreaterThan(early);
  });

  it('coreFormation Mid Qi Pool is greater than coreFormation Early Qi Pool', () => {
    const early = findQiPoolAmount(ivEarly);
    const mid = findQiPoolAmount(ivMid);
    expect(mid).toBeGreaterThan(early);
  });

  it('pillarCreation Late Qi Pool is greater than pillarCreation Early Qi Pool', () => {
    const early = findQiPoolAmount(vEarly);
    const late = findQiPoolAmount(vLate);
    expect(late).toBeGreaterThan(early);
  });

  it('lifeFlourishing Late Qi Pool is greater than lifeFlourishing Early Qi Pool', () => {
    const early = findQiPoolAmount(viEarly);
    const late = findQiPoolAmount(viLate);
    expect(late).toBeGreaterThan(early);
  });

  it('every realm has Qi Pools that ascend within the realm (Early < Middle < Late)', () => {
    const realms: Array<{
      name: string;
      early: MineChamber[];
      mid: MineChamber[];
      late: MineChamber[];
    }> = [
      { name: 'meridianOpening', early: iiEarly, mid: iiMid, late: iiLate },
      { name: 'qiCondensation', early: iiiEarly, mid: iiiMid, late: iiiLate },
      { name: 'coreFormation', early: ivEarly, mid: ivMid, late: ivLate },
      { name: 'pillarCreation', early: vEarly, mid: vMid, late: vLate },
      { name: 'lifeFlourishing', early: viEarly, mid: viMid, late: viLate },
    ];
    for (const r of realms) {
      const early = findQiPoolAmount(r.early);
      const mid = findQiPoolAmount(r.mid);
      const late = findQiPoolAmount(r.late);
      expect({ realm: r.name, early, mid, late }).toMatchObject({
        early: expect.any(Number),
        mid: expect.any(Number),
        late: expect.any(Number),
      });
      expect(mid, `${r.name} mid > early`).toBeGreaterThan(early);
      expect(late, `${r.name} late > mid`).toBeGreaterThan(mid);
    }
  });

  it('every consecutive realm transition gives more Qi (later Qi Pool > earlier one)', () => {
    // The user-reported bug (#7505) was that a later realm's Qi Pool could
    // give less Qi than an earlier realm's. Verify that the realm transitions
    // we ship are monotonic in the direction the player expects.
    const realmOrder: Array<{
      name: string;
      late: MineChamber[];
      nextEarly: MineChamber[];
    }> = [
      { name: 'meridianOpening', late: iiLate, nextEarly: iiiEarly },
      { name: 'qiCondensation', late: iiiLate, nextEarly: ivEarly },
      { name: 'coreFormation', late: ivLate, nextEarly: vEarly },
      { name: 'pillarCreation', late: vLate, nextEarly: viEarly },
    ];
    for (const r of realmOrder) {
      const prevLate = findQiPoolAmount(r.late);
      const nextEarly = findQiPoolAmount(r.nextEarly);
      expect(
        nextEarly,
        `${r.name}.Late(${prevLate}) should be less than next realm Early(${nextEarly})`,
      ).toBeGreaterThan(prevLate);
    }
  });
});
