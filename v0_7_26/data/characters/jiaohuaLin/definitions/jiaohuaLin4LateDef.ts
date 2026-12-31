import { CharacterDefinition } from '../../../../types/character';
import { dualitySphereS } from '../../../items/artefacts/dualitySphere';
import { coreDemonPill } from '../../../items/breakthrough/coreDemonPill';
import { brilliantPalanquin } from '../../../items/mount/brilliantPalanquin';
import { ironskinPillPlusMap } from '../../../items/pills/combatPills/ironskinPill';
import { regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { dawnTalismanIV } from '../../../items/talisman/dawnTalisman';
import { shenHendaCityName, tombOfLuBuLinName } from '../../../locations/locationNames';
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
import { nightfall } from '../../../techniques/celestial/4/nightfall';
import { rotationOfTheHeavens } from '../../../techniques/celestial/4/rotationOfTheHeavens';
import { solarFlare } from '../../../techniques/celestial/4/solarFlare';
import { sealMeridian } from '../../../techniques/fist/1/sealMeridian';
import { gifts4 } from '../interactions/gifts4';
import { interaction4Late } from '../interactions/interaction4Late';
import { keyInteraction } from '../interactions/keyInteraction';
import { keySelectionInteraction } from '../interactions/keySelectionInteraction';
import { shardInteraction } from '../interactions/shardInteraction';
import { sparInteraction } from '../interactions/sparInteraction';
import { jiaohuaLin4Late, jiaohuaLin5LateMonth } from '../jiaohuaLinFlags';
import { createAidBreakthroughInteraction } from '../utils/createAidBreakthroughInteraction';
import { jiaohuaEncounters } from '../encounters/jiaohuaEncounters';

export const jiaohuaLin4LateDef: CharacterDefinition = {
  kind: 'companion',
  condition: jiaohuaLin4Late,
  realm: 'coreFormation',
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
        talismans: [{ name: dawnTalismanIV.name }],
        artefacts: [{ name: dualitySphereS.name }],
        affinities: {
          celestial: 250,
        },
        pills: [
          {
            pill: ironskinPillPlusMap.coreFormation,
            condition: '1',
          },
          {
            pill: regenPillPlusMap.coreFormation,
            condition: 'hp < 0.75 * maxhp',
          },
        ],
      },
    },
  ],
  talkInteraction: [interaction4Late],
  sparInteraction: [sparInteraction],
  giftInteraction: [...gifts4],
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      jiaohuaLin5LateMonth,
      `"You'll help me breakthrough? Someone like me has everything given the moment I ask. But... you have been quite pleasing recently, so I'll accept some ${coreDemonPill.name}s as thanks."`,
      [
        {
          item: {
            name: coreDemonPill.name,
          },
          amount: 2,
        },
      ],
    ),
  ],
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
  mount: brilliantPalanquin,
};
