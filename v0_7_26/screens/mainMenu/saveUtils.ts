import { locationMap } from '../../data/locations/locations';
import { ScreenType } from '../../types';
import type { Save } from '../../types/mod';
import { t } from '../../util/translation';

export interface MainMenuScreenProps {
  setSave: (name: string) => void;
}

export const renderMillis = (ms: number): string => {
  const minutes = Math.floor((ms / 1000 / 60) % 60);
  const hours = Math.floor(ms / 1000 / 3600);

  if (hours > 0) {
    return t('{hours} {hourStr} {minutes} {minStr}', {
      hours: hours,
      hourStr: hours > 1 ? t('hours') : t('hour'),
      minutes: minutes,
      minStr: minutes > 1 ? t('minutes') : t('minute'),
    });
  } else {
    return t('{minutes} {minStr}', {
      minutes: minutes,
      minStr: minutes > 1 ? t('minutes') : t('minute'),
    });
  }
};

const screenLabels: Record<ScreenType, string> = {
  combat: t('Combat', undefined, 'screenLabel'),
  crafting: t('Crafting', undefined, 'screenLabel'),
  auction: t('Auction', undefined, 'screenLabel'),
  tournament: t('Tournament', undefined, 'screenLabel'),
  dualCultivation: t('Dual Cultivation', undefined, 'screenLabel'),
  stoneCutting: t('Stone Cutting', undefined, 'screenLabel'),
  formationPuzzle: t('Formation Puzzle', undefined, 'screenLabel'),
  event: t('Event', undefined, 'screenLabel'),
  guild: t('Guild', undefined, 'screenLabel'),
  mysticalRegion: t('Mystical Region', undefined, 'screenLabel'),
  recipe: t('Recipe', undefined, 'screenLabel'),
  mission: t('Mission', undefined, 'screenLabel'),
  manual: t('Manual', undefined, 'screenLabel'),
  cultivation: t('Cultivation', undefined, 'screenLabel'),
  sectRegistry: t('Sect Registry', undefined, 'screenLabel'),
  battles: t('Battles', undefined, 'screenLabel'),
  map: t('Map', undefined, 'screenLabel'),
  healer: t('Healer', undefined, 'screenLabel'),
  market: t('Market', undefined, 'screenLabel'),
  favour: t('Favour', undefined, 'screenLabel'),
  vault: t('Treasure Vault', undefined, 'screenLabel'),
  herbField: t('Herb Field', undefined, 'screenLabel'),
  mine: t('Mine', undefined, 'screenLabel'),
  recipeLibrary: t('Recipe Library', undefined, 'screenLabel'),
  requestBoard: t('Request Board', undefined, 'screenLabel'),
  compendium: t('Compendium', undefined, 'screenLabel'),
  library: t('Library', undefined, 'screenLabel'),
  altar: t('Altar', undefined, 'screenLabel'),
  research: t('Research', undefined, 'screenLabel'),
  reforge: t('Reforge', undefined, 'screenLabel'),
  pillarGrid: t('Pillar Grid', undefined, 'screenLabel'),
  fallenStar: t('Fallen Star', undefined, 'screenLabel'),
  trainingGround: t('Training Ground', undefined, 'screenLabel'),
  discipleGuidance: t('Disciple Guidance', undefined, 'screenLabel'),
  tenThousandFlames: 'Ten Thousand Flames',
  lifeScreen: t('Life', undefined, 'screenLabel'),
  worldShaping: t('World Shaping', undefined, 'screenLabel'),
  challengeBoard: t('Challenge Board', undefined, 'screenLabel'),
  rumours: t('Rumours', undefined, 'screenLabel'),
  location: '',
  expedition: t('Expedition', undefined, 'screenLabel'),
  soulShardDelve: t('Soul Shard Delve', undefined, 'screenLabel'),
  enchantmentShop: t('Enchantment Shop', undefined, 'screenLabel'),
  newgame: t('New Game', undefined, 'screenLabel'),
  house: '',
};

export const getScreenDisplayName = (
  screen: ScreenType,
  locationKey?: string,
): string | undefined => {
  if (screen === 'location') return undefined;
  if (screen === 'house' && locationKey) {
    const locData = locationMap[locationKey];
    const houseBuilding = locData?.buildings?.find((b) => b.kind === 'house');
    if (houseBuilding && houseBuilding.kind === 'house') {
      return t(houseBuilding.houseDef.name);
    }
  }
  const screenKey = screenLabels[screen];
  if (!screenKey) return screen;
  return t(screenKey, undefined, 'screenLabel');
};

// Derive forename/surname from a save, splitting playerName when not stored explicitly.
export const deriveForenameSurname = (save: Save): { forename: string; surname?: string } => {
  let forename = save.forename;
  let surname = save.surname;
  if (!forename) {
    // playerName is "forename surname", split it
    const parts = save.playerName.split(' ');
    forename = parts[0];
    if (!surname && parts.length >= 2) {
      surname = parts.slice(1).join(' ');
    }
  }
  return { forename, surname };
};

// Derive the on-disk backup folder name for a save (forename_surname_createdAt).
export const getSaveBackupFolderName = (save: Save): string => {
  const { forename, surname } = deriveForenameSurname(save);
  return forename + (surname ? '_' + surname : '') + '_' + save.createdAt;
};
