import React from 'react';
import { auctionAbilities } from '../../../data/auction/abilities/auctionAbilities';
import { evalExp } from '../../../util/evalExpNoFloor';
import { useGameFlags } from '../../hooks/useGameFlags';
import { ActivityTechniques } from './ActivityTechniques';

export const AuctionAbilities: React.FC = () => {
  const { flags } = useGameFlags();
  return (
    <ActivityTechniques
      techniques={auctionAbilities.filter((e) => evalExp(e.unlockCondition, flags))}
    />
  );
};
