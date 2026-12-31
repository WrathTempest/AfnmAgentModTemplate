import { AuctionCharacter } from '../../../types/auction';
import { Character } from '../../../types/character';
import { Realm, realms } from '../../../types/realm';
import { evalExp } from '../../../util/evalExpNoFloor';
import Prando from 'prando';
import type { AuctionCharacterProfile } from '../../../types/auction';
import type { SectDisciple, SectState } from '../../../types/sect';
import { sectDiscipleVisuals } from '../../sect/sectDiscipleVisuals';
import { getGeneratedSectCharacterName } from '../../../util/sectWorldCharacters';

// --- Generic attendees ---
import { auctionAlchemist } from './alchemist';
import { auctionEquipmentMerchant } from './equipmentMerchant';
import { auctionForgemaster } from './forgemaster';
import { auctionFreeCultivator } from './freeCultivator';
import { auctionFreeCultivator2 } from './freeCultivator2';
import { auctionGianAttendent } from './gianAttendent';
import { auctionGuard } from './guard';
import { auctionJinshuAttendent } from './jinshuAttendent';
import { auctionLinServant } from './linServant';
import { auctionMerchant } from './merchant';
import { auctionRichMerchant } from './richMerchant';
import { auctionYoungMaster } from './youngMaster';
import { auctionStarRaiders } from './starRaiders';

// --- Realm-unique attendees (Core Formation / Pillar Creation) ---
import { auctionSectOuterDiscipleProfile } from './sectOuterDisciple';
import { auctionSectOuterDisciple2Profile } from './sectOuterDisciple2';
import { auctionInnerDiscipleProfile } from './innerDisciple';
import { auctionCoreDiscipleProfile } from './coreDisciple';
import { auctionFangSocietyAgent } from './fangSocietyAgent';
import { auctionCeladonBrewer } from './celadonBrewer';
import { auctionCourtOfficial } from './courtOfficial';
import { auctionVeteranCultivator } from './veteranCultivator';
import { auctionTreasureHunter } from './treasureHunter';
import { auctionStarObserver } from './starObserver';
import { auctionHeavenlySwordDelegate } from './heavenlySwordDelegate';
import { auctionNobleScion } from './nobleScion';
import { auctionFormationScholar } from './formationScholar';
import { auctionJadeSerpentCoreDisciple } from './jadeSerpentCoreDisciple';

// --- Named powerhouses (Life Flourishing+) ---
import { auctionXieGian } from './auctionXieGian';
import { auctionNeedleFairy } from './auctionNeedleFairy';
import { auctionTidaoFeng } from './auctionTidaoFeng';
import { auctionYunHaotian } from './auctionYunHaotian';
import { auctionElderTianming } from './auctionElderTianming';
import { auctionEccentricLong } from './auctionEccentricLong';
import { auctionFlameKeeper } from './auctionFlameKeeper';
import { auctionWeiGian } from './auctionWeiGian';
import { auctionZihanJinshu } from './auctionZihanJinshu';
import { auctionElderHao } from './auctionElderHao';

// --- Companion characters (auction data lives on their Character objects) ---
import { aeiMa } from '../../characters/aeiMa/aeiMa';
import { piLip } from '../../characters/piLip/piLip';
import { ziLiang } from '../../characters/ziLiang/ziLiang';
import { jiaohuaLin } from '../../characters/jiaohuaLin/jiaohuaLin';

// -------------------------------------------------------------------------
// Realm-specific pools
// -------------------------------------------------------------------------

/** Qi Condensation: scrappy crowd of low-tier cultivators, merchants, and guards. */
const auctionCharactersQiCondensation: AuctionCharacter[] = [
  auctionAlchemist,
  auctionEquipmentMerchant,
  auctionForgemaster,
  auctionFreeCultivator,
  auctionFreeCultivator2,
  auctionGianAttendent,
  auctionGuard,
  auctionLinServant,
  auctionMerchant,
  auctionRichMerchant,
  auctionYoungMaster,
  auctionJinshuAttendent,
];

/** Core Formation: inner disciples, guild representatives, and established merchants. */
const auctionCharactersCoreFormation: AuctionCharacter[] = [
  auctionAlchemist,
  auctionEquipmentMerchant,
  auctionForgemaster,
  auctionGianAttendent,
  auctionLinServant,
  auctionMerchant,
  auctionRichMerchant,
  auctionYoungMaster,
  auctionJinshuAttendent,
  auctionFangSocietyAgent,
  auctionCeladonBrewer,
  auctionTreasureHunter,
  auctionStarObserver,
];

/** Pillar Creation: elite attendees, court officials, veteran cultivators. */
const auctionCharactersPillarCreation: AuctionCharacter[] = [
  auctionForgemaster,
  auctionGianAttendent,
  auctionLinServant,
  auctionRichMerchant,
  auctionJinshuAttendent,
  auctionFangSocietyAgent,
  auctionCeladonBrewer,
  auctionCourtOfficial,
  auctionVeteranCultivator,
  auctionTreasureHunter,
  auctionStarObserver,
  auctionHeavenlySwordDelegate,
  auctionNobleScion,
  auctionFormationScholar,
  auctionJadeSerpentCoreDisciple,
  ...auctionStarRaiders,
];

/** Life Flourishing and above: named powerhouses, sect elders, and noble house leaders. */
const auctionCharactersLifeFlourishing: AuctionCharacter[] = [
  auctionXieGian,
  auctionNeedleFairy,
  auctionTidaoFeng,
  auctionYunHaotian,
  auctionElderTianming,
  auctionEccentricLong,
  auctionFlameKeeper,
  auctionWeiGian,
  auctionZihanJinshu,
  auctionElderHao,
  ...auctionStarRaiders,
];

