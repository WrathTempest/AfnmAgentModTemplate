import { useTheme } from '@mui/material/styles';
import { useEffect, useRef } from 'react';
import { Close } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import { PillarGrid } from './PillarGrid';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { navigate, returnToPrevious } from '../../store/slices/screenSlice';
import type { RootState } from '../../store';
import { updateBreakthrough } from '../../store/slices/breakthroughSlice';
import { heavensTouch } from '../../data/items/pillarShards/pc/sources/heavensTouch';
import { pillarStabilizer } from '../../data/items/pillarShards/pc/absorbers/jadeMine/pillarStabilizer';
import { addItem } from '../../store/slices/inventorySlice';
import TwinkleStars from '../../components/effects/TwinkleStars';
import { t } from '../../util/translation';
import { useDiscordPresence } from '../../components/hooks/useDiscordPresence';
import { useAnalytics } from '../../components/hooks/analytics/AnalyticsContext';
import { initialGrid } from './initialGrid';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { pillarGridCloseButton } from '../../data/tutorial/tutorialIds';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { getPillarCreationStats } from '../../util/getPillarCreationStats';
import { useKeybinding } from '../../components/hooks/keybinding/useKeybinding';

// Rate limiter for analytics - only send once every 10 minutes
let lastAnalyticsSent = 0;
const ANALYTICS_COOLDOWN = 10 * 60 * 1000; // 10 minutes in milliseconds

