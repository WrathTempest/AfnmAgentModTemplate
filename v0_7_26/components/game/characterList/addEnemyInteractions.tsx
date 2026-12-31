import { Typography } from '@mui/material';
import { SportsMartialArts } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import { setBreakthroughEncounterDone } from '../../../store/slices/charactersSlice';
import { startEvent } from '../../../store/slices/event/eventSlice';
import { Character, CharacterState, EnemyCharacterDefinition } from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { evalExp } from '../../../util/evalExpNoFloor';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';

export const addEnemyInteractions = (
  def: EnemyCharacterDefinition,
  data: CharacterState,
  interactions: CharacterInteraction[],
  selected: Character | undefined,
  location: string,
  flags: Record<string, number>,
  player: PlayerEntity,
  dispatch: AppDispatch,
  playSfx: (sound: SoundEffectName) => void,
) => {
  if (!selected) {
    return;
  }

  const attackInteraction = def.attackEvent.findLast(
    (e) => evalExp(e.condition, flags) && (!e.locations || e.locations.includes(location)),
  );

  if (attackInteraction && !data.beaten) {
    interactions.push({
      name: t('Attack'),
      icon: SportsMartialArts,
      onClick: () => {
        if (
          !data.doneBreakthroughEncounter &&
          def.breakthroughEncounter &&
          (!def.breakthroughEncounter.locations ||
            def.breakthroughEncounter.locations.includes(location)) &&
          Boolean(evalExp(def.breakthroughEncounter.condition, flags))
        ) {
          const started = dispatch(
            startEvent({
              player,
              gameEvent: {
                location: location,
                steps: def.breakthroughEncounter.event,
              },
            }),
          );
          if (started) {
            dispatch(setBreakthroughEncounterDone(selected.name));
          }
          return;
        } else {
          const started = dispatch(
            startEvent({
              player,
              gameEvent: {
                location: location,
                steps: attackInteraction.event,
              },
            }),
          );
          if (!started) {
            return;
          }
        }

        playSfx('ChangeTab');
      },
      disabled: player.injured === true || player.stances.length === 0,
      tooltip: (
        <GameTooltipBox>
          <Typography sx={{
            fontSize: "120%"
          }}>
            {t('Attack {characterName} {status}', {
              characterName: selected.displayName ?? selected.name,
              status: player.injured
                ? '(Too Injured)'
                : player.stances.length === 0
                  ? '(No stances)'
                  : '',
            })}
          </Typography>
        </GameTooltipBox>
      ),
      notify: false,
    });
  }
};
