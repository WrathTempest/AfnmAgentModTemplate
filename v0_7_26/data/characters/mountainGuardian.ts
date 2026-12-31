import { meridianSealingPalm } from '../battleArts/fist/goldenMarrow/meridianSealingPalm';
import { guardiansOath } from '../battleArts/fist/goldenMarrow/specials/guardiansOath';
import { fieldDressing } from '../battleArts/none/utility/fieldDressing';
import { goldenGuardian } from '../battleArts/fist/finisher/goldenGuardian';
import { lastBreath } from '../battleArts/none/lifesaving/lastBreath';
import { Character, FollowCharacterDefinition } from '../../types/character';
import { nineMountainSectName } from '../locations/locationNames';
import icon from '../../assets/npc/MountainGuardian.png';
import portraitAsset from '../../assets/npc/MountainGuardianPortrait.png';
import { Buff, TechniqueElement } from '../../types';
import { moonlight, sunlight } from '../techniques/celestial/celestial';
import { flag } from '../../util/flag';
import { bloodReinforcement } from '../techniques/blood/blood';
import { blossomFlag } from '../techniques/blossom/blossom';
import { clouds } from '../techniques/cloud/cloud';
import { metalShard } from '../techniques/weapon/weapon';
import { flow } from '../techniques/fist/flow';
import { brilliantPalanquin } from '../items/mount/brilliantPalanquin';

export const mountainGuardianBound = 'mountainGuardianBound';
export const mountainGuardianName = 'Mountain Guardian';

const tooltip = `
Attuned to the last technique you use each round, gaining the following benefits at the start of the next round based on the school:
    <br/>
    <ul>
    <li><name>Blood</name>: Gain <num>1</num> stacks of <name>Blood Reinforcement</name>.</li>
    <li><name>Blossom</name>: Gain <num>1</num> stacks of your lowest <name>Blossom</name>.</li>
    <li><name>Fist</name>: Gain <num>1</num> stacks of <name>Flow</name>.</li>
    <li><name>Cloud</name>: Gain <num>1</num> stacks of <name>Cloud</name>.</li>
    <li><name>Weapon</name>: Gain <num>1</num> stacks of <name>Metal Shard</name>.</li>
    <li><name>Celestial</name>: If <name>Sunlight</name> and <name>Moonlight</name> are equal, gain <num>1</num> stacks of each. Otherwise gain <num>1</num> stacks of the higher.</li>
    <li><name>Neutral</name>: Gain <num>+30%</num> <name>Power</name> and <num>+30%</num> <name>Artefact Power</name>.</li>
    </ul>`;

const attunementGroup = 'Guardian Attunement';
const clearedFlag = 'guardianAttuned';

const attunementBlood: Buff = {
  name: 'Guardian Attunement: Blood',
  icon: portraitAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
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

const attunementBlossom: Buff = {
  name: 'Guardian Attunement: Blossom',
  icon: portraitAsset,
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
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
    },
  ],
};

