import type { EntityImage } from '../types/entityImage';
import type { BattleSchool } from '../types/battleArt';
import fistIdle from '../assets/player/current/male/variants/IronOx/idle.png';
import fistHit from '../assets/player/current/male/variants/IronOx/hit.png';
import fistAggressive from '../assets/player/current/male/variants/IronOx/aggressive.png';
import fistOffensive from '../assets/player/current/male/variants/IronOx/offensive.png';
import fistSupport from '../assets/player/current/male/variants/IronOx/support.png';
import fistDefensive from '../assets/player/current/male/variants/IronOx/defensive.png';
import fistUtility from '../assets/player/current/male/variants/IronOx/utility.png';
import bloodIdle from '../assets/player/current/male/variants/SpiritMedium/idle.png';
import bloodHit from '../assets/player/current/male/variants/SpiritMedium/hit.png';
import bloodAggressive from '../assets/player/current/male/variants/SpiritMedium/aggressive.png';
import bloodOffensive from '../assets/player/current/male/variants/SpiritMedium/offensive.png';
import bloodSupport from '../assets/player/current/male/variants/SpiritMedium/support.png';
import bloodDefensive from '../assets/player/current/male/variants/SpiritMedium/defensive.png';
import bloodUtility from '../assets/player/current/male/variants/SpiritMedium/utility.png';
import blossomIdle from '../assets/player/current/female/variants/OmenSeer/idle.png';
import blossomHit from '../assets/player/current/female/variants/OmenSeer/hit.png';
import blossomAggressive from '../assets/player/current/female/variants/OmenSeer/aggressive.png';
import blossomOffensive from '../assets/player/current/female/variants/OmenSeer/offensive.png';
import blossomSupport from '../assets/player/current/female/variants/OmenSeer/support.png';
import blossomDefensive from '../assets/player/current/female/variants/OmenSeer/defensive.png';
import blossomUtility from '../assets/player/current/female/variants/OmenSeer/utility.png';
import cloudIdle from '../assets/player/current/female/variants/ReedDisciple/idle.png';
import cloudHit from '../assets/player/current/female/variants/ReedDisciple/hit.png';
import cloudAggressive from '../assets/player/current/female/variants/ReedDisciple/aggressive.png';
import cloudOffensive from '../assets/player/current/female/variants/ReedDisciple/offensive.png';
import cloudSupport from '../assets/player/current/female/variants/ReedDisciple/support.png';
import cloudDefensive from '../assets/player/current/female/variants/ReedDisciple/defensive.png';
import cloudUtility from '../assets/player/current/female/variants/ReedDisciple/utility.png';
import weaponIdle from '../assets/player/current/male/variants/SwordHeir/idle.png';
import weaponHit from '../assets/player/current/male/variants/SwordHeir/hit.png';
import weaponAggressive from '../assets/player/current/male/variants/SwordHeir/aggressive.png';
import weaponOffensive from '../assets/player/current/male/variants/SwordHeir/offensive.png';
import weaponSupport from '../assets/player/current/male/variants/SwordHeir/support.png';
import weaponDefensive from '../assets/player/current/male/variants/SwordHeir/defensive.png';
import weaponUtility from '../assets/player/current/male/variants/SwordHeir/utility.png';
import celestialIdle from '../assets/player/current/male/variants/JadeAspirant/idle.png';
import celestialHit from '../assets/player/current/male/variants/JadeAspirant/hit.png';
import celestialAggressive from '../assets/player/current/male/variants/JadeAspirant/aggressive.png';
import celestialOffensive from '../assets/player/current/male/variants/JadeAspirant/offensive.png';
import celestialSupport from '../assets/player/current/male/variants/JadeAspirant/support.png';
import celestialDefensive from '../assets/player/current/male/variants/JadeAspirant/defensive.png';
import celestialUtility from '../assets/player/current/male/variants/JadeAspirant/utility.png';
import enlightenmentIdle from '../assets/player/current/male/variants/InkStudent/idle.png';
import enlightenmentHit from '../assets/player/current/male/variants/InkStudent/hit.png';
import enlightenmentAggressive from '../assets/player/current/male/variants/InkStudent/aggressive.png';
import enlightenmentOffensive from '../assets/player/current/male/variants/InkStudent/offensive.png';
import enlightenmentSupport from '../assets/player/current/male/variants/InkStudent/support.png';
import enlightenmentDefensive from '../assets/player/current/male/variants/InkStudent/defensive.png';
import enlightenmentUtility from '../assets/player/current/male/variants/InkStudent/utility.png';
import illusionIdle from '../assets/player/current/female/variants/ColdSwordVotary/idle.png';
import illusionHit from '../assets/player/current/female/variants/ColdSwordVotary/hit.png';
import illusionAggressive from '../assets/player/current/female/variants/ColdSwordVotary/aggressive.png';
import illusionOffensive from '../assets/player/current/female/variants/ColdSwordVotary/offensive.png';
import illusionSupport from '../assets/player/current/female/variants/ColdSwordVotary/support.png';
import illusionDefensive from '../assets/player/current/female/variants/ColdSwordVotary/defensive.png';
import illusionUtility from '../assets/player/current/female/variants/ColdSwordVotary/utility.png';
import fateIdle from '../assets/player/current/female/variants/SilkCourtesan/idle.png';
import fateHit from '../assets/player/current/female/variants/SilkCourtesan/hit.png';
import fateAggressive from '../assets/player/current/female/variants/SilkCourtesan/aggressive.png';
import fateOffensive from '../assets/player/current/female/variants/SilkCourtesan/offensive.png';
import fateSupport from '../assets/player/current/female/variants/SilkCourtesan/support.png';
import fateDefensive from '../assets/player/current/female/variants/SilkCourtesan/defensive.png';
import fateUtility from '../assets/player/current/female/variants/SilkCourtesan/utility.png';

