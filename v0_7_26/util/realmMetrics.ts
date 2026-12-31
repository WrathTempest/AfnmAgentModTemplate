import type { NewGameState, RootState, RealmJourney } from '../types/reduxState';
import { realms } from '../types/realm';
import type { SectCalendarStamp } from '../types/sect';

export const realmCalendarDay = ({ year, month, day }: SectCalendarStamp): number =>
  (year * 12 + month - 1) * 30 + day - 1;

const escapeKey = (value: string) =>
  value.replaceAll('%', '%25').replaceAll('/', '%2F').replaceAll('@', '%40');
const unescapeKey = (value: string) =>
  value.replaceAll('%40', '@').replaceAll('%2F', '/').replaceAll('%25', '%');

export function realmCharacterKey(
  character: Pick<NewGameState, 'forename' | 'surname' | 'createdAt'>,
  fallbackName: string,
  saveName?: string,
): string | undefined {
  // createdAt also identifies the character's backups. Save-slot names can change.
  const name =
    [character.forename, character.surname].filter(Boolean).join(' ').trim() || fallbackName;
  if (Number.isSafeInteger(character.createdAt) && character.createdAt > 0) {
    return `${escapeKey(name)}@${character.createdAt}`;
  }
  if (saveName) return `${escapeKey(name)}@slot-${escapeKey(saveName)}`;
  return undefined;
}

export function formatRealmMetricCharacter(key: string): string {
  const [name, id] = key.split('@');
  if (!id) return unescapeKey(name);
  const label = id.startsWith('slot-')
    ? unescapeKey(id.slice(5))
    : new Date(Number(id)).toLocaleString();
  return `${unescapeKey(name)} (${label})`;
}

/** Recover an exact entry stamp only when the save actually contains one. */
export function restoreRealmJourney(state: RootState, saveName?: string): RealmJourney | undefined {
  const { newGame, player, calendar, sect } = state;
  if (!newGame.characterCreated) return undefined;
  const realm = player.player.realm;
  const saved = newGame.realmJourney;
  if (saved?.realm === realm) return saved;
  const characterKey =
    saved?.characterKey ??
    realmCharacterKey(
      newGame,
      [player.player.forename, player.player.surname].filter(Boolean).join(' '),
      saveName,
    );
  if (!characterKey) return undefined;
  // Only the bounded recent section is resident in memory. Historical archives
  // can live in separate files and should never be inflated on the game thread.
  const entry = sect.populationEvents.findLast(
    (event) =>
      event.kind === 'realmAdvanced' &&
      event.discipleId === 'player' &&
      event.toRealm === realm &&
      event.fromRealm !== undefined &&
      realms.indexOf(event.fromRealm) + 1 === realms.indexOf(realm),
  );
  const enteredOn = entry && realmCalendarDay(entry.at);
  return {
    characterKey,
    realm,
    enteredOn:
      enteredOn !== undefined && enteredOn <= realmCalendarDay(calendar) ? enteredOn : undefined,
  };
}
