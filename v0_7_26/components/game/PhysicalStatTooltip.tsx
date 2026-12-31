import { BreakthroughSliceState, PhysicalStatistic, PlayerEntity } from '../../types';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { PerStatComponent, StatBoonsComponent } from './StatBoonsTooltip';

interface PhysicalStatTooltipProps {
  stat: PhysicalStatistic;
  breakthrough: BreakthroughSliceState;
  player: PlayerEntity;
}

export const PhysicalStatComponent: React.FC<PhysicalStatTooltipProps> = (props) => {
  const forgingBT = props.breakthrough.bodyForging?.forging?.forgedStats;
  return (
    <>
      <PerStatComponent stat={props.stat} breakthrough={props.breakthrough} player={props.player} />
      {forgingBT && forgingBT[props.stat] && (
        <StatBoonsComponent
          stat={props.stat}
          breakthrough={props.breakthrough}
          player={props.player}
          excludePerStatAuxiliary
        />
      )}
    </>
  );
};

export const PhysicalStatTooltip: React.FC<PhysicalStatTooltipProps> = (props) => {
  const forgingBT = props.breakthrough.bodyForging?.forging?.forgedStats;
  return (
    <GameTooltipBox>
      <PerStatComponent stat={props.stat} breakthrough={props.breakthrough} player={props.player} />
      {forgingBT && forgingBT[props.stat] && (
        <StatBoonsComponent
          stat={props.stat}
          breakthrough={props.breakthrough}
          player={props.player}
          excludePerStatAuxiliary
        />
      )}
    </GameTooltipBox>
  );
};
