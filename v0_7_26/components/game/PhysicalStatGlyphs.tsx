import { SvgIcon, type SvgIconProps } from '@mui/material';
import { useContext } from 'react';
import { ReactReduxContext, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { forgedStats } from '../../data/thresholdEffects/forgedStats';
import { getAwakenedPath } from '../../util/getMeridianEffects';
import type { PhysicalStatistic } from '../../types/stat';

export interface PhysicalStatIconProps extends SvgIconProps {
  pathName?: string;
}

const RenderStatGlyph = ({
  stat,
  pathName,
  ...props
}: PhysicalStatIconProps & { stat: PhysicalStatistic }) => {
  const definition = forgedStats[stat];
  const path =
    pathName === undefined ? definition.base : (definition.paths[pathName] ?? definition.base);
  return (
    <SvgIcon viewBox="0 0 48 48" data-awakening-path={pathName} {...props}>
      <image href={path.icon} width="48" height="48" />
    </SvgIcon>
  );
};

const PlayerStatGlyph = ({
  stat,
  ...props
}: PhysicalStatIconProps & { stat: PhysicalStatistic }) => {
  const pathName = useSelector((state: RootState) => {
    const breakthrough = state.breakthrough;
    if (
      !breakthrough?.greaterMeridianOpening?.open ||
      !breakthrough.bodyForging?.forging?.forgedStats[stat]
    )
      return undefined;
    return getAwakenedPath(breakthrough, stat);
  });
  return <RenderStatGlyph stat={stat} {...props} pathName={pathName} />;
};

const PhysicalStatIcon = (props: PhysicalStatIconProps & { stat: PhysicalStatistic }) => {
  const redux = useContext(ReactReduxContext);
  return redux && props.pathName === undefined ? (
    <PlayerStatGlyph {...props} />
  ) : (
    <RenderStatGlyph {...props} />
  );
};

export const EyesStatIcon = (props: PhysicalStatIconProps) => (
  <PhysicalStatIcon stat="eyes" {...props} />
);
export const MeridiansStatIcon = (props: PhysicalStatIconProps) => (
  <PhysicalStatIcon stat="meridians" {...props} />
);
export const DantianStatIcon = (props: PhysicalStatIconProps) => (
  <PhysicalStatIcon stat="dantian" {...props} />
);
export const MusclesStatIcon = (props: PhysicalStatIconProps) => (
  <PhysicalStatIcon stat="muscles" {...props} />
);
export const InsightStatIcon = (props: PhysicalStatIconProps) => (
  <PhysicalStatIcon stat="digestion" {...props} />
);
export const FleshStatIcon = (props: PhysicalStatIconProps) => (
  <PhysicalStatIcon stat="flesh" {...props} />
);
