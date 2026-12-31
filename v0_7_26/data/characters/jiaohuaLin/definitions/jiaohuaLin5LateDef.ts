import { CharacterDefinition } from '../../../../types/character';
import { dualitySphereUV } from '../../../items/artefacts/dualitySphere';
import { mobileMeditationFormation } from '../../../items/mount/mobileMeditationFormation';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { dawnTalismanV } from '../../../items/talisman/dawnTalisman';
import { shenHendaCityName, tombOfLuBuLinName } from '../../../locations/locationNames';
import { deepenShadows } from '../../../techniques/celestial/1/deepenShadows';
import { moonrise } from '../../../techniques/celestial/1/moonrise';
import { moonveil } from '../../../techniques/celestial/1/moonveil';
import { sunrise } from '../../../techniques/celestial/1/sunrise';
import { chillingRadiance } from '../../../techniques/celestial/2/chillingRadiance';
import { dawningRage } from '../../../techniques/celestial/2/dawningRage';
import { heavenlyBlast } from '../../../techniques/celestial/2/heavenlyBlast';
import { lunarRebuke } from '../../../techniques/celestial/2/lunarRebuke';
import { middayRejuvenation } from '../../../techniques/celestial/2/middayRejuvenation';
import { lunarChill } from '../../../techniques/celestial/3/lunarChill';
import { nightimeFury } from '../../../techniques/celestial/3/nightimeFury';
import { twilightFlare } from '../../../techniques/celestial/3/twilightFlare';
import { nightfall } from '../../../techniques/celestial/4/nightfall';
import { rotationOfTheHeavens } from '../../../techniques/celestial/4/rotationOfTheHeavens';
import { solarFlare } from '../../../techniques/celestial/4/solarFlare';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { gifts5 } from '../interactions/gifts5';
import { interaction5Breakthrough } from '../interactions/interaction5Breakthrough';
import { interaction5Late } from '../interactions/interaction5Late';
import { keyInteraction } from '../interactions/keyInteraction';
import { keySelectionInteraction } from '../interactions/keySelectionInteraction';
import { shardInteraction } from '../interactions/shardInteraction';
import { sparInteraction } from '../interactions/sparInteraction';
import { jiaohuaLin5Late } from '../jiaohuaLinFlags';
import { jiaohuaEncounters } from '../encounters/jiaohuaEncounters';

export const jiaohuaLin5LateDef: CharacterDefinition = {
  kind: 'companion',
  condition: jiaohuaLin5Late,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'hard',
        battleLength: 'long',
        stances: [
          {
            name: 'attunement',
            techniques: [
              rotationOfTheHeavens,
              moonrise,
              sunrise,
              moonrise,
              nightimeFury,
              heavenlyBlast,
              deepenShadows,
            ],
          },
          {
            name: 'buff',
            techniques: [
              rotationOfTheHeavens,
              chillingRadiance,
              dawningRage,
              lunarChill,
              solarFlare,
              twilightFlare,
              nightfall,
            ],
          },
          {
            name: 'attack',
            techniques: [
              rotationOfTheHeavens,
              moonveil,
              middayRejuvenation,
              lunarRebuke,
              solarFlare,
              deepenShadows,
              sealMeridian,
            ],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'buff',
          },
          {
            kind: 'single',
            stance: 'attack',
          },
          {
            kind: 'single',
            stance: 'attack',
          },
        ],
        rotationOverrides: [
          {
            kind: 'single',
            condition: '1',
            stance: 'attunement',
          },
          {
            kind: 'single',
            condition: '1',
            stance: 'attunement',
          },
          {
            kind: 'single',
            condition: '1',
            stance: 'attunement',
          },
        ],
        drops: [],
        talismans: [{ name: dawnTalismanV.name }],
        artefacts: [{ name: dualitySphereUV.name }],
        affinities: {
          celestial: 475,
        },
        pills: [
          {
            pill: ironskinPillPlusMap.pillarCreation,
            condition: '1',
          },
          {
            pill: regenPillPlusMap.pillarCreation,
            condition: 'hp < 0.75 * maxhp',
          },
        ],
      },
    },
  ],
  breakthroughInteraction: interaction5Breakthrough,
  talkInteraction: [interaction5Late],
  sparInteraction: [sparInteraction],
  giftInteraction: [...gifts5],
  encounters: jiaohuaEncounters,
  customInteractions: [keyInteraction, shardInteraction, keySelectionInteraction],
  locations: [
    {
      kind: 'wander',
      condition: `1`,
      route: [
        {
          location: shenHendaCityName,
          duration: { min: 2, max: 4 },
        },
        {
          location: tombOfLuBuLinName,
          duration: { min: 2, max: 4 },
        },
      ],
    },
  ],
  mount: mobileMeditationFormation,
};
