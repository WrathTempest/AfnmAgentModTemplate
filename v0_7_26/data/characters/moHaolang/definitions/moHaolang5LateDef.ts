import { CharacterDefinition } from '../../../../types';
import { shatterstrikeS } from '../../../items/artefacts/shatterstrike';
import { transportSwordMap } from '../../../items/mount/transportSword';
import { wastelandNodes } from '../../../locations/coreFormation/northernWastes';
import {
  crossroadsName,
  fallingStarObservatoryName,
  jiaoRestStopName,
  lingyuMoorName,
  valleyOfHungrySoulsName,
} from '../../../locations/locationNames';
import { moHaolangFormationTeaching } from '../interactions/moHaolangFormationTeaching';
import {
  moHaolangFormationTendingII,
  moHaolangFormationTendingIII,
  moHaolangFormationTendingIV,
  moHaolangFormationTendingV,
} from '../interactions/formationTendingInteraction';
import { moHaolangGifts5 } from '../interactions/moHaolangGifts5';
import { moHaolangInteraction5 } from '../interactions/moHaolangInteraction5';
import { moHaolangSparInteraction } from '../interactions/moHaolangSparInteraction';
import { moHaolangTokenShop } from '../interactions/moHaolangTokenShop';
import { moHaolang5Late } from '../moHaolangFlags';
import { profaneExchange } from '../../../techniques/blood/3/profaneExchange';
import { surgingCorruption } from '../../../techniques/blood/3/surgingCorruption';
import { profaneStability } from '../../../techniques/blood/5/profaneStability';
import { techniqueFromKnown } from '../../../../util/techniqueFromKnown';
import { consumeCorruption } from '../../../techniques/blood/1/consumeCorruption';
import { bleedingMark } from '../../../techniques/blood/2/bleedingMark';
import { bloodyAmplification } from '../../../techniques/blood/2/bloodyAmplification';
import { immortalAmplification } from '../../../techniques/blood/2/immortalAmplification';
import { corruptedRepulsion } from '../../../techniques/blood/4/corruptedRepulsion';
import { detonateReservoir } from '../../../techniques/blood/4/detonateReservoir';
import { internalFocus } from '../../../techniques/blood/4/internalFocus';
import { universalAmplification } from '../../../techniques/blood/4/universalAmplification';
import { sanguineRestoration } from '../../../techniques/blood/spirit/sanguineRestoration';
import { dawnFlash } from '../../../techniques/celestial/3/dawnFlash';
import { solarFlare } from '../../../techniques/celestial/4/solarFlare';
import { sunBlast } from '../../../techniques/celestial/5/sunBlast';
import { moonlight, sunlight } from '../../../techniques/celestial/celestial';
import { hemorrhagicOverload } from '../../../techniques/dual/4/masterTrial/hemorrhagicOverload';
import { bloodMoon } from '../../../techniques/dual/4/mysticalRegion/bloodMoon';
import { unveilTheSkies } from '../../../techniques/dual/4/mysticalRegion/unveilTheSkies';
import { solarStormArray } from '../../../techniques/dual/5/mysticalRegion/solarStormArray';
import { yichanCoreDialogues } from '../interactions/yichanFormationCoreDialogue';

const masteredMark = techniqueFromKnown({
  name: bleedingMark.name,
  mastery: [
    {
      name: 'heal',
      tier: 'resplendent',
    },
    {
      name: 'power',
      tier: 'resplendent',
    },
    {
      name: 'power',
      tier: 'resplendent',
    },
    {
      name: 'heal',
      tier: 'incandescent',
    },
  ],
});

export const moHaolang5LateDef: CharacterDefinition = {
  kind: 'companion',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  condition: moHaolang5Late,
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'mediumhard',
        battleLength: 'verylong+++',
        qiDroplets: 20,
        stances: [
          {
            name: 'setup1',
            techniques: [
              surgingCorruption,
              sanguineRestoration,
              masteredMark,
              universalAmplification,
              masteredMark,
              bloodyAmplification,
              consumeCorruption,
            ],
          },
          {
            name: 'setup2',
            techniques: [
              surgingCorruption,
              internalFocus,
              masteredMark,
              immortalAmplification,
              consumeCorruption,
              profaneStability,
              profaneExchange,
            ],
          },
          {
            name: 'attack1',
            techniques: [
              corruptedRepulsion,
              hemorrhagicOverload,
              internalFocus,
              unveilTheSkies,
              solarStormArray,
              bloodMoon,
              dawnFlash,
            ],
          },
          {
            name: 'attack2',
            techniques: [
              corruptedRepulsion,
              hemorrhagicOverload,
              hemorrhagicOverload,
              unveilTheSkies,
              solarStormArray,
              bloodMoon,
              dawnFlash,
            ],
          },
          {
            name: 'attack3',
            techniques: [
              corruptedRepulsion,
              internalFocus,
              sunBlast,
              bloodMoon,
              solarFlare,
              bloodMoon,
              detonateReservoir,
            ],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack1',
          },
          {
            kind: 'single',
            stance: 'attack2',
          },
          {
            kind: 'single',
            stance: 'attack3',
          },
        ],
        rotationOverrides: [
          {
            kind: 'single',
            condition: '1',
            stance: 'setup1',
          },
          {
            kind: 'single',
            condition: '1',
            stance: 'setup2',
          },
        ],
        drops: [],
        talismans: [],
        artefacts: [shatterstrikeS],
        affinities: {
          blood: 600,
        },
        spawnCondition: {
          hpMult: 1,
          buffs: [
            { ...moonlight, stacks: 10 },
            { ...sunlight, stacks: 10 },
          ],
        },
      },
    },
  ],
  talkInteraction: [moHaolangInteraction5, yichanCoreDialogues],
  sparInteraction: [moHaolangSparInteraction],
  shopInteraction: [moHaolangTokenShop],
  giftInteraction: moHaolangGifts5,
  customInteractions: [
    moHaolangFormationTeaching,
    moHaolangFormationTendingII,
    moHaolangFormationTendingIII,
    moHaolangFormationTendingIV,
    moHaolangFormationTendingV,
  ],
  encounters: [
    /*transformationEncounter*/
  ],
  locations: [
    {
      kind: 'wander',
      condition: `realm <= 4 || (realm >= 5 && activeFallenStars == 0)`,
      route: [
        {
          location: fallingStarObservatoryName,
          duration: { min: 1, max: 3 },
        },
        {
          location: lingyuMoorName,
          duration: { min: 1, max: 2 },
        },
        {
          location: crossroadsName,
          duration: { min: 1, max: 2 },
        },
        {
          location: jiaoRestStopName,
          duration: { min: 1, max: 3 },
        },
        {
          location: valleyOfHungrySoulsName,
          duration: { min: 1, max: 2 },
        },
        ...wastelandNodes
          .filter((e) => e.realmProgress === 'Early')
          .map((e) => ({ location: e.name, duration: { min: 1, max: 1 } })),
        ...wastelandNodes
          .filter((e) => e.realmProgress === 'Middle')
          .map((e) => ({ location: e.name, duration: { min: 1, max: 1 } })),
      ],
    },
    {
      kind: 'star',
      condition: 'activeFallenStars > 0 && realm >= 5',
      mode: 'highest',
      fallbackLocation: fallingStarObservatoryName,
    },
  ],
  mount: transportSwordMap.pillarCreation,
};
