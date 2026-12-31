import type { EventBattleSetup, BattleUnitDefinition, SectBattleBuild } from '../types/battle';
import { realms, type Realm } from '../types/realm';
import type { EntityImage } from '../types/entityImage';
import { sectBattleBuilds, sectBattleLoadout } from './sectBuilds';
import { bloodFrenzy } from '../data/battleArts/blood/vitalReserve/specials/bloodFrenzy';
import { lightningOrb } from '../data/battleArts/cloud/stormCanopy/specials/lightningOrb';
import { snapFreeze } from '../data/battleArts/cloud/hoarfrost/specials/snapFreeze';
import { whirlingArray } from '../data/battleArts/weapon/edgeDirectives/specials/whirlingArray';
import { furnaceCommand } from '../data/battleArts/weapon/puppetWrits/specials/furnaceCommand';
import { supernova } from '../data/battleArts/celestial/solarCrown/specials/supernova';
import { nightfall } from '../data/battleArts/celestial/lunarShroud/specials/nightfall';
import { fieldDressing } from '../data/battleArts/none/utility/fieldDressing';
import { guardingBreath } from '../data/battleArts/none/utility/guardingBreath';
import { cleansingBreath } from '../data/battleArts/none/utility/cleansingBreath';
import { retreatingStep } from '../data/battleArts/none/utility/retreatingStep';
import { unitedResolve } from '../data/battleArts/none/utility/unitedResolve';
import { sectDiscipleVisuals } from '../data/sect/sectDiscipleVisuals';
import { freeCultivatorRogueFemale1 } from '../data/characters/generic/freeCultivatorRogueFemale1';
import { freeCultivatorRogueMale1 } from '../data/characters/generic/freeCultivatorRogueMale1';
import { jadeSerpentOuterDisciple } from '../data/characters/jadeSerpent/jadeSerpentOuterDisciple';
import { jadeSerpentInnerDisciple } from '../data/characters/jadeSerpent/jadeSerpentInnerDisciple';
import { tr } from '../util/translation';
import swordMale from '../assets/npc/heavenlySwordSectCultivatorMV.png';
import swordMaleHit from '../assets/npc/heavenlySwordSectCultivatorMV-hit.png';
import swordFemale from '../assets/npc/heavenlySwordSectCultivatorFV.png';
import swordFemaleHit from '../assets/npc/heavenlySwordSectCultivatorFV-hit.png';

interface BeastWaveBuild extends SectBattleBuild {
  /** Preserve saved guest identities when the displayed name or arts change. */
  legacyName: string;
}

function defenderBuild(
  name: string,
  base: SectBattleBuild,
  arts: Partial<SectBattleBuild['arts']> = {},
): BeastWaveBuild {
  return { name, legacyName: base.name, arts: { ...base.arts, ...arts } };
}

// Each source has its own named loadouts and art combinations.
const freeCultivatorBuilds: readonly BeastWaveBuild[] = [
  defenderBuild('Bareknuckle', sectBattleBuilds.fist[0], { utility: fieldDressing }),
  defenderBuild('Iron Guard', sectBattleBuilds.fist[1], { utility: fieldDressing }),
  defenderBuild('Blood Spear', sectBattleBuilds.blood[0], {
    special: bloodFrenzy,
    utility: guardingBreath,
  }),
  defenderBuild('Blood Mender', sectBattleBuilds.blood[1], { utility: fieldDressing }),
  defenderBuild('Petal Healer', sectBattleBuilds.blossom[0], { utility: fieldDressing }),
  defenderBuild('Spore Thrower', sectBattleBuilds.blossom[1], { utility: guardingBreath }),
  defenderBuild('Storm Wanderer', sectBattleBuilds.cloud[0], {
    special: lightningOrb,
    utility: retreatingStep,
  }),
  defenderBuild('Frost Drifter', sectBattleBuilds.cloud[1], {
    special: snapFreeze,
    utility: fieldDressing,
  }),
  defenderBuild('Blade Juggler', sectBattleBuilds.weapon[0], {
    special: whirlingArray,
    utility: retreatingStep,
  }),
  defenderBuild('Puppet Tinker', sectBattleBuilds.weapon[1], { special: furnaceCommand }),
  defenderBuild('Sun Hermit', sectBattleBuilds.celestial[0], {
    special: supernova,
    utility: retreatingStep,
  }),
  defenderBuild('Moon Hermit', sectBattleBuilds.celestial[1], {
    special: nightfall,
    utility: fieldDressing,
  }),
];

