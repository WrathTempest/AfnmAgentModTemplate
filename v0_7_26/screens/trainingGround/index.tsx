import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import type { RootState } from '../../store';
import { initCombat } from '../../store/slices/combatSlice';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { figmentToPartyMember } from '../../util/figmentToPartyMember';
import { lifeformMap } from '../../data/life/forms/forms';
import { realms } from '../../types/realm';
import { invalidateEntityHash } from '../../util/combatEntityHash';
import { useContext, useRef, useState } from 'react';
import { z } from 'zod';
import { useGameFlow } from '../../mcp/useGameFlow';
import { defineGameFlow } from '../../mcp/gameFlows';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { navigate } from '../../store/slices/screenSlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import BackgroundImage from '../../components/mui/BackgroundImage';
import PlayerComponent from '../../components/game/PlayerComponent';

// Import components
import { PuppetType } from '../../types/trainingGround';
import { severedPuppetStrings } from '../../data/items/trophies/severedPuppetStrings';
import { puppetTypes } from './puppetData';
import { beastPuppetTypes, getBeastPuppetLevel, isBeastPuppetUnlocked } from './beastPuppetData';
import { PuppetDisplay } from './PuppetDisplay';
import { CombatPreparationDialog } from './CombatPreparationDialog';
import { BORDER_INSET } from './TrainingGroundLayout';

// Import assets
import background from '../../assets/screens/trainingGround/bg.png';
import { GameCloseButton } from '../../components/mui/GameCloseButton';
import { GameButton } from '../../components/mui/GameButton';
import { t } from '../../util/translation';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';
import { ControllerContext } from '../../components/controller/ControllerContext';
import { ControllerGlyph } from '../../components/controller/ControllerGlyph';

