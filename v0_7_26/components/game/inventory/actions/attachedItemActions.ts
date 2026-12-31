import { getEquippedFlames } from '../../../../util/equippedFlames';
import { startEvent } from '../../../../store/slices/event/eventSlice';
import { getFlags } from '../../../../util/getFlags';
import { getGlobalModFlags } from '../../../../util/globalModFlags';
import { evalExp } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';
import { ItemActionHandler } from '../itemAction';

export const handleAttachedItemActions: ItemActionHandler = (context) => {
  const { item, flags, dispatch, usageRestricted, setClicked } = context;
  const actions = item.actions?.filter((action) => !action.condition || evalExp(action.condition, flags)) ?? [];
  if (actions.length === 0) return { groups: [] };
  return {
    groups: [
      {
        id: 'attached-actions',
        buttons: actions.map((action) => ({
          label: t(action.name),
          disabled: usageRestricted,
          onClick: () => {
            dispatch((innerDispatch, getState) => {
              const state = getState();
              if (
                usageRestricted ||
                state.gameEvent.gameEvent ||
                state.auction.auction ||
                state.mysticalRegion.key ||
                state.expedition.name ||
                state.tournament.currentRound !== undefined
              ) {
                return;
              }

              const equipped = [
                state.player.player.clothing,
                state.player.player.cauldron,
                ...getEquippedFlames(state.player.player),
                state.player.player.mount,
                ...state.player.player.artefacts,
                ...state.player.player.talismans,
              ];
              if (
                !state.inventory.items.some((held) => held.name === item.name && held.stacks > 0) &&
                !equipped.some((held) => held?.name === item.name)
              ) {
                return;
              }
              if (
                action.condition &&
                !evalExp(action.condition, getFlags(state, getGlobalModFlags()))
              ) {
                return;
              }
              if (
                innerDispatch(
                  startEvent({
                    player: state.player.player,
                    gameEvent: { location: state.location.current, steps: action.event },
                  }),
                )
              ) {
                setClicked(false);
              }
            });
          },
        })),
      },
    ],
  };
};
