import { FilteredTechniqueGrid } from './FilteredTechniqueGrid';
import { EditTechnique } from './EditTechnique';
import { GameDialog } from '../GameDialog';
import { GameFlowBinding } from '../../../mcp/GameFlowBinding';
import { choiceFlow } from '../../../mcp/choiceFlow';
import { Favorite, FavoriteBorder } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import React, { ReactElement, useContext, useState } from 'react';
import { ControllerContext } from '../../controller/ControllerContext';
import { useDispatch, useSelector } from 'react-redux';
import { advancingFist } from '../../../data/techniques/fist/1/advancingFist';
import { qiBlock, qiPunch } from '../../../data/techniques/none/newGame';
import { techniqueMap } from '../../../data/techniques/techniques';
import {
  advancingFistTechnique,
  closeEditTechniqueDialog,
} from '../../../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../../../store';
import { toggleTechniqueFavourite } from '../../../store/slices/playerSlice';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import { KnownTechnique, Technique } from '../../../types/technique';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { TechniqueTooltip } from '../../tooltip/TechniqueTooltip';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import { t } from '../../../util/translation';
import { TechniqueAvatar } from './TechniqueAvatar';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import type { CombatEntity } from '../../../types/entity';

const EMPTY_FAVOURITE_TECHNIQUES: string[] = [];

interface TechniqueListProps {
  highlightQiPunch?: boolean;
  selection?: {
    techniques: KnownTechnique[];
    onSelect: (technique: Technique) => void;
    renderBadge?: (technique: Technique) => React.ReactNode;
    getEntity: (technique: Technique) => CombatEntity;
  };
}

