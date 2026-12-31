import { isDevBuild } from './devMode';
import type { LifeFlourishingState } from '../types/breakthrough';
import type { GameScreen } from '../types/GameScreen';
import { realms, type Realm } from '../types/realm';

/** The Soul World shortcut must leave mandatory Life choices accessible. */
export function soulWorldScreen(realm: Realm, life?: LifeFlourishingState): GameScreen | null {
  if (realm === 'pillarCreation') return 'pillarGrid';
  if (realms.indexOf(realm) < realms.indexOf('lifeFlourishing')) return null;
  if (
    realm === 'lifeFlourishing' ||
    !life?.worldAspectId ||
    !life.manifestation ||
    life.pendingFigmentUpgrade
  )
    return 'lifeScreen';
  return 'worldShaping';
}

/** Life Flourishing also exposes the map from the Life screen in development builds. */
export function canOpenWorldShaping(realm: Realm, life?: LifeFlourishingState) {
  return (
    soulWorldScreen(realm, life) === 'worldShaping' ||
    (isDevBuild &&
      realm === 'lifeFlourishing' &&
      !!life?.manifestation &&
      !!life.worldAspectId &&
      !life.pendingFigmentUpgrade)
  );
}
