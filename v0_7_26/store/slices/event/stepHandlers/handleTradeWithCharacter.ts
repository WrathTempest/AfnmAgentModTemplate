import { RootState } from '../../..';
import { TradeWithCharacterStep } from '../../../../types/event';

export const handleTradeWithCharacter = (state: RootState, nextEvent: TradeWithCharacterStep) => {
  state.gameEvent.character = nextEvent.character;
  state.gameEvent.poseOverrides = undefined;
};
