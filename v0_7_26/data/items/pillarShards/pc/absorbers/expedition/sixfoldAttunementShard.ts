import { Buff, PillarShardItem, TechniqueElement } from '../../../../../../types';
import { crystallineShellPool } from '../../../../../soulShardDelve/rewardPools/soulShardMaterialPools';
import iconAsset from '../../../../../../assets/item/pillarShard/SixfoldAttunementShard.png';

import { augmentedEliteRoom } from '../../../../../soulShardDelve/roomDefs/augmentedEliteRoom';
import { bloodReinforcement } from '../../../../../techniques/blood/blood';
import { blossomFlag } from '../../../../../techniques/blossom/blossom';
import { flow } from '../../../../../techniques/fist/flow';
import { clouds } from '../../../../../techniques/cloud/cloud';
import { metalShard } from '../../../../../techniques/weapon/weapon';
import { moonlight, sunlight } from '../../../../../techniques/celestial/celestial';
import { flag } from '../../../../../../util/flag';

const tooltip = `
Attuned to the last technique you use each round, gaining the following benefits at the start of the next round based on the school:
    <br/>
    <ul>
    <li><name>Blood</name>: Gain <num>3</num> stacks of <name>Blood Reinforcement</name>.</li>
    <li><name>Blossom</name>: Gain <num>3</num> stacks of your lowest <name>Blossom</name>.</li>
    <li><name>Fist</name>: Gain <num>3</num> stacks of <name>Flow</name>.</li>
    <li><name>Cloud</name>: Gain <num>3</num> stacks of <name>Cloud</name>.</li>
    <li><name>Weapon</name>: Gain <num>3</num> stacks of <name>Metal Shard</name>.</li>
    <li><name>Celestial</name>: If <name>Sunlight</name> and <name>Moonlight</name> are equal, gain <num>2</num> stacks of each. Otherwise gain <num>3</num> stacks of the higher.</li>
    <li><name>Neutral</name>: Gain <num>+50%</num> <name>Power</name> and <num>+50%</num> <name>Artefact Power</name>.</li>
    </ul>`;

const attunementGroup = 'Sixfold Attunement';

// Per-technique flag tracking whether the stale attunements have already been
// cleared for the technique currently executing. It resets to 0 before every
// technique (beforeTechniqueEffects), so the first school-trigger of a technique
// clears the previous round's attunement, while a second school-trigger from the
// same technique (i.e. a dual-school technique) skips the clear and keeps both.
const clearedFlag = 'sixfoldAttuned';

const attunementBlood: Buff = {
  name: 'Sixfold Attunement: Blood',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
    },
  ],
};

const attunementBlossom: Buff = {
  name: 'Sixfold Attunement: Blossom',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  onRoundStartEffects: [
    {
      kind: 'modifyBuffGroup',
      group: blossomFlag,
      mode: 'lowest',
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
    },
  ],
};

const attunementFist: Buff = {
  name: 'Sixfold Attunement: Fist',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
    },
  ],
};

const attunementCloud: Buff = {
  name: 'Sixfold Attunement: Cloud',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: clouds,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
    },
  ],
};

const attunementWeapon: Buff = {
  name: 'Sixfold Attunement: Weapon',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
    },
  ],
};

const attunementCelestial: Buff = {
  name: 'Sixfold Attunement: Celestial',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  tooltip:
    'At the start of the round, removed. If <name>Sunlight</name> and <name>Moonlight</name> are equal, gain <num>2</num> stacks of each. Otherwise gain <num>3</num> stacks of the higher.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: sunlight,
      condition: {
        kind: 'condition',
        condition: `${flag(sunlight.name)} > ${flag(moonlight.name)}`,
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      condition: {
        kind: 'condition',
        condition: `${flag(moonlight.name)} > ${flag(sunlight.name)}`,
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      condition: {
        kind: 'condition',
        condition: `${flag(sunlight.name)} == ${flag(moonlight.name)}`,
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: moonlight,
      condition: {
        kind: 'condition',
        condition: `${flag(sunlight.name)} == ${flag(moonlight.name)}`,
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
    },
  ],
};

const attunementNeutral: Buff = {
  name: 'Sixfold Attunement: Neutral',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Seventh Attunement',
        icon: iconAsset,
        canStack: false,
        stats: {
          power: {
            value: 0.5,
            stat: 'power',
          },
          artefactpower: {
            value: 0.5,
            stat: 'artefactpower',
          },
        },
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
    },
  ],
};

const buildTrigger = (
  school: TechniqueElement,
  buff: Buff,
): NonNullable<Buff['triggeredBuffEffects']>[number] => ({
  trigger: 'use.' + school,
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: attunementGroup,
      condition: {
        kind: 'condition',
        condition: `${clearedFlag} == 0`,
      },
      amount: {
        value: -1,
        stat: undefined,
      },
    },
    {
      kind: 'setState',
      key: clearedFlag,
      condition: {
        kind: 'condition',
        condition: `${clearedFlag} == 0`,
      },
      value: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: buff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
});

const sixfoldAttunementBuff: Buff = {
  name: 'Sixfold Attunement Shard',
  icon: iconAsset,
  canStack: false,
  stats: {},
  stacks: 1,
  tooltip: tooltip,
  internalState: { [clearedFlag]: 0 },
  beforeTechniqueEffects: [
    {
      kind: 'setState',
      key: clearedFlag,
      value: {
        value: 0,
        stat: undefined,
      },
    },
  ],
  triggeredBuffEffects: [
    buildTrigger('blood', attunementBlood),
    buildTrigger('blossom', attunementBlossom),
    buildTrigger('fist', attunementFist),
    buildTrigger('cloud', attunementCloud),
    buildTrigger('weapon', attunementWeapon),
    buildTrigger('celestial', attunementCelestial),
    buildTrigger('none', attunementNeutral),
  ],
};

export const sixfoldAttunementShard: PillarShardItem = {
  kind: 'pillar_shard',
  tooltip: `Grants the following effect during combat:
    <br/>
    ${tooltip}`,
  inputs: {
    bottom: 6,
  },
  delveRoomConfig: augmentedEliteRoom(crystallineShellPool.id),
  name: 'Sixfold Attunement Shard',
  variants: [
    {
      title: 'Sixfold Attunement Shard',
      icon: iconAsset,
      combatBuffs: [
        {
          buff: sixfoldAttunementBuff,
          buffStacks: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stability: -50,
  maxInstances: 1,
  description:
    'Many scholars divide beasts up into groups based on the techniques they manifest. If it is of the core six that are so embedded in Linghe then they say they are attuned to our reality. However, when new techniques appear, disconnected from our traditions, then those are classified under their own group. This taxonomy clearly divides regions from realms, expeditions from shards. A universal way to categorise the worlds.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'transcendent',
  realm: 'pillarCreation',
};
