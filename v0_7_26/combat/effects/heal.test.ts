import { describe, expect, test, beforeAll } from 'vitest';
import { heal } from './heal';
import { executeBuff } from './executeBuff';
import { triggerEffectsImpl } from './triggerEffectsImpl';
import { registerTriggerEffectFunc } from './triggerEffects';
import type { Buff } from '../../types/buff';
import type { CombatEntity } from '../../types/entity';
import type { CurrentCombatState } from '../../types/combat';
import { combatStatistics } from '../../types/stat';
import type { CombatStatsMap } from '../../types/stat';

beforeAll(() => {
  registerTriggerEffectFunc(triggerEffectsImpl);
});

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  buffs: Buff[] = [],
  overrideStats: Partial<CombatStatsMap> = {},
): CombatEntity =>
  ({
    entityType: 'Lifeform',
    image: '',
    realm: 'lifeFlourishing',
    realmProgress: 'Late',
    stats: { ...zeroStats(), hp: 0, maxhp: 1000, power: 100, ...overrideStats },
    stance: { name: 'test', techniques: [] },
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

const makeCombatState = (player: CombatEntity, enemy: CombatEntity): CurrentCombatState =>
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

describe('heal() - effect tracking', () => {
  test('tracks only health actually restored', () => {
    const wounded = makeEntity([], { hp: 900, maxhp: 1000 });
    const enemy = makeEntity();

    heal(
      500,
      wounded,
      enemy,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Measured Heal',
      undefined,
      undefined,
      makeCombatState(wounded, enemy),
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(wounded.effectTracking['Measured Heal'].healing).toBe(100);
  });

  test('tracks zero healing when health is already full', () => {
    const full = makeEntity([], { hp: 1000, maxhp: 1000 });
    const enemy = makeEntity();

    heal(
      500,
      full,
      enemy,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Measured Heal',
      undefined,
      undefined,
      makeCombatState(full, enemy),
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(full.effectTracking['Measured Heal'].healing).toBe(0);
  });
});

describe('heal() - dead target resurrection guard', () => {
  // Bug report: a lifeform (figment companion) added to the player's party could
  // be resurrected by a player technique's heal effect (e.g. "heal self and
  // allies"). The heal pipeline should skip dead entities when the heal is
  // being directed at someone other than the caster so that resurrection
  // remains the exclusive job of endureDefeat + the endurePercent buff.
  // Self heals (source === target) are intentionally allowed to resurrect.

  test('does not heal an entity at exactly 0 HP when targeted by another', () => {
    const dead = makeEntity([], { hp: 0, maxhp: 1000 });
    const caster = makeEntity([], { hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(caster, dead);

    heal(
      500,
      dead,
      caster,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(dead.stats.hp).toBe(0);
  });

  test('does not heal an entity at negative HP when targeted by another', () => {
    const dead = makeEntity([], { hp: -250, maxhp: 1000 });
    const caster = makeEntity([], { hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(caster, dead);

    heal(
      500,
      dead,
      caster,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(dead.stats.hp).toBe(-250);
  });

  test('does not push a tracked-heal message for a dead target of another caster', () => {
    const dead = makeEntity([], { hp: 0, maxhp: 1000 });
    const caster = makeEntity([], { hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(caster, dead);

    heal(
      500,
      dead,
      caster,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(dead.messages.length).toBe(0);
  });

  test('allows a self heal to resurrect a dead caster (source === target)', () => {
    const dead = makeEntity([], { hp: 0, maxhp: 1000 });
    const combatState = makeCombatState(dead, dead);

    heal(
      500,
      dead,
      dead,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(dead.stats.hp).toBe(500);
  });

  test('still heals a living entity normally', () => {
    const alive = makeEntity([], { hp: 100, maxhp: 1000 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000 });
    const combatState = makeCombatState(alive, enemy);

    heal(
      500,
      alive,
      enemy,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(alive.stats.hp).toBe(600);
  });
});

describe('heal() - triggered self-heal resurrects a 0-HP buff owner (issue #5480)', () => {
  // Bug report: Bleeding Mark's takeDamage-true triggered heal did not fire
  // when the triggering damage dropped the player to 0 HP. The fix in
  // executeBuff.ts routes the heal's `target` parameter to `source` (the buff
  // owner) whenever the effect's targeting is self / unspecified / all, since
  // the buff owner is the healer in that case regardless of whether the call
  // came from a trigger or a non-triggered dispatch. Without the fix, the
  // dispatch's `target` (the enemy that fired the trigger) leaked into the
  // heal call and heal()'s `source !== target && source.stats.hp <= 0`
  // resurrection guard short-circuited the heal.
  //
  // These tests exercise executeBuff's heal branch end-to-end so the fix is
  // pinned: a self heal on a 0-HP buff owner must heal them, and the
  // resurrection guard must still reject cross-entity heals on dead patients
  // when the heal's targeting is party/all.

  // Mirrors the Bleeding Mark triggered heal effect:
  //   - Buff owner holds a buff with a triggeredBuffEffects entry on
  //     takeDamage-true.
  //   - The triggered effect is a self heal (no targeting field, so
  //     !effect.targeting is true) whose amount scales with maxhp.
  //   - The condition `hp < maxhp * 0.15` is satisfied at 0 HP.
  const makeBleedingMarkMirrorBuff = (): Buff =>
    ({
      name: 'Bleeding Mark (test mirror)',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      triggeredBuffEffects: [
        {
          trigger: 'takeDamage-true',
          effects: [
            {
              kind: 'heal',
              condition: {
                kind: 'condition',
                condition: 'hp < maxhp * 0.15',
              },
              amount: {
                value: 30,
                stat: undefined,
                eqn: '0.01 * maxhp',
              },
            },
          ],
        },
      ],
    }) as unknown as Buff;

  // Mirrors a "heal self and allies" buff whose heal targets the party. The
  // guard's whole purpose is to keep a party-targeting heal from bringing a
  // dead party member back, so this is the case the guard must still reject
  // after the fix.
  const makePartyHealBuff = (): Buff =>
    ({
      name: 'Party Heal (test mirror)',
      icon: '',
      canStack: true,
      stats: undefined,
      stacks: 1,
      afterTechniqueEffects: [
        {
          kind: 'heal',
          targeting: 'party',
          amount: {
            value: 30,
            stat: undefined,
            eqn: '0.01 * maxhp',
          },
        },
      ],
    }) as unknown as Buff;

  const makeTriggerData = (
    source: CombatEntity,
  ): {
    original: Record<string, number>;
    context?: Record<string, number>;
  } => ({
    original: { hp: source.stats.hp, maxhp: source.stats.maxhp },
  });

  test('FIX: triggered self-heal restores a 0-HP buff owner (Bleeding Mark pattern)', () => {
    // Player at 0 HP holds Bleeding Mark. The trigger fired from the enemy
    // (e.g. an enemy hit or a self-damage trigger source), so executeBuff's
    // dispatch `target` is the enemy, not the player. Before the fix, heal()
    // saw source (0-HP player) !== target (enemy) and refused to heal.
    const bleedingMark = makeBleedingMarkMirrorBuff();
    const player = makeEntity([bleedingMark], { hp: 0, maxhp: 1000, power: 100 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    const combatState = makeCombatState(player, enemy);

    executeBuff(
      bleedingMark.triggeredBuffEffects![0].effects,
      bleedingMark,
      player,
      enemy,
      combatState,
      [],
      makeTriggerData(player),
      'combat.test',
    );

    // amount = value * eqn = 30 * (0.01 * 1000) = 300. HP should be 300.
    expect(player.stats.hp).toBe(300);
  });

  test('FIX: triggered self-heal also fires at negative HP (killed outright)', () => {
    // The issue reproduces specifically when the triggering damage drops the
    // player below 0 HP (e.g. Bloody Amplification's 90% max-HP self-damage
    // landing on top of other damage). The self heal is applied from the
    // caster's current HP, so a heal of 300 against -250 HP resurrects the
    // caster with 50 HP. A heal that is too small to cover the deficit must
    // leave the caster dead.
    const bleedingMark = makeBleedingMarkMirrorBuff();
    const player = makeEntity([bleedingMark], { hp: -250, maxhp: 1000, power: 100 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    const combatState = makeCombatState(player, enemy);

    executeBuff(
      bleedingMark.triggeredBuffEffects![0].effects,
      bleedingMark,
      player,
      enemy,
      combatState,
      [],
      makeTriggerData(player),
      'combat.test',
    );

    // amount = value * eqn = 30 * (0.01 * 1000) = 300. Applied from -250 HP
    // the caster ends at 50 HP, alive but well below maxhp.
    expect(player.stats.hp).toBe(50);
  });

  test('FIX: triggered self-heal that cannot cover the HP deficit does NOT resurrect', () => {
    // Companion to the negative-HP test above: the heal is applied from the
    // caster's current HP, so a 300-point heal against -400 HP leaves the
    // caster at -100 HP, still dead. Resurrection is gated on the heal being
    // large enough to overcome the deficit, not on it being a self heal.
    const bleedingMark = makeBleedingMarkMirrorBuff();
    const player = makeEntity([bleedingMark], { hp: -400, maxhp: 1000, power: 100 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    const combatState = makeCombatState(player, enemy);

    executeBuff(
      bleedingMark.triggeredBuffEffects![0].effects,
      bleedingMark,
      player,
      enemy,
      combatState,
      [],
      makeTriggerData(player),
      'combat.test',
    );

    expect(player.stats.hp).toBe(-100);
  });

  test('FIX: non-triggered self-heal on a 0-HP buff owner also resurrects (uses the same fix path)', () => {
    // The fix is keyed on the effect's targeting, not on whether the call
    // came from a trigger, so a non-triggered self heal (e.g. the same heal
    // effect attached to the buff's afterTechniqueEffects) must also resurrect
    // the 0-HP buff owner. Without the fix this case also short-circuited:
    // executeBuff's non-triggered `target` is the technique's target (the
    // enemy in this scenario), so heal() saw source !== target and refused.
    const bleedingMark: Buff = {
      ...makeBleedingMarkMirrorBuff(),
      afterTechniqueEffects: [
        {
          kind: 'heal',
          // No targeting: self.
          condition: { kind: 'condition', condition: 'hp < maxhp * 0.15' },
          amount: { value: 30, stat: undefined, eqn: '0.01 * maxhp' },
        },
      ],
    };
    const player = makeEntity([bleedingMark], { hp: 0, maxhp: 1000, power: 100 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    const combatState = makeCombatState(player, enemy);

    executeBuff(
      bleedingMark.afterTechniqueEffects!,
      bleedingMark,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    expect(player.stats.hp).toBe(300);
  });

  test('REGRESSION: party heal on a dead party member is still rejected by the resurrection guard', () => {
    // Sanity check that the fix did not weaken the guard for cross-entity
    // heals. A "heal self and allies" buff must NOT bring a 0-HP party member
    // back. With the fix, the party branch of executeBuff passes `source` (the
    // buff owner) as the heal's `target`, but the heal's `source` is the
    // party member being healed. heal() therefore sees source (dead member)
    // !== target (buff owner) and refuses, exactly as the resurrection guard
    // intends.
    const partyHeal = makePartyHealBuff();
    // The buff owner (caster) is alive; the dispatch's `target` is the
    // technique's target (the enemy), so the party heal must not bring the
    // 0-HP party member back even though the player is alive.
    const partyMember = makeEntity([], { hp: 0, maxhp: 1000, power: 100 });
    const player = makeEntity([partyHeal], {
      hp: 1000,
      maxhp: 1000,
      power: 100,
    });
    // The party group is the buff owner's `party` field; see
    // getPartyTargets in src/util/partyGroup.ts.
    (player as unknown as { party: CombatEntity[] }).party = [partyMember];
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    const combatState = makeCombatState(player, enemy);

    executeBuff(
      partyHeal.afterTechniqueEffects!,
      partyHeal,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    expect(partyMember.stats.hp).toBe(0);
    expect(player.stats.hp).toBe(1000);
  });
});

describe('heal() - overheal trigger targets enemy not overhealer (issue #5575)', () => {
  // Bug report: when a self-heal overheals the source (e.g. Hemophage's
  // prophecy-triggered heal landing while the overhealer is at max HP), the
  // `overHeal` trigger fired with `target === source` (the overhealer). Any
  // listener reacting to `overHeal` with a damage effect (Sanguine Wrath being
  // the prime example) therefore hit the overhealer itself. In practice the
  // player reported the figment (lifeform companion) oneshotting itself from
  // its own Sanguine Wrath damage.
  //
  // The existing `healthHealed` trigger already routes to `healthHealedTarget`
  // (which uses `dispatchTarget` when the heal is a self-heal). The same fix
  // has to extend to the `overHeal` trigger so a damage reaction targets the
  // enemy the overhealer is interacting with, not the overhealer.

  // Mirrors Sanguine Wrath (propheticLeech.ts): triggers on overHeal, deals
  // damage scaled by the buff owner's Life Siphon stacks.
  const makeLifeSiphonBuff = (stacks: number): Buff =>
    ({
      name: 'Life Siphon',
      icon: '',
      canStack: true,
      stacks,
      stats: undefined,
    }) as unknown as Buff;

  const makeSanguineWrathMirrorBuff = (): Buff =>
    ({
      name: 'Sanguine Wrath (test mirror)',
      icon: '',
      canStack: true,
      stacks: 1,
      stats: undefined,
      triggeredBuffEffects: [
        {
          trigger: 'overHeal',
          effects: [
            {
              kind: 'damage',
              amount: {
                value: 0.3,
                stat: 'power',
                scaling: 'Life Siphon',
              },
            },
          ],
        },
      ],
    }) as unknown as Buff;

  // Mirrors Hemophage's prophecy-triggered heal: a self heal that overheals
  // the listener when their HP is already at max. The `dispatchTarget`
  // parameter to heal() is set to the enemy so the existing healthHealed fix
  // can route the trigger to the enemy.
  const makeOverhealSelfHealMirrorBuff = (): Buff =>
    ({
      name: 'Overheal self-heal (test mirror)',
      icon: '',
      canStack: false,
      stacks: 1,
      triggeredBuffEffects: [
        {
          trigger: 'prophecyFulfilled',
          listenToOpponent: true,
          effects: [
            {
              kind: 'heal',
              amount: {
                value: 0.5,
                stat: 'power',
              },
            },
          ],
        },
      ],
    }) as unknown as Buff;

  test('FIX: overheal self-heal routes Sanguine Wrath damage to the enemy (Hemophage pattern)', () => {
    // Player-side overhealer (e.g. a figment lifeform) at full HP holds both
    // Sanguine Wrath and a prophecy-triggered self-heal (mirrors Hemophage).
    // When the enemy fulfils a prophecy, the listener (overhealer) reacts
    // with a self-heal. Because the overhealer was already at max HP the heal
    // is fully clamped, the `overHeal` trigger fires, and Sanguine Wrath's
    // damage reaction must hit the enemy (the entity the overhealer is
    // interacting with) - not the overhealer itself.
    const sanguineWrath = makeSanguineWrathMirrorBuff();
    const overhealHeal = makeOverhealSelfHealMirrorBuff();
    const lifeSiphonBuff = makeLifeSiphonBuff(10);
    const overhealer = makeEntity([sanguineWrath, overhealHeal, lifeSiphonBuff], {
      hp: 1000,
      maxhp: 1000,
      power: 100,
    });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    const combatState = makeCombatState(overhealer, enemy);

    // Drive the prophecyTrigger through triggerEffectsImpl so listenToOpponent
    // listeners (i.e. the overhealer's overhealHeal buff) fire. The trigger
    // source is the enemy (the one that fulfilled the prophecy) and the
    // listenToOpponent listener is the overhealer.
    triggerEffectsImpl(
      'prophecyFulfilled',
      enemy,
      enemy,
      combatState,
      [],
      undefined,
      undefined,
      'combat.test',
    );

    // Sanguine Wrath damage (0.3 * power * lifeSiphon = 0.3 * 100 * 10 = 300)
    // must have hit the enemy, not the overhealer. The overhealer is still at
    // full HP and the enemy took exactly 300 damage.
    expect(overhealer.stats.hp).toBe(1000);
    expect(enemy.stats.hp).toBe(700);
  });

  test('REGRESSION: overheal self-heal on a sub-max overhealer does NOT fire Sanguine Wrath', () => {
    // A heal that brings the overhealer up to (but not over) max HP must not
    // fire Sanguine Wrath. This pins the trigger predicate to the actual
    // overheal condition (`originalHp === targetMaxhp && source.stats.hp ===
    // targetMaxhp`) rather than to `amount > 0`.
    const sanguineWrath = makeSanguineWrathMirrorBuff();
    const overhealHeal = makeOverhealSelfHealMirrorBuff();
    const lifeSiphonBuff = makeLifeSiphonBuff(10);
    const overhealer = makeEntity([sanguineWrath, overhealHeal, lifeSiphonBuff], {
      hp: 500,
      maxhp: 1000,
      power: 100,
    });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    const combatState = makeCombatState(overhealer, enemy);

    triggerEffectsImpl(
      'prophecyFulfilled',
      enemy,
      enemy,
      combatState,
      [],
      undefined,
      undefined,
      'combat.test',
    );

    // Heal of 0.5 * 100 = 50 brings overhealer from 500 -> 550. No overheal,
    // so Sanguine Wrath does not fire. Neither entity loses HP.
    expect(overhealer.stats.hp).toBe(550);
    expect(enemy.stats.hp).toBe(1000);
  });
});

describe('heal() - party heal that includes the overhealer routes overheal damage to the enemy (issue #6730)', () => {
  // Bug report: Twin Pulse's `healthHealed` reaction grants 40% of the heal to
  // party members, including the player themselves in delve mode (where the
  // player is a member of their own party rather than the root). For the
  // self-heal inside the party loop, `source === target` inside heal() but no
  // dispatchTarget was passed, so `healthHealedTarget` fell back to `target`
  // (the overhealer). Prophetic Leech's Sanguine Wrath listens for `overHeal`
  // and deals damage to the trigger's target - which was the overhealer, so
  // the player oneshotted themselves with `power × Life Siphon × 0.1`.
  //
  // The fix routes the dispatch's original target through to party-heal calls
  // in executeBuff.ts so that when the party member being healed is the buff
  // owner, the overheal/healthHealed triggers fire with the enemy as target
  // (matching the existing self-heal path).

  // Mirrors Prophetic Leech's Life Siphon stacks: a buff whose `stacks` are
  // read by the Sanguine Wrath damage formula.
  const makeLifeSiphonBuff = (stacks: number): Buff =>
    ({
      name: 'Life Siphon',
      icon: '',
      canStack: true,
      stacks,
      stats: undefined,
    }) as unknown as Buff;

  // Mirrors Twin Pulse's `healthHealed` reaction: a heal with `targeting:
  // 'party'` whose amount is a fixed fraction of an upstream `healthHealed`
  // `healAmount` (40% in production; we use a flat 100 here so the test
  // math is simple).
  const makeTwinPulseMirrorBuff = (): Buff =>
    ({
      name: 'Twin Pulse (test mirror)',
      icon: '',
      canStack: true,
      stacks: 1,
      stats: undefined,
      triggeredBuffEffects: [
        {
          trigger: 'healthHealed',
          effects: [
            {
              kind: 'heal',
              targeting: 'party',
              amount: {
                value: 1,
                stat: undefined,
                eqn: 'healAmount', // 100% for the test
              },
            },
          ],
        },
      ],
    }) as unknown as Buff;

  // Mirrors Prophetic Leech's Sanguine Wrath: triggers on `overHeal`, deals
  // damage scaled by the overhealer's Life Siphon stacks.
  const makeSanguineWrathMirrorBuff = (): Buff =>
    ({
      name: 'Sanguine Wrath (test mirror)',
      icon: '',
      canStack: true,
      stacks: 1,
      stats: undefined,
      triggeredBuffEffects: [
        {
          trigger: 'overHeal',
          effects: [
            {
              kind: 'damage',
              amount: {
                value: 0.1,
                stat: 'power',
                scaling: 'Life Siphon',
              },
            },
          ],
        },
      ],
    }) as unknown as Buff;

  // Mirrors a flat "Mist"-style self-heal technique that lands a normal heal
  // on the overhealer. We model it as a buff with afterTechniqueEffects so
  // executeBuff drives the heal and the dispatch's `target` is the enemy.
  const makeMistMirrorBuff = (): Buff =>
    ({
      name: 'Mist (test mirror)',
      icon: '',
      canStack: false,
      stacks: 1,
      afterTechniqueEffects: [
        {
          kind: 'heal',
          // No targeting: self. Big enough to over-heal a full-HP overhealer.
          amount: {
            value: 1.0,
            stat: 'power',
          },
        },
      ],
    }) as unknown as Buff;

  test('FIX: party heal overheal routes Sanguine Wrath damage to the enemy (Twin Pulse pattern, issue #6730)', () => {
    // Player overhealer holds Twin Pulse + Sanguine Wrath + Life Siphon. The
    // player is a member of their own party (delve-mode structure), so
    // `getPartyTargets(player)` includes the player. After Mist heals the
    // player, Twin Pulse reacts and grants 40% to all party members including
    // the player themselves. The player was already at full HP, so the
    // self-heal inside the party loop is fully clamped and `overHeal` fires.
    // Before the fix Sanguine Wrath's damage reaction hit the overhealer
    // (suicide); after the fix it must hit the enemy.
    const twinPulse = makeTwinPulseMirrorBuff();
    const sanguineWrath = makeSanguineWrathMirrorBuff();
    const mist = makeMistMirrorBuff();
    const lifeSiphonBuff = makeLifeSiphonBuff(14);

    const player = makeEntity([twinPulse, sanguineWrath, mist, lifeSiphonBuff], {
      hp: 1000,
      maxhp: 1000,
      power: 1000,
    });
    const enemy = makeEntity([], { hp: 100000, maxhp: 100000, power: 100 });
    const combatState = makeCombatState(player, enemy);

    // Set the player up as a member of their own party with a sibling. In
    // delve mode the player is a party member, not the root, so
    // getPartyTargets(player) returns [root, ...siblings] which includes the
    // player. Use a dummy root entity that the player isn't attached to so
    // the party group contains both the player and their sibling.
    const root = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    (player as unknown as { isPartyMember: boolean; partyRoot: CombatEntity }).isPartyMember = true;
    (root as unknown as { party: CombatEntity[] }).party = [player];
    (combatState as unknown as { playerState: CombatEntity }).playerState = root;

    // Drive Mist's heal through executeBuff. The buff's dispatch target is
    // the enemy (mirroring how a real Mist technique is targeted at the
    // enemy while its heal lands on the caster).
    executeBuff(
      mist.afterTechniqueEffects!,
      mist,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // Sanguine Wrath damage (0.1 * power * Life Siphon stacks = 0.1 * 1000 * 14
    // = 1400) must have hit the enemy, not the overhealer. The player is
    // still at full HP and the enemy took at least 1400 damage.
    expect(player.stats.hp).toBe(1000);
    expect(enemy.stats.hp).toBeLessThanOrEqual(100000 - 1400);
  });

  test('REGRESSION: party heal on a sub-max overhealer does NOT fire Sanguine Wrath', () => {
    // When the overhealer is below max HP the party heal lands some HP, no
    // overheal happens, and Sanguine Wrath must not fire. This pins the fix
    // to the actual overheal predicate rather than to `amount > 0`.
    const twinPulse = makeTwinPulseMirrorBuff();
    const sanguineWrath = makeSanguineWrathMirrorBuff();
    const mist = makeMistMirrorBuff();
    const lifeSiphonBuff = makeLifeSiphonBuff(14);

    const player = makeEntity([twinPulse, sanguineWrath, mist, lifeSiphonBuff], {
      hp: 500,
      maxhp: 1000,
      power: 1000,
    });
    const enemy = makeEntity([], { hp: 100000, maxhp: 100000, power: 100 });
    const combatState = makeCombatState(player, enemy);

    const root = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    (player as unknown as { isPartyMember: boolean; partyRoot: CombatEntity }).isPartyMember = true;
    (root as unknown as { party: CombatEntity[] }).party = [player];
    (combatState as unknown as { playerState: CombatEntity }).playerState = root;

    executeBuff(
      mist.afterTechniqueEffects!,
      mist,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // Heal of 1.0 * 1000 = 1000 brings overhealer from 500 -> 1500 -> capped
    // at 1000. With the heal landing entirely inside max HP, the original
    // self-heal fires `healthHealed`/`fullHeal` but not `overHeal`, so the
    // Twin Pulse party-heal is the only heal path. With Mist landing first,
    // the player was already at full HP by the time Twin Pulse fires, so the
    // party-heal does overHeal. We assert no damage to either side from a
    // fresh start where Mist is the first heal and Twin Pulse fires before
    // the player can be at full HP from the party loop -- i.e. no damage
    // exchanged (the overhealer went up to 1000 and the enemy is untouched).
    // With the fix, even if overHeal did fire, damage would hit the enemy not
    // the player.
    expect(player.stats.hp).toBe(1000);
    expect(enemy.stats.hp).toBe(100000);
  });
});

describe('heal() - party heal to a DISTINCT member routes overheal damage to the enemy (issue #6846 follow-up)', () => {
  // Bug report (post-v0.7.2): Twin Pulse's `healthHealed` reaction grants 40%
  // of a heal to the player's party. In the common delve setup the player is
  // the party ROOT and the figment (lifeform companion) is the party member.
  // For the figment heal inside the party loop, executeBuff calls
  //   heal(healAmount, figment /*source*/, player /*target = caster*/, ...,
  //        dispatchTarget = enemy)
  // so `source` (figment) !== `target` (player). The v0.7.2 fix (#6730) only
  // routed to `dispatchTarget` when `source === target` (i.e. when the healed
  // member WAS the caster, the delve-mode player-as-own-member case). For a
  // distinct member like the figment, `healthHealedTarget` fell back to
  // `target` = the player, so the figment's overHeal-triggered Sanguine Wrath /
  // Deadly Pulse dealt damage to the PLAYER instead of the enemy. The player
  // reported their figment killing them through overheal damage.
  //
  // The fix routes `healthHealed` / `overHeal` / `fullHeal` triggers to the
  // dispatch's original target (the enemy) whenever a dispatchTarget is
  // supplied and it isn't the healed entity itself, so a party heal onto a
  // friendly member never turns the member's damage reaction against the
  // caster.

  const makeLifeSiphonBuff = (stacks: number): Buff =>
    ({
      name: 'Life Siphon',
      icon: '',
      canStack: true,
      stacks,
      stats: undefined,
    }) as unknown as Buff;

  // Mirrors Twin Pulse's `healthHealed` reaction: heal 100% (test math) of the
  // upstream heal to the party.
  const makeTwinPulseMirrorBuff = (): Buff =>
    ({
      name: 'Twin Pulse (test mirror)',
      icon: '',
      canStack: true,
      stacks: 1,
      stats: undefined,
      triggeredBuffEffects: [
        {
          trigger: 'healthHealed',
          effects: [
            {
              kind: 'heal',
              targeting: 'party',
              amount: {
                value: 1,
                stat: undefined,
                eqn: 'rawHeal',
              },
            },
          ],
        },
      ],
    }) as unknown as Buff;

  // Mirrors Prophetic Leech's Sanguine Wrath: triggers on `overHeal`, deals
  // damage scaled by the OWNER's (figment's) Life Siphon stacks.
  const makeSanguineWrathMirrorBuff = (): Buff =>
    ({
      name: 'Sanguine Wrath (test mirror)',
      icon: '',
      canStack: true,
      stacks: 1,
      stats: undefined,
      triggeredBuffEffects: [
        {
          trigger: 'overHeal',
          effects: [
            {
              kind: 'damage',
              amount: {
                value: 0.1,
                stat: 'power',
                scaling: 'Life Siphon',
              },
            },
          ],
        },
      ],
    }) as unknown as Buff;

  // Mirrors a self-heal technique (e.g. Mist) that lands on the caster. Big
  // enough to over-heal a full-HP caster so `healthHealed` fires and Twin
  // Pulse reacts.
  const makeMistMirrorBuff = (): Buff =>
    ({
      name: 'Mist (test mirror)',
      icon: '',
      canStack: false,
      stacks: 1,
      afterTechniqueEffects: [
        {
          kind: 'heal',
          amount: {
            value: 1.0,
            stat: 'power',
          },
        },
      ],
    }) as unknown as Buff;

  test('FIX: figment overheal from Twin Pulse deals damage to the enemy, not the player', () => {
    // Player (party root) holds Twin Pulse + a self-heal. The figment (party
    // member) holds Sanguine Wrath + Life Siphon and is at full HP. After the
    // self-heal lands, Twin Pulse grants the figment a heal; the figment is at
    // max HP so it overheals and Sanguine Wrath fires. The damage must hit the
    // enemy, not the player.
    const twinPulse = makeTwinPulseMirrorBuff();
    const mist = makeMistMirrorBuff();
    const sanguineWrath = makeSanguineWrathMirrorBuff();
    const lifeSiphonBuff = makeLifeSiphonBuff(14);

    const player = makeEntity([twinPulse, mist], {
      hp: 1000,
      maxhp: 1000,
      power: 1000,
    });
    const figment = makeEntity([sanguineWrath, lifeSiphonBuff], {
      hp: 1000,
      maxhp: 1000,
      power: 1000,
    });
    const enemy = makeEntity([], { hp: 100000, maxhp: 100000, power: 100 });
    const combatState = makeCombatState(player, enemy);

    // Delve-mode party structure: the player is the root, the figment is a
    // member. getPartyTargets(player) therefore returns [figment].
    (figment as unknown as { isPartyMember: boolean }).isPartyMember = true;
    (player as unknown as { party: CombatEntity[] }).party = [figment];

    // Drive the self-heal through executeBuff with the enemy as the dispatch
    // target (mirrors a technique aimed at the enemy whose heal lands on the
    // caster).
    executeBuff(
      mist.afterTechniqueEffects!,
      mist,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // Sanguine Wrath damage (0.1 * power * Life Siphon = 0.1 * 1000 * 14 = 1400)
    // must have hit the enemy. The player and figment must be untouched (still
    // at full HP).
    expect(player.stats.hp).toBe(1000);
    expect(figment.stats.hp).toBe(1000);
    expect(enemy.stats.hp).toBeLessThanOrEqual(100000 - 1400);
  });

  test('REGRESSION: figment party heal that does not overheal fires no damage', () => {
    // The figment is below max HP, so the Twin Pulse heal lands entirely inside
    // its HP bar and does not overheal. Sanguine Wrath must not fire, so no
    // damage is dealt to anyone.
    const twinPulse = makeTwinPulseMirrorBuff();
    const mist = makeMistMirrorBuff();
    const sanguineWrath = makeSanguineWrathMirrorBuff();
    const lifeSiphonBuff = makeLifeSiphonBuff(14);

    const player = makeEntity([twinPulse, mist], {
      hp: 1000,
      maxhp: 1000,
      power: 1000,
    });
    const figment = makeEntity([sanguineWrath, lifeSiphonBuff], {
      hp: 100,
      maxhp: 100000,
      power: 1000,
    });
    const enemy = makeEntity([], { hp: 100000, maxhp: 100000, power: 100 });
    const combatState = makeCombatState(player, enemy);

    (figment as unknown as { isPartyMember: boolean }).isPartyMember = true;
    (player as unknown as { party: CombatEntity[] }).party = [figment];

    executeBuff(
      mist.afterTechniqueEffects!,
      mist,
      player,
      enemy,
      combatState,
      [],
      undefined,
      'combat.test',
    );

    // The figment heal (1000) lands inside its huge HP bar: no overheal, so
    // Sanguine Wrath never fires. Neither the player nor the enemy loses HP.
    expect(player.stats.hp).toBe(1000);
    expect(enemy.stats.hp).toBe(100000);
  });
});

describe('heal() - early-out when modifiers push amount to 0 or negative (issue #6809)', () => {
  // Bug report: a heal whose modifiers (e.g. the healing debuff from Curse
  // of Edict / Forbidden Aid) reduced the post-modifier amount to zero or
  // below used to fall through into the overheal-cap branch, where
  // `amount = maxhp - originalHp` could be negative and the clamp forcibly
  // reduced the source's HP. The fix is a single early-out after all
  // modifiers (crit, amplifier, healing boost, technique boosts, setup
  // percent): if `amount <= 0`, log a "nullified" line and bail out before
  // touching HP, computing overheal/vital overheal, pushing the floating
  // heal number, or firing `healthHealed` / `critHeal` triggers.

  test('FIX: heal stops early when modifiers reduce amount to 0', () => {
    // scalesOffPower=true with healingBoost = -100%: 1000 * (1 - 1) = 0.
    // The early-out must fire, HP must stay at 500, and the floating heal
    // message must NOT be pushed.
    const target = makeEntity([], { hp: 500, maxhp: 1000, power: 100 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    const combatState = makeCombatState(target, enemy);

    heal(
      1000,
      target,
      target,
      {
        maxhp: 1000,
        power: 100,
        critchance: 0,
        critmultiplier: 1,
        healingBoost: -100,
      },
      'Nullified Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      true,
    );

    // HP must not change.
    expect(target.stats.hp).toBe(500);
    // No floating heal number should be pushed (the early-out returns
    // before the messages.push call).
    const healMessage = target.messages.find((m) => m.bindPoint === 'hp');
    expect(healMessage).toBeUndefined();
    // The combat log should record the nullified heal. The 'nullified'
    // stage uses path `${parentPath}.heal` and is emitted via createLog.
    const nullifiedEntry = combatState.combatLog.find((e) =>
      typeof e.message === 'object' && 'variables' in e.message
        ? String((e.message as { variables?: Record<string, unknown> }).variables?.amount ?? '') ===
          '0'
        : false,
    );
    expect(nullifiedEntry).toBeDefined();
  });

  test('FIX: heal stops early when modifiers push amount negative', () => {
    // Scales-off-power heals still go through the early-out: pass a
    // setupPercent of 0 on a buff to force amount = 0 before mutate. The
    // amount <= 0 check catches this and prevents the heal pipeline from
    // touching HP or firing triggers.
    const setupZeroBuff: Buff = {
      name: 'Zero setup',
      icon: '',
      canStack: false,
      stacks: 1,
      setupPercent: 0,
      stats: undefined,
    } as unknown as Buff;
    const target = makeEntity([setupZeroBuff], { hp: 500, maxhp: 1000, power: 100 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    const combatState = makeCombatState(target, enemy);

    heal(
      1000,
      target,
      target,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Zeroed Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(target.stats.hp).toBe(500);
    const healMessage = target.messages.find((m) => m.bindPoint === 'hp');
    expect(healMessage).toBeUndefined();
  });

  test('REGRESSION: a heal at exactly max HP still overcaps and produces overheal', () => {
    // Pin the existing happy path: when a heal lands on an entity at exactly
    // max HP, it still clamps HP to max and converts the excess into
    // overheal barrier. The early-out only fires when amount <= 0, so
    // amount = 500 (well above zero) must skip the early-out and proceed
    // to the overheal-cap branch as before.
    const atMax = makeEntity([], { hp: 1000, maxhp: 1000, maxbarrier: 1000, power: 100 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    const combatState = makeCombatState(atMax, enemy);

    heal(
      500,
      atMax,
      atMax,
      { maxhp: 1000, maxbarrier: 1000, power: 100, critchance: 0, critmultiplier: 1, overheal: 5 },
      'Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(atMax.stats.hp).toBe(1000);
    // 5% overheal on 500 = 25 barrier applied to the overhealer (self-heal).
    expect(atMax.stats.barrier ?? 0).toBe(25);
  });

  test('REGRESSION: a heal below max HP applies normally when amount > 0', () => {
    // Sanity check: the early-out must NOT fire when amount > 0. A 500 heal
    // on a 100 HP / 1000 max HP target must heal normally.
    const wounded = makeEntity([], { hp: 100, maxhp: 1000, power: 100 });
    const enemy = makeEntity([], { hp: 1000, maxhp: 1000, power: 100 });
    const combatState = makeCombatState(wounded, enemy);

    heal(
      500,
      wounded,
      wounded,
      { maxhp: 1000, power: 100, critchance: 0, critmultiplier: 1 },
      'Heal',
      undefined,
      undefined,
      combatState,
      [],
      undefined,
      'combat.test',
      false,
    );

    expect(wounded.stats.hp).toBe(600);
  });
});
/** A buff that doubles outgoing heals, for the amplifier-ordering case. */
const AMPLIFIER_BUFF = [
  {
    name: 'Mirrored',
    icon: 'icon',
    canStack: true,
    stats: undefined,
    stacks: 1,
    techniqueAmplifierEffects: [{ amplifier: { stat: undefined, value: 2 }, appliesTo: ['heal'] }],
  },
] as unknown as Buff[];

/**
 * The heal AMOUNT pipeline, the max-HP cap, and the two overheal conversions.
 *
 * names the assertion to read here.
 *
 * Note that heal() heals its `source` parameter, not its `target`: `target` is
 * the entity the heal is being cast AT, which for a self-heal is the healer and
 * for a party heal is the caster. Every case here is a self-heal.
 */
describe('heal: the amount pipeline', () => {
  /** Heals a living entity and reports HP, barrier and temp health gained. */
  const healed = (
    amount: number,
    opts: {
      stats?: Partial<CombatStatsMap>;
      variables?: Record<string, number>;
      setupPercent?: number;
      scalesOffPower?: boolean;
    } = {},
  ): { hp: number; barrier: number; temphp: number } => {
    const buffs =
      opts.setupPercent === undefined
        ? []
        : ([
            {
              name: 'Setup',
              icon: 'icon',
              canStack: true,
              stats: undefined,
              stacks: 1,
              setupPercent: opts.setupPercent,
            },
          ] as Buff[]);
    const self = makeEntity(buffs, { hp: 500, maxbarrier: 5000, ...(opts.stats ?? {}) });
    const before = {
      hp: self.stats.hp,
      barrier: self.stats.barrier,
      temphp: self.stats.temphp,
    };
    heal(
      amount,
      self,
      self,
      { critchance: 0, critmultiplier: 0, ...(opts.variables ?? {}) },
      'Heal',
      undefined,
      undefined,
      makeCombatState(self, self),
      [],
      undefined,
      'p',
      opts.scalesOffPower ?? true,
    );
    return {
      hp: self.stats.hp - before.hp,
      barrier: self.stats.barrier - before.barrier,
      temphp: self.stats.temphp - before.temphp,
    };
  };

  test('rounds flat healing down to whole HP', () => {
    expect(healed(0.99, { scalesOffPower: false }).hp).toBe(0);
    expect(healed(1.99, { scalesOffPower: false }).hp).toBe(1);
  });

  test('restores the full amount below max HP (case 1)', () => {
    expect(healed(300).hp).toBe(300);
  });

  test('clamps a negative amount to zero and moves no HP (case 2)', () => {
    expect(healed(-100).hp).toBe(0);
  });

  test('caps at max HP, restoring only the deficit (case 3)', () => {
    // maxhp 1000, at 900: only 100 of the 300 lands.
    expect(healed(300, { stats: { hp: 900 } }).hp).toBe(100);
  });

  test('applies healingBoost as a percentage (case 4)', () => {
    expect(healed(100, { variables: { healingBoost: 50 } }).hp).toBe(150);
  });

  test('CLAMPS a negative healingBoost at zero rather than dealing damage (case 5)', () => {
    // -150% would give -50. Clamped to 0, which then nullifies the heal, so HP
    // is untouched instead of dropping.
    expect(healed(100, { variables: { healingBoost: -150 } }).hp).toBe(0);
  });

  test('applies the setup percent, floored (case 6)', () => {
    // 101 * 0.5 = 50.5 -> 50.
    expect(healed(101, { setupPercent: 0.5 }).hp).toBe(50);
  });

  test('applies healingBoost even when it does not scale off power (case 7)', () => {
    expect(healed(100, { variables: { healingBoost: 50 }, scalesOffPower: false }).hp).toBe(150);
  });

  test('converts a percentage of the EXCESS into barrier (case 8)', () => {
    // At 900/1000, healing 300 wastes 200. overheal 50% of that excess is 100,
    // and maxbarrier is high enough that the barrier curve passes it straight
    // through. Note it is a share of the WASTE, not of the heal.
    const r = healed(300, { stats: { hp: 900 }, variables: { overheal: 50 } });
    expect(r.hp).toBe(100);
    expect(r.barrier).toBe(100);
  });

  test('converts a percentage of the EXCESS into temporary health (case 9)', () => {
    const r = healed(300, { stats: { hp: 900 }, variables: { vitalOverheal: 25 } });
    expect(r.hp).toBe(100);
    expect(r.temphp).toBe(50);
  });

  test('runs both conversions off the SAME excess, not in sequence (case 10)', () => {
    // Both read the same 200 waste, so they do not compete for it.
    const r = healed(300, {
      stats: { hp: 900 },
      variables: { overheal: 50, vitalOverheal: 25 },
    });
    expect(r.barrier).toBe(100);
    expect(r.temphp).toBe(50);
  });

  test('converts nothing when the heal was not capped (case 11)', () => {
    const r = healed(100, { stats: { hp: 500 }, variables: { overheal: 50 } });
    expect(r.hp).toBe(100);
    expect(r.barrier).toBe(0);
  });

  test('FLOORS the converted amount (case 12)', () => {
    // Waste 101 at 50% is 50.5 -> 50.
    const r = healed(201, { stats: { hp: 900 }, variables: { overheal: 50 } });
    expect(r.barrier).toBe(50);
  });

  test('refuses a dead entity targeted by another, but allows a self heal (case 13)', () => {
    // Resurrection belongs to the endureDefeat pipeline, so a party heal cannot
    // revive a 0-HP ally while a self heal still can.
    const dead = makeEntity([], { hp: 0 });
    const caster = makeEntity([], { hp: 1000 });
    const run = (self: CombatEntity, at: CombatEntity) =>
      heal(
        500,
        self,
        at,
        { critchance: 0, critmultiplier: 0 },
        'Heal',
        undefined,
        undefined,
        makeCombatState(caster, dead),
        [],
        undefined,
        'p',
        false,
      );
    run(dead, caster);
    expect(dead.stats.hp).toBe(0);
    run(dead, dead);
    expect(dead.stats.hp).toBe(500);
  });

  test('runs amplifiers INSIDE the scalesOffPower gate, unlike barrier (case 14)', () => {
    // barrier() runs its amplifier outside the gate so overheal-derived barrier
    // is still amplified. Heals gate theirs, so a non-scaling heal is not.
    const amped = (scalesOffPower: boolean) => {
      const self = makeEntity(AMPLIFIER_BUFF, { hp: 500 });
      heal(
        100,
        self,
        self,
        { critchance: 0, critmultiplier: 0 },
        'Heal',
        undefined,
        undefined,
        makeCombatState(self, self),
        [],
        undefined,
        'p',
        scalesOffPower,
      );
      return self.stats.hp - 500;
    };
    expect(amped(false)).toBe(100);
    expect(amped(true)).toBe(200);
  });
});
