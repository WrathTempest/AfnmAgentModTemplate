import { Typography } from '@mui/material';
import { Favorite } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import { setDualCultivationCooldown } from '../../../store/slices/charactersSlice';
import { startEvent } from '../../../store/slices/event/eventSlice';
import {
  Character,
  CharacterState,
  CharacterRelationshipDefinition,
} from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';

export const addDualCultivationInteraction = (
  data: CharacterState,
  relDef: CharacterRelationshipDefinition,
  interactions: CharacterInteraction[],
  selected: Character | undefined,
  location: string,
  player: PlayerEntity,
  dispatch: AppDispatch,
  playSfx: (sound: SoundEffectName) => void,
) => {
  if (!selected) {
    return;
  }

  let dualCultivationInteraction = relDef.dualCultivation;
  if (dualCultivationInteraction) {
    const cooldown = data.dualCultivationCooldown ?? 0;

    if (cooldown > 0) {
      interactions.push({
        name: t('Dual Cultivate'),
        icon: Favorite,
        onClick: () => {},
        disabled: true,
        tooltip: (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '120%',
              }}
            >
              {t('Available in {cooldown} months', { cooldown: cooldown })}
            </Typography>
          </GameTooltipBox>
        ),
        notify: false,
      });
    } else {
      interactions.push({
        name: t('Dual Cultivate'),
        icon: Favorite,
        onClick: () => {
          const started = dispatch(
            startEvent({
              player,
              gameEvent: {
                location: location,
                steps: [
                  ...dualCultivationInteraction.intro,
                  {
                    kind: 'dualCultivation',
                    character: selected.name,
                    traits: dualCultivationInteraction.traits,
                    success: dualCultivationInteraction.success,
                    failure: dualCultivationInteraction.failure,
                  },
                ],
              },
            }),
          );
          if (!started) {
            return;
          }
          dispatch(setDualCultivationCooldown({ character: selected.name, cooldown: 3 }));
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
              {t('Dual cultivate with {characterName} and gain qi', {
                characterName: selected.name,
              })}
            </Typography>
          </GameTooltipBox>
        ),
        notify: false,
      });
    }
  }
};
