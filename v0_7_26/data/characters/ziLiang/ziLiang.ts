import { advancingPalm } from '../../battleArts/fist/warCadence/advancingPalm';
import { guardBreakingFist } from '../../battleArts/fist/warCadence/specials/guardBreakingFist';
import { soaringLeap } from '../../battleArts/none/utility/soaringLeap';
import { goldenBeastDescent } from '../../battleArts/fist/finisher/goldenBeastDescent';
import { lastBreath } from '../../battleArts/none/lifesaving/lastBreath';
import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, contrapposto, hand on hip, looking at viewer, young man, athletic male, light skin, black hair, short hair, messy hair, spiked hair, swept bangs, brown eyes, thick eyebrows, furrowed brow, serious, closed mouth, stubble, chinese clothes, layered clothes, white outer robe, black inner robe, blue lapels, high collar, wide sleeves, black trim, blue sleeve lining, shoulder armor, single pauldron, black armor, silver armor, circular shoulder ornament, oversized gauntlets, armored forearms, orange straps, fingerless gloves, metal knuckles, black belt, ornate belt buckle, oval belt buckle, orange belt buckle, white tabard, blue sash, long robe, open robe, black baggy pants, leg wraps, brown straps, black sandals, open toes, simple background, white background
import image from '../../../assets/npc/ziLiang.png';
import ziLiangAngryPose from '../../../assets/npc/ziLiang-angry.png';
import ziLiangBlushingPose from '../../../assets/npc/ziLiang-blushing.png';
import ziLiangFlushedPose from '../../../assets/npc/ziLiang-flushed.png';
import ziLiangLaughingPose from '../../../assets/npc/ziLiang-laughing.png';
import ziLiangOfferingPose from '../../../assets/npc/ziLiang-offering.png';
import ziLiangPointingPose from '../../../assets/npc/ziLiang-pointing.png';
import ziLiangSensuousPose from '../../../assets/npc/ziLiang-sensuous.png';
import ziLiangSeriousPose from '../../../assets/npc/ziLiang-serious.png';
import ziLiangShoutingPose from '../../../assets/npc/ziLiang-shouting.png';
import ziLiangShruggingPose from '../../../assets/npc/ziLiang-shrugging.png';
import ziLiangSmilingPose from '../../../assets/npc/ziLiang-smiling.png';
import ziLiangStartledPose from '../../../assets/npc/ziLiang-startled.png';
import ziLiangSternPose from '../../../assets/npc/ziLiang-stern.png';
import ziLiangThoughtfulPose from '../../../assets/npc/ziLiang-thoughtful.png';
import ziLiangWearyPose from '../../../assets/npc/ziLiang-weary.png';
import ziLiangWorriedPose from '../../../assets/npc/ziLiang-worried.png';
import dualCultivationIdleImage from '../../../assets/npc/ziLiang-dual-cultivation.png';
import dualCultivationSatisfactionImage from '../../../assets/npc/ziLiang-dual-cultivation-satisfaction.png';
import dualCultivationPainImage from '../../../assets/npc/ziLiang-dual-cultivation-pain.png';
import portrait from '../../../assets/npc/ziLiangPortrait.png';

import hitImage from '../../../assets/npc/ziLiang-hit.png';
import supportImage from '../../../assets/npc/ziLiang-support.png';
import offensiveImage from '../../../assets/npc/ziLiang-offensive.png';

import { ziLiangUnlocked, ziLiangName } from './ziLiangFlags';
import { flag } from '../../../util/flag';
import { getRelPathFlag } from '../../../util/getRelPathFlag';

