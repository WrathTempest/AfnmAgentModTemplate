import { Character } from '../../../types/character';
import { Item } from '../../../types/item';
import { Realm, realms } from '../../../types/realm';

// Art prompt: 1woman, solo female character, only one person, young adult xianxia travelling artificer, full body, natural adult proportions, compact athletic build, warm tan skin, long teal hair braided beneath a broad structured travel hat with brass fittings, keen practical expression, balanced idle pose with one hand near a rolled diagram case, teal and cream short robe, brown leather harness and utility belt, brass shoulder guards, fitted trousers, knee-high teal boots, tool satchels and scroll tubes
import image from '../../../assets/npc/lanShu.png';
import lanShuExaminingPose from '../../../assets/npc/lanShu-examining.png';
import portrait from '../../../assets/npc/lanShuPortrait.png';
import { tutorialComplete } from '../../quests/questFlags';
import {
  crossroadsName,
  jiaoRestStopName,
  liangTiaoVillageName,
  northernRoadName,
  shanluFoothillsName,
  shenHendaCityName,
  shouPlainsName,
} from '../../locations/locationNames';
import {
  scoutMapByRealm,
  bulwarkMapByRealm,
  frenziedMapByRealm,
  ancientMapByRealm,
} from '../../items/localMaps/localMaps';

const stock = realms.reduce<Partial<{ [key in Realm]: Item[] }>>((acc, realm) => {
  acc[realm] =
    realm === 'mundane'
      ? []
      : [
          { ...scoutMapByRealm[realm], stacks: 9 },
          { ...bulwarkMapByRealm[realm], stacks: 9 },
          { ...frenziedMapByRealm[realm], stacks: 9 },
          { ...ancientMapByRealm[realm], stacks: 9 },
        ];
  return acc;
}, {}) as { [key in Realm]: Item[] };

const characterName = 'mapVendor';

export const mapVendor: Character = {
  gender: 'female',
  name: characterName,
  displayName: 'Cartographer Lan Shu',
  allegiance: undefined,
  bio: 'A lean woman with ink-stained fingers and a rolled collection of beast-territory charts strapped to her back. She sells survey maps to cultivators looking to clear out beast dens quickly.',
  condition: tutorialComplete,
  definitions: [
    {
      condition: '1',
      kind: 'neutral',
      realm: 'bodyForging',
      realmProgress: 'Early',
      stats: [],
      encounters: [],
      shopInteraction: [
        {
          condition: '1',
          stock,
          costMultiplier: 1.5,
          introSteps: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'examining',
                      text: `She looks up from the map she is annotating. "A senior, browsing my stock. I won't complain." She sets down her brush. "Take a look at what I have."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'examining',
                      text: `She glances up from the map she is annotating. "Hunting season never ends out here." She sets down her brush. "Take a look at what I have."`,
                    },
                  ],
                },
              ],
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Good hunting."`,
            },
          ],
        },
      ],
      locations: [
        {
          condition: '1',
          kind: 'wander',
          route: [
            {
              location: jiaoRestStopName,
              duration: { min: 0, max: 0 },
            },
            {
              location: northernRoadName,
              duration: { min: 0, max: 0 },
            },
            {
              location: crossroadsName,
              duration: { min: 0, max: 0 },
            },
            {
              location: shouPlainsName,
              duration: { min: 0, max: 0 },
            },
            {
              location: liangTiaoVillageName,
              duration: { min: 0, max: 0 },
            },
            {
              location: shouPlainsName,
              duration: { min: 0, max: 0 },
            },
            {
              location: crossroadsName,
              duration: { min: 0, max: 0 },
            },
            {
              location: northernRoadName,
              duration: { min: 0, max: 0 },
            },
            {
              location: jiaoRestStopName,
              duration: { min: 0, max: 0 },
            },
            {
              location: shenHendaCityName,
              duration: { min: 0, max: 0 },
            },
            {
              location: shanluFoothillsName,
              duration: { min: 0, max: 0 },
            },
          ],
        },
      ],
    },
  ],
  image: image,
  poses: {
    examining: lanShuExaminingPose,
  },
  portrait: portrait,
};
