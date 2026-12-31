import { describe, expect, it } from 'vitest';
import { attemptAddQi, getBreakthroughQi, getMaxQi, getRealmQi } from './getMaxQi';
import type { PlayerEntity } from '../types/entity';

// realmScaling from types/realm.ts:
//   mundane: 0.5, bodyForging: 1, meridianOpening: 2.5, qiCondensation: 5,
//   coreFormation: 8.5, pillarCreation: 13, lifeFlourishing: 18.5,
//   worldShaping: 25, innerGenesis: 32.5, soulAscension: 40
// baseQiPerBreakthrough = 1000

describe('getRealmQi', () => {
  it('mundane always returns 500 (prevTier = currentTier, no diff)', () => {
    // prevTier = realms[max(0,0-1)] = realms[0] = mundane = 500, no delta
    expect(getRealmQi('mundane', 'Early')).toBe(500);
    expect(getRealmQi('mundane', 'Middle')).toBe(500);
    expect(getRealmQi('mundane', 'Late')).toBe(500);
  });

  it('bodyForging interpolates between 500 (mundane) and 1000 (bodyForging)', () => {
    // Early: floor(500 + 500 * 0.3) = 650
    expect(getRealmQi('bodyForging', 'Early')).toBe(650);
    // Middle: floor(500 + 500 * 0.6) = 800
    expect(getRealmQi('bodyForging', 'Middle')).toBe(800);
    // Late: floor(1000) = 1000
    expect(getRealmQi('bodyForging', 'Late')).toBe(1000);
  });

  it('meridianOpening interpolates between 1000 and 2500', () => {
    // Early: floor(1000 + 1500 * 0.3) = 1450
    expect(getRealmQi('meridianOpening', 'Early')).toBe(1450);
    // Middle: floor(1000 + 1500 * 0.6) = 1900
    expect(getRealmQi('meridianOpening', 'Middle')).toBe(1900);
    // Late: floor(2500)
    expect(getRealmQi('meridianOpening', 'Late')).toBe(2500);
  });

  it('qiCondensation Late returns floor of currentTier directly', () => {
    // Late path: return Math.floor(currentTier) = floor(1000 * 5) = 5000
    expect(getRealmQi('qiCondensation', 'Late')).toBe(5000);
  });
});

describe('getBreakthroughQi', () => {
  it('mundane has no inflation multiplier (index 0, inflation = 1.0)', () => {
    // realmInflation = 1 + 0 * 0.3 = 1, floor(500 * 1) = 500
    expect(getBreakthroughQi('mundane', 'Early')).toBe(500);
  });

  it('bodyForging applies 1.3x inflation (index 1)', () => {
    // Early: floor(650 * 1.3) = floor(845) = 845
    expect(getBreakthroughQi('bodyForging', 'Early')).toBe(845);
    // Late: floor(1000 * 1.3) = 1300
    expect(getBreakthroughQi('bodyForging', 'Late')).toBe(1300);
  });

  it('qiCondensation Late applies 1.9x inflation (index 3)', () => {
    // realmInflation = 1 + 3 * 0.3 = 1.9, floor(5000 * 1.9) = 9500
    expect(getBreakthroughQi('qiCondensation', 'Late')).toBe(9500);
  });

  it('higher realms accumulate more inflation', () => {
    // soulAscension Early: realmQi = 32500 (prev=32500, diff=7500, Early: 32500+7500*0.3=34750 wait...)
    // soulAscension: currentTier=40000, prevTier=32500, diff=7500
    // Early: floor(32500 + 7500*0.3) = floor(34750) = 34750
    // inflation = 1 + 9*0.3 = 3.7, floor(34750 * 3.7) = 128574 (float precision)
    expect(getBreakthroughQi('soulAscension', 'Early')).toBe(128574);
  });
});

describe('getMaxQi', () => {
  it('mundane Early: breakthrough * (0+3) = 1500', () => {
    // floor(500 * 3) = 1500
    expect(getMaxQi('mundane', 'Early')).toBe(1500);
  });

  it('bodyForging Early: breakthrough * (1+3) = 3380', () => {
    // floor(845 * 4) = 3380
    expect(getMaxQi('bodyForging', 'Early')).toBe(3380);
  });

  it('coreFormation Late maxQi is substantially larger', () => {
    // realmIndex=4: currentTier=8500, prev=5000, diff=3500
    // Late: floor(8500) = 8500, inflation = 1+4*0.3=2.2, breakthrough=floor(8500*2.2)=18700
    // maxQi = floor(18700 * 7) = 130900
    expect(getMaxQi('coreFormation', 'Late')).toBe(130900);
  });

  it('max qi scales up monotonically with realm progression', () => {
    const mundaneMax = getMaxQi('mundane', 'Late');
    const bodyForgingMax = getMaxQi('bodyForging', 'Late');
    const meridianMax = getMaxQi('meridianOpening', 'Late');
    const soulAscMax = getMaxQi('soulAscension', 'Late');
    expect(bodyForgingMax).toBeGreaterThan(mundaneMax);
    expect(meridianMax).toBeGreaterThan(bodyForgingMax);
    expect(soulAscMax).toBeGreaterThan(meridianMax);
  });
});

describe('attemptAddQi', () => {
  const makePlayer = (
    realm: PlayerEntity['realm'],
    realmProgress: PlayerEntity['realmProgress'],
    qi: number,
  ): PlayerEntity => ({ realm, realmProgress, qi }) as unknown as PlayerEntity;

  it('treats NaN qi as 0', () => {
    const player = makePlayer('bodyForging', 'Early', 0);
    const result = attemptAddQi(NaN, player);
    expect(result.added).toBe(0);
    expect(result.lost).toBe(0);
    expect(player.qi).toBe(0);
  });

  it('adds qi normally when under the cap', () => {
    const player = makePlayer('bodyForging', 'Early', 0);
    // maxQi for bodyForging Early = 3380
    const result = attemptAddQi(1000, player);
    expect(result.added).toBe(1000);
    expect(result.lost).toBe(0);
    expect(player.qi).toBe(1000);
  });

  it('caps qi at maxQi and reports overflow as lost', () => {
    const player = makePlayer('bodyForging', 'Early', 3000);
    // maxQi = 3380, adding 500 → would reach 3500 → capped at 3380, lost 120
    const result = attemptAddQi(500, player);
    expect(player.qi).toBe(3380);
    expect(result.lost).toBe(120);
    expect(result.added).toBe(380);
    expect(result.added + result.lost).toBe(500);
  });

  it('returns added=0 lost=0 when already at cap and adding 0', () => {
    const maxQi = getMaxQi('mundane', 'Early');
    const player = makePlayer('mundane', 'Early', maxQi);
    const result = attemptAddQi(0, player);
    expect(result.added).toBe(0);
    expect(result.lost).toBe(0);
  });
});
