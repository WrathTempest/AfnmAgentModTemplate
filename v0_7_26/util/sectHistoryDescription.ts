import Prando from 'prando';
import { sectBreakthroughDeaths } from '../data/sect/sectBreakthroughDeaths';
import { forgelordName, needleFairyName } from '../data/characters/characterNames';
import { sectHistoryDeathCauses, sectHistoryText } from '../data/sect/sectHistoryText';
import type { PlayerEntity } from '../types/entity';
import { realms, realmToName, realmToTier, type Realm, type RealmProgress } from '../types/realm';
import type { SectRank } from '../types/sect';
import type { Translatable, TranslatableString } from '../types/translatable';
import type { SectHistoryEntry } from './sectHistory';
import { substituteTextVariables } from './substituteTextVariables';
import { t, tr } from './translation';

const rankNames: Record<SectRank, Translatable> = {
  outerDisciple: tr('Outer Disciple', {}, 'sectRank'),
  innerDisciple: tr('Inner Disciple', {}, 'sectRank'),
  coreDisciple: tr('Core Disciple', {}, 'sectRank'),
  elder: tr('Elder', {}, 'sectRank'),
};

export const formatSectHistoryRealm = (realm: Realm, progress?: RealmProgress): string =>
  progress
    ? t('{realm} ({tier}) {progress}', {
        realm: realmToName[realm],
        tier: realmToTier[realm],
        progress,
      })
    : t('{realm} ({tier})', { realm: realmToName[realm], tier: realmToTier[realm] });

/** Stable per event, including after save reloads; never consumes simulation randomness. */
const choose = (entry: SectHistoryEntry, pool: readonly TranslatableString[], salt = '') =>
  pool[new Prando(`sect-history:${entry.id}:${salt}`).nextInt(0, pool.length - 1)];

