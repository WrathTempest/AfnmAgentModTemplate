import { Typography } from '@mui/material';
import { Bolt } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import { startEvent } from '../../../store/slices/event/eventSlice';
import { Character, CharacterState, CompanionCharacterDefinition } from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { evalExp } from '../../../util/evalExpNoFloor';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';

export const addAidBreakthroughInteraction = (
  def: CompanionCharacterDefinition,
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

  let aidBreakthroughInteraction = def.aidBreakthroughInteraction?.findLast(
    (e) => evalExp(e.condition, flags) && (!e.locations || e.locations.includes(location)),
  );

  if (aidBreakthroughInteraction) {
    const cooldown = data.aidBreakthroughCooldown ?? 0;

    if (cooldown > 0) {
      interactions.push({
        name: t('Aid Breakthrough'),
        icon: Bolt,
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
        name: t('Aid Breakthrough'),
        icon: Bolt,
        onClick: () => {
          const started = dispatch(
            startEvent({
              player,
              gameEvent: {
                location: location,
                steps: aidBreakthroughInteraction.steps,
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
              {t('Aid in breakthrough')}
            </Typography>
          </GameTooltipBox>
        ),
        notify: aidBreakthroughInteraction.notifyCondition
          ? Boolean(evalExp(aidBreakthroughInteraction.notifyCondition, flags))
          : false,
      });
    }
  } else {
    interactions.push({
      name: t('Aid Breakthrough'),
      icon: Bolt,
      onClick: () => {},
      disabled: true,
      tooltip: (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('Cannot aid in breakthrough')}
          </Typography>
        </GameTooltipBox>
      ),
      notify: false,
    });
  }
};
