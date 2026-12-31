import { cssVariableStyle, inlineDimension } from '../../util/inlineStyles';
import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import ItemComponent from '../../components/game/ItemComponent';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { getFullItem } from '../../util/getFullItem';
import { realms, realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';

/**
 * One installed-extractor group, summed across every extractor mining the same
 * ore. Built in MineScreen and handed to the panel purely for display.
 */
export interface ExtractorSummaryEntry {
  ore: string;
  rate: number;
  stored: number;
  capacity: number;
  count: number;
}

interface MineExtractorPanelProps {
  /** Extractor groups, pre-sorted by extraction rate (highest first). */
  summary: ExtractorSummaryEntry[];
  /** Whole ores currently sitting in storage, ready to collect. */
  pendingTotal: number;
  onExtract: () => void;
}

const GOLD = '#d4af37';
const GOLD_TEXT = '#f4e4bc';
const GOLD_BRIGHT = '#ffe6a8';

// The dark, gold-rimmed surface the game uses for every card and button. Reused
// here so the panel and its dialog cards read as native furniture rather than a
// bolted-on overlay.
const SURFACE_FILL = `
  radial-gradient(ellipse at center,
    rgba(10, 6, 4, 0.96) 0%,
    rgba(15, 10, 6, 0.96) 40%,
    rgba(20, 13, 8, 0.96) 60%,
    rgba(28, 18, 12, 0.96) 80%,
    rgba(35, 22, 14, 0.96) 100%
  ),
  linear-gradient(180deg, rgba(25, 16, 10, 0.96) 0%, rgba(20, 13, 8, 0.96) 100%)
`;

const surfaceSx: React.CSSProperties = {
  position: 'relative',
  background: SURFACE_FILL,
  border: `2px solid ${GOLD}`,
  borderRadius: '6px',
  boxShadow: `
    inset 0 2px 4px rgba(0, 0, 0, 0.3),
    inset 0 -2px 4px rgba(0, 0, 0, 0.5),
    0 2px 6px rgba(0, 0, 0, 0.4),
    0 0 14px rgba(212, 175, 55, 0.2)
  `,
};

const TEXT_SHADOW = '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000';

const DIVIDER = '1px solid rgba(212, 175, 55, 0.28)';

const fmt = (n: number): number => Math.round(n * 100) / 100;

/** Slim gold storage meter. Fill tracks stored/capacity; a full meter glows
 *  brighter and breathes so the player knows an extractor is wasting output. */
const StorageBar: React.FC<{
  stored: number;
  capacity: number;
  full: boolean;
  height?: number;
}> = ({ stored, capacity, full, height = 10 }) => {
  const pct = capacity > 0 ? Math.max(0, Math.min(100, (stored / capacity) * 100)) : 0;
  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        background: '#0a0604',
        boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.85)',
        overflow: 'hidden',
      }}
      style={{
        height: `${height}px`,
        borderRadius: `${height / 2}px`,
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          borderRadius: '5px',
          transition: 'width 0.4s ease',
          '@keyframes extractorFull': {
            '0%, 100%': { opacity: 0.82 },
            '50%': { opacity: 1 },
          },
        }}
        style={{
          width: `${pct}%`,
          minWidth: inlineDimension(pct > 0 ? '5px' : 0),
          background: full
            ? 'linear-gradient(90deg, #8a5800 0%, #c8920a 55%, #ffe08a 100%)'
            : 'linear-gradient(90deg, #3a2200 0%, #8a5800 60%, #c8920a 100%)',
          boxShadow: full ? '0 0 8px rgba(255, 210, 120, 0.7)' : '0 0 6px rgba(200, 150, 10, 0.4)',
          animation: full ? 'extractorFull 1.9s ease-in-out infinite' : undefined,
        }}
      />
    </Box>
  );
};

/** Ore icon with the standard item tooltip, shared by the panel rows and the
 *  full-list cards. */
const OreIcon: React.FC<{ ore: string; size: string }> = ({ ore, size }) => {
  const item = getFullItem({ name: ore, stacks: 1 });
  return (
    <GameTooltip
      provider={() => (
        <ItemTooltip
          item={item}
          equipped={undefined}
          entity={undefined}
          craftingEntity={undefined}
          player={undefined}
        />
      )}
    >
      <Box sx={{ flexShrink: 0 }}>
        <ItemComponent
          item={item}
          equipped={false}
          size={size}
          borderThickness="3px"
          hideKnown
          removeOverlays
        />
      </Box>
    </GameTooltip>
  );
};

