import type { BattleArt, BattleArtType } from '../types/battleArt';
import type { BattleArtLoadout, BattleRosterUnit } from '../types/battle';
import type { BattlesState } from '../types/battleSimulation';
import type { PlayerEntity } from '../types/entity';
import type { SectRank, SectTechniqueSchool } from '../types/sect';
import { battleArtMap } from '../data/battleArts/battleArts';
import { fistArts } from '../data/battleArts/fist/fistArts';
import { bloodArts } from '../data/battleArts/blood/bloodArts';
import { blossomArts } from '../data/battleArts/blossom/blossomArts';
import { cloudArts } from '../data/battleArts/cloud/cloudArts';
import { weaponArts } from '../data/battleArts/weapon/weaponArts';
import { celestialArts } from '../data/battleArts/celestial/celestialArts';
import { noneArts } from '../data/battleArts/none/noneArts';
import { formationStrike } from '../data/battleArts/none/formationStrike';
import { crystalsMap } from '../data/items/technique/crystal';
import { realms } from '../types/realm';
import { getPlayerEntityImage } from '../util/getPlayerImages';
import { getBattleArtResource } from './targetting';
import { battleFinishersUnlocked, battleLifesavingUnlocked } from './progressionFlags';

export const PLAYER_BATTLE_ID = 'player';
export const sectBattleSchools: SectTechniqueSchool[] = [
  'fist',
  'blood',
  'blossom',
  'cloud',
  'weapon',
  'celestial',
];
const cultivatorSchoolArts: Record<SectTechniqueSchool, readonly BattleArt[]> = {
  fist: fistArts,
  blood: bloodArts,
  blossom: blossomArts,
  cloud: cloudArts,
  weapon: weaponArts,
  celestial: celestialArts,
};

export const hasSectRaidRank = (rank: SectRank | undefined): boolean =>
  rank === 'innerDisciple' || rank === 'coreDisciple' || rank === 'elder';

export const isBattleArtLocked = (art: BattleArt, flags: Record<string, number>): boolean =>
  !!art.unlockFlag && !flags[art.unlockFlag];

/** Explicit standard crystal registry excludes specialised crystals and avoids parsing item names. */
export const battleCrystalOffers = realms.flatMap((realm) => {
  const crystals = crystalsMap[realm];
  return crystals
    ? sectBattleSchools.map((school) => ({ school, crystal: crystals[school], cost: 1 }))
    : [];
});

export const schoolCrystalArts = (
  school: SectTechniqueSchool,
  flags: Record<string, number>,
): BattleArt[] =>
  cultivatorSchoolArts[school].filter(
    (art) =>
      !isBattleArtLocked(art, flags) &&
      (art.type === 'martial' ||
        art.type === 'special' ||
        (art.type === 'finisher' && !!flags[battleFinishersUnlocked])),
  );

export function battleCrystalPool(
  school: SectTechniqueSchool,
  known: readonly string[],
  flags: Record<string, number>,
): BattleArt[] {
  const remaining = schoolCrystalArts(school, flags).filter((art) => !known.includes(art.name));
  if (remaining.length) return remaining;
  return noneArts.filter(
    (art) =>
      (art.type === 'utility' ||
        (art.type === 'lifesaving' && !!flags[battleLifesavingUnlocked])) &&
      !isBattleArtLocked(art, flags) &&
      !known.includes(art.name),
  );
}

export function lockedBattleCrystalArts(
  school: SectTechniqueSchool,
  known: readonly string[],
  flags: Record<string, number>,
): BattleArt[] {
  return [
    ...cultivatorSchoolArts[school].filter(
      (art) =>
        (art.type === 'finisher' && !flags[battleFinishersUnlocked]) ||
        isBattleArtLocked(art, flags),
    ),
    ...noneArts.filter(
      (art) =>
        (art.type === 'lifesaving' && !flags[battleLifesavingUnlocked]) ||
        isBattleArtLocked(art, flags),
    ),
  ].filter((art) => !known.includes(art.name));
}

export function playerBattleSlots(flags: Record<string, number>): BattleArtType[] {
  const slots: BattleArtType[] = ['martial', 'special', 'utility'];
  if (flags[battleLifesavingUnlocked]) slots.push('lifesaving');
  if (flags[battleFinishersUnlocked]) slots.push('finisher');
  return slots;
}

export function playerKnownBattleArts(
  state: BattlesState,
  flags: Record<string, number>,
): string[] {
  const slots = playerBattleSlots(flags);
  return [...new Set(state.learnedPlayerArts ?? [])].filter((name) => {
    const art = battleArtMap[name];
    return (
      name !== formationStrike.name &&
      !!art &&
      slots.includes(art.type) &&
      !isBattleArtLocked(art, flags)
    );
  });
}

/** Compatibility guides art selection without restricting the loadout. */
export function compatiblePlayerArt(art: BattleArt, martial: BattleArt): boolean {
  if (art.type === 'finisher') return art.school === martial.school;
  if (art.type !== 'special') return true;
  const resource = getBattleArtResource(martial);
  return (
    art.school === martial.school &&
    !!resource &&
    (art.costs ?? []).some((cost) => cost.resource === resource)
  );
}

export function playerBattleLoadout(
  state: BattlesState,
  flags: Record<string, number>,
): BattleArtLoadout {
  const known = playerKnownBattleArts(state, flags);
  const slots = playerBattleSlots(flags);
  const storedMartial = battleArtMap[state.playerArts?.martial ?? ''];
  const martial =
    storedMartial?.type === 'martial' && known.includes(storedMartial.name)
      ? storedMartial
      : formationStrike;
  const equipped = (slot: Exclude<BattleArtType, 'martial'>): BattleArt | undefined => {
    const art = battleArtMap[state.playerArts?.[slot] ?? ''];
    return art && art.type === slot && slots.includes(slot) && known.includes(art.name)
      ? art
      : undefined;
  };
  const arts: BattleArtLoadout = { martial };
  const optionalSlots: Exclude<BattleArtType, 'martial'>[] = [
    'special',
    'utility',
    'finisher',
    'lifesaving',
  ];
  for (const slot of optionalSlots) {
    const art = equipped(slot);
    if (art) arts[slot] = art;
  }
  return arts;
}

/** Whether the player has selected a learned Martial and Special for the preparation objective. */
export function hasPreparedPlayerBattleArts(
  state: BattlesState,
  flags: Record<string, number>,
): boolean {
  const selected = state.playerArts?.martial;
  const loadout = playerBattleLoadout(state, flags);
  return !!selected && playerKnownBattleArts(state, flags).includes(selected) && loadout.martial.name === selected && !!loadout.special;
}

export function getPlayerBattleUnit(
  player: PlayerEntity,
  state: BattlesState,
  flags: Record<string, number>,
): BattleRosterUnit {
  const arts = playerBattleLoadout(state, flags);
  return {
    id: PLAYER_BATTLE_ID,
    source: 'player',
    sourceId: PLAYER_BATTLE_ID,
    availability: 'available',
    knownArts: [...new Set([...playerKnownBattleArts(state, flags), arts.martial.name])],
    unlockedSlots: playerBattleSlots(flags),
    unit: {
      name: `${player.forename} ${player.surname}`.trim(),
      realm: player.realm,
      primarySchool: arts.martial.school,
      image: getPlayerEntityImage(
        player.sex,
        player.imageIndex,
        player.customImagePath,
        player.customImages,
        player.imageId,
      ),
      arts,
    },
  };
}
