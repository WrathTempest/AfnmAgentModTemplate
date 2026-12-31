import { describe, it, expect } from 'vitest';
import { getBuffEffectsPriority, getTechniquePriority } from './getTechniquePriority';
import { BuffEffect, Buff } from '../types/buff';
import { Technique } from '../types/technique';
import { Scaling } from '../types/stat';

const scale: Scaling = { value: 1, stat: undefined };

const minimalBuff = (effects: BuffEffect[] = []): Buff => ({
  name: 'test-buff',
  icon: 'icon',
  canStack: false,
  stacks: 0,
  stats: undefined,
  beforeTechniqueEffects: effects,
});

const minimalTechnique = (effects: Technique['effects']): Technique => ({
  name: 'test',
  icon: 'icon',
  type: 'none',
  effects,
});

describe('getBuffEffectsPriority', () => {
  it('returns 3 (default) for empty effects', () => {
    expect(getBuffEffectsPriority([])).toBe(3);
  });

  it('returns 5 for pure offensive (damage) effects', () => {
    const effects: BuffEffect[] = [{ kind: 'damage', amount: scale }];
    expect(getBuffEffectsPriority(effects)).toBe(5);
  });

  it('returns 5 for trigger effect (treated as offensive)', () => {
    const effects: BuffEffect[] = [{ kind: 'trigger', triggerKey: 'k', amount: scale }];
    expect(getBuffEffectsPriority(effects)).toBe(5);
  });

  it('returns 2 for pure defensive (heal) effects', () => {
    const effects: BuffEffect[] = [{ kind: 'heal', amount: scale }];
    expect(getBuffEffectsPriority(effects)).toBe(2);
  });

  it('returns 2 for pure defensive (barrier) effects', () => {
    const effects: BuffEffect[] = [{ kind: 'barrier', amount: scale }];
    expect(getBuffEffectsPriority(effects)).toBe(2);
  });

  it('returns 2 for cleanseToxicity (treated as defensive)', () => {
    const effects: BuffEffect[] = [{ kind: 'cleanseToxicity', amount: scale }];
    expect(getBuffEffectsPriority(effects)).toBe(2);
  });

  it('returns 1 for pure support (buffSelf) effects', () => {
    const effects: BuffEffect[] = [{ kind: 'buffSelf', amount: scale, buff: minimalBuff() }];
    expect(getBuffEffectsPriority(effects)).toBe(1);
  });

  it('returns 1 for pure support (buffTarget) effects', () => {
    const effects: BuffEffect[] = [{ kind: 'buffTarget', amount: scale, buff: minimalBuff() }];
    expect(getBuffEffectsPriority(effects)).toBe(1);
  });

  it('returns 1 for pure support (add) effects', () => {
    const effects: BuffEffect[] = [{ kind: 'add', amount: scale }];
    expect(getBuffEffectsPriority(effects)).toBe(1);
  });

  it('returns 1 for pure support (multiply) effects', () => {
    const effects: BuffEffect[] = [{ kind: 'multiply', amount: scale }];
    expect(getBuffEffectsPriority(effects)).toBe(1);
  });

  it('returns 1 for pure support (modifyBuffGroup) effects', () => {
    const effects: BuffEffect[] = [{ kind: 'modifyBuffGroup', group: 'g', amount: scale }];
    expect(getBuffEffectsPriority(effects)).toBe(1);
  });

  it('returns 3 for support + defensive effects', () => {
    const effects: BuffEffect[] = [
      { kind: 'buffSelf', amount: scale, buff: minimalBuff() },
      { kind: 'heal', amount: scale },
    ];
    expect(getBuffEffectsPriority(effects)).toBe(3);
  });

  it('returns 4 for offensive + support effects', () => {
    const effects: BuffEffect[] = [
      { kind: 'damage', amount: scale },
      { kind: 'buffSelf', amount: scale, buff: minimalBuff() },
    ];
    expect(getBuffEffectsPriority(effects)).toBe(4);
  });

  it('returns 4 for offensive + defensive effects', () => {
    const effects: BuffEffect[] = [
      { kind: 'damage', amount: scale },
      { kind: 'heal', amount: scale },
    ];
    expect(getBuffEffectsPriority(effects)).toBe(4);
  });

  it('ignores damageSelf kind (not classified as offensive)', () => {
    const effects: BuffEffect[] = [{ kind: 'damageSelf', amount: scale }];
    // Only damageSelf — no offensive, no defensive, no support → default 3
    expect(getBuffEffectsPriority(effects)).toBe(3);
  });

  it('ignores negate kind (not classified)', () => {
    const effects: BuffEffect[] = [{ kind: 'negate' }];
    expect(getBuffEffectsPriority(effects)).toBe(3);
  });
});

