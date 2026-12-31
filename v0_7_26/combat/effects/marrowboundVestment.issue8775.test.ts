/**
 * Marrowbound Vestment bulwark (issue #8775).
 *
 * Four bugs in the bulwark that the marrowbound armor grants for true damage:
 *
 *   1. The `damagePercent` value from `damageSelf` is the result of an
 *      unrounded float division (damageTaken / onePercentHp). For many
 *      `maxhp` values, the division lands on 89.99999... or 90.00000...01.
 *      The marrowbound equation evaluates it raw and `evaluateScaling` floors
 *      values > 10, so 90 % damage can land as 89 stacks of bulwark.
 *
 *   2. The bulwark is `canStack: false` ("does not stack") but its parent
 *      armour grants it via `buffSelf` with `amount: damagePercent`. The first
 *      application creates a fresh bulwark at `stacks = amount`, so a 3 % hit
 *      produces a 3-stack bulwark.
 *
 *   3. The bulwark has `guardianIntercept.maxHp` based on the expected health
 *      budget for its realm, with `refreshMode: 'extend'`. A re-application
 *      extends the guardian HP by `damagePercent * perStackHP`.
 *
 *   4. (Same root cause as 2. First creation takes the full `amount` as
 *      stacks; subsequent hits can't add stacks because canStack is false.
 *      The behaviour drifts only between "first hit" and "later hits".)
 *
 * The expected design intent (per the bulwark's own description and the
 * user's bug report) is that the bulwark always sits at 1 stack and its
 * guardian pool extends by `damagePercent * perStackHP`. The reproducing
 * tests here exercise each bug with a real trigger call so that the fix has
 * something concrete to make green.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { executeBuff } from './executeBuff';
import { registerExecuteBuffFunc } from './executeBuffRef';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';
import type { CombatEntity } from '../../types/entity';
import type { Buff } from '../../types/buff';
import type { CurrentCombatState } from '../../types/combat';
import { marrowboundVestment } from '../../data/items/clothing/marrowboundVestment';
import { getFlatHealth } from '../../util/battleLengthToTTK';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
  registerExecuteBuffFunc(executeBuff);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (maxhp: number, buffs: Buff[] = []): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: maxhp, maxhp },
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

const marrowboundBuff = (): Buff => {
  const src = marrowboundVestment.buffs?.[0]?.buff;
  if (!src) throw new Error('marrowboundVestment has no buffs');
  return { ...src, stacks: 1 };
};

const makeState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
  ({
    combatLog: [],
    playerState: player,
    enemyState: enemy,
    roundNum: 1,
    pillTracking: {},
    inventoryItems: undefined,
    roundState: undefined,
    gameFlags: {},
  }) as unknown as CurrentCombatState;

const bulwarkOn = (e: CombatEntity): Buff | undefined =>
  e.buffs.find((b) => b.name === 'Marrowbound Vestment Bulwark');

const perStackHp = Math.floor(getFlatHealth('lifeFlourishing', 'Late', 0.01));

const fireTakeDamageTrue = (
  player: CombatEntity,
  enemy: CombatEntity,
  damagePercent: number,
) => {
  // Drive the marrowbound buff's `takeDamage-true` triggered effect directly
  // through executeBuff with a fake trigger context. This bypasses the full
  // trigger index setup that would require registering every listener.
  const marrowbound = marrowboundBuff();
  if (!player.buffs.find((b) => b.name === marrowbound.name)) {
    player.buffs.push(marrowbound);
  }
  const buffOnEntity = player.buffs.find((b) => b.name === marrowbound.name)!;
  const triggered = buffOnEntity.triggeredBuffEffects ?? [];
  const trueDamageEffect = triggered.find((t) => t.trigger === 'takeDamage-true');
  if (!trueDamageEffect) throw new Error('marrowbound buff has no takeDamage-true effect');
  executeBuff(
    trueDamageEffect.effects,
    buffOnEntity,
    player,
    enemy,
    makeState(player, enemy),
    [],
    { original: { get: () => undefined, getObject: () => undefined }, context: { damagePercent } },
    'test',
  );
};

describe('marrowbound vestment bulwark (issue #8775)', () => {
  it('bug 2+3: first 90% damage hit creates a one-stack realm-scaled guardian', () => {
    const maxhp = 1000;
    const player = makeEntity(maxhp);
    const enemy = makeEntity(maxhp);

    fireTakeDamageTrue(player, enemy, 90);

    const bulwark = bulwarkOn(player);
    expect(bulwark).toBeDefined();
    // The bulwark is canStack:false, it must always sit at 1 stack regardless
    // of the damage percent. The unfixed path puts it at 90 stacks because
    // createBuff copies `amount` into `newbuff.stacks`.
    expect(bulwark?.stacks).toBe(1);
    // Guardian HP uses the vestment's realm health budget, even though the
    // test entity has only 1,000 max HP.
    expect(bulwark?.guardianHp).toBe(90 * perStackHp);
    expect(bulwark?.guardianMaxHp).toBe(90 * perStackHp);
  });

  it('bug 3: extending the bulwark adds damagePercent * perStackHP to its guardian HP', () => {
    const maxhp = 1000;
    const player = makeEntity(maxhp);
    const enemy = makeEntity(maxhp);

    fireTakeDamageTrue(player, enemy, 90);
    const firstHp = bulwarkOn(player)?.guardianHp ?? 0;
    expect(firstHp).toBe(90 * perStackHp);

    fireTakeDamageTrue(player, enemy, 3);

    const bulwark = bulwarkOn(player);
    expect(bulwark?.stacks).toBe(1);
    // 90 % + 3 % = 93 realm-scaled shares. Unfixed, the extension only adds
    // one share because createBuff ignores the amount being applied.
    expect(bulwark?.guardianHp).toBe(93 * perStackHp);
  });

  it('bug 1: 89.99999 damage percent rounds to 90, not floors to 89', () => {
    // The player's maxhp is deliberately much lower than the item realm's
    // health budget so the test also protects against wearer-health scaling.
    const maxhp = 1000;
    const player = makeEntity(maxhp);
    const enemy = makeEntity(maxhp);

    fireTakeDamageTrue(player, enemy, 89.99999);

    const bulwark = bulwarkOn(player);
    expect(bulwark).toBeDefined();
    expect(bulwark?.stacks).toBe(1);
    // Without rounding, the marrowbound equation evaluates to 89.99999 and
    // `evaluateScaling` floors it to 89 shares. With `round()` it lands at 90.
    expect(bulwark?.guardianHp).toBe(90 * perStackHp);
    expect(bulwark?.guardianMaxHp).toBe(90 * perStackHp);
  });

  it('regression: a 3% damage hit alone also lands at 1 stack with 3% guardian HP', () => {
    // Sanity check that the fix does not regress the low-percent case. Before
    // the fix, a 3 % hit landed as 3 stacks because createBuff copied
    // `amount` into `newbuff.stacks`. The fix must cap stacks at 1 for any
    // canStack:false guardian buff.
    const maxhp = 1000;
    const player = makeEntity(maxhp);
    const enemy = makeEntity(maxhp);

    fireTakeDamageTrue(player, enemy, 3);

    const bulwark = bulwarkOn(player);
    expect(bulwark?.stacks).toBe(1);
    expect(bulwark?.guardianHp).toBe(3 * perStackHp);
  });
});