const nineMountainBuilds: readonly BeastWaveBuild[] = [
  defenderBuild('Golden Destroyer', sectBattleBuilds.fist[0]),
  defenderBuild('Golden Guardian', sectBattleBuilds.fist[1]),
  defenderBuild('Crimson Striker', sectBattleBuilds.blood[0]),
  defenderBuild('Blood Binder', sectBattleBuilds.blood[1]),
  defenderBuild('Lotus Keeper', sectBattleBuilds.blossom[0]),
  defenderBuild('Fungal Gardener', sectBattleBuilds.blossom[1]),
  defenderBuild('Storm Caller', sectBattleBuilds.cloud[0]),
  defenderBuild('Frost Binder', sectBattleBuilds.cloud[1]),
  defenderBuild('Sword Shepherd', sectBattleBuilds.weapon[0]),
  defenderBuild('Puppet Master', sectBattleBuilds.weapon[1]),
  defenderBuild('Sun Weaver', sectBattleBuilds.celestial[0]),
  defenderBuild('Lunar Warden', sectBattleBuilds.celestial[1]),
];

const jadeSerpentBuilds: readonly BeastWaveBuild[] = [
  defenderBuild('Serpent Spear', sectBattleBuilds.blood[0], { utility: cleansingBreath }),
  defenderBuild('Jade Mender', sectBattleBuilds.blood[1], { utility: cleansingBreath }),
  defenderBuild('Coiling Blades', sectBattleBuilds.weapon[0], { utility: cleansingBreath }),
  defenderBuild('Tunnel Guard', sectBattleBuilds.weapon[1], { utility: guardingBreath }),
];

const heavenlySwordBuilds: readonly BeastWaveBuild[] = [
  defenderBuild('Storm Sentry', sectBattleBuilds.cloud[0], { utility: unitedResolve }),
  defenderBuild('Frost Sentinel', sectBattleBuilds.cloud[1], { utility: unitedResolve }),
  defenderBuild('Sky Blades', sectBattleBuilds.weapon[0], {
    special: whirlingArray,
    utility: unitedResolve,
  }),
  defenderBuild('Steel Warden', sectBattleBuilds.weapon[1], { utility: retreatingStep }),
];

/** Cultivator pools provide a choice of builds for the nine-unit deployment. */
export function beastWaveDefenders(realm: Realm): NonNullable<EventBattleSetup['allies']> {
  const freeImages: EntityImage[] = [freeCultivatorRogueFemale1, freeCultivatorRogueMale1].map(
    (character) => ({
      idle: character.image,
      hit: character.hitImage.image,
      offensive: character.offensiveImage.image,
    }),
  );
  const sectImages = Object.values(sectDiscipleVisuals).map((visual) => ({
    idle: visual.image,
    hit: visual.hitImage,
    aggressive: visual.aggressiveImage,
  }));
  const visitorImages = [jadeSerpentOuterDisciple, jadeSerpentInnerDisciple].map((character) => ({
    idle: character.image,
  }));
  // Guest cultivators below Core Formation use the basic disciple slots.
  const rank =
    realms.indexOf(realm) >= realms.indexOf('coreFormation') ? 'coreDisciple' : 'outerDisciple';
  const pool = (
    affiliation: string,
    images: EntityImage[],
    choices: readonly BeastWaveBuild[],
  ): BattleUnitDefinition[] =>
    choices.map((build, index) => ({
      name: `${affiliation}: ${build.legacyName}`,
      displayName: tr(build.name, undefined, 'battleBuild'),
      realm,
      primarySchool: build.arts.martial.school,
      image: images[index % images.length],
      arts: sectBattleLoadout(build, rank, `${affiliation}: ${build.legacyName}`),
    }));
  return [
    { count: 6, pool: pool('Free Cultivator', freeImages, freeCultivatorBuilds) },
    { count: 6, pool: pool('Nine Mountain Disciple', sectImages, nineMountainBuilds) },
    {
      count: 4,
      pool: pool('Jade Serpent Disciple', visitorImages, jadeSerpentBuilds),
    },
    {
      count: 2,
      pool: pool(
        'Heavenly Sword Disciple',
        [
          { idle: swordMale, hit: swordMaleHit },
          { idle: swordFemale, hit: swordFemaleHit },
        ],
        heavenlySwordBuilds,
      ),
    },
    // Always offer recovery builds among the reserve choices.
    {
      count: 2,
      pool: pool('Free Cultivator Healer', freeImages, [
        freeCultivatorBuilds[4],
        freeCultivatorBuilds[3],
      ]),
    },
  ];
}