const prefix = flag(ziLiangName) + '_';
const loversCondition = `${getRelPathFlag(ziLiangName, 'lovers')} == 1`;
const closeCondition = `${prefix}relationshipIndex >= 2`;
import { ziLiang1LateDef } from './definitions/ziLiang1LateDef';
import { ziLiang2EarlyDef } from './definitions/ziLiang2EarlyDef';
import { ziLiang2MidDef } from './definitions/ziLiang2MidDef';
import { ziLiang2LateDef } from './definitions/ziLiang2LateDef';
import { acquaintance } from './relationship/acquaintance';
import { friends } from './relationship/friends';
import { closeFriends } from './relationship/closeFriends';
import { ziLiang3EarlyDef } from './definitions/ziLiang3EarlyDef';
import { ziLiang3MidDef } from './definitions/ziLiang3MidDef';
import { ziLiang3LateDef } from './definitions/ziLiang3LateDef';
import { swornSibling } from './relationship/swornSibling';
import { ziLiang4EarlyDef } from './definitions/ziLiang4EarlyDef';
import { ziLiang4MidDef } from './definitions/ziLiang4MidDef';
import { ziLiang4LateDef } from './definitions/ziLiang4LateDef';
import { partner } from './relationship/partners';
import { ziLiangDaoPartner } from './relationship/daoPartner';
import { ziLiang5EarlyDef } from './definitions/ziLiang5EarlyDef';
import { ziLiang5MidDef } from './definitions/ziLiang5MidDef';
import { ziLiang5LateDef } from './definitions/ziLiang5LateDef';
import { ziLiangTrueSibling } from './relationship/ziLiangTrueSibling';
import { ziLiangBloodSibling } from './relationship/ziLiangBloodSibling';
import { ziLiangSoulSibling } from './relationship/ziLiangSoulSibling';
import { ziLiangHeartBound } from './relationship/ziLiangHeartBound';

