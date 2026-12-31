import React from 'react';
import { Avatar, Box, Typography, Divider } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { StoredFigment } from '../../types/breakthrough';
import { lifeformMap } from '../../data/life/forms/forms';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { t } from '../../util/translation';
import { createLifeformCombatEntity } from '../../util/createLifeformCombatEntity';
import { createLifeformBaseStats } from '../../util/createLifeformBaseStats';
import { getFigmentCombinedChain } from '../../util/getLifeformEvolutionChain';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { TechniqueAvatar } from '../../components/game/techniques/TechniqueAvatar';
import { GameDialog } from '../../components/game/GameDialog';
import { Buff } from '../../types/buff';
import { Technique } from '../../types/technique';
import { itemKindPluralToName } from '../../types/item';
import { getFigmentCustomIdleUrl } from '../../util/getFigmentCustomImages';

interface FigmentDetailsDialogProps {
  figment: StoredFigment | null;
  isManifested: boolean;
  open: boolean;
  onClose: () => void;
}

/**
 * Get the full evolution path for a species (from tier 1 ancestor to this species)
 */
function getEvolutionPath(speciesName: string): string[] {
  const path: string[] = [];
  let current: string | undefined = speciesName;

  while (current) {
    path.unshift(current);
    current = lifeformMap[current]?.parentSpecies;
  }

  return path;
}

/**
 * Get all techniques from an evolution path
 */
function getAllTechniques(evolutionPath: string[]): Technique[] {
  const techniques: Technique[] = [];
  const seenNames = new Set<string>();

  evolutionPath.forEach((formName) => {
    const form = lifeformMap[formName];
    if (form) {
      form.techniques.forEach((tech) => {
        if (!seenNames.has(tech.name)) {
          techniques.push(tech);
          seenNames.add(tech.name);
        }
      });
    }
  });

  return techniques;
}

/**
 * Get all buffs from an evolution path
 */
function getAllBuffs(evolutionPath: string[]): Buff[] {
  const buffs: Buff[] = [];
  const seenNames = new Set<string>();

  evolutionPath.forEach((formName) => {
    const form = lifeformMap[formName];
    if (form) {
      form.buffs.forEach((buff) => {
        if (!seenNames.has(buff.name)) {
          buffs.push(buff);
          seenNames.add(buff.name);
        }
      });
    }
  });

  return buffs;
}

