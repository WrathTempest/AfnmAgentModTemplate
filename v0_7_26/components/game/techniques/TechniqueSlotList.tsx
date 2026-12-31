import React, { ReactNode } from 'react';
import { Box } from '@mui/material';
import { Technique } from '../../../types/technique';
import { CombatEntity } from '../../../types/entity';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { TechniqueTooltip } from '../../tooltip/TechniqueTooltip';
import { TechniqueAvatar } from './TechniqueAvatar';
import { t } from '../../../util/translation';

const techniqueSlotSize = '48px';

export interface TechniqueSlotListProps {
  /** Array of technique names in the stance */
  techniques: string[];
  /** Number of available technique slots */
  slots: number;
  /** Combat entity for tooltip calculations */
  combatEntity: CombatEntity;
  /** Function to resolve technique name to Technique object */
  getTechnique: (name: string) => Technique | undefined;
  /** Optional callback when a technique is right-clicked */
  onTechniqueRightClick?: (techniqueName: string) => void;
}

export const TechniqueSlotList: React.FC<TechniqueSlotListProps> = ({
  techniques,
  slots,
  combatEntity,
  getTechnique,
  onTechniqueRightClick,
}) => {
  const output: ReactNode[] = [];

  for (let i = 0; i < slots; i++) {
    if (i < techniques.length && techniques[i]) {
      const techniqueName = techniques[i];
      const technique = getTechnique(techniqueName);

      if (technique) {
        output.push(
          // placement="avoid" pins the tooltip to the side of the anchor
          // with the largest free area so it never covers the icon row.
          // Without this, the details panel opens over neighbouring icons
          // in the same horizontal flex row (issue #8969).
          <GameTooltip
            key={i}
            placement="avoid"
            provider={() => (
              <TechniqueTooltip technique={technique} entity={combatEntity} opponent={undefined} />
            )}
          >
            <TechniqueAvatar data-controller-context-label={t('Edit')}
              technique={technique}
              entity={combatEntity}
              size="medium"
              sx={{ mr: 0.5, borderRadius: '50%' }}
              onContextMenu={
                onTechniqueRightClick
                  ? (event) => {
                      event.preventDefault();
                      onTechniqueRightClick(techniqueName);
                    }
                  : undefined
              }
            />
          </GameTooltip>,
        );
      } else {
        // Technique not found - show empty slot
        output.push(
          <Box
            key={i}
            sx={{
              width: techniqueSlotSize,
              height: techniqueSlotSize,
              borderRadius: '50%',
              mr: 0.5,
              background: 'darkgrey',
              border: '1px outset red',
            }}
          />,
        );
      }
    } else {
      // Empty slot
      output.push(
        <Box
          key={i}
          sx={{
            width: techniqueSlotSize,
            height: techniqueSlotSize,
            borderRadius: '50%',
            mr: 0.5,
            background: 'darkgrey',
            border: '1px outset red',
          }}
        />,
      );
    }
  }

  return <>{output}</>;
};
