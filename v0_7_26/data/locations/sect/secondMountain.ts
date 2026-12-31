import stitchActivityEmblemIcon from '../../../assets/ui/location/buildings/stitch-activity.png';
import stitchMasterpieceEmblemIcon from '../../../assets/ui/location/buildings/stitch-masterpiece.png';
import sealedAtelierEmblemIcon from '../../../assets/ui/location/buildings/sealed-atelier.png';
import secondMountainSceneImage from '../../../assets/locations/isometric/secondMountain.jpg';
import secondMountainAbandonedSceneImage from '../../../assets/locations/isometric/secondMountainAbandoned.jpg';
import { CustomBuilding, GameLocation } from '../../../types/location';
import { nineMountainSectName, secondMountainName } from '../locationNames';

import bg from '../../../assets/locations/bg/secondMountain.png';
import icon from '../../../assets/locations/icon/secondMountain.png';
import { Realm, RealmProgress, realmToTier } from '../../../types/realm';
import { tr } from '../../../util/translation';
import { EnemyEntity } from '../../../types/entity';

import {
  animatedStitchII,
  animatedStitchIII,
  animatedStitchIV,
  feralStitchV,
} from '../../monsters/meridianOpening/animatedStitch';
import { getNumericReward } from '../../../util/getNumericReward';
import { animatedMasterpiece } from '../../monsters/meridianOpening/animatedMasterpiece';
import { needleFairy } from '../../characters/needleFairy';
import { fairysBlessing } from '../../crafting/poolActions';
import {
  needleFairyDisappearedFlag,
  needleFairyQuestCompletedFlag,
} from '../../quests/needleFairysDisappearance/questFlags';
import { feralStitchCulling } from '../../quests/sectLocations/secondMountainMissions';
import iconAsset from '../../../assets/locations/icon/MeditativeGold.png';
import { finalMasterpieceUncovered } from '../../soulShardDelve/needleFairyShard';
import { feiNaLiUnlocked } from '../../characters/feiNaLi/feiNaLiFlags';
import { feiNaLiMeetingEvent } from '../../characters/feiNaLi/interactions/meetingEvent';
import { secondMountainAltarUnlocked } from '../../flags/eventFlags';

interface StitchSite {
  realm: Realm;
  progress: RealmProgress;
  baseEnemy: EnemyEntity;
  unlockCondition: string;
  unlockFlag: string;
}

const stitchIIEarlyBeaten = 'stitchIIEarlyBeaten';
const stitchIIMiddleBeaten = 'stitchIIMiddleBeaten';
const stitchIILateBeaten = 'stitchIILateBeaten';
const stitchIIIEarlyBeaten = 'stitchIIIEarlyBeaten';
const stitchIIIMiddleBeaten = 'stitchIIIMiddleBeaten';
const stitchIIILateBeaten = 'stitchIIILateBeaten';
const stitchIVEarlyBeaten = 'stitchIVEarlyBeaten';
const stitchIVMiddleBeaten = 'stitchIVMiddleBeaten';
export const stitchIVLateBeaten = 'stitchIVLateBeaten';
export const animatedMasterpieceUnlocked = 'animatedMasterpieceUnlocked';
export const animatedMasterpieceDefeated = 'animatedMasterpieceDefeated';
const stitchSites: (StitchSite & { position?: { x: number; y: number } })[] = [
  {
    realm: 'meridianOpening',
    progress: 'Early',
    baseEnemy: animatedStitchII,
    unlockCondition: '1',
    unlockFlag: stitchIIEarlyBeaten,

    position: { x: 0.31294569374711895, y: 0.9186931487376097 },
},
  {
    realm: 'meridianOpening',
    progress: 'Middle',
    baseEnemy: animatedStitchII,
    unlockCondition: stitchIIEarlyBeaten,
    unlockFlag: stitchIIMiddleBeaten,

    position: { x: 0.20793546538427976, y: 0.7820644034286897 },
},
  {
    realm: 'meridianOpening',
    progress: 'Late',
    baseEnemy: animatedStitchII,
    unlockCondition: stitchIIMiddleBeaten,
    unlockFlag: stitchIILateBeaten,

    position: { x: 0.12333571704436436, y: 0.6362362872793299 },
},
  {
    realm: 'qiCondensation',
    progress: 'Early',
    baseEnemy: animatedStitchIII,
    unlockCondition: stitchIILateBeaten,
    unlockFlag: stitchIIIEarlyBeaten,

    position: { x: 0.31501737949593234, y: 0.5674937583490002 },
},
  {
    realm: 'qiCondensation',
    progress: 'Middle',
    baseEnemy: animatedStitchIII,
    unlockCondition: stitchIIIEarlyBeaten,
    unlockFlag: stitchIIIMiddleBeaten,

    position: { x: 0.27331725366588994, y: 0.4045870304794007 },
},
  {
    realm: 'qiCondensation',
    progress: 'Late',
    baseEnemy: animatedStitchIII,
    unlockCondition: stitchIIIMiddleBeaten,
    unlockFlag: stitchIIILateBeaten,

    position: { x: 0.14072049534678005, y: 0.4792959680849635 },
},
  {
    realm: 'coreFormation',
    progress: 'Early',
    baseEnemy: animatedStitchIV,
    unlockCondition: stitchIIILateBeaten,
    unlockFlag: stitchIVEarlyBeaten,
  
    position: { x: 0.6857799593855509, y: 0.4772455327769209 },
},
  {
    realm: 'coreFormation',
    progress: 'Middle',
    baseEnemy: animatedStitchIV,
    unlockCondition: stitchIVEarlyBeaten,
    unlockFlag: stitchIVMiddleBeaten,
  
    position: { x: 0.5505526804290677, y: 0.43746342481882533 },
},
  {
    realm: 'coreFormation',
    progress: 'Late',
    baseEnemy: animatedStitchIV,
    unlockCondition: stitchIVMiddleBeaten,
    unlockFlag: stitchIVLateBeaten,
  
    position: { x: 0.6730225372818222, y: 0.2872853810768358 },
},
];

