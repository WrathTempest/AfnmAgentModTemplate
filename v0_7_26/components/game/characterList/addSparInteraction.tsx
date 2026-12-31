import { Typography } from '@mui/material';
import { SportsMartialArts } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import { setSparCooldown } from '../../../store/slices/charactersSlice';
import { startEvent } from '../../../store/slices/event/eventSlice';
import {
  Character,
  CharacterState,
  NeutralCharacterDefinition,
  CompanionCharacterDefinition,
} from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { LearnNpcStancesStep } from '../../../types/event';
import { evalExp } from '../../../util/evalExpNoFloor';
import { getRealmQi } from '../../../util/getMaxQi';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';

interface SparInteractionOptions {
  learnStances?: boolean;
  setCooldown?: (cooldown: number) => void;
}

export const addSparInteraction = (
  def: NeutralCharacterDefinition | CompanionCharacterDefinition,
  data: CharacterState,
  interactions: CharacterInteraction[],
  selected: Character | undefined,
  location: string,
  flags: Record<string, number>,
  player: PlayerEntity,
  dispatch: AppDispatch,
  playSfx: (sound: SoundEffectName) => void,
  options: SparInteractionOptions = {},
) => {
  if (!selected) {
    return;
  }

  const sparInteraction = def.sparInteraction?.findLast(
    (e) => evalExp(e.condition, flags) && (!e.locations || e.locations.includes(location)),
  );

  if (sparInteraction) {
    const onCooldown = data.sparCooldown > 0;

    // Prepare the learn NPC stances step
    const learnStancesStep: LearnNpcStancesStep = {
      kind: 'learnNpcStances',
      characterName: selected.name,
    };

    interactions.push({
      name: t('Spar', {}, 'characterInteraction'),
      icon: SportsMartialArts,
      onClick: () => {
        const qiRate = selected.isGeneric ? 0.03 : 0.15;
        const started = dispatch(
          startEvent({
            player,
            gameEvent: {
              location: location,
              steps: [
                ...sparInteraction.introSteps,
                {
                  kind: 'fightCharacter',
                  character: selected.name,
                  isSpar: true, // marks fight as a spar: HP/injury are restored after combat, but items/droplets are consumed
                  victory: [
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getRealmQi(def.realm, def.realmProgress) * qiRate),
                    },
                    ...sparInteraction.victorySteps,
                    ...(options.learnStances === false ? [] : [learnStancesStep]),
                  ],
                  defeat: [
                    ...sparInteraction.defeatSteps,
                    ...(options.learnStances === false ? [] : [learnStancesStep]),
                  ],
                },
              ],
            },
          }),
        );
        if (!started) {
          return;
        }
        if (options.setCooldown) {
          options.setCooldown(sparInteraction.cooldown);
        } else {
          dispatch(
            setSparCooldown({ character: selected.name, cooldown: sparInteraction.cooldown }),
          );
        }
        playSfx('ChangeTab');
      },
      disabled: onCooldown || player.injured === true || player.stances.length === 0,
      tooltip: (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('Spar with {characterName} {status}', {
              characterName: selected.displayName ?? selected.name,
              status: onCooldown
                ? t(`(Available in {count} {unit})`, {
                    count: data.sparCooldown,
                    unit: data.sparCooldown > 1 ? t('months') : t('month'),
                  })
                : player.injured
                  ? t('(Too Injured)')
                  : player.stances.length === 0
                    ? t('(No stances)')
                    : '',
            })}
          </Typography>
        </GameTooltipBox>
      ),
      notify: sparInteraction.notifyCondition
        ? Boolean(evalExp(sparInteraction.notifyCondition, flags))
        : false,
    });
  }
};