export const PillarGridScreen: React.FC = () => {
  const inlineStyleTheme = useTheme();

  const playSfx = usePlaySfx();
  const dispatch = useDispatch();
  const store = useStore<RootState>();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inHouse = useSelector((state: RootState) => state.house.inHouse);
  const previousScreen = useSelector((state: RootState) => state.screen.previousScreen);
  const analytics = useAnalytics();

  // Guard against rapid double-press of Escape causing race condition
  const closingInProgress = useRef(false);

  useDiscordPresence(t('Constructing Pillar'));

  const handleClose = () => {
    if (closingInProgress.current) {
      return;
    }
    closingInProgress.current = true;

    if (previousScreen) {
      dispatch(returnToPrevious());
    } else if (inHouse) {
      dispatch(navigate('location'));
    } else {
      dispatch(navigate('cultivation'));
    }

    // Only send analytics if cooldown has passed
    const now = Date.now();
    if (now - lastAnalyticsSent >= ANALYTICS_COOLDOWN) {
      lastAnalyticsSent = now;

      const pillarStats = getPillarCreationStats(breakthrough);

      // OPTIMIZED: Consolidate all pillar stats into one event (was: multiple events per stat/buff)
      // Build physical stats object
      const physicalStats: Record<string, number> = {};
      Object.entries(pillarStats.stats).forEach(([key, value]) => {
        if (value > 0) {
          physicalStats[key] = value;
        }
      });

      // Build social stats object
      const socialStats: Record<string, number> = {};
      Object.entries(pillarStats.socialStats).forEach(([key, value]) => {
        if (value && value > 0) {
          socialStats[key] = value;
        }
      });

      analytics.addDesignEvent(['pillarGrid'], {
        size: breakthrough.pillarCreation?.grid.length,
        stability: pillarStats.stability,
        positiveStability: pillarStats.positiveStability,
        negativeStability: pillarStats.negativeStability,
        totalPhysicalStats: Object.values(pillarStats.stats).reduce((a, b) => a + b, 0),
        totalSocialStats: Object.values(pillarStats.socialStats).reduce((a, b) => a + b, 0),
        dropletRegen: pillarStats.dropletRegen,
        maxDroplets: pillarStats.maxDroplets,
        combatBuffsCount: pillarStats.combatBuffs.length,
        craftingBuffsCount: pillarStats.craftingBuffs.length,
        physicalStats,
        socialStats,
        combatBuffs: pillarStats.combatBuffs
          .map((b) => `${b.buff.name}:${b.buffStacks.value}`)
          .join(', '),
        craftingBuffs: pillarStats.craftingBuffs
          .map((b) => `${b.buff.name}:${b.buffStacks.value}`)
          .join(', '),
      });
    }

    playSfx('Stabilize');
  };

  useKeybinding(0.1, {
    Escape: handleClose,
  });

  // When the pillar view opens, ensure the player has Heavens Touch available
  // somewhere (inventory, storage, or placed on the grid). Without this, getting
  // a different qither source from the mine first made the basic source appear
  // to be missing from the save because it was only ever placed onto the grid,
  // never into inventory.
  //
  // This MUST run as a mount effect, not in the render body. Granting via a
  // render-phase dispatch let a single "missing" snapshot be granted more than
  // once: React can invoke the render function multiple times against the same
  // pre-grant state (interrupted/discarded renders, StrictMode, or a re-render
  // fired mid-transition while the shard is briefly absent from both inventory
  // and grid during schema/layout churn), and every such render committed
  // another addItem, duplicating the source. The effect reads the settled store
  // state once per open, so it grants at most one copy.
  useEffect(() => {
    const state = store.getState();
    const heavensTouchInInventory = state.inventory.items.some((e) => e.name === heavensTouch.name);
    const heavensTouchInStorage = state.inventory.storage.some((e) => e.name === heavensTouch.name);
    const heavensTouchOnGrid =
      state.breakthrough.pillarCreation?.shards?.some((e) => e.shard === heavensTouch.name) ??
      false;

    if (!heavensTouchInInventory && !heavensTouchInStorage && !heavensTouchOnGrid) {
      dispatch(addItem({ name: heavensTouch.name, stacks: 1 }));
    }
    // Mount-only: runs once each time the pillar view is opened.
  }, []);

  // Legacy bonus rewards could create an empty placeholder before the first visit.
  // An initialized pillar can legitimately have every tile fractured.
  const existingPillar = breakthrough.pillarCreation;
  const needsStarterGrid =
    !existingPillar?.grid?.length && existingPillar?.expansionQiSpent === undefined;
  if (!existingPillar?.shards || !existingPillar.grid || needsStarterGrid) {
    dispatch(
      updateBreakthrough({
        ...breakthrough,
        pillarCreation: {
          expansionQiSpent: existingPillar?.expansionQiSpent ?? 0,
          grid: needsStarterGrid ? initialGrid : (existingPillar?.grid ?? []),
          shards: existingPillar?.shards?.length
            ? existingPillar.shards
            : [
                {
                  shard: heavensTouch.name,
                  pos: { x: 0, y: 1, rotation: 0 },
                },
                {
                  shard: pillarStabilizer.name,
                  pos: { x: 0, y: -2, rotation: 0 },
                },
              ],
          activatedShards: existingPillar?.activatedShards ?? [],
        },
      }),
    );

    return null;
  }

  return (
    <Box
      role="region"
      aria-label={t('Pillar grid')}
      sx={{
        position: "fixed",
        top: "0",
        left: "0",
        width: "100vw",
        height: "100vh",
        background: `linear-gradient(to bottom,black 0%,#070016 100%)`,
        zIndex: 1000,
        animation: 'fadeIn 0.25s forwards',

        '@keyframes fadeIn': {
          from: {
            opacity: 0,
          },
          to: {
            opacity: 1,
          },
        }
      }}>
      {/* Visually hidden h1 so screen-reader users get a single, clear title
          for the screen instead of jumping straight into interactive children. */}
      <Typography
        component="h1"
        sx={{
          position: 'absolute',
          width: 1,
          height: 1,
          padding: 0,
          overflow: 'hidden',
          clip: 'rect(0,0,0,0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
        style={{
          margin: inlineStyleTheme.spacing(-1),
        }}
      >
        {t('Constructing a pillar')}
      </Typography>
      <TwinkleStars />
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "center",
          animation: 'growAppear 0.25s forwards',

          '@keyframes growAppear': {
            from: {
              transform: 'scale3d(0,0,1)',
            },
            to: {
              transform: 'scale3d(1,1,1)',
            },
          }
        }}>
        <PillarGrid />
      </Box>
      <TutorialWrapper elementId={pillarGridCloseButton}>
        <GameIconButton
          data-controller-close
          onMouseEnter={() => playSfx('Hover')}
          onClick={() => {
            handleClose();
          }}
          sx={{
            position: 'absolute',
            top: 20,
            right: 30,
            width: '75px',
            height: '75px',
          }}
          aria-label="Close Pillar Grid"
        >
          <Close fontSize="large" />
        </GameIconButton>
      </TutorialWrapper>
    </Box>
  );
};
