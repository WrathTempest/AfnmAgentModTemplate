import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { cssVariableStyle } from '../../util/inlineStyles';
import React, { useMemo, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { Add, Remove, ArrowUpward } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import {
  ESSENCE_TIER_COSTS,
  setAssignedTier,
  unlockEssenceTier,
} from '../../store/slices/breakthroughSlice';
import { removeItem } from '../../store/slices/inventorySlice';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import { TechniqueAvatar } from '../../components/game/techniques/TechniqueAvatar';
import { Technique } from '../../types/technique';
import { GameButton } from '../../components/mui/GameButton';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { createLifeformCombatEntity } from '../../util/createLifeformCombatEntity';
import { createLifeformBaseStats } from '../../util/createLifeformBaseStats';
import { getFigmentCombinedChain } from '../../util/getLifeformEvolutionChain';
import {
  getLifeformRealmForFigment,
  getLifeformRealmProgressForFigment,
} from '../../util/lifeformRealm';
import { lifeformMap } from '../../data/life/forms/forms';
import { essences } from '../../data/life/essence/essences';
import { LifeEssenceItem } from '../../types/item';
import { t } from '../../util/translation';
import energyOverlayImg from '../../assets/ui/energyOverlay.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { realms, realmToTier } from '../../types';

const essenceSparkleRules = Array.from({ length: 8 }, (_, i) => ({
  [`@keyframes essenceSparkle-${i}`]: {
    '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
    [`${20 + i * 8}%`]: { opacity: 0.7, transform: 'scale(1.1)' },
  },
}));

const MAX_POINTS = 9;
const TIER_COUNT = ESSENCE_TIER_COSTS.length;
const TECHNIQUE_BORDER = 'rgba(255, 215, 100, 0.95)';
const BUFF_BORDER = 'rgba(170, 130, 255, 0.95)';

interface EssenceManagerDialogProps {
  figmentId: string;
  assignedTiers: Record<string, number>;
  onClose: () => void;
}

/**
 * Inlined fancy bar that reuses the TitledBar's coloured gradient + sparkle
 * fill styling, but skips the inset overlay image that ships with TitledBar
 * (that image is sized for the cultivation bar's width and visibly tiles
 * at wider widths). Background, border and 8 sparkle particles match the
 * crafting bar pattern.
 */
const FancyEssenceBar: React.FC<{
  percentage: number;
  colour: string;
  seed?: string;
}> = ({ percentage, colour, seed = '' }) => {
  const clamped = Math.max(0, Math.min(percentage, 100));
  // Stable Y position per essence so adjacent bars do not share the exact
  // same energy texture window.
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) & 0xffffffff;
  }
  const energyY = 25 + (Math.abs(hash) % 50);
  const borderRadius = 11;
  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: 22,
        overflow: 'hidden',
      }}
      style={{
        borderRadius: `${borderRadius}px`,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'darkgrey',
          border: '1px solid gold',
        }}
        style={{
          borderRadius: `${borderRadius}px`,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          height: '100%',
          overflow: 'hidden',
          transition: 'width 0.3s linear',
        }}
        style={{
          width: `${clamped}%`,
          borderRight: clamped < 100 ? '1px solid rgba(0,0,0,0.5)' : 'none',
        }}
      >
        <Box
          sx={{ position: 'absolute', inset: 0 }}
          style={{
            background: colour,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            filter: 'brightness(0.3) saturate(2)',
          }}
          style={{
            background: colour,
            maskImage: `radial-gradient(ellipse 200px 100px at ${clamped > 0 ? (50 / clamped) * 100 : 50}% 50%, transparent 0%, transparent 35%, black 100%)`,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundSize: '500px auto',
            backgroundRepeat: 'no-repeat',
            pointerEvents: 'none',
            mixBlendMode: 'overlay',
            opacity: 0.25,
          }}
          style={{
            backgroundImage: `url(${safeUrlEncode(energyOverlayImg)})`,
            backgroundPosition: `50% ${energyY}%`,
          }}
        />
        {Array.from({ length: 8 }, (_, i) => (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              width: '3px',
              height: '3px',
              borderRadius: '50%',
              filter: 'brightness(1.5) saturate(1.5)',
              opacity: 0,
              ...essenceSparkleRules[i],
            }}
            style={{
              animation: `essenceSparkle-${i} ${3 + i * 0.4}s infinite ease-in-out`,
              background: colour,
              boxShadow: `0 0 6px ${colour}`,
              left: `${5 + i * 12}%`,
              top: `${20 + (i % 3) * 25}%`,
            }}
          />
        ))}
      </Box>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          border: '1px solid gold',
        }}
        style={{
          borderRadius: `${borderRadius}px`,
        }}
      />
    </Box>
  );
};