export const TrainingGroundScreen: React.FC = () => {
  const flowRef = useRef<HTMLDivElement>(null);
  const controllerActive = useContext(ControllerContext).active;
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const analytics = useAnalytics();

  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const { flags } = useGameFlags();

  const [selectedPuppet, setSelectedPuppet] = useState<PuppetType | null>(null);
  const [selectedTier, setSelectedTier] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'puppets' | 'beasts'>(() =>
    localStorage.getItem('trainingGroundActiveTab') === 'beasts' ? 'beasts' : 'puppets',
  );
  const selectTab = (tab: 'puppets' | 'beasts') => {
    setActiveTab(tab);
    localStorage.setItem('trainingGroundActiveTab', tab);
  };
  const availableBeasts = beastPuppetTypes.filter((puppet) => isBeastPuppetUnlocked(puppet, flags));
  const displayedPuppets = activeTab === 'puppets' ? puppetTypes : availableBeasts;

  // Win Escape over PlayerComponent's priority-0 player-menu binding while
  // leaving the rest of the player hotkeys available at the same integer tier.
  useKeybinding(0.1, {
    Escape: () => {
      if (selectedPuppet) {
        setSelectedPuppet(null);
        playSfx('ChangeTab');
      } else {
        playSfx('Cancel');
        dispatch(navigate('location'));
      }
    },
  });

  // Get puppet progress from game flags
  const getPuppetVariantId = (puppetId: string): string => {
    const beast = beastPuppetTypes.find((puppet) => puppet.id === puppetId);
    if (!beast?.baseRealm || !beast.baseRealmProgress) return puppetId;

    const { realm, progress } = getBeastPuppetLevel(
      beast.baseRealm,
      beast.baseRealmProgress,
      player.realm,
      player.realmProgress,
    );
    return `${puppetId}-${realm}-${progress}`;
  };

  const getPuppetTierId = (puppetId: string): string => {
    return `trainingGround-${getPuppetVariantId(puppetId)}-tier`;
  };

  const getPuppetLastTierId = (puppetId: string): string => {
    return `trainingGround-${getPuppetVariantId(puppetId)}-lastTier`;
  };

  const getPuppetWasAtMaxId = (puppetId: string): string => {
    return `trainingGround-${getPuppetVariantId(puppetId)}-wasAtMax`;
  };

  const getPuppetTier = (puppetId: string): number => {
    const flagKey = getPuppetTierId(puppetId);
    return flags[flagKey] || 0;
  };

  // Cap for the tier selector. Lets the player navigate to any level they
  // choose (no longer clamped to "next tier only"). Used for the +/- buttons
  // and the click-to-edit input in the preparation dialog.
  const PUPPET_TIER_INPUT_CAP = 9999;

  // Upper bound of the tier the player is allowed to fight this puppet at.
  const getMaxTierForPuppet = (_puppet: PuppetType) => PUPPET_TIER_INPUT_CAP;

  // Get the tier to pre-select when opening a puppet dialog.
  // Remembers the last tier fought. If the player has never fought or was
  // previously clamped to the next tier (legacy "wasAtMax"), default to the
  // next un-beaten tier rather than the input cap.
  const getInitialTierForPuppet = (puppet: PuppetType): number => {
    const lastTier = flags[getPuppetLastTierId(puppet.id)] || 0;
    const wasAtMax = flags[getPuppetWasAtMaxId(puppet.id)] || 0;
    const nextTier = getPuppetTier(puppet.id) + 1;

    if (lastTier <= 0 || wasAtMax) return nextTier;
    return Math.min(lastTier, PUPPET_TIER_INPUT_CAP);
  };

  const handlePuppetClick = (puppet: PuppetType) => {
    setSelectedPuppet(puppet);
    setSelectedTier(getInitialTierForPuppet(puppet));
    playSfx('Select');
  };

  const storedFigments = breakthrough.lifeFlourishing?.storedFigments ?? [];
  const evokedFigmentId = breakthrough.lifeFlourishing?.evokedFigmentId;
  const activeFigment = storedFigments.find((f) => f.id === evokedFigmentId) ?? storedFigments[0];
  const figmentAvailable = realms.indexOf(player.realm) >= realms.indexOf('lifeFlourishing') &&
    !!activeFigment?.primarySpecies && Object.hasOwn(lifeformMap, activeFigment.primarySpecies);

  const handleChallenge = (
    puppet: PuppetType,
    tier: number,
    disableTechniqueEnhancement: boolean,
    disableCrit: boolean,
    fightAsFigment: boolean,
  ) => {
    playSfx('Select');

    analytics.addDesignEvent(['trainingGround'], {
      [`${puppet.id}-${player.realm}-${player.realmProgress}`]: tier,
    });

    // Remember the tier the player is fighting at so the dialog reopens at the same level
    dispatch(setFlag({ flag: getPuppetLastTierId(puppet.id), value: tier }));
    dispatch(
      setFlag({
        flag: getPuppetWasAtMaxId(puppet.id),
        value: tier === getMaxTierForPuppet(puppet) ? 1 : 0,
      }),
    );

    const enemy = puppet.createPuppet(tier, player.realm, player.realmProgress);

    const currentMultiplier = puppet.baseMultiplier + (tier - 1) * puppet.multiplierGrowth;
    if (!puppet.isBeast) {
      enemy.statMultipliers = {
        power: currentMultiplier,
        hp: currentMultiplier,
      };
    }

    // When the player ticks "Fight as figment" in the dialog, the figment
    // swaps into the player slot for this fight so designers can iterate
    // on the figment's stances against this puppet's enemy. Tier scaling
    // still applies via statMultipliers above.
    if (fightAsFigment && activeFigment) {
      const figmentConfig = figmentToPartyMember(
        activeFigment,
        player,
        breakthrough.lifeFlourishing?.figmentUpgrades,
        player.realm,
        player.realmProgress,
        flags,
      );
      if (figmentConfig?.preconfiguredCombatEntity) {
        const figmentCombat = figmentConfig.preconfiguredCombatEntity;
        invalidateEntityHash(figmentCombat);
        figmentCombat.stats.hp =
          getVariablesFromEntity(figmentCombat).get('maxhp') ?? figmentCombat.stats.maxhp;

        const playerForCombat = {
          ...player,
          stances: activeFigment.stances,
          knownTechniques: figmentConfig.stances
            .flatMap((s) => s.techniques)
            .map((tec) => ({
              name: tec.name,
              enhancement: tec.enhancement ?? 0,
            })),
          currentStyle: undefined,
        };

        // A figment fights alone. Like createEnemyCombatEntity, treat zero as a 1× multiplier.
        for (const phase of [enemy, ...(enemy.phases ?? [])]) {
          phase.statMultipliers = {
            hp: (phase.statMultipliers?.hp || 1) / 2,
            power: (phase.statMultipliers?.power || 1) / 2,
          };
        }

        // Figment training has its own trophy. Regular puppet drops belong to player-led fights.
        enemy.drops = puppet.id === 'merciless' ? [{ item: severedPuppetStrings, chance: 1, amount: 1 }] : [];
        const combat = createEnemyCombatEntity(enemy, flags);

        dispatch(
          initCombat({
            player: playerForCombat,
            playerState: figmentCombat,
            breakthrough,
            enemies: [enemy],
            enemyState: combat,
            background: background,
            screenEffect: 'dust',
            trainingMode: true,
            combatVictoryFlag: {
              flag: getPuppetTierId(puppet.id),
              value: Math.max(getPuppetTier(puppet.id), tier),
            },
          }),
          flags,
        );

        setSelectedPuppet(null);
        return;
      }
    }

    const playerCombat = createPlayerCombatEntity(player, breakthrough);
    playerCombat.stats.hp =
      getVariablesFromEntity(playerCombat).get('maxhp') ?? playerCombat.stats.maxhp;

    // Create combat entity from the enemy
    const combat = createEnemyCombatEntity(enemy, flags);

    dispatch(
      initCombat({
        player: player,
        playerState: playerCombat,
        breakthrough,
        enemies: [enemy],
        enemyState: combat,
        background: background,
        screenEffect: 'dust',
        noEnhancement: disableTechniqueEnhancement,
        noCrit: disableCrit,
        trainingMode: true,
        combatVictoryFlag: {
          flag: getPuppetTierId(puppet.id),
          value: Math.max(getPuppetTier(puppet.id), tier),
        },
      }),
      flags,
    );

    setSelectedPuppet(null);
  };

  const flowPuppets = [...puppetTypes, ...availableBeasts];
  useGameFlow(flowRef, () =>
    defineGameFlow(
      z
        .object({
          puppet: z.string().min(1),
          tier: z.number().int().min(1).max(PUPPET_TIER_INPUT_CAP),
          disableTechniqueEnhancement: z.boolean().default(false),
          disableCrit: z.boolean().default(false),
          fightAsFigment: z.boolean().default(false),
        })
        .strict(),
      {
        name: 'training_challenge',
        description:
          'Choose the opponent, tier and training modifiers and begin a practice fight in one action.',
        priority: 0,
        state: {
          realm: player.realm,
          progress: player.realmProgress,
          maxTier: PUPPET_TIER_INPUT_CAP,
          figmentAvailable,
          figmentId: figmentAvailable ? activeFigment.id : undefined,
        },
        options: flowPuppets.map((puppet) => ({
          id: puppet.id,
          name: t(puppet.name),
          beatenTier: getPuppetTier(puppet.id),
          suggestedTier: getInitialTierForPuppet(puppet),
          beast: !!puppet.isBeast,
        })),
        plan: (input) => {
          const puppet = flowPuppets.find((entry) => entry.id === input.puppet);
          if (!puppet) throw new Error('Opponent unavailable.');
          if (input.fightAsFigment && !figmentAvailable)
            throw new Error('No figment available.');
          if (input.fightAsFigment && (input.disableCrit || input.disableTechniqueEnhancement))
            throw new Error('Training modifiers are available only when fighting as the player.');
          return {
            summary: input,
            commit: () =>
              handleChallenge(
                puppet,
                input.tier,
                input.disableTechniqueEnhancement,
                input.disableCrit,
                input.fightAsFigment,
              ),
          };
        },
      },
    ),
  );

  return (
    <Box
      ref={flowRef}
      sx={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}
    >
      <BackgroundImage image={background} screenEffect={'dust'} />

      {/* Close button in top right */}
      <GameCloseButton
        onClick={() => {
          playSfx('Cancel');
          dispatch(navigate('location'));
        }}
        sx={{
          position: 'absolute', // Align with border corner position + small offset
          zIndex: 10,
          width: '75px',
          height: '75px',
        }}
        style={{
          top: `${BORDER_INSET + 10}px`,
          right: `${BORDER_INSET + 10}px`,
        }}
      />

      <Box
        role="tablist"
        data-controller-tabs
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          zIndex: 11,
          display: 'flex',
          justifyContent: 'center',
          gap: 2,
          pointerEvents: 'none',
        }}
        style={{
          top: `${BORDER_INSET + 20}px`,
        }}
      >
        {controllerActive && <ControllerGlyph button="previous" />}
        <GameButton
          role="tab"
          aria-selected={activeTab === 'puppets'}
          tabIndex={controllerActive ? -1 : 0}
          onClick={() => selectTab('puppets')}
          selected={activeTab === 'puppets'}
          aria-pressed={activeTab === 'puppets'}
          sx={{
            width: '180px',
            transform: 'var(--afnm-index-4-0)',
            transition: 'filter 0.2s ease, transform 0.2s ease',
            pointerEvents: 'auto',
          }}
          style={cssVariableStyle({
            '--afnm-index-4-0': activeTab === 'puppets' ? 'scale(1.05)' : undefined,
            filter:
              activeTab === 'puppets'
                ? 'brightness(1.15) saturate(1.2)'
                : 'brightness(0.75) saturate(0.7)',
          })}
        >
          {t('Sect Puppets')}
        </GameButton>
        <GameButton
          role="tab"
          aria-selected={activeTab === 'beasts'}
          tabIndex={controllerActive ? -1 : 0}
          onClick={() => selectTab('beasts')}
          selected={activeTab === 'beasts'}
          aria-pressed={activeTab === 'beasts'}
          sx={{
            width: '180px',
            transform: 'var(--afnm-index-5-0)',
            transition: 'filter 0.2s ease, transform 0.2s ease',
            pointerEvents: 'auto',
          }}
          style={cssVariableStyle({
            '--afnm-index-5-0': activeTab === 'beasts' ? 'scale(1.05)' : undefined,
            filter:
              activeTab === 'beasts'
                ? 'brightness(1.15) saturate(1.2)'
                : 'brightness(0.75) saturate(0.7)',
          })}
        >
          {t('Beast Puppets')}
        </GameButton>
        {controllerActive && <ControllerGlyph button="next" />}
      </Box>

      {/* Training Hall with row-based puppet layout */}
      <Box
        sx={{
          position: 'absolute',
          left: `0`, // Padding from left border
          right: `0`,
          bottom: '80px',
          display: 'flex',
          justifyContent: 'center',
          overflowY: 'auto',
        }}
        style={{
          top: activeTab === 'beasts' ? '140px' : '-150px',
          paddingTop: activeTab === 'beasts' ? '20px' : '80px',
          alignItems: activeTab === 'beasts' ? 'flex-start' : 'center',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 280px))',
            gap: '60px 40px', // row gap, column gap
            alignItems: 'end',
            justifyContent: 'center',
            justifyItems: 'center',
            width: '100%',
            maxWidth: '1400px', // Limit maximum width for very wide screens
            padding: '20px',
          }}
        >
          {displayedPuppets.map((puppet, index) => (
            <PuppetDisplay
              key={puppet.id}
              puppet={puppet}
              index={index}
              puppetProgress={flags}
              puppetTypes={displayedPuppets}
              onPuppetClick={handlePuppetClick}
              getPuppetTier={getPuppetTier}
            />
          ))}
          {activeTab === 'beasts' && availableBeasts.length === 0 && (
            <Typography sx={{ color: '#f4d7a4', gridColumn: '1 / -1', textAlign: 'center' }}>
              {t('Defeat a beast in the world to unlock its training puppet.')}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Combat Preparation Dialog */}
      {selectedPuppet && (
        <CombatPreparationDialog
          selectedPuppet={selectedPuppet}
          selectedTier={selectedTier}
          onClose={() => setSelectedPuppet(null)}
          onChallenge={handleChallenge}
          onTierSelect={setSelectedTier}
          getMaxTierForPuppet={getMaxTierForPuppet}
          getPuppetTier={getPuppetTier}
        />
      )}

      {/* Player component at bottom */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 100,
        }}
      >
        <PlayerComponent />
      </Box>
    </Box>
  );
};
