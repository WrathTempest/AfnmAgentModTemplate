import { describe, expect, it } from 'vitest';
import { setupCombatState } from '../../scripts/balance/runBalance';
import { initCombat } from './combatActions';
import { dealDamage } from './effects/dealDamage';
import { damageSelf } from './effects/damageSelf';
import { mutateCombatEntity } from '../util/mutateCombatEntity';
import { applyEquipmentHealthReservation } from '../util/applyEquipmentHealthReservation';
import { blackCovenantBuff } from '../data/techniques/none/shadow/6/blackCovenant';
import { woundDrownedGoldwalker } from '../data/monsters/mine/woundDrownedGoldwalker';
import { shadowSickness } from '../data/mine/shadowSickness';
import type { DamageType } from '../types/DamageType';
import { executeTechnique } from './executeTechnique';
import { worldDevouringShadow } from '../data/techniques/none/shadow/6/worldDevouringShadow';
import { blackCovenant } from '../data/techniques/none/shadow/6/blackCovenant';

const setup = () => {
  const state = initCombat(setupCombatState(woundDrownedGoldwalker), {}, []);
  mutateCombatEntity(state.playerState!, (p) => {
    p.stats.hp = p.stats.maxhp = 1000;
    p.stats.barrier = p.stats.temphp = p.stats.defense = p.stats.dr = p.stats.protection = 0;
    p.buffs = [{ ...blackCovenantBuff, stacks: 3 }];
  });
  return state;
};
const hit = (state: ReturnType<typeof setup>, amount: number, type?: DamageType) =>
  dealDamage(amount, {}, state.enemyState!, state.playerState!, [], undefined,
    undefined, undefined, state, type, [], [], undefined, 'test', false);
const stacks = (state: ReturnType<typeof setup>, name: string) =>
  state.playerState!.buffs.find((b) => b.name === name)?.stacks ?? 0;

describe('Black Covenant health interception', () => {
  it('converts a 40% health hit to four sickness and consumes one charge', () => {
    const state = setup();
    hit(state, 400);
    expect(state.playerState!.stats.hp).toBe(1000);
    expect(stacks(state, blackCovenantBuff.name)).toBe(2);
    expect(stacks(state, shadowSickness.name)).toBe(4);
    damageSelf(200, {}, state.playerState!, state.enemyState!, 'corrupt', state,
      undefined, undefined, undefined, [], undefined, undefined, 'test');
    expect(state.playerState!.stats.hp).toBe(800);
    expect(stacks(state, blackCovenantBuff.name)).toBe(2);
  });
  it('spends no charge on fully absorbed hits and converts only health spillover', () => {
    const state = setup();
    mutateCombatEntity(state.playerState!, (p) => { p.stats.temphp = 300; });
    hit(state, 200);
    expect(stacks(state, blackCovenantBuff.name)).toBe(3);
    hit(state, 300);
    expect(state.playerState!.stats.temphp).toBe(0);
    expect(stacks(state, shadowSickness.name)).toBe(2);
    expect(stacks(state, blackCovenantBuff.name)).toBe(2);
  });
  it('honours mitigation before converting', () => {
    const state = setup();
    mutateCombatEntity(state.playerState!, (p) => { p.stats.dr = 50; });
    hit(state, 400);
    expect(stacks(state, shadowSickness.name)).toBe(2);
  });
  it('consumes one charge per hit and stops protecting after the third', () => {
    const state = setup();
    for (let i = 0; i < 4; i++) hit(state, 100);
    expect(state.playerState!.stats.hp).toBe(900);
    expect(stacks(state, shadowSickness.name)).toBe(3);
    expect(stacks(state, blackCovenantBuff.name)).toBe(0);
  });
  it.each<DamageType>(['corrupt', 'true', 'disruption'])('does not intercept %s damage', (type) => {
    const state = setup();
    hit(state, 100, type);
    expect(stacks(state, blackCovenantBuff.name)).toBe(3);
    expect(stacks(state, shadowSickness.name)).toBe(0);
  });
  it('rounds a partial sickness stack up', () => {
    const state = setup();
    hit(state, 101);
    expect(stacks(state, shadowSickness.name)).toBe(2);
  });
  it('uses health before Synthetic Zeal conversion without capping sickness (issue #16336)', () => {
    const state = setup();
    mutateCombatEntity(state.playerState!, (p) => {
      p.stats.lifeToBarrier = 1;
    });
    applyEquipmentHealthReservation(state.playerState!);
    expect(state.playerState!.stats.maxhp).toBe(1);
    hit(state, 400);
    expect(stacks(state, shadowSickness.name)).toBe(4);
    hit(state, 2001);
    expect(stacks(state, shadowSickness.name)).toBe(25);
    expect(stacks(state, blackCovenantBuff.name)).toBe(1);
    expect(state.playerState!.stats.hp).toBe(1);
  });
  it('grants three charges and caps repeated applications at five', () => {
    const state = setup();
    mutateCombatEntity(state.playerState!, (p) => { p.buffs = []; });
    const round = {techniques: [], used: [], doneUltimate: false};
    executeTechnique(blackCovenant, state.playerState!, state.enemyState!, round, state, 'test');
    expect(stacks(state, blackCovenantBuff.name)).toBe(3);
    executeTechnique(blackCovenant, state.playerState!, state.enemyState!, round, state, 'test');
    expect(stacks(state, blackCovenantBuff.name)).toBe(5);
  });
  it.each([0, 4, 8])('scales the finisher with %i sickness without spending it or suppressing its tick', (sickness) => {
    const state = setup();
    mutateCombatEntity(state.playerState!, (p) => {
      p.stats.power = 100;
      p.stats.critchance = 0;
      p.stats.noneAffinity = p.stats.noneBoost = p.stats.finisherBoost = p.stats.openerBoost = p.stats.damageBoost = 0;
      p.buffs = sickness ? [{...shadowSickness, stacks: sickness}] : [];
    });
    mutateCombatEntity(state.enemyState!, (p) => {
      p.stats.hp = p.stats.maxhp = 10000;
      p.stats.barrier = p.stats.dr = p.stats.vulnerability = 0;
      p.buffs = [];
    });
    executeTechnique(worldDevouringShadow, state.playerState!, state.enemyState!,
      {techniques: [], used: [], doneUltimate: false}, state, 'test');
    expect(state.enemyState!.stats.hp).toBe(10000 - 150 * sickness);
    expect(stacks(state, shadowSickness.name)).toBe(sickness);
    expect(state.playerState!.stats.hp).toBe(1000 - 50 * sickness);
  });
});