/**
 * Three-segment radial drawn just outside the orb. Each segment is one
 * tier (T1, T2, T3) starting at the top and going clockwise. Achieved
 * tiers are filled solid; the next tier shows a partial fill matching the
 * player's owned/cost progress; future tiers are empty.
 */
const TierPips: React.FC<{
  unlocked: number;
  owned: number;
  nextCost: number;
  colour: string;
}> = ({ unlocked, colour }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.6,
      }}
    >
      {[1, 2, 3, 4].map((tier) => {
        const isAchieved = tier <= unlocked;
        return (
          <Box
            key={tier}
            sx={{
              position: 'relative',
              width: 14,
              height: 14,
              borderRadius: '50%',
              background: 'rgba(10, 6, 4, 0.9)',
              overflow: 'hidden',
            }}
            style={{
              border: `1.5px solid ${isAchieved ? colour : 'rgba(120, 100, 60, 0.5)'}`,
              boxShadow: isAchieved ? `0 0 8px ${colour}` : 'inset 0 0 3px rgba(0,0,0,0.7)',
            }}
          >
            {isAchieved && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 2,
                  borderRadius: '50%',
                }}
                style={{
                  background: colour,
                  boxShadow: `0 0 4px ${colour}`,
                }}
              />
            )}
          </Box>
        );
      })}
    </Box>
  );
};

interface RewardIconProps {
  kind: 'technique' | 'buff';
  src: string;
  active: boolean;
  tooltip: React.ReactNode;
}

const RewardIcon: React.FC<RewardIconProps> = ({ kind, src, active, tooltip }) => {
  const border = kind === 'technique' ? TECHNIQUE_BORDER : BUFF_BORDER;
  return (
    <GameTooltip provider={() => <>{tooltip}</>}>
      <Box
        component="img"
        src={src}
        alt=""
        sx={{
          width: 48,
          height: 48,
          borderRadius: '50%',
          background: 'rgba(0,0,0,0.5)',
          objectFit: 'contain',
          padding: '2px',
          cursor: 'pointer',
          transition: 'filter 0.2s, box-shadow 0.2s',
        }}
        style={{
          border: `3px solid ${border}`,
          boxShadow: active ? `0 0 10px ${border}` : 'none',
          filter: active ? undefined : 'grayscale(0.7) brightness(0.5)',
        }}
      />
    </GameTooltip>
  );
};

