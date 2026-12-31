import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import uuid from 'v4-uuid';
import { defineGameFlow } from '../../mcp/gameFlows';
import { configureStyleSchema } from '../../../shared/gameMcp';
import { playerStanceConstraints } from '../../mcp/configurationContext';
import { validateCombatConfiguration } from '../../mcp/configurationValidation';
import { mechanics } from '../../mcp/gameMechanics';
import { getKnownTechniquePreview } from '../../util/techniqueFromKnown';
﻿import { useMemo } from 'react';
import { ManageStances } from '../../components/game/techniques/ManageStances';
import { TechniqueFilterProvider } from '../../components/game/techniques/TechniqueFilterProvider';
import type { SectDisciple } from '../../types/sect';
import type { ReactNode } from 'react';
import type { StoredStyle } from '../../types/entity';
import { reorderById } from '../../util/reorderById';
import { makeGuidanceFighter, makeGuidanceBreakthrough } from './guidanceData';
import { DiscipleGuidanceEquipment } from './DiscipleGuidanceEquipment';
import { Box } from '@mui/material';

type GuidanceProfile = NonNullable<SectDisciple['guidance']>;

interface DiscipleGuidanceStancesProps {
  disciple: SectDisciple;
  guidance: GuidanceProfile;
  onChange: (guidance: GuidanceProfile) => void;
  storedStyles?: StoredStyle[];
  onChangeStoredStyles: (styles: StoredStyle[]) => void;
  footerLeft?: ReactNode;
  footerCenter?: ReactNode;
}

export const DiscipleGuidanceStances: React.FC<DiscipleGuidanceStancesProps> = ({
  disciple,
  guidance,
  onChange,
  storedStyles: savedStyles,
  onChangeStoredStyles,
  footerLeft,
  footerCenter,
}) => {
  const player = useMemo(() => makeGuidanceFighter(disciple, guidance), [disciple, guidance]);
  const breakthrough = useMemo(
    () => makeGuidanceBreakthrough(disciple, guidance),
    [disciple, guidance],
  );
  const storedStyles = savedStyles ?? [guidance.style];
  const addStyle = (style: StoredStyle) => {
    onChangeStoredStyles([...storedStyles, style]);
    onChange({ ...guidance, style });
  };
  const updateStyle = (style: StoredStyle) => {
    onChange({ ...guidance, style });
    if (storedStyles.some((saved) => saved.id === style.id)) {
      onChangeStoredStyles(storedStyles.map((saved) => (saved.id === style.id ? style : saved)));
    }
  };
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minHeight: 0 }}>
      <GameFlowBinding flow={() => defineGameFlow(configureStyleSchema.omit({ expectedRevision: true, dryRun: true }), {
        name: 'configure_disciple_style',
        description: "Set the complete guidance disciple combat style, ordered stances and conditional cycles using the disciple's learned techniques and realm limits.",
        priority: 0,
        state: { disciple: disciple.id, current: guidance.style, maxStances: playerStanceConstraints(player, breakthrough, {}, guidance.style.stances).maxStances },
        options: player.knownTechniques.map(known => ({ id: known.name, kind: 'technique' })),
        optionDetails: option => {
          const known = player.knownTechniques.find(entry => entry.name === option.id);
          return known ? mechanics(getKnownTechniquePreview(known)) : {};
        },
        plan(input) {
          const stances = input.stances.map(stance => ({ ...stance, stanceRule: stance.stanceRule ?? undefined }));
          const errors = validateCombatConfiguration(stances, input.cycles, playerStanceConstraints(player, breakthrough, {}, stances));
          if (errors.length) throw new Error(JSON.stringify(errors.slice(0, 10)));
          return {
            summary: input,
            commit: () => {
              const style = { ...guidance.style, name: input.name, autoName: false, stances, conditionalCycles: input.cycles };
              if (input.createNew) addStyle({ ...style, id: uuid() });
              else updateStyle(style);
            },
          };
        },
      })} />
      <DiscipleGuidanceEquipment disciple={disciple} guidance={guidance} onChange={onChange} />
      <TechniqueFilterProvider key={disciple.id}>
        <ManageStances
          editor={{
            player,
            breakthrough,
            onChangeStyle: updateStyle,
            footerLeft,
            footerCenter,
            styleManager: {
              storedStyles,
              onChangeStyle: (id) => {
                const style = storedStyles.find((saved) => saved.id === id);
                if (style) onChange({ ...guidance, style });
              },
              onAddNewStyle: addStyle,
              onDeleteStoredStyle: (id) =>
                onChangeStoredStyles(storedStyles.filter((saved) => saved.id !== id)),
              onReorderStyle: (id, direction) =>
                onChangeStoredStyles(reorderById(storedStyles, id, direction) ?? []),
            },
          }}
        />
      </TechniqueFilterProvider>
    </Box>
  );
};