export const TechniqueList: React.FC<TechniqueListProps> = ({
  highlightQiPunch = false,
  selection,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const controllerActive = useContext(ControllerContext).active;
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const knownTechniques = selection?.techniques ?? player.knownTechniques;
  const favouriteTechniques = useSelector(
    (state: RootState) => state.player.player.favouriteTechniques ?? EMPTY_FAVOURITE_TECHNIQUES,
  );

  const combatEntity = getPlayerCombatEntity();

  const [selected, setSelected] = useState<string | undefined>(undefined);
  const createTechniquePreview = (technique: Technique): ReactElement => {
    const previewEntity = selection?.getEntity(technique) ?? combatEntity;
    return (
      <GameTooltip
        key={technique.name}
        provider={() => (
          <TechniqueTooltip technique={technique} entity={previewEntity} opponent={undefined} />
        )}
      >
        <TechniqueAvatar
          technique={technique}
          entity={previewEntity}
          size="large"
          showStanceRestriction
          showEnhancement
          enhancementPosition="top"
          showItemCosts
        />
      </GameTooltip>
    );
  };

  const createKnownTechnique = (technique: Technique, _first: boolean, matchesFilter: boolean) => {
    const isFavourite = favouriteTechniques.includes(technique.name);
    return (
      <TutorialWrapper
        key={technique.name}
        elementId={advancingFistTechnique}
        enabled={Boolean(technique.name === advancingFist.name)}
      >
        <Box
          role="button"
          tabIndex={0}
          aria-label={t(technique.name)}
          data-controller-key={`known-technique:${technique.name}`}
          data-controller-favourite-label={isFavourite ? t('Unfavourite') : t('Favourite')}
          key={technique.name}
          onKeyDown={(event) => {
            if (selection && (event.key === 'Enter' || event.key === ' ')) {
              event.preventDefault();
              selection.onSelect(technique);
            }
          }}
          onClick={() => {
            if (selection) {
              selection.onSelect(technique);
              playSfx('Select');
              return;
            }
            setSelected(technique.name);
            playSfx('Learn');
            dispatch(advanceTutorial(advancingFistTechnique));
          }}
          onMouseEnter={() => playSfx('Hover')}
          sx={{
            '--droplet-cost-offset': !selection && isFavourite ? '16px' : '0px',
            display: 'flex',
            justifyContent: 'center',
            position: 'relative',
            mb: 1,
            mr: 1,
            p: 1,
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            cursor: 'pointer',
            userSelect: 'none',
            opacity: matchesFilter ? 1 : 0.35,
            filter: matchesFilter ? undefined : 'grayscale(0.85)',
            transition: 'opacity 150ms ease, filter 150ms ease',

            '&:hover': {
              background: 'rgba(0,0,0,0.1)',
            },

            '&:hover .technique-favourite-heart': {
              opacity: '1 !important',
            },
            // Track the centre so a sliver of a scrolled-off button can't keep the ring visible.
            '&::before':
              highlightQiPunch && technique.name === qiPunch.name
                ? {
                    content: '""',
                    position: 'absolute',
                    anchorName: '--qi-punch',
                    top: '50%',
                    width: '100%',
                    height: '1px',
                    pointerEvents: 'none',
                  }
                : undefined,
          }}
        >
          {createTechniquePreview(technique)}
          {selection?.renderBadge?.(technique)}
          {!selection && (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Typography>
                    {isFavourite ? t('Remove from favourites') : t('Add to favourites')}
                  </Typography>
                </GameTooltipBox>
              )}
            >
              <Box
                role="button"
                tabIndex={controllerActive ? -1 : 0}
                data-controller-ignore
                data-controller-favourite
                aria-pressed={isFavourite}
                className="technique-favourite-heart"
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch(toggleTechniqueFavourite(technique.name));
                  playSfx('Confirm');
                }}
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  transition: 'opacity 0.15s ease',
                  background: 'rgba(0,0,0,0.35)',
                  '&:hover': {
                    background: 'rgba(0,0,0,0.55)',
                  },
                }}
                style={{
                  opacity: isFavourite ? 1 : 0,
                }}
              >
                {isFavourite ? (
                  <Favorite
                    sx={{
                      color: 'secondary.main',
                      width: '16px',
                      height: '16px',
                    }}
                  />
                ) : (
                  <FavoriteBorder
                    sx={{
                      color: 'white',
                      width: '16px',
                      height: '16px',
                    }}
                  />
                )}
              </Box>
            </GameTooltip>
          )}
        </Box>
      </TutorialWrapper>
    );
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        anchorScope: '--qi-punch',
      }}
    >
      <GameFlowBinding
        flow={() =>
          choiceFlow(
            'inspect_combat_technique',
            selected ?? '',
            knownTechniques
              .filter((known) => !!techniqueMap[known.name])
              .map((known) => ({
                id: known.name,
                label: known.name,
                select: () => {
                  setSelected(known.name);
                  playSfx('ChangeTab');
                  if (known.name === advancingFist.name)
                    dispatch(advanceTutorial(advancingFistTechnique));
                },
              })),
          )
        }
      />
      <FilteredTechniqueGrid
        knownTechniques={knownTechniques}
        columns={14}
        realm={player.realm}
        stances={player.stances}
        controllerButtons="triggers"
        renderTechnique={createKnownTechnique}
      />
      {highlightQiPunch && selected !== qiPunch.name && (
        <Box
          sx={{
            // Draw outside the scrolling grid so its edges and sticky headers can't clip the pulse.
            position: 'fixed',
            positionAnchor: '--qi-punch',
            positionVisibility: 'anchors-visible',
            // Filtering or virtualization can remove the anchor entirely.
            top: 'anchor(top, -100vh)',
            left: 'anchor(left)',
            width: 'anchor-size(width)',
            aspectRatio: '1',
            translate: '0 -50%',
            border: '3px solid #ffe16b',
            borderRadius: '50%',
            boxShadow: '0 0 12px 4px rgba(255, 215, 0, 0.9)',
            pointerEvents: 'none',
            animation: 'questQiPunchPulse 1.5s ease-in-out infinite',
            '@keyframes questQiPunchPulse': {
              '0%, 100%': { opacity: 0.65, transform: 'scale(0.9)' },
              '50%': { opacity: 1, transform: 'scale(1.08)' },
            },
            '@media (prefers-reduced-motion: reduce)': {
              animation: 'none',
            },
          }}
        />
      )}
      {selected && (
        <GameDialog
          id="technique-list-edit"
          onClose={() => setSelected(undefined)}
          width="lg"
          showBackdrop
          closeElementId={closeEditTechniqueDialog}
          title={t('Edit Technique')}
          removePad
        >
          <EditTechnique
            technique={knownTechniques.find((e) => e.name === selected)!}
            highlightMasteryButton={
              highlightQiPunch && (selected === qiPunch.name || selected === qiBlock.name)
            }
          />
        </GameDialog>
      )}
    </Box>
  );
};
