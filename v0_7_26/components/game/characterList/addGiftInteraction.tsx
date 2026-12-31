import { Typography } from '@mui/material';
import { CardGiftcard } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import { startEvent } from '../../../store/slices/event/eventSlice';
import type { EventChoiceCondition, MarkGiftedStep, RemoveItemStep } from '../../../types/event';
import { Character, CharacterState, CompanionCharacterDefinition } from '../../../types/character';
import { PlayerEntity } from '../../../types/entity';
import { evalExp } from '../../../util/evalExpNoFloor';
import { getGiftInteraction } from '../../../util/getGiftInteraction';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { t } from '../../../util/translation';
import { InventoryItemState } from '../../../types/reduxState';

import { CharacterInteraction } from './types';
import { SoundEffectName } from '../../../types/audio';

export const addGiftInteraction = (
  def: CompanionCharacterDefinition,
  data: CharacterState,
  interactions: CharacterInteraction[],
  selected: Character | undefined,
  location: string,
  flags: Record<string, number>,
  player: PlayerEntity,
  inventoryItems: InventoryItemState[],
  dispatch: AppDispatch,
  playSfx: (sound: SoundEffectName) => void,
) => {
  if (!selected) {
    return;
  }

  let giftInteraction = getGiftInteraction(def, data, location, flags);

  if (giftInteraction) {
    const gift = giftInteraction!;
    const improvedNames = gift.improvedItem
      ? [gift.improvedItem, ...(gift.improvedItems ?? [])]
      : (gift.improvedItems ?? []);
    const veryImprovedNames = gift.veryImprovedItem
      ? [gift.veryImprovedItem, ...(gift.veryImprovedItems ?? [])]
      : (gift.veryImprovedItems ?? []);
    const improvedItemToGift = improvedNames.find(
      (it) => (inventoryItems.find((i) => i.name === it)?.stacks ?? 0) >= 1,
    );
    const veryImprovedItemToGift = veryImprovedNames.find(
      (it) => (inventoryItems.find((i) => i.name === it)?.stacks ?? 0) >= 1,
    );
    const hasImproved = improvedItemToGift !== undefined;
    const hasVeryImproved = veryImprovedItemToGift !== undefined;
    interactions.push({
      name: t('Gift'),
      icon: CardGiftcard,
      onClick: () => {
        const started = dispatch(
          startEvent({
            player,
            gameEvent: {
              location: location,
              steps: [
                ...gift.introSteps,
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Apologise and decline',
                      children: [...gift.declineSteps],
                    },
                    {
                      text: t('Gift [[{amount} | 1 : item | items]]', { amount: gift.amount }),
                      condition: {
                        kind: 'item',
                        item: { name: gift.item },
                        amount: gift.amount,
                      },
                      children: [
                        {
                          kind: 'removeItem',
                          item: { name: gift.item },
                          amount: '' + gift.amount,
                        },
                        {
                          kind: 'markGifted',
                          character: selected.name,
                          key: gift.key,
                        },
                        ...gift.acceptSteps,
                      ],
                    },
                    ...(hasImproved && improvedItemToGift && gift.improvedAcceptSteps
                      ? [
                          {
                            text: t('Gift [[{amount} | 1 : item | items]]', {
                              amount: gift.amount,
                            }),
                            condition: {
                              kind: 'item',
                              item: { name: improvedItemToGift },
                              amount: gift.amount,
                            } satisfies EventChoiceCondition,
                            children: [
                              {
                                kind: 'removeItem',
                                item: { name: improvedItemToGift },
                                amount: '' + gift.amount,
                              } satisfies RemoveItemStep,
                              {
                                kind: 'markGifted',
                                character: selected.name,
                                key: gift.key,
                              } satisfies MarkGiftedStep,
                              ...gift.improvedAcceptSteps,
                            ],
                          },
                        ]
                      : []),
                    ...(hasVeryImproved && veryImprovedItemToGift && gift.veryImprovedAcceptSteps
                      ? [
                          {
                            text: t('Gift [[{amount} | 1 : item | items]]', {
                              amount: gift.amount,
                            }),
                            condition: {
                              kind: 'item',
                              item: { name: veryImprovedItemToGift },
                              amount: gift.amount,
                            } satisfies EventChoiceCondition,
                            children: [
                              {
                                kind: 'removeItem',
                                item: { name: veryImprovedItemToGift },
                                amount: '' + gift.amount,
                              } satisfies RemoveItemStep,
                              {
                                kind: 'markGifted',
                                character: selected.name,
                                key: gift.key,
                              } satisfies MarkGiftedStep,
                              ...gift.veryImprovedAcceptSteps,
                            ],
                          },
                        ]
                      : []),
                  ],
                },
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
          <Typography sx={{
            fontSize: "120%"
          }}>
            {t('Gift items to {name}', { name: selected.displayName ?? selected.name })}
          </Typography>
        </GameTooltipBox>
      ),
      notify: giftInteraction.notifyCondition
        ? Boolean(evalExp(giftInteraction.notifyCondition, flags))
        : false,
    });
  } else {
    interactions.push({
      name: t('Gift'),
      icon: CardGiftcard,
      onClick: () => {},
      disabled: true,
      tooltip: (
        <GameTooltipBox>
          <Typography sx={{
            fontSize: "120%"
          }}>
            {t('No available gifts to give to {characterName}', {
              characterName: selected.displayName ?? selected.name,
            })}
          </Typography>
        </GameTooltipBox>
      ),
      notify: false,
    });
  }
};
