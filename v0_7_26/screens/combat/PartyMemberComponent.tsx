import React, { useRef } from 'react';
import { Box } from '@mui/material';
import { CombatEntity } from '../../types/entity';
import { RenderBounds } from './RenderBounds';
import { EntityRoundState } from '../../types/combat';
import { MemoCombatEntityComponent } from './CombatEntityComponent';

interface PartyMemberComponentProps {
  partyMember: CombatEntity;
  index: number;
  totalSlots: number; // Total party members + artefacts
  left: boolean;
  enemyBounds: React.MutableRefObject<RenderBounds>;
  backgroundImage: string;
  roundState: EntityRoundState | undefined;
  opponent: React.MutableRefObject<CombatEntity>;
  visualScale?: number;
}

export const PartyMemberComponent: React.FC<PartyMemberComponentProps> = (props) => {
  const partyMemberBounds = useRef<RenderBounds>({
    hp: undefined,
    buff: undefined,
    technique: undefined,
  });

  const isDead = props.partyMember.stats.hp <= 0;

  return (
    <Box
      style={{
        opacity: isDead ? 0 : 1,
        pointerEvents: isDead ? 'none' : 'auto',
        left: props.left
          ? `calc(-3vw + ${props.index}.5*${30 / props.totalSlots}vw + ${props.index % 3}*1.5vw)`
          : undefined,
        right: props.left
          ? undefined
          : `calc(-3vw + ${props.index}.5*${30 / props.totalSlots}vw + ${props.index % 3}*1.5vw)`,
      }}
      sx={{
        position: 'absolute',
        bottom: `calc(-3vw)`,
        transformOrigin: 'bottom center',
        transition: 'opacity 1s ease-out',
      }}
    >
      <MemoCombatEntityComponent
        left={props.left}
        entity={props.partyMember}
        dead={isDead}
        opponent={props.opponent}
        boundsRef={partyMemberBounds}
        roundTechniques={props.roundState?.techniques}
        usedTechniques={props.roundState?.used}
        artefactRoundState={undefined} // Party members don't have artefacts
        partyRoundState={undefined} // Party members don't have sub-party
        enemyBounds={props.enemyBounds}
        backgroundImage={props.backgroundImage}
        compactSpacing={true} // Use compact spacing for party members
        visualScale={props.visualScale}
      />
    </Box>
  );
};