export const EssenceManagerDialog: React.FC<EssenceManagerDialogProps> = ({
  figmentId,
  assignedTiers,
  onClose,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);
  const essenceTiersUnlocked = breakthrough.lifeFlourishing?.essenceTiersUnlocked ?? {};
  const figmentEnhancementBoost = breakthrough.lifeFlourishing?.figmentUpgrades?.enhancement ?? 0;
  const withBoost = (tech: Technique): Technique =>
    figmentEnhancementBoost > 0
      ? {
          ...tech,
          enhancement: (tech.enhancement ?? 0) + figmentEnhancementBoost,
        }
      : tech;

  // Tooltip entity derives from the figment's lifeform stats, not the player's
  // gear (issue #9971).
  const storedFigment = useMemo(
    () => breakthrough.lifeFlourishing?.storedFigments?.find((f) => f.id === figmentId),
    [breakthrough.lifeFlourishing, figmentId],
  );
  const primaryForm = storedFigment?.primarySpecies
    ? lifeformMap[storedFigment.primarySpecies]
    : undefined;
  const combinedChain = useMemo(
    () =>
      storedFigment?.primarySpecies
        ? getFigmentCombinedChain(storedFigment.primarySpecies, storedFigment.secondarySpecies)
        : [],
    [storedFigment],
  );
  const combatEntity = useMemo(() => {
    const realm = storedFigment
      ? getLifeformRealmForFigment(storedFigment).realm
      : (primaryForm?.realm ?? player.realm);
    const realmProgress = storedFigment
      ? getLifeformRealmProgressForFigment(storedFigment)
      : player.realmProgress;
    const form = primaryForm ?? {
      role: '',
      species: '',
      image: '',
      unlockCost: [],
      realm,
      buffs: [],
      techniques: [],
    };
    return createLifeformCombatEntity(
      form,
      createLifeformBaseStats(realm),
      realm,
      realmProgress,
      combinedChain,
      assignedTiers,
      breakthrough.lifeFlourishing?.figmentUpgrades,
      player.socialStats?.battlesense,
    );
  }, [
    primaryForm,
    player.realm,
    player.realmProgress,
    player.socialStats?.battlesense,
    storedFigment,
    combinedChain,
    assignedTiers,
    breakthrough.lifeFlourishing?.figmentUpgrades,
  ]);

  const ownedCounts = useMemo(() => {
    const m = new Map<string, number>();
    inventoryItems.forEach((item) => {
      m.set(item.name, (m.get(item.name) ?? 0) + item.stacks);
    });
    return m;
  }, [inventoryItems]);

  const pointsUsed = useMemo(
    () => Object.values(assignedTiers).reduce((sum, tier) => sum + tier, 0),
    [assignedTiers],
  );
  const pointsRemaining = MAX_POINTS - pointsUsed;

  const [confirmTarget, setConfirmTarget] = useState<LifeEssenceItem | null>(null);

  const confirmUnlock = () => {
    if (!confirmTarget) return;
    const current = essenceTiersUnlocked[confirmTarget.name] ?? 0;
    if (current >= TIER_COUNT) return;
    const cost = ESSENCE_TIER_COSTS[current];
    const owned = ownedCounts.get(confirmTarget.name) ?? 0;
    if (owned < cost) return;
    playSfx('Confirm');
    dispatch(removeItem({ name: confirmTarget.name, stacks: cost }));
    dispatch(unlockEssenceTier(confirmTarget.name));
    setConfirmTarget(null);
  };

  const handleAssignDelta = (
    essence: LifeEssenceItem,
    delta: number,
    applyAsFarAsPossible = false,
  ) => {
    const current = assignedTiers[essence.name] ?? 0;
    const unlockedCap = essenceTiersUnlocked[essence.name] ?? 0;
    const target = applyAsFarAsPossible
      ? delta > 0
        ? Math.min(current + pointsRemaining, unlockedCap)
        : 0
      : Math.max(0, Math.min(current + delta, unlockedCap));
    if (target === current) return;
    if (delta > 0 && target - current > pointsRemaining) return;
    playSfx(delta > 0 ? 'Select' : 'Cancel');
    dispatch(setAssignedTier({ figmentId, essence: essence.name, tier: target }));
  };

  const visibleEssences = essences
    .filter((essence) => {
      const unlocked = essenceTiersUnlocked[essence.name] ?? 0;
      const owned = ownedCounts.get(essence.name) ?? 0;
      return unlocked > 0 || owned > 0;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <GameDialog
      id="essence-manager"
      onClose={onClose}
      width="lg"
      height="82vh"
      showBackdrop
      borderType="mystic"
      title={t('Essences  ({used} / {max} points)', {
        used: pointsUsed,
        max: MAX_POINTS,
      })}
    >
      <GameFlowBinding flow={() => defineGameFlow(
        z.object({
          unlock: z.array(z.object({ essence: z.string(), tier: z.number().int().min(1).max(TIER_COUNT) }).strict()).max(100).default([]),
          assigned: z.array(z.object({ essence: z.string(), tier: z.number().int().min(1).max(TIER_COUNT) }).strict()).max(MAX_POINTS),
        }).strict(),
        {
          name: 'configure_essences',
          description: "Unlock selected essence tiers and replace this figment's complete allocation. Validates all quantities and the nine-point budget before spending essences. Unlock tiers are final target tiers, not increments.",
          priority: 0,
          state: { figmentId, assignedTiers, maxPoints: MAX_POINTS, tierCosts: ESSENCE_TIER_COSTS },
          options: visibleEssences.map(essence => ({ id: essence.name, owned: ownedCounts.get(essence.name) ?? 0, unlocked: essenceTiersUnlocked[essence.name] ?? 0 })),
          plan(input) {
            if (!storedFigment) throw new Error('Figment unavailable.');
            const caps = { ...essenceTiersUnlocked };
            const seen = new Set<string>();
            const upgrades = input.unlock.map(entry => {
              const essence = visibleEssences.find(item => item.name === entry.essence);
              const current = caps[entry.essence] ?? 0;
              if (!essence || seen.has(entry.essence) || entry.tier < current) throw new Error('Unknown, repeated or already higher essence tier.');
              seen.add(entry.essence);
              const cost = ESSENCE_TIER_COSTS.slice(current, entry.tier).reduce((sum, value) => sum + value, 0);
              if (cost > (ownedCounts.get(entry.essence) ?? 0)) throw new Error('Insufficient essence for requested tiers.');
              caps[entry.essence] = entry.tier;
              return { name: entry.essence, current, target: entry.tier, cost };
            });
            seen.clear();
            let points = 0;
            for (const entry of input.assigned) {
              if (seen.has(entry.essence) || entry.tier > (caps[entry.essence] ?? 0)) throw new Error('Repeated essence or locked tier.');
              seen.add(entry.essence);
              points += entry.tier;
            }
            if (points > MAX_POINTS) throw new Error('Essence allocation exceeds nine points.');
            return { summary: { upgrades, assigned: input.assigned, points }, commit: () => {
              for (const upgrade of upgrades) {
                if (upgrade.cost) dispatch(removeItem({ name: upgrade.name, stacks: upgrade.cost }));
                for (let tier = upgrade.current; tier < upgrade.target; tier++) dispatch(unlockEssenceTier(upgrade.name));
              }
              for (const essence of Object.keys(assignedTiers)) dispatch(setAssignedTier({ figmentId, essence, tier: 0 }));
              for (const entry of input.assigned) dispatch(setAssignedTier({ figmentId, essence: entry.essence, tier: entry.tier }));
              playSfx('Confirm');
            } };
          },
        },
      )} />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
        }}
      >
        <Box sx={{ flex: 1, overflow: 'auto', px: 1.5, py: 1.5 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
            }}
          >
            {visibleEssences.map((essence) => {
              const unlocked = essenceTiersUnlocked[essence.name] ?? 0;
              const assignedTier = assignedTiers[essence.name] ?? 0;
              const owned = ownedCounts.get(essence.name) ?? 0;
              const isMaxed = unlocked >= TIER_COUNT;
              const nextCost = isMaxed ? 0 : ESSENCE_TIER_COSTS[unlocked];
              const canAfford = !isMaxed && owned >= nextCost;
              const fillPct = (assignedTier / TIER_COUNT) * 100;
              const canAdd = assignedTier < unlocked && pointsRemaining > 0;
              const canRemove = assignedTier > 0;

              return (
                <Box
                  key={essence.name}
                  sx={{
                    display: 'flex',
                    alignItems: 'stretch',
                    gap: 2.5,
                    px: 2,
                    py: 1.5,
                    borderRadius: '8px',
                    border: `2px solid rgba(190, 170, 81, 0.2)`,
                    background: `linear-gradient(135deg, rgba(20, 14, 8, 0.2) 0%, rgba(206, 186, 98, 0.2) 100%)`,
                    boxShadow: `inset 0 0 18px rgba(209, 190, 107, 0.2), 0 2px 6px rgba(0, 0, 0, 0.5)`,
                    minHeight: 120,
                  }}
                >
                  {/* Big essence orb. Tier progression is drawn as a radial
                      around the orb, and a single upgrade button overlaps the
                      top edge. */}
                  <Box
                    sx={{
                      position: 'relative',
                      width: 120,
                      flexShrink: 0,
                      mt: '-10px',
                      mb: '-5px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Box
                      sx={{
                        position: 'relative',
                        width: 96,
                        height: 96,
                        mt: 1.5,
                        flexShrink: 0,
                      }}
                    >
                      <Box
                        sx={{
                          position: 'absolute',
                          inset: 0,
                          borderRadius: '50%',
                          overflow: 'hidden',
                          zIndex: 2,
                        }}
                        style={{
                          border: `2px solid ${essence.color}`,
                          boxShadow: `0 0 15px ${essence.color}55`,
                        }}
                      >
                        <Box
                          component="img"
                          src={essence.icon}
                          alt={essence.name}
                          sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </Box>
                      {/* Upgrade button overlapping the top of the orb */}
                      <Box
                        sx={{
                          position: 'absolute',
                          top: -10,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          zIndex: 3,
                        }}
                      >
                        <GameIconButton
                          disabled={isMaxed}
                          fancyBorder={canAfford && !isMaxed}
                          onClick={() => setConfirmTarget(essence)}
                          tooltip={
                            isMaxed
                              ? t('Fully upgraded')
                              : canAfford
                                ? t('Upgrade available ({owned}/{cost})', {
                                    n: unlocked + 1,
                                    owned,
                                    cost: nextCost,
                                  })
                                : t('Need {n} more to upgrade ({owned}/{cost})', {
                                    n: nextCost - owned,
                                    owned,
                                    cost: nextCost,
                                  })
                          }
                        >
                          <ArrowUpward />
                        </GameIconButton>
                      </Box>
                      {/* Tier pips overlap the BOTTOM edge of the orb */}
                      <Box
                        sx={{
                          position: 'absolute',
                          bottom: 0,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          background: 'rgba(10, 6, 4, 0.92)',
                          borderRadius: '12px',
                          px: 0.8,
                          py: 0.4,
                          zIndex: 3,
                        }}
                        style={{
                          border: `1px solid ${essence.color}88`,
                        }}
                      >
                        <TierPips
                          unlocked={unlocked}
                          owned={owned}
                          nextCost={nextCost}
                          colour={essence.color}
                        />
                      </Box>
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      width: '1px',
                      alignSelf: 'stretch',
                      background: `rgba(190, 170, 81, 0.2)`,
                    }}
                  />

                  {/* Assign column. Label sits above, +/- row aligns with the
                      progress bar so the controls visually correspond. */}
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      minWidth: 180,
                      flexShrink: 0,
                    }}
                  >
                    <Typography
                      style={{
                        color: essence.color,
                      }}
                      sx={{
                        fontFamily: 'fancyFont',
                        mb: '5px',
                        opacity: 0.85,
                      }}
                    >
                      {t('{name} ({tier})', {
                        name: t(essence.displayName ?? essence.name),
                        tier: t(realmToTier[realms[unlocked]], {}, 'realm'),
                      })}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: '80%',
                        mb: '-5px',
                        opacity: 0.85,
                      }}
                    >
                      {t('Assigned')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.8,
                      }}
                    >
                      <GameIconButton
                        disabled={!canRemove}
                        onClick={(event) => handleAssignDelta(essence, -1, event.ctrlKey)}
                        onContextMenu={(event) => {
                          event.preventDefault();
                          handleAssignDelta(essence, -1, true);
                        }}
                        tooltip={t(
                          'Ctrl+Click or right-click to remove all assigned essence tiers',
                        )}
                      >
                        <Remove />
                      </GameIconButton>
                      <Typography
                        sx={{
                          fontFamily: 'fancyFont',
                          fontSize: '160%',
                          minWidth: 32,
                          textAlign: 'center',
                        }}
                        style={{
                          textShadow: assignedTier > 0 ? `0 0 8px gold` : 'none',
                        }}
                      >
                        {assignedTier}
                      </Typography>
                      <GameIconButton
                        disabled={!canAdd}
                        onClick={(event) => handleAssignDelta(essence, 1, event.ctrlKey)}
                        onContextMenu={(event) => {
                          event.preventDefault();
                          handleAssignDelta(essence, 1, true);
                        }}
                        tooltip={t(
                          'Ctrl+Click or right-click to assign as many essence tiers as your points allow',
                        )}
                      >
                        <Add />
                      </GameIconButton>
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      width: '1px',
                      alignSelf: 'stretch',
                      background: `rgba(190, 170, 81, 0.2)`,
                    }}
                  />

                  {/* Progress bar + reward icons. Bottom-aligned so the bar
                      lines up with the assign column's +/- controls. */}
                  <Box
                    sx={{
                      position: 'relative',
                      flex: 1,
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      pb: 0.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        mb: 0.8,
                      }}
                    >
                      {essence.thresholds.map((threshold, i) => {
                        const active = assignedTier >= threshold.level;
                        return (
                          <Box
                            key={'tg' + i}
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              flex: 1,
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                gap: 0.5,
                              }}
                            >
                              {threshold.techniques.map((tech, j) => {
                                const boosted = withBoost(tech);
                                return (
                                  <RewardIcon
                                    key={'t' + j}
                                    kind="technique"
                                    src={tech.icon ?? ''}
                                    active={active}
                                    tooltip={
                                      <TechniqueTooltip
                                        technique={boosted}
                                        entity={combatEntity}
                                        opponent={undefined}
                                      />
                                    }
                                  />
                                );
                              })}
                              {threshold.buffs.map((buff, j) => (
                                <RewardIcon
                                  key={'b' + j}
                                  kind="buff"
                                  src={buff.icon}
                                  active={active}
                                  tooltip={<BuffTooltip buff={buff} entity={combatEntity} />}
                                />
                              ))}
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                    <Box sx={{ position: 'relative' }}>
                      <FancyEssenceBar
                        percentage={fillPct}
                        colour={essence.color}
                        seed={essence.name}
                      />
                      {/* Tier tick markers along the bar */}
                      {Array.from({ length: TIER_COUNT - 1 }, (_, idx) => idx + 1).map((tier) => {
                        const pct = (tier / TIER_COUNT) * 100;
                        const achieved = assignedTier >= tier;
                        return (
                          <Box
                            key={'tick' + tier}
                            sx={{
                              position: 'absolute',
                              top: 0,
                              bottom: 0,
                              width: 2,
                              transform: 'translateX(-50%)',
                              pointerEvents: 'none',
                              zIndex: 4,
                            }}
                            style={{
                              left: `${pct}%`,
                              background: achieved
                                ? 'rgba(255, 250, 220, 0.95)'
                                : 'rgba(0, 0, 0, 0.65)',
                              boxShadow: achieved
                                ? `0 0 6px ${essence.color}`
                                : 'inset 0 0 2px rgba(0,0,0,0.8)',
                            }}
                          />
                        );
                      })}
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>

      {confirmTarget &&
        (() => {
          const current = essenceTiersUnlocked[confirmTarget.name] ?? 0;
          // Defensive: never render the upgrade modal for a fully-upgraded
          // essence. The upgrade button is disabled in that state, but this
          // guard prevents the "Cost: undefined" broken modal that the player
          // reported if the state ever opens here anyway.
          if (current >= TIER_COUNT) return null;
          const cost = ESSENCE_TIER_COSTS[current];
          const owned = ownedCounts.get(confirmTarget.name) ?? 0;
          const threshold = confirmTarget.thresholds.find((th) => th.level === current + 1);
          return (
            <GameDialog
              id="essence-unlock-confirm"
              onClose={() => setConfirmTarget(null)}
              width="sm"
              height="50vh"
              showBackdrop
              borderType="mystic"
              title={t('{name} ({tier})', {
                name: confirmTarget.name,
                tier: t(realmToTier[realms[current]], {}, 'realm'),
              })}
            >
              <Box
                sx={{
                  flexGrow: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                />
                <Typography
                  sx={{
                    fontSize: '110%',
                    textAlign: 'center',
                  }}
                >
                  {t('Do you want to permanently upgrade your mastery of {essence}?', {
                    n: current + 1,
                    essence: t(confirmTarget.name),
                  })}
                </Typography>
                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                />
                {threshold && (threshold.techniques.length > 0 || threshold.buffs.length > 0) && (
                  <Box>
                    <Typography
                      sx={{
                        fontSize: '100%',
                        fontFamily: 'fancyFont',
                        textAlign: 'center',
                        mb: 0.5,
                      }}
                    >
                      {t('When assigned this will unlock:')}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 1,
                        flexDirection: 'column',
                        alignItems: 'center',
                      }}
                    >
                      {threshold.techniques.map((tech, i) => {
                        const boosted = withBoost(tech);
                        return (
                          <GameTooltip
                            key={'t' + i}
                            provider={() => (
                              <TechniqueTooltip
                                technique={boosted}
                                entity={combatEntity}
                                opponent={undefined}
                              />
                            )}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.8,
                              }}
                            >
                              <TechniqueAvatar
                                technique={boosted}
                                entity={combatEntity}
                                size="small"
                                sx={{
                                  width: 38,
                                  height: 38,
                                  border: 'var(--afnm-ring-essencemanagerdialog-60-0)',
                                  borderRadius: '50%',
                                }}
                                style={cssVariableStyle({
                                  '--afnm-ring-essencemanagerdialog-60-0': `3px solid ${TECHNIQUE_BORDER}`,
                                })}
                              />
                              <Typography
                                sx={{
                                  fontSize: '95%',
                                }}
                              >
                                {t(tech.name)}
                              </Typography>
                            </Box>
                          </GameTooltip>
                        );
                      })}
                      {threshold.buffs.map((buff, i) => (
                        <GameTooltip
                          key={'b' + i}
                          provider={() => <BuffTooltip buff={buff} entity={combatEntity} />}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.8,
                            }}
                          >
                            <Box
                              component="img"
                              src={buff.icon}
                              alt={buff.name}
                              sx={{
                                width: 38,
                                height: 38,
                                borderRadius: '50%',
                                background: 'rgba(0,0,0,0.5)',
                              }}
                              style={{
                                border: `3px solid ${BUFF_BORDER}`,
                              }}
                            />
                            <Typography
                              sx={{
                                fontSize: '95%',
                              }}
                            >
                              {t(buff.name)}
                            </Typography>
                          </Box>
                        </GameTooltip>
                      ))}
                    </Box>
                  </Box>
                )}
                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                />
                <Typography
                  sx={{
                    fontSize: '100%',
                    textAlign: 'center',
                    opacity: 0.85,
                  }}
                >
                  {t('Cost: {cost} {essence} (held {owned})', {
                    cost,
                    essence: t(confirmTarget.name),
                    owned,
                  })}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    alignSelf: 'center',
                    gap: 1,
                    mb: 1,
                  }}
                >
                  <GameButton
                    disabled={owned < cost}
                    fancyBorder={owned >= cost}
                    keybinding="Enter"
                    onClick={confirmUnlock}
                  >
                    {t('Confirm')}
                  </GameButton>
                </Box>
              </Box>
            </GameDialog>
          );
        })()}
    </GameDialog>
  );
};