export const describeSectHistory = (
  entry: SectHistoryEntry,
  player?: PlayerEntity,
  flags?: Record<string, number>,
): string => {
  const applyGender = (text: string): string =>
    player && flags ? substituteTextVariables(text, player, flags) : text;

  const name = entry.memberName;
  const missingIncident =
    entry.deathCause === 'breakthrough' &&
    entry.fromRealm === 'coreFormation' &&
    entry.coreCompressions !== undefined &&
    entry.coreCompressions < 9
      ? 'compression'
      : entry.deathCause === 'mysterious'
        ? 'duty'
        : (entry.deathCause ?? 'yinyingMine');
  switch (entry.kind) {
    case 'joined':
      return applyGender(
        t(
          '{name} joined the Nine Mountain Sect after Tidao Feng brought them to the mountains.',
          { name },
        ),
      );
    case 'inducted':
      return applyGender(t(choose(entry, sectHistoryText.inducted), { name }));
    case 'misc':
      return applyGender(t(choose(entry, sectHistoryText.misc)));
    case 'rankAdvanced': {
      if (entry.toRank === 'elder') {
        return applyGender(
          t('{name} received an elder appointment and joined the sect council.', { name }),
        );
      }
      if (entry.toRank === 'outerDisciple') {
        return applyGender(t('{name} entered the sect as an Outer Disciple.', { name }));
      }
      if (!entry.toRank) {
        return applyGender(
          t('{name} earned promotion through the promotion tournament.', { name }),
        );
      }
      const placements: Readonly<Record<number, Translatable>> = {
        1: tr('in first place'),
        2: tr('in second place'),
        3: tr('in third place'),
        4: tr('in fourth place'),
        5: tr('in fifth place'),
        6: tr('in sixth place'),
        7: tr('in seventh place'),
        8: tr('in eighth place'),
      };
      const standing =
        entry.tournamentPlacement !== undefined ? placements[entry.tournamentPlacement] : undefined;
      return applyGender(
        t(choose(entry, sectHistoryText.rankAdvanced), {
          name,
          rank: rankNames[entry.toRank],
          tournament:
            entry.toRank === 'innerDisciple'
              ? tr('Outer Disciple promotion tournament')
              : tr('Core Disciple promotion tournament'),
          standing:
            standing ??
            (entry.toRank === 'innerDisciple' ? tr('in the top eight') : tr('in the top three')),
        }),
      );
    }
    case 'realmAdvanced':
      if (!entry.fromRealm || !entry.toRealm) {
        return applyGender(
          t('{name} advanced their cultivation after sustained training.', { name }),
        );
      }
      return applyGender(
        t(choose(entry, sectHistoryText.realmAdvanced), {
          name,
          from: formatSectHistoryRealm(entry.fromRealm, entry.fromRealmProgress),
          to: formatSectHistoryRealm(entry.toRealm, entry.toRealmProgress),
        }),
      );
    case 'altarCompressed':
      return applyGender(
        t(choose(entry, sectHistoryText.altarCompressed), {
          name,
          count: entry.coreCompressions ?? 1,
        }),
      );
    case 'breakthroughFailed':
      return applyGender(
        t(choose(entry, sectHistoryText.breakthroughFailed), {
          name,
          attempt:
            entry.fromRealm === 'coreFormation' &&
            entry.coreCompressions !== undefined &&
            entry.coreCompressions < 9
              ? tr('core compression at a Compression Altar')
              : entry.fromRealm
                ? tr('breakthrough beyond {realm}', {
                    realm: formatSectHistoryRealm(entry.fromRealm),
                  })
                : tr('cultivation advancement'),
        }),
      );
    case 'died':
      // These dates record discoveries made during play, not the elders' earlier deaths.
      if (entry.memberId === `character:${forgelordName}`) {
        return applyGender(
          t(
            "The investigation of the Wasteland Workshop confirmed the Forgelord's death during his attempt to force a breakthrough.",
          ),
        );
      }
      if (entry.memberId === `character:${needleFairyName}`) {
        return applyGender(
          t(
            "The soul shard in Needle Fairy's workshop confirmed that her breakthrough had ended in her death.",
          ),
        );
      }
      if (entry.deathCause === 'breakthrough') {
        const compression =
          entry.fromRealm === 'coreFormation' &&
          entry.coreCompressions !== undefined &&
          entry.coreCompressions < 9;
        // Older core records without a compression count cannot identify the attempted step.
        const canInferTarget =
          entry.fromRealm &&
          (entry.fromRealm !== 'coreFormation' || entry.coreCompressions !== undefined);
        const target =
          entry.toRealm ??
          (canInferTarget && entry.fromRealm
            ? realms[realms.indexOf(entry.fromRealm) + 1]
            : undefined);
        const pool = !compression && target ? sectBreakthroughDeaths[target] : undefined;
        if (pool) return applyGender(t(choose(entry, pool, 'breakthrough'), { name }));
      }
      return entry.deathCause
        ? applyGender(
            t(choose(entry, sectHistoryText.died), {
              name,
              cause: choose(
                entry,
                sectHistoryDeathCauses[
                  entry.deathCause === 'breakthrough' &&
                  entry.fromRealm === 'coreFormation' &&
                  entry.coreCompressions !== undefined &&
                  entry.coreCompressions < 9
                    ? 'compression'
                    : entry.deathCause
                ],
                'cause',
              ),
            }),
          )
        : applyGender(t("The sect recorded {name}'s death.", { name }));
    case 'lost':
      return applyGender(t(choose(entry, sectHistoryText.lost[missingIncident]), { name }));
    case 'absent':
      return applyGender(
        t(choose(entry, sectHistoryText.absent), {
          name,
          reason:
            entry.memberId === `character:${needleFairyName}`
              ? tr(
                  'Needle Fairy has disappeared from Second Mountain, where her creations are running wild.',
                )
              : tr('The sect is awaiting word before assigning further work.'),
        }),
      );
    case 'departed':
      return applyGender(
        t(choose(entry, sectHistoryText.departed), {
          name,
          reason: tr('Their responsibilities must now be assigned to other members.'),
        }),
      );
    case 'returned':
      if (entry.presumedDeathRescinded) {
        return applyGender(
          t(choose(entry, sectHistoryText.presumedDeathReturn[missingIncident]), { name }),
        );
      }
      return applyGender(t(choose(entry, sectHistoryText.returned), { name }));
  }
};
