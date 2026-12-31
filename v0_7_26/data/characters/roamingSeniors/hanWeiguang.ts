import { meridianSealingPalm } from '../../battleArts/fist/goldenMarrow/meridianSealingPalm';
import { guardiansOath } from '../../battleArts/fist/goldenMarrow/specials/guardiansOath';
import { fieldDressing } from '../../battleArts/none/utility/fieldDressing';
import { goldenGuardian } from '../../battleArts/fist/finisher/goldenGuardian';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import {
  Character,
  CharacterLocation,
  CharacterRelationshipDefinition,
} from '../../../types/character';
import {
  crossroadsName,
  crystalShoreName,
  deepHeianForestName,
  fallingStarObservatoryName,
  feitengLakeName,
  gaoyuPlateauName,
  heianForestName,
  jiaoRestStopName,
  jingdiRiseName,
  jingdiRoostName,
  liangTiaoVillageName,
  lingyuMoorName,
  mausoleumGateName,
  mountainviewPassName,
  northernRoadName,
  refuseShowerName,
  shanluFoothillsName,
  shenHendaCityName,
  shouPlainsName,
  spiritWellName,
  starDrapedPeakName,
  theAscentName,
  valleyOfHungrySoulsName,
  xiDianOutpostName,
} from '../../locations/locationNames';
import { hanWeiguangStory } from './roamingSeniorFlags';
// Art prompt: 1man, solo male character, only one person, young adult xianxia fire cultivator, full body, natural adult proportions, lean muscular build, very fair skin, long white hair in a loose high ponytail, sharp red eyes, amused challenging smile, relaxed idle stance with one hand raised as if feeling heat in the air, layered vermilion, cream, and muted gold cultivation robes, flame-shaped shoulder panels, bronze clasps, divided coat tails, red cloth boots
import hanWeiguangImage from '../../../assets/npc/HanWeiguang.png';
import hanWeiguangExaminingPose from '../../../assets/npc/HanWeiguang-examining.png';
import hanWeiguangOfferingPose from '../../../assets/npc/HanWeiguang-offering.png';
import hanWeiguangPointingPose from '../../../assets/npc/HanWeiguang-pointing.png';
import hanWeiguangSmilingPose from '../../../assets/npc/HanWeiguang-smiling.png';
import hanWeiguangSternPose from '../../../assets/npc/HanWeiguang-stern.png';
import hanWeiguangPortrait from '../../../assets/npc/HanWeiguangPortrait.png';
import {
  hanWeiguangCombatBuff,
  hanWeiguangCraftingBuff,
  hanWeiguangName,
} from './hanWeiguangShared';

const roadLocations: CharacterLocation[] = [
  {
    kind: 'random',
    condition: `${hanWeiguangStory} >= 5`,
    locations: [
      crossroadsName,
      crystalShoreName,
      deepHeianForestName,
      fallingStarObservatoryName,
      feitengLakeName,
      gaoyuPlateauName,
      heianForestName,
      jiaoRestStopName,
      jingdiRiseName,
      jingdiRoostName,
      liangTiaoVillageName,
      lingyuMoorName,
      mausoleumGateName,
      mountainviewPassName,
      northernRoadName,
      refuseShowerName,
      shanluFoothillsName,
      shenHendaCityName,
      shouPlainsName,
      spiritWellName,
      starDrapedPeakName,
      theAscentName,
      valleyOfHungrySoulsName,
      xiDianOutpostName,
    ].map((location) => ({ location, duration: { min: 1, max: 1 } })),
  },
];

const roadAcquaintance: CharacterRelationshipDefinition = {
  requiredApproval: 0,
  relationshipCategory: 'Neutral',
  name: 'Road Acquaintance',
  tooltip:
    'You and Han Weiguang have repeatedly crossed paths while protecting people on the lower roads.',
};

const friend: CharacterRelationshipDefinition = {
  requiredApproval: 0,
  relationshipCategory: 'Friendly',
  name: 'Friends',
  tooltip:
    'Han trusts you beside him in a crisis and welcomes your company when the road is quiet.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: hanWeiguangName,
        text: `Han closes his ledger and stands. "Where are we going?"`,
      },
    ],
    duration: 3,
    buff: hanWeiguangCombatBuff,
    craftingBuff: hanWeiguangCraftingBuff,
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: hanWeiguangName,
        text: `Han tightens the cord around his ledger. "I have to turn east here. Send word if you need me."`,
      },
    ],
    supportsJoiningParty: true,
  },
};

// TODO: Implement Han's longer character plot after the five-event friendship introduction.
// Planned material: Luo Nian's disappearance, the damaged ward circuit, Cai Mingzhen,
// Qiao Ren's sacrifice, the hidden qither source, and Han's eventual advancement to Life
// Flourishing.

export const hanWeiguang: Character = {
  battleLoadout: {
    martial: meridianSealingPalm,
    special: guardiansOath,
    utility: fieldDressing,
    finisher: goldenGuardian,
    lifesaving: lastBreath,
  },
  name: hanWeiguangName,
  gender: 'male',
  allegiance: undefined,
  bio: 'A free cultivator who clears dangerous roads, rescues travellers, and stays until the injured can move again. He spends more time carrying baskets and repairing carts than his cultivation would suggest.',
  condition: `${hanWeiguangStory} >= 5`,
  definitions: [
    {
      kind: 'companion',
      condition: '1',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      encounters: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: hanWeiguangName,
              text: `Han shifts a kettle away from the hottest part of the fire. "If you are going somewhere difficult, say so. Otherwise, sit. The water is nearly ready."`,
            },
          ],
        },
      ],
      locations: roadLocations,
    },
  ],
  relationship: [roadAcquaintance, friend],
  image: hanWeiguangImage,
  poses: {
    examining: hanWeiguangExaminingPose,
    offering: hanWeiguangOfferingPose,
    pointing: hanWeiguangPointingPose,
    smiling: hanWeiguangSmilingPose,
    stern: hanWeiguangSternPose,
  },
  portrait: hanWeiguangPortrait,
};
