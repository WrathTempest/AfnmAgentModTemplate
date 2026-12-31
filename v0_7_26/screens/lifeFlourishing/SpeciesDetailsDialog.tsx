import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useEffect, useRef, useState } from 'react';
import { Avatar, Box, Typography, Button } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { removeItemBatch } from '../../store/slices/inventorySlice';
import { LifeForm } from '../../types/life';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { getGlobalLanguage, t } from '../../util/translation';
import { createLifeformCombatEntity } from '../../util/createLifeformCombatEntity';
import { createLifeformBaseStats } from '../../util/createLifeformBaseStats';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { TechniqueAvatar } from '../../components/game/techniques/TechniqueAvatar';
import { GameDialog } from '../../components/game/GameDialog';
import { SpeciesUnveilShader } from './SpeciesUnveilShader';
import { Technique } from '../../types/technique';
import { Buff } from '../../types/buff';
import { itemMap } from '../../data/items/items';
import { getFullItem } from '../../util/getFullItem';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { getFigmentCombinedChain, getBuffsFromChain } from '../../util/getLifeformEvolutionChain';
import { getLifeformRealmProgressForSpecies } from '../../util/lifeformRealm';

interface SpeciesDetailsDialogProps {
  species: LifeForm | null;
  isUnlocked: boolean;
  open: boolean;
  onClose: () => void;
  onSetPrimary?: () => void;
  onSetSecondary?: () => void;
  onUnlock?: () => void;
  /** Whether this species is already the primary */
  isPrimary?: boolean;
  /** Whether this species is already the secondary */
  isSecondary?: boolean;
  /** Other species paired with this one when previewing a figment build. */
  companionSpecies?: string;
}

