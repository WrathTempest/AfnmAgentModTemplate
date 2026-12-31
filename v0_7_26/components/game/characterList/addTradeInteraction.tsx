import { Autorenew } from '@mui/icons-material';
import type { AppDispatch } from '../../../store';
import {
  Character,
  CharacterState,
  ChoiceStepChoice,
  CompanionCharacterDefinition,
  EventStep,
  NeutralCharacterDefinition,
  PlayerEntity,
  SoundEffectName,
} from '../../../types';
import { getTradeInteraction } from '../../../util/getTradeInteraction';
import { CharacterInteraction } from './types';
import { startEvent } from '../../../store/slices/event/eventSlice';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { Typography } from '@mui/material';
import { evalExp } from '../../../util/evalExpNoFloor';
import { t } from '../../../util/translation';
import Prando from 'prando';
import { getFullItem } from '../../../util/getFullItem';

export const addTradeInteraction = (
  def: NeutralCharacterDefinition | CompanionCharacterDefinition,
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

  let tradeInteraction = getTradeInteraction(def, location, flags);

  if (!tradeInteraction) {
    return;
  }
  const trade = tradeInteraction;
  let requestedItems = trade.requestItems;
  let availableItems = trade.availableItems;

  const rng = new Prando(selected.name + ':' + (flags['month'] ?? 0));

  const requestedItemPool = requestedItems.filter((e) => {
    const actualItem = getFullItem(e.item);
    if (actualItem?.kind === 'trophy') {
      return false;
    }
    return true;
  });
  const availableItemPool = availableItems.filter((e) => {
    const actualItem = getFullItem(e.item);
    if (actualItem?.kind === 'trophy') {
      return false;
    }
    return true;
  });

  if (requestedItemPool.length === 0) {
    return;
  }

  const availableTradeItems: Record<string, number> = {};

  const requestedItem = requestedItemPool[rng.nextInt(0, requestedItemPool.length - 1)];

  let tradeCompletionSteps: EventStep[];

  if (availableItemPool.length === 0) {
    tradeCompletionSteps = [
      {
        kind: 'removeItem',
        item: { name: requestedItem.item.name },
        amount: '' + requestedItem.amount,
      },
      ...trade.acceptSteps,
      {
        kind: 'setTradeCooldown',
        character: selected.name,
        cooldown: trade.cooldown,
      },
      {
        kind: 'exit',
      },
    ];
  } else {
    let itemChoices: ChoiceStepChoice[] = [];

    for (let i = 0; i < 3; i++) {
      const selectedItem = availableItemPool[rng.nextInt(0, availableItemPool.length - 1)];
      availableTradeItems[selectedItem.item.name] =
        (availableTradeItems[selectedItem.item.name] ?? 0) + (selectedItem.amount ?? 1);
    }

    Object.keys(availableTradeItems).forEach((key) => {
      itemChoices.push({
        text: t('Receive <num>{count}</num> <itm>{item}</itm>', {
          count: availableTradeItems[key],
          item: key,
        }),
        children: [
          {
            kind: 'removeItem',
            item: { name: requestedItem.item.name },
            amount: '' + requestedItem.amount,
          },
          {
            kind: 'addItem',
            item: { name: key },
            amount: '' + availableTradeItems[key],
          },
          {
            kind: 'setTradeCooldown',
            character: selected.name,
            cooldown: trade.cooldown,
          },
        ],
      } as ChoiceStepChoice);
    });

    itemChoices.push({
      text: t(`Apologise and decline`),
      children: [
        ...trade.declineSteps,
        {
          kind: 'exit',
        },
      ],
    } as ChoiceStepChoice);

    tradeCompletionSteps = [
      {
        kind: 'choice',
        choices: itemChoices,
      },
      ...trade.acceptSteps,
    ];
  }

  const onCooldown = data.tradeCooldown > 0;

  interactions.push({
    name: t('Exchange'),
    icon: Autorenew,
    onClick: () => {
      const started = dispatch(
        startEvent({
          player,
          gameEvent: {
            location: location,
            steps: [
              ...trade.introSteps,
              {
                kind: 'speech',
                character: selected.name,
                text: t(
                  '"Would you be willing to trade me [[{amount} | 1 : a | some]] <itm>{item}</itm>?"',
                  { amount: requestedItem.amount, item: requestedItem.item.name },
                ),
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: t('Apologise and decline'),
                    children: [...trade.declineSteps],
                  },
                  {
                    text:
                      availableItemPool.length === 0 ? t('Offer item') : t('View trade options'),
                    condition: {
                      kind: 'item',
                      item: { name: requestedItem.item.name },
                      amount: requestedItem.amount,
                    },
                    children: tradeCompletionSteps,
                  },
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
    disabled: onCooldown,
    tooltip: (
      <GameTooltipBox>
        <Typography
          sx={{
            fontSize: '120%',
          }}
        >
          {t('Trade items with {characterName} {status}', {
            characterName: selected.displayName ?? selected.name,
            status: onCooldown
              ? t(`(Available in {count} {unit})`, {
                  count: data.tradeCooldown,
                  unit: data.tradeCooldown > 1 ? t('months') : t('month'),
                })
              : '',
          })}
        </Typography>
      </GameTooltipBox>
    ),
    notify: trade.notifyCondition ? Boolean(evalExp(trade.notifyCondition, flags)) : false,
  });
};