export const ziLiang: Character = {
  battleLoadout: {
    martial: advancingPalm,
    special: guardBreakingFist,
    utility: soaringLeap,
    finisher: goldenBeastDescent,
    lifesaving: lastBreath,
  },
  name: ziLiangName,
  gender: 'male',
  allegiance: undefined,
  bio: "A brave and broad hearted warrior who attaches great importance to the friendships he makes, no matter how little. As such, his day to day activities have him patrolling the areas to assist the guards he befriended, protecting the caravans of traveling friends and merchants, and culling nearby spirit beasts to ensure the waves are just that little bit easier every year. Despite his bravery, he wasn't accepted into the nine mountains sect, and has since had trouble acquiring resources to continue his cultivation. Furthermore, he's developed a minor stigma to those who receive a sect's grace.",
  manualDescription:
    "The Nine Mountains sect turned Zi Liang away, so he taught himself. His fist techniques are blunt and unpolished, built more from brawling experience than any formal training. What makes them work is commitment. Zi Liang throws everything behind every punch, and if you can't match that energy, he'll run right over you.",
  definitions: [
    ziLiang1LateDef,
    ziLiang2EarlyDef,
    ziLiang2MidDef,
    ziLiang2LateDef,
    ziLiang3EarlyDef,
    ziLiang3MidDef,
    ziLiang3LateDef,
    ziLiang4EarlyDef,
    ziLiang4MidDef,
    ziLiang4LateDef,
    ziLiang5EarlyDef,
    ziLiang5MidDef,
    ziLiang5LateDef,
  ],
  condition: ziLiangUnlocked,
  image: image,
  poses: {
    angry: ziLiangAngryPose,
    blushing: ziLiangBlushingPose,
    flushed: ziLiangFlushedPose,
    laughing: ziLiangLaughingPose,
    offering: ziLiangOfferingPose,
    pointing: ziLiangPointingPose,
    sensuous: ziLiangSensuousPose,
    serious: ziLiangSeriousPose,
    shouting: ziLiangShoutingPose,
    shrugging: ziLiangShruggingPose,
    smiling: ziLiangSmilingPose,
    startled: ziLiangStartledPose,
    stern: ziLiangSternPose,
    thoughtful: ziLiangThoughtfulPose,
    weary: ziLiangWearyPose,
    worried: ziLiangWorriedPose,
  },
  portrait: portrait,
  relationship: [acquaintance, friends, closeFriends, swornSibling],
  relationshipPaths: {
    lovers: [partner, ziLiangDaoPartner, ziLiangHeartBound],
    sworn: [ziLiangTrueSibling, ziLiangBloodSibling, ziLiangSoulSibling],
  },
  auctionAppearance: {
    funds: { min: 6, max: 11 },
    maxSpend: 0.7,
    minSpend: 0.05,
    dialogue: [
      {
        // Lovers path: vulnerable honesty, protective instinct
        condition: loversCondition,
        opener: {
          none: [
            'Not worth our stones.',
            'We can do better.',
            "Save it. There's nothing here for us.",
            'Pass.',
          ],
          low: [
            'One of us might find a use for this.',
            "I'll keep watching. Don't commit yet.",
            'Could help on the road.',
          ],
          medium: [
            '{forename}, I need to bid on this. I know the timing is bad.',
            "Good find. I wish I didn't have to compete with you for it.",
            "I'll explain later. Trust me on this one.",
          ],
          high: [
            "I wouldn't bid against you if I didn't need this. You know that.",
            'This could keep us both alive out there. Let me have it.',
            "I'm sorry. I have to.",
            "I'll make this up to you. But I can't let it go.",
          ],
        },
        bowOut: [
          "Yours. Just promise me you'll use it.",
          "I can't outspend you and I won't pretend otherwise.",
          'Take it. Seeing you get stronger is almost as good.',
          'Fine. You owe me a patrol together.',
        ],
        bid: [
          'Hey, you know how it is for me out there. I need every edge I can get.',
          'I earned these stones guarding caravans. Let me spend them on this.',
          "Sorry. I'll make it up to you on the walk home.",
          'We can hold hands later. Right now I need this.',
          "I love you. I'm still not backing down.",
        ],
      },
      {
        // Close relationship (close friend / sworn): honest need, brotherly directness
        condition: closeCondition,
        opener: {
          none: [
            'Not useful to either of us.',
            'Save your stones, {forename}.',
            "I'll pass.",
            "The road doesn't need that.",
          ],
          low: [
            'Could help on patrol.',
            'Might be worth it if the price stays low.',
            "I'm watching.",
          ],
          medium: [
            "Look, {forename}. I know we're friends. But I need this.",
            "Good find. I'm going to bid. Don't hold it against me.",
            'The caravans I protect could use something like this.',
          ],
          high: [
            "Hey, {forename}. You know I wouldn't ask if it wasn't important. Let me have this.",
            'I know you understand. I need every edge I can get out there.',
            'Sorry. This one matters to me.',
            'Something like this could change everything for me on the road.',
          ],
        },
        bowOut: [
          "Yours. You've earned it.",
          "I can't afford to chase it further. Not on my budget.",
          'Take it. Use it well.',
          'The price passed what I can justify. Even for this.',
        ],
        bid: [
          "Every stone I spend here came from guarding caravans and clearing beasts. I don't waste them.",
          "Hey, I don't have a sect handing me resources. When I find something good, I hold on.",
          'No hard feelings. I just really need this one.',
          "I've thought about this. I'm committed.",
          'The price is fair for what it does for me on the road.',
        ],
      },
      {
        // Default (acquaintance / friend): quiet determination, resource-conscious
        condition: '1',
        opener: {
          none: [
            'Not what I came here for.',
            "I'll let this one pass.",
            "The value isn't there.",
            'Not useful to me.',
          ],
          low: ['There is something to this.', 'Could help on patrol.', 'Worth a closer look.'],
          medium: [
            'This is genuinely useful.',
            'I know quality when I see it.',
            'A reasonable find for the price.',
          ],
          high: [
            'I need this. Every stone I have says so.',
            "I don't attend auctions often. When I do, it's because something like this shows up.",
            'Good quality. I want it.',
            "This doesn't come around often.",
          ],
        },
        bowOut: [
          "I've spent enough on this.",
          "It's not worth the extra.",
          "I'll step back. There will be other auctions.",
          "There is a limit to what it's worth.",
        ],
        bid: [
          'Every stone I carry was earned on the road. I spend them carefully.',
          'I know what I need when I see it.',
          "Ha, you're making me work for it. Fine. I'll keep going.",
          "This is exactly what I've been looking for. I'm not stopping now.",
          "I don't bid often. When I do, I mean it.",
        ],
      },
    ],
  },
  hitImage: { image: hitImage, scale: 1 },
  supportImage: { image: supportImage, scale: 1 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  dualCultivationImageOverrides: [
    {
      condition: 'devMode || patreon',
      image: dualCultivationIdleImage,
      receivingImages: {
        satisfaction: dualCultivationSatisfactionImage,
        pain: dualCultivationPainImage,
      },
    },
  ],
};