/** Source artwork for generated battle builds. Authored characters keep their own packs. */
export const battleSchoolImages: Record<BattleSchool, EntityImage> = {
  fist: {
    idle: fistIdle,
    hit: fistHit,
    aggressive: fistAggressive,
    offensive: fistOffensive,
    support: fistSupport,
    defensive: fistDefensive,
    utility: fistUtility,
  },
  blood: {
    idle: bloodIdle,
    hit: bloodHit,
    aggressive: bloodAggressive,
    offensive: bloodOffensive,
    support: bloodSupport,
    defensive: bloodDefensive,
    utility: bloodUtility,
  },
  blossom: {
    idle: blossomIdle,
    hit: blossomHit,
    aggressive: blossomAggressive,
    offensive: blossomOffensive,
    support: blossomSupport,
    defensive: blossomDefensive,
    utility: blossomUtility,
  },
  cloud: {
    idle: cloudIdle,
    hit: cloudHit,
    aggressive: cloudAggressive,
    offensive: cloudOffensive,
    support: cloudSupport,
    defensive: cloudDefensive,
    utility: cloudUtility,
  },
  weapon: {
    idle: weaponIdle,
    hit: weaponHit,
    aggressive: weaponAggressive,
    offensive: weaponOffensive,
    support: weaponSupport,
    defensive: weaponDefensive,
    utility: weaponUtility,
  },
  celestial: {
    idle: celestialIdle,
    hit: celestialHit,
    aggressive: celestialAggressive,
    offensive: celestialOffensive,
    support: celestialSupport,
    defensive: celestialDefensive,
    utility: celestialUtility,
  },
  enlightenment: {
    idle: enlightenmentIdle,
    hit: enlightenmentHit,
    aggressive: enlightenmentAggressive,
    offensive: enlightenmentOffensive,
    support: enlightenmentSupport,
    defensive: enlightenmentDefensive,
    utility: enlightenmentUtility,
  },
  illusion: {
    idle: illusionIdle,
    hit: illusionHit,
    aggressive: illusionAggressive,
    offensive: illusionOffensive,
    support: illusionSupport,
    defensive: illusionDefensive,
    utility: illusionUtility,
  },
  fate: {
    idle: fateIdle,
    hit: fateHit,
    aggressive: fateAggressive,
    offensive: fateOffensive,
    support: fateSupport,
    defensive: fateDefensive,
    utility: fateUtility,
  },
};
