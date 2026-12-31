import { nightweavingRay } from '../battleArts/celestial/lunarShroud/nightweavingRay';
import { nightfall } from '../battleArts/celestial/lunarShroud/specials/nightfall';
import { unitedResolve } from '../battleArts/none/utility/unitedResolve';
import { eclipseDominion } from '../battleArts/celestial/finisher/eclipseDominion';
import { desperateEvasion } from '../battleArts/none/lifesaving/desperateEvasion';
import { Character } from '../../types/character';

// Art prompt: 1man, 1boy, male character, solo, only one person, young adult xianxia astronomer, full body, natural adult proportions, pale skin, sharp blue eyes, serious concentrated expression, thick spiky midnight-blue hair swept upward with short side locks, standing facing slightly right, grounded idle pose, right hand holding a long capped telescope diagonally against the shoulder, left arm resting at his side, pale sky-blue cross-collar tunic beneath a short white outer jacket, dark navy shoulder panels, oversized loop of large dark-blue prayer beads draped from the left shoulder across the body, round blue belt clasp, narrow white front panel, fitted dark trousers, blue wrapped boots, no aura, no halo, no floating objects, no spell effects
import image from '../../assets/npc/astronomerJia.png';
import astronomerJiaBowingPose from '../../assets/npc/astronomerJia-bowing.png';
import astronomerJiaOfferingPose from '../../assets/npc/astronomerJia-offering.png';
import astronomerJiaPointingPose from '../../assets/npc/astronomerJia-pointing.png';
import astronomerJiaShoutingPose from '../../assets/npc/astronomerJia-shouting.png';
import astronomerJiaSmilingPose from '../../assets/npc/astronomerJia-smiling.png';
import astronomerJiaStartledPose from '../../assets/npc/astronomerJia-startled.png';
import astronomerJiaSternPose from '../../assets/npc/astronomerJia-stern.png';
import astronomerJiaWearyPose from '../../assets/npc/astronomerJia-weary.png';
import astronomerJiaWorriedPose from '../../assets/npc/astronomerJia-worried.png';
import { fallingStarObservatoryName } from '../locations/locationNames';
import { flag } from '../../util/flag';
import { observatoryTrophy } from '../items/trophies/observatoryTrophy';
import { astronomerJiaName } from './characterNames';
import { joinedObservers } from '../flags/guildFlags';
import { astronomerJiaAltarUnlocked } from '../flags/unlockFlags';
import portraitAsset from '../../assets/npc/astronomerJiaPortrait.png';

const astronomerJiaTrophyGiven = 'astronomerJiaTrophyGiven';

export const astronomerJia: Character = {
  battleLoadout: {
    martial: nightweavingRay,
    special: nightfall,
    utility: unitedResolve,
    finisher: eclipseDominion,
    lifesaving: desperateEvasion,
  },
  gender: 'male',
  name: astronomerJiaName,
  allegiance: 'Nine Mountains',
  bio: 'The lead astronomer of the Falling Star Observatory. As eccentric and unfocused as his wild blue hair, he constantly pushes everyone he meets to join the observation efforts. Yet, despite that strangeness, he holds an unmistakable power. Power that put him in charge of such a vital institution.',
  condition: '1',
  sectMembership: {
    rank: 'coreDisciple',
    rankProgression: 'fixed',
    position: 'Observatory Manager',
  },
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Early',
      stats: [],
      talkInteraction: [
        {
          condition: `${joinedObservers} != 1`,
          event: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: astronomerJiaName,
                      text: `Jia carries the smaller chair to the wall and places a broad-backed seat beside his desk. "Senior {forename}. Your breakthrough sent half the observatory running to their instruments. I will ask again: will you join us?"`,
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: astronomerJiaName,
                      text: `"Senior {forename}. You know my question by now. I won't stop asking until you say yes."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: astronomerJiaName,
                      pose: 'smiling',
                      text: `"Ah, {forename}. Good timing. A cultivator at your level could do real work for the observatory. Any closer to joining us?"`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: astronomerJiaName,
                      pose: 'smiling',
                      text: `"Good day, disciple. Decided to join us yet?"`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"Yes"`,
                  children: [
                    {
                      kind: 'speech',
                      character: astronomerJiaName,
                      pose: 'startled',
                      text: `"Take your time deci-" He says before stuttering to a stop. "Wait, you will?"`,
                    },
                    {
                      kind: 'speech',
                      character: astronomerJiaName,
                      pose: 'smiling',
                      text: `"Absolutely wonderful! Head inside to the lobby, and someone will assist you in your signup! Thank you, {forename}."`,
                    },
                  ],
                },
                {
                  text: `"Not yet"`,
                  children: [
                    {
                      kind: 'speech',
                      character: astronomerJiaName,
                      pose: 'weary',
                      text: `"That is a shame. Well, we have time to convert you yet."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          notifyCondition: '1',
          condition: `${flag(fallingStarObservatoryName)} >= exalted && ${astronomerJiaAltarUnlocked} == 0 && realm == coreFormation`,
          event: [
            {
              kind: 'speech',
              character: astronomerJiaName,
              pose: 'smiling',
              text: `"Good day, disciple. I hear you've broken through to core formation, and I wanted to give you something in recognition of all you've done for us around here. Feel free to use our altar to compress your core, and let me know if you need any help with it!"`,
            },
            {
              kind: 'flag',
              flag: astronomerJiaAltarUnlocked,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: astronomerJiaName,
              pose: 'smiling',
              text: `"Please do continue to be as great of an aid to us in the future."`,
            },
          ],
        },
        {
          notifyCondition: '1',
          condition: `${flag(fallingStarObservatoryName)} >= exalted && ${astronomerJiaTrophyGiven} == 0`,
          event: [
            {
              kind: 'speech',
              character: astronomerJiaName,
              pose: 'smiling',
              text: `"Good day, disciple. I'm glad you've returned. I have something for you, as thanks for all the help you've been around here."`,
            },
            {
              kind: 'addItem',
              item: {
                name: observatoryTrophy.name,
              },
              amount: '1',
            },
            {
              kind: 'flag',
              flag: astronomerJiaTrophyGiven,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: astronomerJiaName,
              pose: 'smiling',
              text: `"Please do continue to be as great of an aid to us in the future."`,
            },
          ],
        },
      ],
      shopInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          location: fallingStarObservatoryName,
          condition: '1',
        },
      ],
    },
  ],
  image: image,
  poses: {
    bowing: astronomerJiaBowingPose,
    offering: astronomerJiaOfferingPose,
    pointing: astronomerJiaPointingPose,
    shouting: astronomerJiaShoutingPose,
    smiling: astronomerJiaSmilingPose,
    startled: astronomerJiaStartledPose,
    stern: astronomerJiaSternPose,
    weary: astronomerJiaWearyPose,
    worried: astronomerJiaWorriedPose,
  },
  portrait: portraitAsset,
};
