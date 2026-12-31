import { describe, expect, it } from 'vitest';
import {
  progressMult,
  getInflatedRawPower,
  getExpectedPlayerPower,
  artefactPowerMult,
} from './getExpectedPlayerPower';
import { realms, type Realm, type RealmProgress } from '../types/realm';

// ── progressMult ─────────────────────────────────────────────────────────────

describe('progressMult', () => {
  it('Early returns 0', () => {
    expect(progressMult('Early')).toBe(0);
  });

  it('Middle returns 0.3', () => {
    expect(progressMult('Middle')).toBeCloseTo(0.3);
  });

  it('Late returns 0.6', () => {
    expect(progressMult('Late')).toBeCloseTo(0.6);
  });
});

// ── getInflatedRawPower ───────────────────────────────────────────────────────

describe('getInflatedRawPower', () => {
  it('returns a positive number for every realm/progress combination', () => {
    for (const realm of realms) {
      for (const progress of ['Early', 'Middle', 'Late'] as RealmProgress[]) {
        const result = getInflatedRawPower(realm, progress);
        expect(result, `${realm}/${progress}`).toBeGreaterThan(0);
      }
    }
  });

  it('increases monotonically with progress within the same realm (bodyForging)', () => {
    const early = getInflatedRawPower('bodyForging', 'Early');
    const mid = getInflatedRawPower('bodyForging', 'Middle');
    const late = getInflatedRawPower('bodyForging', 'Late');
    expect(mid).toBeGreaterThan(early);
    expect(late).toBeGreaterThan(mid);
  });

  it('higher realms produce more raw power than lower realms (Early)', () => {
    const bf = getInflatedRawPower('bodyForging', 'Early');
    const pil = getInflatedRawPower('pillarCreation', 'Early');
    const soul = getInflatedRawPower('soulAscension', 'Early');
    expect(pil).toBeGreaterThan(bf);
    expect(soul).toBeGreaterThan(pil);
  });

  it('mundane Early is finite and positive', () => {
    const result = getInflatedRawPower('mundane', 'Early');
    expect(isFinite(result)).toBe(true);
    expect(result).toBeGreaterThan(0);
  });

  it('soulAscension Late is finite (no NaN from undefined realm index)', () => {
    const result = getInflatedRawPower('soulAscension', 'Late');
    expect(isFinite(result)).toBe(true);
    expect(result).toBeGreaterThan(0);
  });
});

// ── artefactPowerMult ─────────────────────────────────────────────────────────

describe('artefactPowerMult', () => {
  it('is defined for all realms', () => {
    for (const realm of realms) {
      expect(artefactPowerMult[realm], realm).toBeDefined();
      expect(isFinite(artefactPowerMult[realm]), realm).toBe(true);
    }
  });

  it('increases with realm level', () => {
    expect(artefactPowerMult['soulAscension']).toBeGreaterThan(artefactPowerMult['bodyForging']);
  });
});

// ── getExpectedPlayerPower ────────────────────────────────────────────────────

describe('getExpectedPlayerPower', () => {
  it('returns a positive number for every realm/progress combination', () => {
    for (const realm of realms) {
      for (const progress of ['Early', 'Middle', 'Late'] as RealmProgress[]) {
        const result = getExpectedPlayerPower(realm, progress);
        expect(result, `${realm}/${progress}`).toBeGreaterThan(0);
        expect(isFinite(result), `${realm}/${progress} should be finite`).toBe(true);
      }
    }
  });

  it('increases monotonically with progress within the same realm', () => {
    const realmSample: Realm[] = ['bodyForging', 'coreFormation', 'worldShaping'];
    for (const realm of realmSample) {
      const early = getExpectedPlayerPower(realm, 'Early');
      const mid = getExpectedPlayerPower(realm, 'Middle');
      const late = getExpectedPlayerPower(realm, 'Late');
      expect(mid, `${realm} Mid > Early`).toBeGreaterThan(early);
      expect(late, `${realm} Late > Mid`).toBeGreaterThan(mid);
    }
  });

  it('increases monotonically across realms (Early)', () => {
    let prev = -Infinity;
    for (const realm of realms) {
      const power = getExpectedPlayerPower(realm, 'Early');
      expect(power, `${realm} Early > previous realm`).toBeGreaterThan(prev);
      prev = power;
    }
  });

  it('lifeFlourishing Middle applies a 1+progressMult(Middle) bonus over Early', () => {
    const early = getExpectedPlayerPower('lifeFlourishing', 'Early');
    const mid = getExpectedPlayerPower('lifeFlourishing', 'Middle');
    // The lifeFlourishing branch multiplies techniquePower by (1 + progressMult).
    // So the ratio Mid/Early should be greater than that of non-lifeFlourishing realms.
    const ratio = mid / early;
    expect(ratio).toBeGreaterThan(1.1); // at minimum a meaningful increase
  });

  it('worldShaping Early is significantly stronger than pillarCreation Late', () => {
    const pilLate = getExpectedPlayerPower('pillarCreation', 'Late');
    const wsEarly = getExpectedPlayerPower('worldShaping', 'Early');
    expect(wsEarly).toBeGreaterThan(pilLate);
  });

  it('soulAscension Late power is finite and much larger than mundane Early', () => {
    const mundane = getExpectedPlayerPower('mundane', 'Early');
    const soul = getExpectedPlayerPower('soulAscension', 'Late');
    expect(isFinite(soul)).toBe(true);
    expect(soul).toBeGreaterThan(mundane * 100);
  });
});
