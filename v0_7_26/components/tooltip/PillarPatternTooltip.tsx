import React from 'react';
import { useSelector } from 'react-redux';
import { Box, Divider, Typography } from '@mui/material';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { getFullItem } from '../../util/getFullItem';
import { PillarShardItem } from '../../types/item';
import { PillarShardComponent } from '../game/PillarShardComponent';
import { simulateGrid } from '../../screens/pillarGrid/simulateGrid';
import type { RootState } from '../../store';
import type { PillarPatternTooltipProps } from '../../types/components';

const PREVIEW_CELL = 36;

export const PillarPatternTooltip: React.FC<PillarPatternTooltipProps> = ({
  item,
  isAux,
  isOwned = true,
}) => {
  // Calculate bounding box for the pattern preview
  const xs = item.shards.map((s) => s.pos.x);
  const ys = item.shards.map((s) => s.pos.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const cols = maxX - minX + 1;
  const rows = maxY - minY + 1;

  // Build a map from grid coord to shard for fast lookup
  const shardMap = new Map<string, { name: string; rotation: number }>();
  item.shards.forEach((s) => {
    shardMap.set(`${s.pos.x}-${s.pos.y}`, { name: s.name, rotation: s.pos.rotation });
  });

  // Rotate a vector r steps counter-clockwise (same as simulation's rotateVector)
  const rotateVec = (x: number, y: number, r: number): [number, number] => {
    let cx = x,
      cy = y;
    for (let i = 0; i < r % 4; i++) {
      const t = cx;
      cx = -cy;
      cy = t;
    }
    return [cx, cy];
  };

  // Walk from (sx, sy) in direction (dx, dy) — returns true if a pattern shard is hit before leaving the bounding box
  const walkHitsPattern = (sx: number, sy: number, dx: number, dy: number): boolean => {
    let cx = sx,
      cy = sy;
    while (cx >= minX && cx <= maxX && cy >= minY && cy <= maxY) {
      if (shardMap.has(`${cx}-${cy}`)) return true;
      cx += dx;
      cy += dy;
    }
    return false;
  };

  // For a shard at (px, py) with given rotation, compute which local arrow directions face another shard in the pattern
  const computeHiddenArrows = (px: number, py: number, rotation: number): Set<string> => {
    const hidden = new Set<string>();
    // Input arrows: beam travel direction base → source is in the opposite direction
    const inputBases: Array<[string, number, number]> = [
      ['bottom', 0, -1],
      ['left', 1, 0],
      ['right', -1, 0],
      ['top', 0, 1],
    ];
    for (const [dir, bx, by] of inputBases) {
      const [dx, dy] = rotateVec(bx, by, rotation);
      if (walkHitsPattern(px - dx, py - dy, -dx, -dy)) hidden.add(dir);
    }
    // Output arrows: beam travel direction base → destination is in the forward direction
    const outputBases: Array<[string, number, number]> = [
      ['bottom', 0, 1],
      ['top', 0, -1],
      ['left', -1, 0],
      ['right', 1, 0],
    ];
    for (const [dir, bx, by] of outputBases) {
      const [dx, dy] = rotateVec(bx, by, rotation);
      if (walkHitsPattern(px + dx, py + dy, dx, dy)) hidden.add(dir);
    }
    return hidden;
  };

  const inventoryItems = useSelector((state: RootState) => state.inventory.items);
  const heldCounts = new Map<string, number>();
  inventoryItems.forEach((inv) => {
    heldCounts.set(inv.name, (heldCounts.get(inv.name) ?? 0) + inv.stacks);
  });

  // Count required shards (may have duplicates)
  const shardCounts = new Map<string, number>();
  item.shards.forEach((s) => {
    shardCounts.set(s.name, (shardCounts.get(s.name) ?? 0) + 1);
  });

  // Simulate the pattern to find exit beam powers
  const simGridCells = new Set<string>();
  for (let gx = minX; gx <= maxX; gx++) {
    for (let gy = minY; gy <= maxY; gy++) {
      simGridCells.add(`${gx}-${gy}`);
    }
  }

  const patternGridShards = item.shards.flatMap((s) => {
    const si = getFullItem({ name: s.name }) as PillarShardItem | null;
    if (!si || si.kind !== 'pillar_shard') return [];
    return [{ shard: si, pos: s.pos }];
  });

  const virtualSimShards: {
    shard: PillarShardItem;
    pos: { x: number; y: number; rotation: number };
  }[] = [];
  // Map shard pos key → local input direction → actual display power (threshold + override)
  const shardInputDisplayPowers = new Map<
    string,
    Partial<Record<'top' | 'bottom' | 'left' | 'right', number>>
  >();
  item.shards.forEach((patternShard) => {
    const si = getFullItem({ name: patternShard.name }) as PillarShardItem | null;
    if (!si || si.kind !== 'pillar_shard' || !si.inputs) return;
    const pos = patternShard.pos;
    const hidden = computeHiddenArrows(pos.x, pos.y, pos.rotation);
    const inputDefs: Array<['bottom' | 'left' | 'right' | 'top', number, number]> = [
      ['bottom', 0, -1],
      ['left', 1, 0],
      ['right', -1, 0],
      ['top', 0, 1],
    ];
    for (const [dir, bx, by] of inputDefs) {
      const threshold = si.inputs[dir];
      if (threshold && !hidden.has(dir)) {
        const [rdx, rdy] = rotateVec(bx, by, pos.rotation);
        let vx = pos.x - rdx;
        let vy = pos.y - rdy;
        while (vx >= minX && vx <= maxX && vy >= minY && vy <= maxY) {
          vx -= rdx;
          vy -= rdy;
        }
        simGridCells.add(`${vx}-${vy}`);
        const power = threshold + (patternShard.overrideInput?.[dir] ?? 0);
        const posKey = `${pos.x}-${pos.y}`;
        if (!shardInputDisplayPowers.has(posKey)) shardInputDisplayPowers.set(posKey, {});
        shardInputDisplayPowers.get(posKey)![dir] = power;
        virtualSimShards.push({
          shard: {
            kind: 'pillar_shard',
            name: `__virtual_${vx}_${vy}_${dir}`,
            description: '',
            icon: '',
            stacks: 1,
            rarity: 'mundane',
            realm: 'pillarCreation',
            tooltip: '',
            output: {
              mode: 'flat',
              left: rdx === -1 ? power : 0,
              right: rdx === 1 ? power : 0,
              bottom: rdy === 1 ? power : 0,
              top: rdy === -1 ? power : 0,
            },
          },
          pos: { x: vx, y: vy, rotation: 0 },
        });
      }
    }
  });

  const { beams: simBeams } = simulateGrid(
    [...simGridCells],
    [...patternGridShards, ...virtualSimShards],
  );

  const realShardKeys = new Set(item.shards.map((s) => `${s.pos.x}-${s.pos.y}`));
  const exitBeams = simBeams.filter((b) => {
    if (!realShardKeys.has(`${b.start.x}-${b.start.y}`)) return false;
    return b.end.x < minX || b.end.x > maxX || b.end.y < minY || b.end.y > maxY;
  });

  // Map each shard's exit beams to local output direction → simulated power
  const outputBaseDirs: Array<['top' | 'bottom' | 'left' | 'right', number, number]> = [
    ['top', 0, -1],
    ['bottom', 0, 1],
    ['left', -1, 0],
    ['right', 1, 0],
  ];
  const shardSimPowers = new Map<
    string,
    Partial<Record<'top' | 'bottom' | 'left' | 'right', number>>
  >();
  exitBeams.forEach((b) => {
    const shardKey = `${b.start.x}-${b.start.y}`;
    const shardEntry = shardMap.get(shardKey);
    if (!shardEntry) return;
    const totalDx = b.end.x - b.start.x;
    const totalDy = b.end.y - b.start.y;
    const wx = totalDx === 0 ? 0 : totalDx > 0 ? 1 : -1;
    const wy = totalDy === 0 ? 0 : totalDy > 0 ? 1 : -1;
    // Reverse-rotate world direction to get local direction
    const [lx, ly] = rotateVec(wx, wy, (4 - shardEntry.rotation) % 4);
    const match = outputBaseDirs.find(([, bx, by]) => bx === lx && by === ly);
    if (!match) return;
    const [localDir] = match;
    if (!shardSimPowers.has(shardKey)) shardSimPowers.set(shardKey, {});
    shardSimPowers.get(shardKey)![localDir] = b.power;
  });

  return (
    <GameTooltipBox isAux={isAux}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
        </Box>
        <ItemHeaderComponent item={item} />
        <Divider sx={{ my: 1 }} />

        {!isOwned ? (
          <Typography sx={{ fontStyle: 'italic', opacity: 0.7 }}>
            {t('Purchase to reveal the pattern.')}
          </Typography>
        ) : (
          <>
            {/* Mini-grid preview */}
            <Typography>{t('Pattern Layout')}</Typography>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                mt: 1,
                mb: 1,
              }}
            >
              <Box
                sx={{
                  display: 'inline-block',
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(0,0,0,0.4)',
                  p: '50px',
                }}
              >
                {Array.from({ length: rows }, (_, rowIdx) => {
                  const gridY = minY + rowIdx;
                  return (
                    <Box
                      key={rowIdx}
                      sx={{
                        display: 'flex',
                      }}
                    >
                      {Array.from({ length: cols }, (_, colIdx) => {
                        const gridX = minX + colIdx;
                        const key = `${gridX}-${gridY}`;
                        const shardEntry = shardMap.get(key);

                        if (shardEntry) {
                          const shardItem = getFullItem({
                            name: shardEntry.name,
                          }) as PillarShardItem | null;
                          if (shardItem && shardItem.kind === 'pillar_shard') {
                            const simPowers = shardSimPowers.get(key);
                            const inputOverrides = shardInputDisplayPowers.get(key);
                            const displayShard: PillarShardItem =
                              simPowers || inputOverrides
                                ? {
                                    ...shardItem,
                                    ...(simPowers && shardItem.output
                                      ? {
                                          output: {
                                            mode: 'flat',
                                            top: simPowers.top ?? 0,
                                            bottom: simPowers.bottom ?? 0,
                                            left: simPowers.left ?? 0,
                                            right: simPowers.right ?? 0,
                                          },
                                        }
                                      : {}),
                                    ...(inputOverrides && shardItem.inputs
                                      ? {
                                          inputs: {
                                            ...shardItem.inputs,
                                            ...inputOverrides,
                                          },
                                        }
                                      : {}),
                                  }
                                : shardItem;
                            return (
                              <Box
                                key={colIdx}
                                sx={{
                                  width: PREVIEW_CELL,
                                  height: PREVIEW_CELL,
                                  border: '1px solid rgba(237, 172, 7, 0.5)',
                                  background: 'rgba(237,172,7,0.1)',
                                  position: 'relative',
                                  overflow: 'visible',
                                }}
                              >
                                <PillarShardComponent
                                  shard={displayShard}
                                  size={PREVIEW_CELL}
                                  rotation={shardEntry.rotation}
                                  renderArrows={true}
                                  activated={true}
                                  lifted={false}
                                  hiddenArrowDirections={computeHiddenArrows(
                                    gridX,
                                    gridY,
                                    shardEntry.rotation,
                                  )}
                                />
                              </Box>
                            );
                          }
                        }

                        return (
                          <Box
                            key={colIdx}
                            sx={{
                              width: PREVIEW_CELL,
                              height: PREVIEW_CELL,
                              border: '1px solid rgba(255,255,255,0.1)',
                              background: 'rgba(255,255,255,0.03)',
                            }}
                          />
                        );
                      })}
                    </Box>
                  );
                })}
              </Box>
            </Box>

            <Divider sx={{ my: 1 }} />

            {/* Required shards list */}
            <Typography>{t('Required Shards')}</Typography>
            <Box
              sx={{
                mt: 0.5,
              }}
            >
              {Array.from(shardCounts.entries()).map(([name, count]) => {
                const shardItem = getFullItem({ name }) as PillarShardItem | null;
                const held = heldCounts.get(name) ?? 0;
                const missing = held < count;
                return (
                  <Box
                    key={name}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      mb: 0.5,
                    }}
                  >
                    {shardItem && shardItem.kind === 'pillar_shard' && (
                      <Box
                        component="img"
                        src={shardItem.icon}
                        sx={{
                          width: 20,
                          height: 20,
                          objectFit: 'contain',
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <Typography
                      sx={{
                        fontSize: '90%',
                      }}
                    >
                      {t('{name}', { name: t(name) })} <span>×{count}</span>{' '}
                      <span style={{ color: missing ? '#e05050' : 'rgba(255,255,255,0.45)' }}>
                        ({held} {t('held')})
                      </span>
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </>
        )}

        <Divider sx={{ my: 1 }} />
        <Box
          sx={{
            display: 'flex',
            mt: 0.5,
          }}
        >
          <Typography>{t(rarityToName[item.rarity], {}, 'rarity')}</Typography>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              ml: 1,
            }}
          >
            {t('Pillar Schema', {}, 'itemKind')}
          </Typography>
        </Box>
      </Box>
    </GameTooltipBox>
  );
};
