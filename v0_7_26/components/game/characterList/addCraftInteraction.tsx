import { Typography } from '@mui/material';
import { LocalFireDepartment } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import { startEvent } from '../../../store/slices/event/eventSlice';
import {
  Character,
  NeutralCharacterDefinition,
  CompanionCharacterDefinition,
} from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { evalExp } from '../../../util/evalExpNoFloor';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';

export const addCraftInteraction = (
  def: NeutralCharacterDefinition | CompanionCharacterDefinition,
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

  const craftInteraction = def.craftingInteraction?.findLast(
    (e) => evalExp(e.condition, flags) && (!e.locations || e.locations.includes(location)),
  );

  if (craftInteraction) {
    interactions.push({
      name: t('Craft a recipe'),
      icon: LocalFireDepartment,
      onClick: () => {
        const started = dispatch(
          startEvent({
            player,
            gameEvent: {
              location: location,
              steps: [
                ...craftInteraction.introSteps,
                {
                  kind: 'craftWithCharacter',
                  character: selected.name,
                },
                ...craftInteraction.exitSteps,
              ],
            },
          }),
        );
        if (!started) {
          return;
        }
        playSfx('ChangeTab');
      },
      disabled: false,
      tooltip: (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('Craft a recipe with {characterName}', {
              characterName: selected.displayName ?? selected.name,
            })}
          </Typography>
        </GameTooltipBox>
      ),
      notify: false,
    });
  }
};
