import React from 'react';
import { useSelector } from 'react-redux';
import Crack from '../../assets/crack1.svg?react';
import type { RootState } from '../../store';

const StabilityCracks: React.FC = () => {
  const stability = useSelector((state: RootState) => state.crafting.progressState?.stability ?? 0);

  if (stability > 20) {
    return null;
  }

  let opacity = 0.1;
  if (stability === 10) {
    opacity = 0.3;
  }

  return (
    <Crack
      style={{
        position: 'absolute',
        left: 'calc(min(-15vw, -15vh))',
        top: 'calc(min(-15vw, -15vh))',
        fill: 'red',
        opacity: opacity,
        width: 'calc(min(60vw, 60vh))',
        height: 'calc(min(60vw, 60vh))',
        transition: 'opacity 1s linear',
      }}
    />
  );
};
export const MemoStabilityCracks = React.memo(StabilityCracks);