/**
 * One extractor group card: ore icon, name, installed count, monthly rate and
 * the whole ores currently sitting ready to collect. No per-card meter: every
 * extractor fills over the same fixed storage window, so a fill bar would look
 * identical on every card and carry no information; the absolute ready count is
 * what actually differs (a faster vein stockpiles more ore).
 */
const ExtractorEntryRow: React.FC<{ entry: ExtractorSummaryEntry }> = ({ entry }) => {
  const item = getFullItem({ name: entry.ore, stacks: 1 });
  const name = t(item.displayName ?? item.name);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
      <OreIcon ore={entry.ore} size="54px" />
      <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, minWidth: 0 }}>
          <Typography
            sx={{
              flexGrow: 1,
              minWidth: 0,
              fontWeight: 600,
              lineHeight: 1.15,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
            style={{
              color: GOLD_TEXT,
              textShadow: TEXT_SHADOW,
            }}
          >
            {name}
          </Typography>
          {entry.count > 1 && (
            <Typography
              sx={{
                whiteSpace: 'nowrap',
                opacity: 0.6,
              }}
              style={{
                color: GOLD_TEXT,
              }}
            >
              {'×' + entry.count}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography
            sx={{
              fontWeight: 600,
            }}
            style={{
              color: GOLD_BRIGHT,
              textShadow: TEXT_SHADOW,
            }}
          >
            {t('{rate}/mo', { rate: fmt(entry.rate) })}
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Typography
            sx={{
              whiteSpace: 'nowrap',
              opacity: 0.85,
            }}
            style={{
              color: GOLD_TEXT,
              textShadow: TEXT_SHADOW,
            }}
          >
            {t('{count} ready', { count: entry.stored })}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export const MineExtractorPanel: React.FC<MineExtractorPanelProps> = ({
  summary,
  pendingTotal,
  onExtract,
}) => {
  const playSfx = usePlaySfx();
  const [showAll, setShowAll] = useState(false);

  if (summary.length === 0) return null;

  const totalRate = summary.reduce((sum, e) => sum + e.rate, 0);
  const totalExtractors = summary.reduce((sum, e) => sum + e.count, 0);
  const totalStored = summary.reduce((sum, e) => sum + e.stored, 0);
  const totalCapacity = summary.reduce((sum, e) => sum + e.capacity, 0);
  const allFull = totalCapacity > 0 && totalStored >= totalCapacity;

  // The full-list dialog groups extractors by the ore's realm so a large network
  // reads as tiers rather than one undifferentiated column. Realms are walked in
  // depth order (shallow first, matching the map top-to-bottom); entries within
  // a tier keep the incoming rate-descending order.
  const realmGroups = realms
    .map((realm) => ({
      realm,
      entries: summary.filter((e) => getFullItem({ name: e.ore }).realm === realm),
    }))
    .filter((g) => g.entries.length > 0);

  const openAll = () => {
    playSfx('ChangeTab');
    setShowAll(true);
  };

  return (
    <>
      <Box
        role="status"
        aria-label={t('Extractor Network')}
        data-mine-occluder
        sx={{
          ...surfaceSx,
          position: 'absolute',
          top: '15px',
          left: '15px',
          width: '210px',
          maxWidth: 'calc(100% - 16px)',
          p: 0.75,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
          zIndex: 1,
        }}
      >
        {/* Header: title on the left, aggregate monthly rate on the right. */}
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
          <Typography
            noWrap
            sx={{
              flexGrow: 1,
              fontFamily: 'fancyFont',
              fontSize: '115%',
              letterSpacing: '0.5px',
              lineHeight: 1,
              color: '#f3e3b8',
              textShadow: '0 0 8px rgba(212, 176, 115, 0.45), 0 1px 2px #000',
            }}
          >
            {t('Extractors')}
          </Typography>
          <Typography
            sx={{
              whiteSpace: 'nowrap',
              fontWeight: 600,
            }}
            style={{
              color: GOLD_BRIGHT,
              textShadow: TEXT_SHADOW,
            }}
          >
            {t('{rate}/mo', { rate: fmt(totalRate) })}
          </Typography>
        </Box>

        {/* Single meter for total ore held across every extractor. */}
        <Box
          sx={{
            pt: 0.75,
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
          }}
          style={{
            borderTop: DIVIDER,
          }}
        >
          <StorageBar stored={totalStored} capacity={totalCapacity} full={allFull} height={8} />
          <Typography
            sx={{
              whiteSpace: 'nowrap',
            }}
            style={{
              textShadow: TEXT_SHADOW,
              color: allFull ? GOLD_BRIGHT : GOLD_TEXT,
              opacity: allFull ? 1 : 0.85,
              fontWeight: allFull ? 600 : 400,
            }}
          >
            {allFull
              ? t('Full')
              : t('{stored}/{capacity}', {
                  stored: totalStored,
                  capacity: totalCapacity,
                })}
          </Typography>
        </Box>

        <Typography
          role="button"
          tabIndex={0}
          onClick={openAll}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') openAll();
          }}
          onMouseEnter={() => playSfx('Hover')}
          sx={{
            alignSelf: 'center',
            cursor: 'pointer',
            color: 'var(--afnm-ring-mineextractorpanel-23-0)',
            opacity: 0.8,
            '&:hover': {
              opacity: 1,
              color: 'var(--afnm-ring-mineextractorpanel-23-2)',
              textDecoration: 'underline',
            },
          }}
          style={cssVariableStyle({
            textShadow: TEXT_SHADOW,
            '--afnm-ring-mineextractorpanel-23-0': GOLD_TEXT,
            '--afnm-ring-mineextractorpanel-23-2': GOLD_BRIGHT,
          })}
        >
          {t('See all {count} [[{count} | 1 : extractor | extractors]]', {
            count: totalExtractors,
          })}
          {' ›'}
        </Typography>

        {pendingTotal > 0 && (
          <Box
            sx={{ pt: 0.5 }}
            style={{
              borderTop: DIVIDER,
            }}
          >
            <GameButton onClick={onExtract} sx={{ width: '100%', fontSize: '100%', py: 0.4 }}>
              {t('Collect Ore ({count})', { count: pendingTotal })}
            </GameButton>
          </Box>
        )}
      </Box>

      {showAll && (
        <GameDialog
          id="mine-extractors-all"
          onClose={() => setShowAll(false)}
          width="sm"
          height="60vh"
          showBackdrop
          aria-label={t('Installed Extractors')}
          title={t('Extractors')}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minHeight: 0 }}>
            <Typography
              sx={{
                textAlign: 'center',
                opacity: 0.85,
                mb: 1.5,
              }}
              style={{
                color: GOLD_TEXT,
              }}
            >
              {t('{count} installed', { count: totalExtractors })}
              {' · '}
              {t('{rate}/mo', { rate: fmt(totalRate) })}
              {pendingTotal > 0 && (
                <>
                  {' · '}
                  {t('{count} ready to collect', { count: pendingTotal })}
                </>
              )}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
                minHeight: 0,
                overflowY: 'auto',
                pr: 0.5,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              {realmGroups.map(({ realm, entries }) => {
                const groupRate = entries.reduce((sum, e) => sum + e.rate, 0);
                return (
                  <Box key={realm}>
                    {/* Tier header: realm name, a divider rule, and the tier's
                        combined monthly rate. */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                      <Typography
                        sx={{
                          fontFamily: 'fancyFont',
                          fontSize: '120%',
                          whiteSpace: 'nowrap',
                          color: '#f3e3b8',
                          textShadow: '0 1px 2px #000',
                        }}
                      >
                        {t(realmToName[realm])} ({realmToTier[realm]})
                      </Typography>
                      <Box
                        sx={{ flexGrow: 1 }}
                        style={{
                          borderTop: DIVIDER,
                        }}
                      />
                      <Typography
                        sx={{
                          whiteSpace: 'nowrap',
                          fontWeight: 600,
                        }}
                        style={{
                          color: GOLD_BRIGHT,
                          textShadow: TEXT_SHADOW,
                        }}
                      >
                        {t('{rate}/mo', { rate: fmt(groupRate) })}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                        gap: 1.5,
                      }}
                    >
                      {entries.map((entry) => (
                        <Box key={entry.ore} sx={{ ...surfaceSx, p: 1.5 }}>
                          <ExtractorEntryRow entry={entry} />
                        </Box>
                      ))}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
        </GameDialog>
      )}
    </>
  );
};
