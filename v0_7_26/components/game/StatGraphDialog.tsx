import { useMemo, useState, useCallback } from 'react';
import { Avatar, Box, ToggleButton, ToggleButtonGroup, Typography, useTheme } from '@mui/material';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { GameDialog } from './GameDialog';
import { GameButton } from '../mui/GameButton';
import { t } from '../../util/translation';
import { formatNumber, formatCompactNumber } from '../../util/formatNumber';

export interface StatGraphSeries {
  /** Stable identity for this line. */
  key: string;
  /** Display label shown in the legend and hover tooltip. */
  label: string;
  /** Optional icon shown beside the label. */
  icon?: string;
  /** Cumulative value at each round/step; index 0 = first. Same length across all series. */
  values: number[];
}

interface StatGraphDialogProps {
  title: string;
  /** Label for the legend heading (e.g. "Effects" or "Buffs"). */
  legendLabel: string;
  /** Label for the x-axis points in the hover tooltip (e.g. "Round" or "Step"). */
  pointLabel: string;
  series: StatGraphSeries[];
  /** Explicit x-axis values for samples that are not evenly spaced, such as battle time. */
  points?: number[];
  onClose: () => void;
  /**
   * Whether the data is cumulative (e.g. running damage totals) and so can be
   * toggled between cumulative and per-round views. Buff stacks are NOT cumulative,
   * so callers pass `false` to hide the toggle.
   */
  showModeToggle?: boolean;
  /**
   * Optional secondary toggle. Lets callers swap the graph between two views of
   * the same data (e.g. "All Damage" vs "Health Damage") without leaving the graph.
   * Renders next to the cumulative/per-round toggle as its own `ToggleButtonGroup`.
   */
  metricSwitcher?: {
    options: { value: string; label: string }[];
    current: string;
    onChange: (value: string) => void;
  };
  /** Title shown centred below the x-axis (e.g. "Round" or "Step"). */
  xAxisLabel?: string;
  /** Title shown rotated next to the y-axis (e.g. "Damage" or "Stacks"). */
  yAxisLabel?: string;
}

// Mid-tone, saturated, distinct colours that read clearly on BOTH the light
// (parchment) and dark dialog backgrounds. Avoid near-white and near-black hues.
const PALETTE = [
  '#e6394b',
  '#1aa39a',
  '#e0a400',
  '#4f7cf0',
  '#f0832a',
  '#a64bd6',
  '#1fb0aa',
  '#e25aa0',
  '#6bbf2e',
  '#e35d75',
  '#2bb673',
  '#c79a1e',
  '#6a6ff0',
  '#e0623c',
  '#c44fd0',
  '#2f9fe0',
  '#7aa92f',
  '#e08a2c',
  '#3f8fd6',
  '#8a90a8',
];

