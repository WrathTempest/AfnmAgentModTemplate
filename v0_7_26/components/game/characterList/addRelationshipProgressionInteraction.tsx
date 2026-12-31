import { Typography } from '@mui/material';
import { Handshake, Favorite } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import {
  setCustomCooldown,
  setEncounterCooldown,
  setRelationshipEventSeen,
} from '../../../store/slices/charactersSlice';
import { startEvent } from '../../../store/slices/event/eventSlice';
import {
  Character,
  CharacterState,
  CharacterRelationshipDefinition,
} from '../../../types/character';
import { PlayerEntity, Sex } from '../../../types/entity';
import { evalExp } from '../../../util/evalExpNoFloor';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { asAmount, parseTooltipLine } from '../../tooltip/tooltipUtils';
import { t } from '../../../util/translation';
import { CharactersState } from '../../../types/reduxState';
import { getRelationshipArray } from '../../../util/getRelationshipArray';
import type { Sexuality } from '../../../types/mod';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';

/**
 * Returns true if a romantic progression to an Intimate tier should be shown
 * given the player's sex and chosen sexuality.
 * Both Sex ('male'|'female') and CharacterGender ('male'|'female'|'neutral') share
 * the same string literals for the gendered values.
 */
const isIntimateCompatible = (
  playerSex: Sex,
  characterGender: Character['gender'],
  sexuality: Sexuality,
): boolean => {
  if (sexuality === 'bisexual') return true;
  if (!characterGender || characterGender === 'neutral') return true;
  if (sexuality === 'straight') return playerSex !== characterGender;
  // gay
  return playerSex === characterGender;
};

