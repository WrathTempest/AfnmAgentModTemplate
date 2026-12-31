import React from 'react';
import { evalExp } from '../../../util/evalExpNoFloor';
import { useGameFlags } from '../../hooks/useGameFlags';
import { dualCultivationTechniques } from '../../../data/dualCultivation/dualCultivationTechniques';
import { ActivityTechniques } from './ActivityTechniques';

export const IntimateTechniques: React.FC = () => {
  const { flags } = useGameFlags();
  return (
    <ActivityTechniques
      techniques={dualCultivationTechniques.filter((e) => evalExp(e.condition, flags))}
    />
  );
};