export const StatGraphDialog: React.FC<StatGraphDialogProps> = ({
  title,
  legendLabel,
  pointLabel,
  series,
  points,
  onClose,
  showModeToggle = false,
  metricSwitcher,
  xAxisLabel,
  yAxisLabel,
}) => {
  const theme = useTheme();
  // Theme-aware chart chrome so the graph reads in both light and dark modes.
  const axisColour = theme.palette.text.secondary;
  const gridColour = theme.palette.divider;
  const textColour = theme.palette.text.primary;

  // Cumulative = running totals from previous rounds (the original behaviour).
  // Per Round = the value added in that single round (delta from previous round).
  const [cumulative, setCumulative] = useState(true);

  // Apply the per-round transform before sorting/painting so the sort reflects
  // what's actually drawn on the chart in the current mode.
  const displaySeries = useMemo<StatGraphSeries[]>(() => {
    if (cumulative) return series;
    return series.map((s) => ({
      ...s,
      values: s.values.map((v, i, arr) => (i === 0 ? v : Math.max(0, v - (arr[i - 1] ?? 0)))),
    }));
  }, [series, cumulative]);

  // Sort by peak value (biggest contributors first), assign a stable colour, and
  // give each line a dot-free id so special characters in names never confuse the
  // chart's dataKey parsing.
  const lines = useMemo(() => {
    const withTotal = displaySeries.map((s) => ({
      ...s,
      total: s.values.reduce((m, v) => Math.max(m, v), 0),
    }));
    withTotal.sort((a, b) => b.total - a.total);
    return withTotal.map((s, idx) => ({
      ...s,
      colour: PALETTE[idx % PALETTE.length],
      id: `s${idx}`,
    }));
  }, [displaySeries]);

  const pointCount = useMemo(
    () => lines.reduce((m, l) => Math.max(m, l.values.length), 0),
    [lines],
  );

  // Recharts wants one row per x-value (round/step) with a key per series.
  // Snapshots are 0-indexed (round 0 = combat start, round N = state after round N),
  // so the x-axis label is just the row index.
  const data = useMemo(() => {
    return Array.from({ length: pointCount }, (_, i) => {
      const row: Record<string, number> = { point: points?.[i] ?? i };
      for (const l of lines) row[l.id] = l.values[i] ?? 0;
      return row;
    });
  }, [lines, pointCount, points]);

  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const [hoverKey, setHoverKey] = useState<string | null>(null);

  const toggle = useCallback((id: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const allVisible = hidden.size === 0;
  const toggleAll = useCallback(() => {
    setHidden((prev) => (prev.size === 0 ? new Set(lines.map((l) => l.id)) : new Set()));
  }, [lines]);

  // Map a line id back to its label for the tooltip.
  const labelById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const l of lines) map[l.id] = l.label;
    return map;
  }, [lines]);

  return (
    <GameDialog
      id="stat-graph"
      showBackdrop
      removePad
      onClose={onClose}
      height="80vh"
      width="lg"
      title={title}
    >
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            px: 2,
            pb: 2,
            pt: 1,
          }}
        >
          {(showModeToggle || metricSwitcher) && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: 1,
                mb: 0.5,
                flexWrap: 'wrap',
              }}
            >
              {showModeToggle && (
                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={cumulative ? 'total' : 'perRound'}
                  onChange={(_, value: string | null) => {
                    if (value === null) return;
                    setCumulative(value === 'total');
                  }}
                  aria-label={t('Graph mode')}
                >
                  <ToggleButton value="total">{t('Total')}</ToggleButton>
                  <ToggleButton value="perRound">{t('Per Round')}</ToggleButton>
                </ToggleButtonGroup>
              )}
              {metricSwitcher && (
                <ToggleButtonGroup
                  size="small"
                  exclusive
                  value={metricSwitcher.current}
                  onChange={(_, value: string | null) => {
                    if (value === null) return;
                    metricSwitcher.onChange(value);
                  }}
                  aria-label={t('Graph filter')}
                >
                  {metricSwitcher.options.map((opt) => (
                    <ToggleButton key={opt.value} value={opt.value}>
                      {opt.label}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              )}
            </Box>
          )}
          {/* Chart */}
          <Box
            sx={{
              flexGrow: 1,
              minHeight: 320,
            }}
          >
            {pointCount === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: 'text.secondary',
                }}
              >
                <Typography
                  sx={{
                    fontStyle: 'italic',
                  }}
                >
                  {t('No data to graph')}
                </Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 16, right: 24, bottom: 4, left: 8 }}>
                  <CartesianGrid stroke={gridColour} />
                  <XAxis
                    dataKey="point"
                    type={points ? 'number' : 'category'}
                    domain={points ? ['dataMin', 'dataMax'] : undefined}
                    tickFormatter={points ? (value: number) => formatNumber(value) : undefined}
                    interval="preserveStartEnd"
                    tick={{ fill: axisColour, fontSize: 12 }}
                    stroke={gridColour}
                    label={
                      xAxisLabel
                        ? {
                            value: xAxisLabel,
                            position: 'insideBottom',
                            offset: -8,
                            fill: axisColour,
                            fontSize: 13,
                          }
                        : undefined
                    }
                  />
                  <YAxis
                    width={88}
                    tickFormatter={(value: number) => formatCompactNumber(value)}
                    tick={{ fill: axisColour, fontSize: 12 }}
                    stroke={gridColour}
                    label={
                      yAxisLabel
                        ? {
                            value: yAxisLabel,
                            angle: -90,
                            position: 'insideLeft',
                            offset: 16,
                            fill: axisColour,
                            fontSize: 13,
                          }
                        : undefined
                    }
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      formatNumber(Number(value)),
                      labelById[String(name)] ?? String(name),
                    ]}
                    labelFormatter={(label) => `${pointLabel} ${points ? formatNumber(Number(label)) : Number(label)}`}
                    contentStyle={{
                      background: theme.palette.background.paper,
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 4,
                      color: textColour,
                    }}
                    labelStyle={{ color: textColour, fontWeight: 600 }}
                    itemStyle={{ color: textColour }}
                    itemSorter={(item) => -Number(item.value ?? 0)}
                  />
                  {lines.map((l) => (
                    <Line
                      key={l.id}
                      type="monotone"
                      dataKey={l.id}
                      name={l.id}
                      stroke={l.colour}
                      strokeWidth={hoverKey === l.id ? 3.5 : 2}
                      strokeOpacity={hoverKey && hoverKey !== l.id ? 0.2 : 1}
                      dot={false}
                      activeDot={{ r: 4 }}
                      hide={hidden.has(l.id)}
                      isAnimationActive={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            )}
          </Box>

          {/* Legend */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              mt: 1,
              mb: 0.5,
            }}
          >
            <Typography
              sx={{
                fontSize: '110%',
                fontWeight: 600,
                flexGrow: 1,
              }}
            >
              {legendLabel}
            </Typography>
            <GameButton onClick={toggleAll} sx={{ fontSize: '90%', py: 0.25 }}>
              {allVisible ? t('Hide All') : t('Show All')}
            </GameButton>
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
              maxHeight: '22vh',
              overflowY: 'auto',
              overflowX: 'hidden',
            }}
          >
            {lines.map((l) => {
              const isHidden = hidden.has(l.id);
              return (
                <Box
                  role="button"
                  tabIndex={0}
                  key={l.id}
                  onClick={() => toggle(l.id)}
                  onMouseEnter={() => setHoverKey(l.id)}
                  onMouseLeave={() => setHoverKey(null)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1,
                    py: 0.25,
                    cursor: 'pointer',
                    borderRadius: '4px',

                    userSelect: 'none',
                  }}
                  style={{
                    backgroundColor: hoverKey === l.id ? theme.palette.action.hover : 'transparent',
                    border: `1px solid ${gridColour}`,
                    opacity: isHidden ? 0.4 : 1,
                  }}
                >
                  <Box
                    sx={{
                      width: 14,
                      height: 4,
                      borderRadius: '2px',
                      flexShrink: 0,
                    }}
                    style={{
                      backgroundColor: l.colour,
                    }}
                  />
                  {l.icon && <Avatar src={l.icon} sx={{ width: 20, height: 20, flexShrink: 0 }} />}
                  <Typography
                    style={{
                      textDecoration: isHidden ? 'line-through' : 'none',
                    }}
                    sx={{
                      fontSize: '85%',
                    }}
                  >
                    {l.label}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '85%',
                      fontWeight: 600,
                      color: 'text.secondary',
                    }}
                  >
                    {formatNumber(Math.round(l.total))}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>
    </GameDialog>
  );
};