/** Realm-keyed pools of base auction attendees. */
export const auctionCharactersByRealm: { [realm in Realm]?: AuctionCharacter[] } = {
  qiCondensation: auctionCharactersQiCondensation,
  coreFormation: auctionCharactersCoreFormation,
  pillarCreation: auctionCharactersPillarCreation,
  lifeFlourishing: auctionCharactersLifeFlourishing,
  worldShaping: auctionCharactersLifeFlourishing,
  innerGenesis: auctionCharactersLifeFlourishing,
  soulAscension: auctionCharactersLifeFlourishing,
};

const sectProfilesByAuctionRealm: Partial<Record<Realm, readonly AuctionCharacterProfile[]>> = {
  qiCondensation: [auctionSectOuterDiscipleProfile, auctionSectOuterDisciple2Profile],
  coreFormation: [auctionInnerDiscipleProfile],
  pillarCreation: [auctionCoreDiscipleProfile],
};

const selectSectAuctionDisciple = (
  state: SectState,
  profile: AuctionCharacterProfile,
  auctionRealm: Realm,
  excludedIds: ReadonlySet<string>,
  rng: Prando,
): SectDisciple | undefined => {
  const rankCandidates = (state.disciples ?? []).filter(
    (disciple) => disciple.rank === profile.rank && !excludedIds.has(disciple.id),
  );
  const sexCandidates = profile.sex
    ? rankCandidates.filter((disciple) => disciple.sex === profile.sex)
    : rankCandidates;
  const candidates = sexCandidates.length > 0 ? sexCandidates : rankCandidates;
  if (candidates.length === 0) {
    return undefined;
  }

  const auctionRealmIndex = realms.indexOf(auctionRealm);
  const closestDistance = Math.min(
    ...candidates.map((disciple) =>
      Math.abs(realms.indexOf(disciple.realm) - auctionRealmIndex),
    ),
  );
  const closest = candidates.filter(
    (disciple) =>
      Math.abs(realms.indexOf(disciple.realm) - auctionRealmIndex) === closestDistance,
  );
  return closest[rng.nextInt(0, closest.length - 1)];
};

/** Builds the Nine Mountains auction attendees from live generated roster members. */
export const resolveSectAuctionCharacters = (
  realm: Realm,
  state: SectState | undefined,
  rng: Prando,
): AuctionCharacter[] => {
  if (!state) {
    return [];
  }
  const profiles = sectProfilesByAuctionRealm[realm] ?? [];
  const selectedIds = new Set<string>();
  const characters: AuctionCharacter[] = [];

  for (const profile of profiles) {
    const disciple = selectSectAuctionDisciple(state, profile, realm, selectedIds, rng);
    if (!disciple) {
      continue;
    }
    selectedIds.add(disciple.id);
    characters.push({
      name: getGeneratedSectCharacterName(disciple.id),
      displayName: `${disciple.surname} ${disciple.forename}`,
      allegiance: 'Nine Mountains',
      image: sectDiscipleVisuals[disciple.visualId].image,
      sectDiscipleId: disciple.id,
      funds: profile.funds,
      minSpend: profile.minSpend,
      maxSpend: profile.maxSpend,
      opener: profile.opener,
      bowOut: profile.bowOut,
      bid: profile.bid,
    });
  }

  return characters;
};

// -------------------------------------------------------------------------
// Companion resolution
// -------------------------------------------------------------------------

/** Characters whose auction data is defined on their Character object. */
const companionCharacters: Character[] = [aeiMa, piLip, ziLiang, jiaohuaLin];

/**
 * Resolves companion Characters into AuctionCharacters based on current game flags.
 * - Checks the character's unlock condition.
 * - Only includes companions whose active definition matches the auction's realm.
 *   This prevents e.g. a CF-def companion from appearing in a PC auction (issue #5588).
 * - Selects the first dialogue set whose condition evaluates truthy.
 */
export const resolveCompanionAuctionCharacters = (
  realm: Realm,
  flags: Record<string, number>,
): AuctionCharacter[] => {
  const result: AuctionCharacter[] = [];

  for (const character of companionCharacters) {
    const appearance = character.auctionAppearance;
    if (!appearance) continue;

    // Character must be unlocked
    if (!evalExp(character.condition, flags)) continue;

    // Companion must be at a definition whose realm matches the auction realm,
    // so they don't appear at auctions above or below their current strength.
    const activeDefIndex = character.definitions.findLastIndex((e) =>
      evalExp(e.condition, flags),
    );
    if (activeDefIndex === -1) continue;
    if (character.definitions[activeDefIndex].realm !== realm) continue;

    // Find the first dialogue set whose condition matches
    const dialogueSet = appearance.dialogue.find((d) => evalExp(d.condition, flags) !== 0);
    if (!dialogueSet) continue;

    result.push({
      name: character.name,
      displayName: character.displayName,
      allegiance: character.allegiance ?? '',
      image: character.image,
      funds: appearance.funds,
      minSpend: appearance.minSpend,
      maxSpend: appearance.maxSpend,
      opener: dialogueSet.opener,
      bowOut: dialogueSet.bowOut,
      bid: dialogueSet.bid,
    });
  }

  return result;
};

/** @deprecated Use auctionCharactersByRealm instead. */
export const auctionCharacters: AuctionCharacter[] = auctionCharactersQiCondensation;