const attunementFist: Buff = {
  name: 'Guardian Attunement: Fist',
  icon: portraitAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: flow,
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

const attunementCloud: Buff = {
  name: 'Guardian Attunement: Cloud',
  icon: portraitAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: clouds,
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

const attunementWeapon: Buff = {
  name: 'Guardian Attunement: Weapon',
  icon: portraitAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: metalShard,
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

const attunementCelestial: Buff = {
  name: 'Guardian Attunement: Celestial',
  icon: portraitAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  tooltip:
    'At the start of the round, removed. If <name>Sunlight</name> and <name>Moonlight</name> are equal, gain <num>1</num> stacks of each. Otherwise gain <num>1</num> stacks of the higher.',
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: sunlight,
      condition: {
        kind: 'condition',
        condition: `${flag(sunlight.name)} > ${flag(moonlight.name)}`,
      },
      amount: {
        value: 1,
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
        value: 1,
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
        value: 1,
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
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
    },
  ],
};

const attunementNeutral: Buff = {
  name: 'Guardian Attunement: Neutral',
  icon: portraitAsset,
  canStack: false,
  stats: undefined,
  buffType: attunementGroup,
  stacks: 1,
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: {
        name: "Guardian's Seventh Attunement",
        icon: portraitAsset,
        canStack: false,
        stats: {
          power: {
            value: 0.3,
            stat: 'power',
          },
          artefactpower: {
            value: 0.3,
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

export const mountainGuardianFollow: FollowCharacterDefinition = {
  duration: 6,
  realmFollowsPlayer: true,
  mount: brilliantPalanquin,
  cooldown: 0,
  supportsJoiningParty: true,
  grantsApproval: false,
  expeditionRole: { role: 'fighter', rarity: 'incandescent' },
  formParty: [
    {
      kind: 'text',
      text: 'The golden tiger rises and presses its broad head against your palm before taking its place beside you.',
    },
  ],
  dissolveParty: [
    {
      kind: 'text',
      text: 'You hold out the bell. The guardian presses its head against the bronze rim, its body shrinking until a small golden tiger curls behind the amber window.',
    },
  ],
  buff: {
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
  },
  craftingBuff: {
    canStack: false,
    stats: {},
    stacks: 1,
    effects: [],
    displayLocation: 'none',
    onFusion: [
      {
        kind: 'completion',
        amount: {
          value: 0.3,
          stat: 'intensity',
        },
      },
    ],
    onRefine: [
      {
        kind: 'perfection',
        amount: {
          value: 0.3,
          stat: 'control',
        },
      },
    ],
    onStabilize: [
      {
        kind: 'stability',
        amount: {
          value: 3,
          stat: undefined,
        },
      },
    ],
    onSupport: [
      {
        kind: 'pool',
        amount: {
          value: 3,
          stat: undefined,
        },
      },
    ],
  },
};

// Keep the addFollower step finite instead of embedding the renewal choice in itself.
const mountainGuardianRenewalFollow: FollowCharacterDefinition = { ...mountainGuardianFollow };

mountainGuardianFollow.dissolveParty = [
  {
    kind: 'text',
    text: 'The golden tiger draws back into the bell. Warmth fades from the bronze in your hand, and the bond between you thins to a faint thread of qi.',
  },
  {
    kind: 'choice',
    choices: [
      {
        text: 'Let the guardian return to the bell',
        children: [],
      },
      {
        text: 'Spend realm qi to renew the bond',
        condition: { kind: 'qi', amount: 'realmqi' },
        children: [
          { kind: 'qi', amount: '-realmqi' },
          ...mountainGuardianFollow.formParty,
          {
            kind: 'addFollower',
            character: mountainGuardianName,
            followDef: mountainGuardianRenewalFollow,
          },
        ],
      },
    ],
  },
];

export const mountainGuardian: Character = {
  battleLoadout: {
    martial: meridianSealingPalm,
    special: guardiansOath,
    utility: fieldDressing,
    finisher: goldenGuardian,
    lifesaving: lastBreath,
  },
  name: mountainGuardianName,
  allegiance: nineMountainSectName,
  gender: 'neutral',
  condition: `1`,
  ignoresCompanionLimit: true,
  paysExpeditionCost: false,
  fallenStarRaid: {
    defaultCombatAid: true,
    takesLootShare: false,
    canCounterBuffs: false,
  },
  bio: 'This golden tiger spirit was sealed inside a sect treasure. Its paws make little sound on stone, though you can feel its weight when it leans against you. When dismissed, it returns to the Guardian Spirit Bell.',
  image: icon,
  portrait: portraitAsset,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'meridianOpening',
      realmProgress: 'Late',
      stats: [],
      encounters: [],
      locations: [],
    },
  ],
  followInteraction: mountainGuardianFollow,
  relationship: [
    {
      name: 'Bonded Guardian',
      relationshipCategory: 'Friendly',
      requiredApproval: 0,
      tooltip:
        'Can accompany you without using a companion slot and join expeditions as a Fighter. Ring the Guardian Spirit Bell to summon or dismiss it.',
      followCharacter: mountainGuardianFollow,
    },
  ],
};
