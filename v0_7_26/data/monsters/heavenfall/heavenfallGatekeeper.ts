import type { EnemyEntity } from '../../../types/entity';
import type { Technique } from '../../../types/technique';
import type { Buff } from '../../../types/buff';
import image from '../../../assets/monster/heavenfall/heavenfall-gatekeeper.png';
import guardIcon from '../../../assets/monster/techniques/block1.png';
import strikeIcon from '../../../assets/monster/techniques/attack1.png';
import burstIcon from '../../../assets/monster/techniques/attackBig.png';
import guardedStrikeIcon from '../../../assets/monster/techniques/attack2.png';
import { coreFragment } from '../../items/treasure/coreFragment';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { spiritCoreMap } from '../../items/material/spiritCore';
import heavenfallGatekeeperAggressiveImageAsset from '../../../assets/monster/heavenfall/heavenfall-gatekeeper-aggressive.png';
import heavenfallGatekeeperHitImageAsset from '../../../assets/monster/heavenfall/heavenfall-gatekeeper-hit.png';

const returnBlowTrigger = 'heavenfallGatekeeper.returnBlow';
const retaliationMultiplier = 8;

const reprisalWard: Buff = {
  name: 'Reprisal Ward',
  icon: guardIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  initialState: { storedDamage: '0' },
  // Spawn buffs bypass createBuff, so initialise a fresh state for each fight.
  onCombatStartEffects: [
    { kind: 'setState', key: 'storedDamage', value: { value: 0, stat: undefined } },
  ],
  tooltip:
    'Every other round, starting with the first, absorb {damageInterceptor.percent} of incoming damage except <name>True Damage</name> and store the absorbed amount.<br>The ward drops for the following round. Its final technique, <name>Return the Blow</name>, deals {triggered.damage.amount.value} times the stored damage, then clears it.',
  stateTooltip: 'Retaliation damage: {triggered.damage.amount}',
  iconBadgeValue: { value: retaliationMultiplier, stat: undefined, eqn: 'storedDamage' },
  tooltipFragments: {
    fragments: [
      { condition: 'round % 2 == 1', tooltip: '<br>Ward raised.' },
      { condition: 'round > 0 && round % 2 == 0', tooltip: '<br>Ward lowered.' },
    ],
  },
  damageInterceptorEffects: [
    {
      // The fixed two-stance rotation guards odd rounds. Reading the round here
      // covers the player's opening hit and round-boundary damage as well.
      trigger: { kind: 'condition', condition: 'round % 2 == 1' },
      damageModifier: { kind: 'reduce', percent: 50 },
      effects: [
        {
          kind: 'setState',
          key: 'storedDamage',
          mode: 'add',
          value: { value: 1, stat: undefined, eqn: 'absorbed' },
        },
      ],
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: returnBlowTrigger,
      effects: [
        {
          kind: 'damage',
          condition: { kind: 'condition', condition: 'storedDamage > 0' },
          // Convert the player's absorbed damage to a boss-sized retaliation.
          // Do not apply power or crit again.
          amount: {
            value: retaliationMultiplier,
            stat: undefined,
            eqn: 'storedDamage',
            keepEqnForTooltip: true,
          },
        },
        { kind: 'setState', key: 'storedDamage', value: { value: 0, stat: undefined } },
      ],
    },
  ],
};

const guardedStrike: Technique = {
  name: 'Guarded Strike',
  icon: guardedStrikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.4, stat: 'power' } }],
};

const thresholdStrike: Technique = {
  name: 'Threshold Strike',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

const returnTheBlow: Technique = {
  name: 'Return the Blow',
  icon: burstIcon,
  type: 'none',
  tooltip: "Deal <name>Reprisal Ward</name>'s retaliation damage, then clear its stored damage.",
  effects: [
    {
      kind: 'trigger',
      triggerKey: returnBlowTrigger,
      amount: { value: 1, stat: undefined },
    },
  ],
};

// Absorbs damage during guarded rounds and returns it in slot six of the following unguarded round.
// Visuals: Heavenfall Gatekeeper, broad stone and metal puppet, grey plates, blue channels, heavy forearms, ancient guardian, gate puppet, ruined sentinel
export const heavenfallGatekeeper: EnemyEntity = {
  name: 'Heavenfall Gatekeeper',
  realm: 'coreFormation',
  realmProgress: 'Late',
  image,
  aggressiveImage: {
    image: heavenfallGatekeeperAggressiveImageAsset,
    scale: 1.1333,
    imageOffset: { x: 73, y: 82 },
  },
  hitImage: {
    image: heavenfallGatekeeperHitImageAsset,
    scale: 1.2667,
    imageOffset: { x: 0, y: 0 },
  },
  imageScale: 1.2,
  difficulty: 'hard+',
  battleLength: 'long',
  spawnCondition: { hpMult: 1, buffs: [reprisalWard] },
  stances: [
    {
      name: 'Receive the Blow',
      techniques: [
        guardedStrike,
        guardedStrike,
        guardedStrike,
        guardedStrike,
        guardedStrike,
        guardedStrike,
      ],
    },
    {
      name: 'Return the Blow',
      techniques: [
        thresholdStrike,
        thresholdStrike,
        thresholdStrike,
        thresholdStrike,
        thresholdStrike,
        returnTheBlow,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Receive the Blow' },
    { kind: 'single', stance: 'Return the Blow' },
  ],
  rotationOverrides: [],
  drops: [
    { item: coreFragment, chance: 0.7, amount: 1 },
    { item: hardBone, chance: 0.5, amount: 1 },
    { item: hardClaw, chance: 0.5, amount: 1 },
    { item: spiritCoreMap.coreFormation, chance: 1, amount: 1 },
  ],
  imageOffset: { x: 0, y: 35 },
};