export const secondMountain: GameLocation = {
  locationArt: secondMountainSceneImage,
  locationArtOverride: [
    { condition: needleFairyDisappearedFlag, image: secondMountainAbandonedSceneImage },
  ],
  name: secondMountainName,
  battleArena: 'silkWorkshop',
  description:
    'The second mountain of the Nine Mountain Sect. Taken as the workshop of the Second Elder, the entire mountain is overrun by escaped creations of hers. Hunting these creations down serves as good training for the disciples, so the sect does little to manage her eccentricities.',
  image: bg,
  screenEffect: 'sun',
  music: 'Sect',
  ambience: 'Wind',
  icon: icon,
  size: 'small',
  position: { x: 617, y: 336 },
  unlocks: [],
  missions: [
    {
      quest: feralStitchCulling.name,
      condition: needleFairyQuestCompletedFlag,
      realm: 'pillarCreation',
      rarity: 'mundane',
    },
  ],
  enemies: [
    {
      enemy: feralStitchV,
      intro: [
        {
          kind: 'text',
          text: 'Flickers of bright-red fabric are the only thing that proceeds a whirling form of fabric bursting from the undergrowth towards you. Thread and needles spray from it in a wild frenzy, a broken display of stitchcraft gone wrong.',
        },
      ],
      condition: needleFairyDisappearedFlag,
      rarity: 'mundane',
    },
  ],
  buildings: [
    ...stitchSites.map((e): CustomBuilding => {
      const enemy = { ...e.baseEnemy };
      enemy.realm = e.realm;
      enemy.realmProgress = e.progress;
      enemy.drops = enemy.drops.map((e) => ({ ...e }));
      enemy.drops[0].amount = getNumericReward(5, e.realm, e.progress);
      enemy.shardMult = 0;

      return {
        name: `Stitch Activity (${realmToTier[e.realm]}) ${e.progress}`,
        displayName: tr(`Stitch Activity (${realmToTier[e.realm]}) ${e.progress}`),
        icon: stitchActivityEmblemIcon,
        kind: 'custom',
        condition: `${e.unlockCondition} == 1 && ${needleFairyDisappearedFlag} == 0`,
        disabled: 'injured',
        eventSteps: [
          {
            kind: 'text',
            text: 'You search the mountain for a sign of the strangely-living creatures of cloth.',
          },
          {
            kind: 'passTime',
            days: '1',
          },
          {
            kind: 'text',
            text: "Flickers of bright-red fabric accompanied by the rustling of the undergrowth denotes the location of one of the Needle Fairy's wayward creations, and you quickly move to eliminate it.",
          },
          {
            kind: 'combat',
            enemies: [enemy],
            victory: [
              {
                kind: 'flag',
                flag: e.unlockFlag,
                value: '1',
                global: true,
              },
              {
                kind: 'text',
                text: 'Finally, the creature collapses into nothing more than a heap of cloth, allowing you to harvest the valuable Heart Fibers within.',
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The creature proves too much for you, and you are forced to flee.',
              },
            ],
          },
        ],
      
        position: e.position,
};
    }),
    {
      name: `Stitch Masterpiece`,
      icon: stitchMasterpieceEmblemIcon,
      kind: 'custom',
      condition: `${animatedMasterpieceUnlocked} == 1 && ${needleFairyDisappearedFlag} == 0`,
      disabled: 'injured',
      eventSteps: [
        {
          kind: 'text',
          text: 'Slowly, you approach the peak of the mountain. Standing there in the full light of the sun is the most beautiful specimen of stitchcraft you have ever seen. The creature is a masterpiece, a living work of art. Yet, when it turns to you, there is something off in its eyes. A violent madness that begs for release.',
        },
        {
          kind: 'combat',
          enemies: [animatedMasterpiece],
          victory: [
            {
              kind: 'text',
              text: 'Finally, the creature collapses into nothing more than a heap of cloth. Before you can step forward to harvest the remains, Needle Fairy is there.',
            },
            {
              kind: 'speech',
              character: needleFairy.name,
              pose: 'sad',
              text: `"So, it is done." She says, her eyes sad as she looks down on the discarded heap of cloth. "I have to say, watching you fight, watching it struggle. I felt something, a spark that I can use. I should be happy about that, but..." She trails off, looking away.`,
            },
            {
              kind: 'speech',
              character: needleFairy.name,
              pose: 'weary',
              text: `"Such is the way, I suppose. You have done well, disciple. And I always reward those who do well. Here, you may find this technique of use."`,
            },
            {
              kind: 'unlockCraftingTechnique',
              craftingTechnique: fairysBlessing.name,
            },
            {
              kind: 'speech',
              character: needleFairy.name,
              pose: 'weary',
              text: `"Now, begone. I must think."`,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: 'animatedMasterpieceDefeated',
            },
            {
              kind: 'flag',
              flag: animatedMasterpieceUnlocked,
              value: '0',
              global: true,
            },
            {
              kind: 'flag',
              flag: animatedMasterpieceDefeated,
              value: '1',
              global: true,
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The creature proves too much for you, and you are forced to flee.',
            },
          ],
        },
      ],
    
      position: { x: 0.4917881071922461, y: 0.1197731883940715 },
},
    {
      kind: 'soulShardDelve',
      delveKey: 'needleFairyShard',
      condition: needleFairyDisappearedFlag,
    
      position: { x: 0.48521490696466396, y: 0.6072043010752688 },
},
    {
      name: 'Sealed Atelier',
      icon: sealedAtelierEmblemIcon,
      kind: 'custom',
      condition: `${finalMasterpieceUncovered} == 1 && ${feiNaLiUnlocked} == 0`,
      disabled: 'injured',
      eventSteps: feiNaLiMeetingEvent,
    
      position: { x: 0.5231228275630084, y: 0.8481302176705371 },
},
    {
      kind: 'altar',
      condition: secondMountainAltarUnlocked,
      buff: {
        name: 'Meditative Gold',
        icon: iconAsset,
        canStack: true,
        stats: {},
        stacks: 1,
        afterTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.1,
              stat: 'power',
              scaling: 'stacks',
            },
            damageType: 'corrupt',
          },
          {
            kind: 'temporaryHealth',
            amount: {
              value: 0.5,
              stat: 'power',
              scaling: 'stacks',
            },
          },
        ],
      },
      breakthroughReward: {
        combatStats: {
          maxhp: { value: 0.05, stat: 'maxhp' },
          temphpBoost: { value: 5, stat: undefined },
        },
      },
    
      position: { x: 0.8678117283566099, y: 0.7215309694101394 },
},
  ],
  reputationName: nineMountainSectName,
};
