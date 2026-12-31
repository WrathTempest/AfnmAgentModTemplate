// Utility functions for creating and validating checksums for fighter data
import { PlayerEntity } from '../types';
import { CharactersState } from '../types/reduxState';
import { BreakthroughState } from '../types/breakthrough';
import { resetPlayerHp } from './resetPlayerHp';

// Simple hash function for browser environment
// This implements a simple but effective hash algorithm (djb2)
function hashString(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }

  // Convert to hex string and ensure it's positive
  return (hash >>> 0).toString(16);
}

// Create a checksum from player data to prevent cheating
export const generateFighterChecksum = (player: PlayerEntity): string => {
  // Convert player to JSON string and hash
  // Strip out any properties that might change but aren't relevant to fighting
  const relevantData = {
    forename: player.forename,
    surname: player.surname,
    realm: player.realm,
    realmProgress: player.realmProgress,
    knownTechniques: player.knownTechniques,
    stances: player.stances,
    physicalStats: player.physicalStats,
    socialStats: player.socialStats,
    affinities: player.affinities,
    clothing: player.clothing,
    talismans: player.talismans,
    artefacts: player.artefacts,
    sex: player.sex,
    imageId: player.imageId,
    imageIndex: player.imageIndex,
    autoUseSlots: player.currentAutoUseLoadout?.slots,
  };

  const dataString = JSON.stringify(relevantData);
  return hashString(dataString);
};

// Verify a fighter's checksum to prevent tampering
export const verifyFighterChecksum = (player: PlayerEntity, checksum: string): boolean => {
  const calculatedChecksum = generateFighterChecksum(player);
  return calculatedChecksum === checksum;
};

// Add checksum to player data
export const addChecksumToPlayer = (player: PlayerEntity): PlayerEntity & { _checksum: string } => {
  const checksum = generateFighterChecksum(player);
  return {
    ...player,
    _checksum: checksum,
  };
};

// Interface for exported fighter data
export interface ExportedFighter {
  player: PlayerEntity;
  checksum: string;
  exportDate: string;
}

// Create exported fighter object with checksum
export const createExportedFighter = (player: PlayerEntity): ExportedFighter => {
  const playerExport: PlayerEntity = {
    imageId: player.imageId,
    imageIndex: player.imageIndex,
    realm: player.realm,
    realmProgress: player.realmProgress,
    qi: 0,
    hp: 0,
    sex: player.sex,
    forename: player.forename,
    surname: player.surname,
    physicalStats: player.physicalStats,
    socialStats: player.socialStats,
    affinities: player.affinities,
    reputation: {},
    stances: player.stances,
    knownTechniques: player.knownTechniques,
    clothing: player.clothing,
    talismans: player.talismans,
    artefacts: player.artefacts,
    cauldron: undefined,
    flame: undefined,
    mount: undefined,
    craftingLoadout: [],
    craftingTechniques: [],
    destiny: player.destiny,
    monthBuffs: player.monthBuffs,
    currentAutoUseLoadout: player.currentAutoUseLoadout,
    qiDroplets: player.qiDroplets,
    background: player.background ?? [],
  };
  resetPlayerHp(playerExport, {} as CharactersState, {} as BreakthroughState);

  return {
    player: playerExport,
    checksum: generateFighterChecksum(playerExport),
    exportDate: new Date().toISOString(),
  };
};

// Validate an imported fighter
export const validateImportedFighter = (importedFighter: ExportedFighter): boolean => {
  if (!importedFighter || !importedFighter.player || !importedFighter.checksum) {
    return false;
  }

  return verifyFighterChecksum(importedFighter.player, importedFighter.checksum);
};