describe('getTechniquePriority', () => {
  it('returns 5 for pure damage technique', () => {
    const t = minimalTechnique([{ kind: 'damage', amount: scale }]);
    expect(getTechniquePriority(t)).toBe(5);
  });

  it('returns 5 for trigger effect (treated as damage)', () => {
    const t = minimalTechnique([{ kind: 'trigger', triggerKey: 'k', amount: scale }]);
    expect(getTechniquePriority(t)).toBe(5);
  });

  it('returns 2 for pure heal technique', () => {
    const t = minimalTechnique([{ kind: 'heal', amount: scale }]);
    expect(getTechniquePriority(t)).toBe(2);
  });

  it('returns 2 for pure barrier technique', () => {
    const t = minimalTechnique([{ kind: 'barrier', amount: scale }]);
    expect(getTechniquePriority(t)).toBe(2);
  });

  it('returns 1 for pure support (buffTarget) technique', () => {
    const t = minimalTechnique([{ kind: 'buffTarget', amount: scale, buff: minimalBuff() }]);
    expect(getTechniquePriority(t)).toBe(1);
  });

  it('returns 1 for pure support (repair) technique', () => {
    const t = minimalTechnique([{ kind: 'repair', amount: scale, group: 'g', rule: 'all' }]);
    expect(getTechniquePriority(t)).toBe(1);
  });

  it('returns 1 for convertSelf technique', () => {
    const t = minimalTechnique([
      { kind: 'convertSelf', source: minimalBuff(), target: minimalBuff(), amount: scale },
    ]);
    expect(getTechniquePriority(t)).toBe(1);
  });

  it('returns 1 for mergeSelf technique', () => {
    const t = minimalTechnique([
      {
        kind: 'mergeSelf',
        source: minimalBuff(),
        sourceStacks: scale,
        target: minimalBuff(),
        targetStacks: scale,
      },
    ]);
    expect(getTechniquePriority(t)).toBe(1);
  });

  it('returns 1 for modifyBuffGroup technique', () => {
    const t = minimalTechnique([{ kind: 'modifyBuffGroup', group: 'g', amount: scale }]);
    expect(getTechniquePriority(t)).toBe(1);
  });

  it('returns 4 for damage + heal combination', () => {
    const t = minimalTechnique([
      { kind: 'damage', amount: scale },
      { kind: 'heal', amount: scale },
    ]);
    expect(getTechniquePriority(t)).toBe(4);
  });

  it('returns 4 for damage + buffTarget combination', () => {
    const t = minimalTechnique([
      { kind: 'damage', amount: scale },
      { kind: 'buffTarget', amount: scale, buff: minimalBuff() },
    ]);
    expect(getTechniquePriority(t)).toBe(4);
  });

  it('returns 3 for support + heal combination', () => {
    const t = minimalTechnique([
      { kind: 'buffTarget', amount: scale, buff: minimalBuff() },
      { kind: 'heal', amount: scale },
    ]);
    expect(getTechniquePriority(t)).toBe(3);
  });

  it('ignores damageSelf (not counted as offensive)', () => {
    const t = minimalTechnique([{ kind: 'damageSelf', amount: scale }]);
    expect(getTechniquePriority(t)).toBe(3);
  });

  it('ignores consumeSelf (not counted in any category)', () => {
    const t = minimalTechnique([{ kind: 'consumeSelf', amount: scale, buff: minimalBuff() }]);
    expect(getTechniquePriority(t)).toBe(3);
  });

  it('ignores consumeTarget (not counted in any category)', () => {
    const t = minimalTechnique([{ kind: 'consumeTarget', amount: scale, buff: minimalBuff() }]);
    expect(getTechniquePriority(t)).toBe(3);
  });

  it('returns 3 for empty effects', () => {
    const t = minimalTechnique([]);
    expect(getTechniquePriority(t)).toBe(3);
  });

  it('classifies offensive buffSelf (buff with damage effect) as offensive', () => {
    const offensiveBuff = minimalBuff([{ kind: 'damage', amount: scale }]);
    const t = minimalTechnique([{ kind: 'buffSelf', amount: scale, buff: offensiveBuff }]);
    // buffSelf with offensive buff → hasDamage=true → offensive only → 5
    expect(getTechniquePriority(t)).toBe(5);
  });

  it('classifies defensive buffSelf (buff with heal effect) as defensive', () => {
    const defensiveBuff = minimalBuff([{ kind: 'heal', amount: scale }]);
    const t = minimalTechnique([{ kind: 'buffSelf', amount: scale, buff: defensiveBuff }]);
    // buffSelf with defensive buff → hasHeal=true → defensive only → 2
    expect(getTechniquePriority(t)).toBe(2);
  });

  it('classifies neutral buffSelf (no damage/heal buff) as support', () => {
    const t = minimalTechnique([{ kind: 'buffSelf', amount: scale, buff: minimalBuff() }]);
    // buffSelf with neutral buff → hasBuffSelf=true → support only → 1
    expect(getTechniquePriority(t)).toBe(1);
  });

  it('classifies offensive buffTarget (buff with damage) as offensive', () => {
    const offensiveBuff = minimalBuff([{ kind: 'damage', amount: scale }]);
    const t = minimalTechnique([{ kind: 'buffTarget', amount: scale, buff: offensiveBuff }]);
    // buffTarget with offensive buff → hasDamage=true + hasBuffTarget=true → offensive+support → 4
    expect(getTechniquePriority(t)).toBe(4);
  });
});