export const FigmentDetailsDialog: React.FC<FigmentDetailsDialogProps> = ({
  figment,
  isManifested,
  open,
  onClose,
}) => {
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const figmentEnhancementBoost = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.figmentUpgrades?.enhancement ?? 0,
  );

  if (!figment || !open) return null;

  // Need both species to be configured to show details
  if (!figment.primarySpecies || !figment.secondarySpecies) return null;

  const primaryForm = lifeformMap[figment.primarySpecies];
  const secondaryForm = lifeformMap[figment.secondarySpecies];

  if (!primaryForm || !secondaryForm) return null;

  const combatEntity = createLifeformCombatEntity(
    primaryForm,
    createLifeformBaseStats(primaryForm.realm),
    primaryForm.realm,
    player.realmProgress,
    getFigmentCombinedChain(figment.primarySpecies, figment.secondarySpecies),
    figment.assignedTiers,
  );
  const displayName = figment.customName ?? figment.autoName ?? primaryForm.role;
  // A figment's uploaded image package stands in for the primary species art.
  const customIdle = getFigmentCustomIdleUrl(figment.customImages);

  // Get evolution paths for both species
  const primaryPath = getEvolutionPath(figment.primarySpecies);
  const secondaryPath = getEvolutionPath(figment.secondarySpecies);

  // Get all techniques from both evolution paths
  const primaryTechniques = getAllTechniques(primaryPath);
  const secondaryTechniques = getAllTechniques(secondaryPath);

  // Combine techniques (deduplicate by name). Apply the global figment
  // enhancement boost so previews on this dialog match the values used in
  // inner-world combat.
  const combinedTechniques: Technique[] = [];
  const techNames = new Set<string>();
  [...primaryTechniques, ...secondaryTechniques].forEach((tech) => {
    if (!techNames.has(tech.name)) {
      techNames.add(tech.name);
      combinedTechniques.push(
        figmentEnhancementBoost > 0
          ? {
              ...tech,
              enhancement: (tech.enhancement ?? 0) + figmentEnhancementBoost,
            }
          : tech,
      );
    }
  });

  // Get all buffs from both evolution paths
  const primaryBuffs = getAllBuffs(primaryPath);
  const secondaryBuffs = getAllBuffs(secondaryPath);

  // Combine buffs (deduplicate by name)
  const combinedBuffs: Buff[] = [];
  const buffNames = new Set<string>();
  [...primaryBuffs, ...secondaryBuffs].forEach((buff) => {
    if (!buffNames.has(buff.name)) {
      buffNames.add(buff.name);
      combinedBuffs.push(buff);
    }
  });

  const renderTechnique = (technique: Technique, index: number) => (
    <GameTooltip
      key={index}
      provider={() => (
        <TechniqueTooltip technique={technique} entity={combatEntity} opponent={undefined} />
      )}
    >
      <TechniqueAvatar
        technique={technique}
        entity={combatEntity}
        size="medium"
        onMouseEnter={() => playSfx('Hover')}
        sx={{
          cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
          '&:hover': {
            filter: 'brightness(1.2)',
            transform: 'scale(1.1)',
          },
        }}
      />
    </GameTooltip>
  );

  const renderBuff = (buff: Buff, index: number) => (
    <GameTooltip key={index} provider={() => <BuffTooltip buff={buff} entity={combatEntity} />}>
      <Avatar
        onMouseEnter={() => playSfx('Hover')}
        sx={{
          width: '48px',
          height: '48px',
          border: '2px outset rgba(140, 100, 255, 0.8)',
          background: 'linear-gradient(135deg, rgba(80, 40, 120, 0.8), rgba(40, 20, 60, 0.8))',
          cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
          '&:hover': {
            filter: 'brightness(1.2)',
            transform: 'scale(1.1)',
          },
        }}
        src={buff.icon}
      />
    </GameTooltip>
  );

  return (
    <GameDialog
      id="figment-details"
      onClose={onClose}
      width="sm"
      height="55vh"
      title={displayName}
      showBackdrop
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          p: 2,
        }}
      >
        {/* Species Header */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 3,
          }}
        >
          {/* Primary */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                overflow: 'hidden',
              }}
              style={{
                border: isManifested ? '3px solid gold' : '2px solid rgba(139, 115, 85, 0.8)',
                boxShadow: isManifested ? '0 0 15px rgba(255, 215, 0, 0.4)' : 'none',
              }}
            >
              <Box
                component="img"
                src={customIdle ?? primaryForm.image}
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </Box>
            <Box>
              <Typography
                sx={{ fontFamily: 'fancyFont', fontSize: '10px', color: 'text.secondary' }}
              >
                {t('Primary')}
              </Typography>
              <Typography sx={{ fontFamily: 'normalFont', fontSize: '13px' }}>
                {primaryForm.species}
              </Typography>
            </Box>
          </Box>

          <Typography sx={{ color: 'text.secondary', fontSize: '20px' }}>+</Typography>

          {/* Secondary */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                overflow: 'hidden',
                border: '2px solid rgba(192, 192, 192, 0.8)',
              }}
            >
              <Box
                component="img"
                src={secondaryForm.image}
                sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </Box>
            <Box>
              <Typography
                sx={{ fontFamily: 'fancyFont', fontSize: '10px', color: 'text.secondary' }}
              >
                {t('Secondary')}
              </Typography>
              <Typography sx={{ fontFamily: 'normalFont', fontSize: '13px' }}>
                {secondaryForm.species}
              </Typography>
            </Box>
          </Box>
        </Box>

        {isManifested && (
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '12px',
              color: 'gold',
              textAlign: 'center',
              textShadow: '0 0 8px rgba(255, 215, 0, 0.4)',
              mt: 1,
            }}
          >
            {t('Currently Manifested')}
          </Typography>
        )}

        <Divider sx={{ opacity: 0.3, width: '100%', my: 2 }} />

        {/* Techniques Section */}
        {combinedTechniques.length > 0 && (
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '14px',
                color: 'gold',
                mb: 1.5,
              }}
            >
              {t(itemKindPluralToName['technique'])}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                gap: 1.5,
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              {combinedTechniques.map((tech, i) => renderTechnique(tech, i))}
            </Box>
          </Box>
        )}

        {/* Buffs Section */}
        {combinedBuffs.length > 0 && (
          <Box sx={{ textAlign: 'center' }}>
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '14px',
                color: 'rgba(140, 100, 255, 0.9)',
                mb: 1.5,
              }}
            >
              {t('Buffs')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                gap: 1.5,
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              {combinedBuffs.map((buff, i) => renderBuff(buff, i))}
            </Box>
          </Box>
        )}

        {combinedTechniques.length === 0 && combinedBuffs.length === 0 && (
          <Typography
            sx={{
              fontFamily: 'normalFont',
              fontSize: '14px',
              color: 'text.secondary',
              textAlign: 'center',
            }}
          >
            {t('This figment has no techniques or buffs.')}
          </Typography>
        )}
      </Box>
    </GameDialog>
  );
};