export const addRelationshipProgressionInteraction = (
  relDef: CharacterRelationshipDefinition,
  data: CharacterState,
  interactions: CharacterInteraction[],
  selected: Character | undefined,
  location: string,
  flags: Record<string, number>,
  player: PlayerEntity,
  dispatch: AppDispatch,
  playSfx: (sound: SoundEffectName) => void,
  charactersState?: CharactersState,
  sexuality?: Sexuality,
) => {
  if (!selected) {
    return;
  }

  const relationshipArray = charactersState
    ? getRelationshipArray(selected, charactersState)
    : (selected.relationship ?? []);

  // A character may have branching paths that are selected via the decision event
  // at the last tier of the base relationship. In that case, show the progression
  // button even for the last tier so the player can make the path decision.
  const hasUnselectedPaths = selected.relationshipPaths !== undefined && !data.relationshipPath;

  if (
    relDef &&
    relationshipArray.length > 0 &&
    data.approval >= relDef.requiredApproval &&
    (relDef !== relationshipArray[relationshipArray.length - 1] || hasUnselectedPaths)
  ) {
    if (!relDef.progressionEvent || relDef.progressionEvent.event.length === 0) {
      return;
    }
    const progressionEvent = relDef.progressionEvent;

    const nextRelDef = relationshipArray[(data.relationshipIndex ?? 0) + 1];
    const nextIcon = nextRelDef?.relationshipCategory === 'Friendly' ? Handshake : Favorite;

    // When the player's sexuality doesn't match this character's gender, use the
    // platonic alternative event (if provided)
    const usePlatonic =
      sexuality !== undefined && !isIntimateCompatible(player.sex, selected.gender, sexuality);

    const event = usePlatonic
      ? (relDef.platonicProgressionEvent ?? relDef.progressionEvent)
      : relDef.progressionEvent;

    const locationOverride = event.locationOverride;

    if (
      relDef.progressionEvent.requirement &&
      !evalExp(relDef.progressionEvent.requirement.condition, flags)
    ) {
      const requirement = relDef.progressionEvent.requirement;
      const progress = requirement.progress
        ? {
            current: Math.min(requirement.progress.current(flags), requirement.progress.target),
            target: requirement.progress.target,
          }
        : undefined;

      const encounterLocations = requirement.encounterLocations;
      const eligibleEncounters = requirement.encounters?.filter(
        (encounter) =>
          !data.encounterCooldowns?.[encounter.id] &&
          Boolean(evalExp(encounter.condition, flags)) &&
          (!encounterLocations ||
            encounter.locations?.some((place) => encounterLocations.includes(place))),
      );
      const availableLocations = [
        ...new Set(
          eligibleEncounters?.flatMap((encounter) =>
            (encounter.locations ?? encounterLocations ?? []).filter(
              (place) => !encounterLocations || encounterLocations.includes(place),
            ),
          ) ?? [],
        ),
      ];
      const encounter = eligibleEncounters?.find(
        (entry) =>
          (!encounterLocations || encounterLocations.includes(location)) &&
          (!entry.locations || entry.locations.includes(location)),
      );
      const cooldown = data.customCooldowns?.[progressionEvent.name] ?? 0;

      interactions.push({
        name: requirement.encounters
          ? t('Spend time with {character}', { character: selected.name })
          : t(progressionEvent.name),
        icon: nextIcon,
        onClick: () => {
          if (!encounter || cooldown > 0) return;
          const started = dispatch(
            startEvent({ player, gameEvent: { location, steps: encounter.event } }),
          );
          if (!started) return;
          dispatch(
            setEncounterCooldown({ character: selected.name, id: encounter.id, cooldown: 999999 }),
          );
          dispatch(
            setCustomCooldown({
              character: selected.name,
              customName: progressionEvent.name,
              cooldown: requirement.encounterCooldown ?? 0,
            }),
          );
          playSfx('ChangeTab');
        },
        disabled: !encounter || cooldown > 0,
        tooltip: (
          <GameTooltipBox>
            <Typography sx={{
              fontSize: "120%"
            }}>{parseTooltipLine(t(requirement.tooltip))}</Typography>
            {requirement.encounters && !encounter && availableLocations.length > 0 && (
              <Typography sx={{
                fontSize: "120%"
              }}>
                {t('Must be in {locationName} to progress.', {
                  locationName: availableLocations.join(' or '),
                })}
              </Typography>
            )}
            {cooldown > 0 && (
              <Typography sx={{
                fontSize: "120%"
              }}>
                {t('Available in {cooldown} {unit}', {
                  cooldown,
                  unit: cooldown === 1 ? t('month') : t('months'),
                })}
              </Typography>
            )}
            {progress && (
              <Typography sx={{
                fontSize: "120%"
              }}>
                {parseTooltipLine(
                  t('{current} / {target}', {
                    current: asAmount(progress.current),
                    target: asAmount(progress.target),
                  }),
                )}
              </Typography>
            )}
          </GameTooltipBox>
        ),
        notify: false,
      });
    } else if (locationOverride && location !== locationOverride) {
      interactions.push({
        name: t(relDef.progressionEvent.name),
        icon: nextIcon,
        onClick: () => {},
        disabled: true,
        tooltip: (
          <GameTooltipBox>
            <Typography sx={{
              fontSize: "120%"
            }}>
              {t('Must be in {locationName} to progress.', {
                locationName: locationOverride,
              })}
            </Typography>
          </GameTooltipBox>
        ),
        notify: !data.seenRelationshipProgressEvent,
      });
    } else {
      interactions.push({
        name: t(relDef.progressionEvent.name),
        icon: nextIcon,
        onClick: () => {
          const started = dispatch(
            startEvent({
              player,
              gameEvent: {
                location: location,
                steps: event.event,
              },
            }),
          );
          if (!started) {
            return;
          }
          dispatch(setRelationshipEventSeen(selected.name));
          playSfx('ChangeTab');
        },
        disabled: false,
        tooltip: (
          <GameTooltipBox>
            <Typography sx={{
              fontSize: "120%"
            }}>{t(relDef.progressionEvent.tooltip)}</Typography>
          </GameTooltipBox>
        ),
        notify: !data.seenRelationshipProgressEvent,
      });
    }
  }
};