export const SpeciesDetailsDialog: React.FC<SpeciesDetailsDialogProps> = ({
  species,
  isUnlocked,
  open,
  onClose,
  onSetPrimary,
  onSetSecondary,
  onUnlock,
  isPrimary,
  isSecondary,
  companionSpecies,
}) => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const figmentEnhancementBoost = useSelector(
    (state: RootState) => state.breakthrough.lifeFlourishing?.figmentUpgrades?.enhancement ?? 0,
  );
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);
  const inventoryStorage = useSelector((state: RootState) => state.inventory.storage);

  const [unveiling, setUnveiling] = useState(false);
  const unveilOnDoneRef = useRef<(() => void) | undefined>(undefined);

  // Reset animation state whenever the dialog is closed or a new species is opened
  useEffect(() => {
    if (!open) {
      setUnveiling(false);
      unveilOnDoneRef.current = undefined;
    }
  }, [open, species?.species]);

  if (!species || !open) return null;

  // Inner-world lifeform combat always uses the Life Flourishing realm. Its
  // progress step comes from the highest-tier species in the figment, rather
  // than the player's outer-world realm progress.
  const combatRealm = 'lifeFlourishing';
  const evolutionChain = getFigmentCombinedChain(species.species, companionSpecies);
  const combatEntity = createLifeformCombatEntity(
    species,
    createLifeformBaseStats(combatRealm),
    combatRealm,
    getLifeformRealmProgressForSpecies(species.species, companionSpecies),
    evolutionChain,
  );
  const craftingEntity = getPlayerCraftingEntity();

  // Passives are inherited down the evolution chain. A tier 3 form keeps the
  // tier 2 ancestor's passive in addition to its own, so the dialog walks the
  // chain rather than reading only species.buffs.
  const inheritedBuffs = getBuffsFromChain(evolutionChain);

  const unlockCostsWithHeld = species.unlockCost.map((cost) => {
    const held =
      (inventoryItems.find((e) => e.name === cost.essence)?.stacks ?? 0) +
      (inventoryStorage.find((e) => e.name === cost.essence)?.stacks ?? 0);
    return { ...cost, held, item: itemMap[cost.essence] };
  });
  const canAfford = unlockCostsWithHeld.every((c) => c.held >= c.amount);

  // Shown on the Unlock button when the player cannot afford the cost, so
  // they know exactly which essences they are short on instead of guessing.
  const missingCosts = unlockCostsWithHeld.filter((c) => c.held < c.amount);
  const disabledReason = missingCosts.length
    ? missingCosts
        .map((c) =>
          t('Missing <num>{amount}</num> {name}', {
            amount: c.amount - c.held,
            name: t(c.item?.displayName ?? c.item?.name ?? c.essence),
          }),
        )
        .join('\n')
    : undefined;

  const handleSetPrimary = () => {
    playSfx('Select');
    onSetPrimary?.();
    onClose();
  };

  const handleSetSecondary = () => {
    playSfx('Select');
    onSetSecondary?.();
    onClose();
  };

  const startUnveil = (onDone?: () => void) => {
    if (unveiling) return;
    unveilOnDoneRef.current = onDone;
    setUnveiling(true);
  };

  const handleUnlock = () => {
    if (!canAfford || unveiling) return;
    playSfx('Select');
    dispatch(
      removeItemBatch(
        species.unlockCost.map((cost) => ({
          name: cost.essence,
          stacks: cost.amount,
        })),
      ),
    );
    startUnveil(() => onUnlock?.());
  };

  const renderTechnique = (technique: Technique, index: number) => (
    <GameTooltip
      key={index}
      provider={() => (
        <TechniqueTooltip technique={technique} entity={combatEntity} opponent={undefined} />
      )}
    >
      <TechniqueAvatar technique={technique} entity={combatEntity} size="medium" />
    </GameTooltip>
  );

  const renderBuff = (buff: Buff, index: number) => (
    <GameTooltip key={index} provider={() => <BuffTooltip buff={buff} entity={combatEntity} />}>
      <Avatar
        sx={{
          width: '48px',
          height: '48px',
          border: '2px outset gold',
          background: 'rgb(11, 26, 11)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
        }}
        src={buff.icon}
      />
    </GameTooltip>
  );

  return (
    <GameDialog
      id="species-details"
      onClose={unveiling ? () => {} : onClose}
      width="sm"
      height="60vh"
      showBackdrop
      borderType="mystic"
      title={isUnlocked ? t(species.species) : t('???', {}, 'unknown')}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          height: '100%',
          px: 2,
          pb: 2,
        }}
      >
        {getGlobalLanguage() !== 'zh-CN' && (
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '120%',
              color: 'text.secondary',
              textAlign: 'center',
              mb: '-10px',
            }}
          >
            {t('The')}
          </Typography>
        )}

        {/* Species name - secondary */}
        <Typography
          sx={{
            fontFamily: 'fancyFont',
            fontSize: '200%',
            color: 'text.secondary',
            textAlign: 'center',
            mb: 2,
          }}
        >
          {t(species.role)}
        </Typography>

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        {/* Main species image circle */}
        <Box
          sx={{
            width: 256,
            height: 256,
            borderRadius: '50%',
            overflow: 'hidden',
            background: `
              radial-gradient(circle, rgba(36, 33, 27, 0.1) 0%, rgba(0, 0, 0, 1) 80%)
            `,
            flexShrink: 0,
          }}
          style={{
            border: isUnlocked
              ? '4px solid rgba(160, 133, 57, 0.9)'
              : '3px solid rgba(160, 126, 33, 0.5)',
            boxShadow: isUnlocked
              ? 'inset 0 2px 8px rgba(0,0,0,0.3), 0 4px 12px rgba(0,0,0,0.4)'
              : 'inset 0 2px 4px rgba(0,0,0,0.2), 0 2px 8px rgba(0,0,0,0.3)',
            visibility: unveiling ? 'hidden' : 'visible',
          }}
        >
          <Box
            component="img"
            src={species.image}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
            style={{
              filter: isUnlocked ? 'none' : 'grayscale(100%) brightness(0%)',
              opacity: isUnlocked ? 1 : 0.85,
            }}
          />
        </Box>

        {/* Abilities row */}
        {isUnlocked && inheritedBuffs.length > 0 && (
          <Box
            sx={{
              display: 'flex',
              gap: 1.5,
              mt: '-20px',
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            {inheritedBuffs.map((buff, i) => renderBuff(buff, i))}
          </Box>
        )}

        {/* Abilities row */}
        {isUnlocked && species.techniques.length > 0 && (
          <Box
            sx={{
              display: 'flex',
              gap: 1.5,
              mt: 3,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            {species.techniques.map((tech, i) =>
              renderTechnique(
                figmentEnhancementBoost > 0
                  ? {
                      ...tech,
                      enhancement: (tech.enhancement ?? 0) + figmentEnhancementBoost,
                    }
                  : tech,
                i,
              ),
            )}
          </Box>
        )}

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        {/* Locked species content */}
        {!isUnlocked && !unveiling && (
          <Box
            sx={{
              textAlign: 'center',
              mt: 3,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '16px',
                color: 'text.secondary',
                mb: 1.5,
              }}
            >
              {t('Species Locked')}
            </Typography>

            {unlockCostsWithHeld.length > 0 && (
              <Box sx={{ display: 'flex', gap: 3, mb: 2.5, justifyContent: 'center' }}>
                {unlockCostsWithHeld.map((cost) => {
                  const ok = cost.held >= cost.amount;
                  const accent =
                    cost.item && cost.item.kind === 'life_essence'
                      ? cost.item.color
                      : 'rgba(220, 180, 100, 0.9)';
                  return (
                    <GameTooltip
                      key={cost.essence}
                      provider={() => (
                        <ItemTooltip
                          item={getFullItem({ name: cost.essence })}
                          equipped={undefined}
                          entity={combatEntity}
                          craftingEntity={craftingEntity}
                          player={player}
                        />
                      )}
                    >
                      <Box
                        sx={{
                          position: 'relative',
                          width: 56,
                          height: 56,
                          borderRadius: '50%',
                          background: 'rgba(0,0,0,0.7)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        style={{
                          border: `2px solid ${accent}`,
                          boxShadow: ok ? `0 0 14px ${accent}` : 'none',
                          opacity: ok ? 1 : 0.55,
                          filter: ok ? 'none' : 'grayscale(0.5)',
                        }}
                      >
                        {cost.item?.icon && (
                          <Box
                            component="img"
                            src={cost.item.icon}
                            sx={{
                              width: '70%',
                              height: '70%',
                              objectFit: 'contain',
                            }}
                            style={{
                              filter: `drop-shadow(0 0 4px ${accent})`,
                            }}
                          />
                        )}
                        <Typography
                          sx={{
                            position: 'absolute',
                            bottom: -6,
                            right: -10,
                            fontFamily: 'fancyFont',
                            fontSize: '85%',
                            background: 'rgba(0,0,0,0.85)',
                            borderRadius: '10px',
                            px: 0.6,
                            lineHeight: 1.1,
                            whiteSpace: 'nowrap',
                          }}
                          style={{
                            color: ok ? accent : 'rgba(255, 120, 120, 0.95)',
                            border: `1px solid ${ok ? accent : 'rgba(255, 120, 120, 0.9)'}`,
                          }}
                        >
                          {cost.held}/{cost.amount}
                        </Typography>
                      </Box>
                    </GameTooltip>
                  );
                })}
              </Box>
            )}

            {onUnlock && (
              <GameTooltip
                disabled={canAfford || !disabledReason}
                provider={() => (
                  <GameTooltipBox>
                    {disabledReason?.split('\n').map((line, i) => (
                      <TooltipLine key={i}>{parseTooltipLine(line)}</TooltipLine>
                    ))}
                  </GameTooltipBox>
                )}
              >
                {/* Wrap the disabled Button in a Box so the GameTooltip still
                    receives mouse events: MUI's disabled Button blocks pointer
                    events, which would otherwise hide the tooltip. */}
                <Box sx={{ display: 'inline-block' }}>
                  <Button
                    onClick={handleUnlock}
                    onMouseEnter={() => playSfx('Hover')}
                    variant="contained"
                    disabled={!canAfford}
                    sx={{
                      px: 4,
                      background: 'rgb(30,30,30)',
                      fontSize: '120%',
                      fontWeight: 100,
                      border: '3px solid rgba(139, 115, 85, 0.6)',
                      '&:hover': {
                        color: 'gold',
                        border: '3px solid rgba(139, 115, 85, 0.9)',
                        background: 'rgb(40,40,40)',
                      },
                      '&:disabled': {
                        color: 'rgba(200, 170, 110, 0.4)',
                        border: '3px solid rgba(139, 115, 85, 0.25)',
                        background: 'rgb(20,20,20)',
                      },
                    }}
                  >
                    {canAfford ? t('Unlock') : `${t('Unlock')} ${t('(Missing Essence)')}`}
                  </Button>
                </Box>
              </GameTooltip>
            )}
          </Box>
        )}

        {/* Set Primary/Secondary buttons */}
        {isUnlocked && (onSetPrimary || onSetSecondary) && (
          <Box sx={{ mt: 3, width: '100%', display: 'flex', justifyContent: 'center', gap: 2 }}>
            {onSetPrimary && (
              <Button
                onClick={handleSetPrimary}
                onMouseEnter={() => playSfx('Hover')}
                disabled={isPrimary || isSecondary}
                variant="contained"
                sx={{
                  px: 3,
                  background: 'var(--afnm-speciesdetailsdialog-30-0)',
                  fontSize: '110%',
                  fontWeight: 100,
                  border: 'var(--afnm-speciesdetailsdialog-30-1)',
                  color: 'var(--afnm-speciesdetailsdialog-30-2)',
                  '&:hover': {
                    color: 'gold',
                    border: '3px solid gold',
                    background: 'rgb(40,40,40)',
                  },
                  '&:disabled': {
                    color: 'gold',
                    opacity: 0.7,
                  },
                }}
                style={cssVariableStyle({
                  '--afnm-speciesdetailsdialog-30-0': isPrimary
                    ? 'rgba(255, 215, 0, 0.3)'
                    : 'rgb(30,30,30)',
                  '--afnm-speciesdetailsdialog-30-1': isPrimary
                    ? '3px solid gold'
                    : '3px solid rgba(255, 215, 0, 0.6)',
                  '--afnm-speciesdetailsdialog-30-2': isPrimary ? 'gold' : undefined,
                })}
              >
                {isPrimary ? t('Primary') : t('Set Primary')}
              </Button>
            )}
            {onSetSecondary && (
              <Button
                onClick={handleSetSecondary}
                onMouseEnter={() => playSfx('Hover')}
                disabled={isSecondary || isPrimary}
                variant="contained"
                sx={{
                  px: 3,
                  background: 'var(--afnm-speciesdetailsdialog-31-0)',
                  fontSize: '110%',
                  fontWeight: 100,
                  border: 'var(--afnm-speciesdetailsdialog-31-1)',
                  color: 'var(--afnm-speciesdetailsdialog-31-2)',
                  '&:hover': {
                    color: 'silver',
                    border: '3px solid silver',
                    background: 'rgb(40,40,40)',
                  },
                  '&:disabled': {
                    color: 'silver',
                    opacity: 0.7,
                  },
                }}
                style={cssVariableStyle({
                  '--afnm-speciesdetailsdialog-31-0': isSecondary
                    ? 'rgba(192, 192, 192, 0.3)'
                    : 'rgb(30,30,30)',
                  '--afnm-speciesdetailsdialog-31-1': isSecondary
                    ? '3px solid silver'
                    : '3px solid rgba(192, 192, 192, 0.6)',
                  '--afnm-speciesdetailsdialog-31-2': isSecondary ? 'silver' : undefined,
                })}
              >
                {isSecondary ? t('Secondary') : t('Set Secondary')}
              </Button>
            )}
          </Box>
        )}
      </Box>

      {unveiling && (
        <SpeciesUnveilShader
          imageSrc={species.image}
          accentColor="#d4a851"
          onComplete={() => {
            const cb = unveilOnDoneRef.current;
            unveilOnDoneRef.current = undefined;
            setUnveiling(false);
            cb?.();
          }}
        />
      )}
    </GameDialog>
  );
};
