import { useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { Box, Divider, Popover, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import treasureSlotIcon from '../../assets/item/slots/artefactSlot.png';
import type { BattleCamera } from '../../battle/camera';
import { battleCanvasTransform } from '../../battle/camera';
import { battleFloorShear, projectBattlePosition } from '../../battle/arenaGeometry';
import {
  battleTreasurePosition,
  BATTLE_TREASURE_SLOTS,
  BATTLE_TREASURE_SLOT_SIZE,
} from '../../battle/treasures';
import type { BattleEncounter, BattleFormation } from '../../types/battle';
import type { BattleTreasureSlot } from '../../types/battleTreasure';
import type { BattleTreasureItem } from '../../types/item';
import type { BattleSnapshot } from '../../types/battleSimulation';
import { realms, realmToName, realmToTier } from '../../types/realm';
import { rarities } from '../../types/rarity';
import ItemComponent from '../../components/game/ItemComponent';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { BattleTreasureTooltip } from '../../components/tooltip/BattleTreasureTooltip';
import { getItemBorderCol } from '../../util/getItemBorderCol';
import { compareItem, itemBelongsInRealmGroup } from '../../util/groupItems';
import { t } from '../../util/translation';
import { BATTLE_STEP } from '../../battle/rules';

const TREASURE_SEAL_SIZE = 104;
const TREASURE_ART_SIZE = 84;

function getCooldownStatus(
  snapshot: BattleSnapshot | undefined,
  side: BattleTreasureSlot['side'],
  slot: number,
): { progress: number; remaining: number } | undefined {
  const treasure = snapshot?.treasures?.find(
    (entry) => entry.side === side && entry.slot === slot,
  );
  if (!snapshot || !treasure) return undefined;

  const time = snapshot.tick * BATTLE_STEP;
  return (treasure.definition.triggeredEffects ?? []).reduce<
    { progress: number; remaining: number } | undefined
  >((status, reaction, index) => {
    if (!reaction.cooldown || reaction.cooldown <= 0) return status;
    for (const [key, state] of Object.entries(treasure.progress)) {
      if (!key.startsWith(`${index}:`)) continue;
      const remaining = Math.max(0, state.readyAt - time);
      const progress = Math.min(1, remaining / reaction.cooldown);
      if (remaining > 0 && (!status || progress > status.progress)) {
        status = { progress, remaining };
      }
    }
    return status;
  }, undefined);
}

export function BattleTreasures({
  viewport,
  camera,
  encounter,
  snapshot,
  slots,
  owned,
  formation,
  onFormation,
}: {
  viewport: RefObject<HTMLDivElement | null>;
  camera: RefObject<BattleCamera>;
  encounter: BattleEncounter;
  snapshot?: BattleSnapshot;
  slots: BattleTreasureSlot[];
  owned: BattleTreasureItem[];
  formation: BattleFormation;
  onFormation?: (formation: BattleFormation) => void;
}) {
  const playerRealm = useSelector((state: RootState) => state.player.player.realm);
  const anchors = useRef<(HTMLDivElement | null)[]>([]);
  const [editing, setEditing] = useState<{ slot: number; anchor: HTMLButtonElement }>();
  useLayoutEffect(() => {
    let request = 0;
    const draw = () => {
      const rect = viewport.current?.getBoundingClientRect();
      if (rect) {
        const transform = battleCanvasTransform(rect.width, rect.height);
        for (const [index, element] of anchors.current.entries()) {
          if (!element) continue;
          const side = index < BATTLE_TREASURE_SLOTS ? 'ally' : 'enemy';
          const position = battleTreasurePosition(encounter, side, index % BATTLE_TREASURE_SLOTS);
          const point = projectBattlePosition(position, encounter);
          const scale = transform.scale * camera.current.zoom;
          const x =
            transform.x + transform.scale * (camera.current.x + point.x * camera.current.zoom);
          const y =
            transform.y + transform.scale * (camera.current.y + point.y * camera.current.zoom);
          element.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
          element.style.setProperty(
            '--treasure-floor-shear',
            `${battleFloorShear(position, encounter)}`,
          );
        }
      }
      request = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(request);
  }, [viewport, camera, encounter]);
  const equip = (item?: BattleTreasureItem) => {
    if (editing === undefined || !onFormation) return;
    const name = item?.name ?? '';
    const treasures = Array.from({ length: BATTLE_TREASURE_SLOTS }, (_, slot) =>
      slot === editing.slot ? name : (formation.treasures[slot] ?? ''),
    );
    const treasureAugments = { ...formation.treasureAugments };
    if (item?.harmonyAugment) treasureAugments[name] = item.harmonyAugment;
    else if (name) delete treasureAugments[name];
    onFormation({ ...formation, treasures, treasureAugments });
    setEditing(undefined);
  };
  const isEquippedElsewhere = (item: BattleTreasureItem, slot: number) =>
    formation.treasures.some(
      (name, equippedSlot) =>
        equippedSlot !== slot &&
        !!name &&
        (name === item.name ||
          (!!item.family && owned.find((other) => other.name === name)?.family === item.family)),
    );
  const treasureGroups = editing
    ? [...realms]
        .reverse()
        .map((realm) => ({
          realm,
          items: owned
            .filter((item) => itemBelongsInRealmGroup(item, realm, playerRealm))
            .sort(
              (a, b) =>
                rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) || compareItem(a, b),
            ),
        }))
        .filter((group) => group.items.length > 0)
    : [];
  return (
    <>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          '@keyframes treasure-float': {
            '0%, 100%': { transform: 'translateY(0)' },
            '50%': { transform: 'translateY(-4px)' },
          },
          '@keyframes treasure-shadow-breathe': {
            '0%, 100%': { opacity: 1, scale: '1' },
            '50%': { opacity: 0.8, scale: '0.9' },
          },
        }}
      >
        {Array.from({ length: BATTLE_TREASURE_SLOTS * 2 }, (_, index) => {
          const side = index < BATTLE_TREASURE_SLOTS ? 'ally' : 'enemy';
          const slot = index % BATTLE_TREASURE_SLOTS;
          const item = slots.find(
            (entry) => entry.side === side && entry.slot === slot,
          )?.definition;
          const cooldown = getCooldownStatus(snapshot, side, slot);
          const editable = side === 'ally' && onFormation !== undefined;
          const showEquipHint =
            editable && !item && owned.some((treasure) => !isEquippedElsewhere(treasure, slot));
          if (!item && !editable) return null;
          return (
            <div
              key={index}
              ref={(element) => {
                anchors.current[index] = element;
              }}
              style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0' }}
            >
              <GameTooltip
                provider={() =>
                  item ? (
                    <BattleTreasureTooltip item={item} />
                  ) : (
                    <GameTooltipBox>
                      <TooltipLine>
                        {t(editable ? 'Equip a battle treasure' : 'Empty battle treasure slot')}
                      </TooltipLine>
                    </GameTooltipBox>
                  )
                }
              >
                <GameButton
                  data-battle-treasure
                  disableRipple
                  aria-label={t('{side} battle treasure slot {slot}: {name}', {
                    side: side === 'ally' ? t('Friendly', undefined, 'battleSide') : t('Enemy'),
                    slot: slot + 1,
                    name: item ? t(item.displayName ?? item.name) : t('Empty'),
                  })}
                  onClick={(event) => {
                    if (editable) setEditing({ slot, anchor: event.currentTarget });
                  }}
                  sx={{
                    position: 'absolute',
                    left: -BATTLE_TREASURE_SLOT_SIZE / 2,
                    top: item ? -82 : -20,
                    width: BATTLE_TREASURE_SLOT_SIZE,
                    height: item ? 98 : 36,
                    minWidth: 0,
                    padding: 0,
                    pointerEvents: 'auto',
                    border: 0,
                    borderRadius: 0,
                    background: 'transparent',
                    boxShadow: 'none',
                    textShadow: 'none',
                    cursor: editable ? 'pointer' : 'default',
                    overflow: 'visible',
                    '&::before, &::after': { display: 'none' },
                    '&:hover, &:active, &:focus-visible': {
                      background: 'transparent',
                      boxShadow: 'none',
                      '& .treasure-seal': {
                        filter: 'drop-shadow(0 -2px 0 #e4cc9fcc) brightness(1.1)',
                      },
                      '& .treasure-art': {
                        filter:
                          'saturate(1.35) contrast(1.2) brightness(1.1) drop-shadow(1px 2px 1px #17170e80)',
                      },
                    },
                    '& .treasure-ground': {
                      position: 'absolute',
                      left: 0,
                      bottom: -4,
                      width: BATTLE_TREASURE_SLOT_SIZE,
                      height: 56,
                      pointerEvents: 'none',
                    },
                    '& .treasure-seal': {
                      position: 'absolute',
                      left: (BATTLE_TREASURE_SLOT_SIZE - TREASURE_SEAL_SIZE) / 2,
                      top: 28 - TREASURE_SEAL_SIZE / 2,
                      width: TREASURE_SEAL_SIZE,
                      height: TREASURE_SEAL_SIZE,
                      transform: 'matrix(1, 0, var(--treasure-floor-shear), 1, 0, 0) scaleY(0.4)',
                      opacity: 1,
                      filter: 'drop-shadow(0 -2px 0 #dcc398b3)',
                      transition: 'filter 160ms ease',
                    },
                    '& .treasure-shadow': {
                      position: 'absolute',
                      left: 17,
                      top: 19,
                      width: 60,
                      height: 22,
                      borderRadius: '50%',
                      background:
                        'radial-gradient(ellipse, #242018a0, #24201860 35%, transparent 76%)',
                      transform: 'matrix(1, 0, var(--treasure-floor-shear), 1, 0, 0)',
                      mixBlendMode: 'multiply',
                      animation: `treasure-shadow-breathe ${3.6 + slot * 0.3}s ease-in-out infinite`,
                    },
                    '& .treasure-art': {
                      position: 'absolute',
                      left: (BATTLE_TREASURE_SLOT_SIZE - TREASURE_ART_SIZE) / 2,
                      top: 0,
                      width: TREASURE_ART_SIZE,
                      height: TREASURE_ART_SIZE,
                      objectFit: 'contain',
                      filter: 'saturate(1.35) contrast(1.2) drop-shadow(1px 2px 1px #17170e80)',
                      animation: `treasure-float ${3.6 + slot * 0.3}s ease-in-out infinite`,
                      transition: 'filter 160ms ease',
                    },
                  }}
                >
                  <span className="treasure-ground" aria-hidden="true">
                    <svg className="treasure-seal" viewBox="-52 -52 104 104" fill="none">
                      <defs>
                        <filter id={`treasure-seal-wear-${index}`}>
                          <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.16"
                            numOctaves="2"
                            seed={index + 1}
                          />
                          <feColorMatrix type="luminanceToAlpha" />
                          <feComponentTransfer>
                            <feFuncA type="linear" slope="4" intercept="-0.9" />
                          </feComponentTransfer>
                          <feComposite in="SourceGraphic" operator="in" />
                        </filter>
                      </defs>
                      <g
                        stroke="#392a20"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        filter={`url(#treasure-seal-wear-${index})`}
                      >
                        <circle r="42" strokeDasharray="72 4 38 6 93 8 37 6" />
                        <circle r="35" strokeWidth="2.5" strokeDasharray="51 3 72 6 61 4" />
                        <path d="M0-27 26-1 1 26-25 1 0-27M-10 0 0-10 10 0 0 10-10 0" />
                        <path d="M0-42v8M34 0h8M0 34v8M-42 0h8" />
                      </g>
                    </svg>
                    {item && <span className="treasure-shadow" />}
                  </span>
                  {item && <img className="treasure-art" src={item.icon} alt="" />}
                  {cooldown && (
                    <span
                      role="progressbar"
                      aria-label={t('Cooldown: {time}s', {
                        time: cooldown.remaining.toFixed(1),
                      })}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(cooldown.progress * 100)}
                      style={{
                        position: 'absolute',
                        left: 9,
                        top: 88,
                        width: 70,
                        height: 10,
                        overflow: 'hidden',
                        border: '1px solid #ffe4a3dd',
                        borderRadius: 4,
                        boxSizing: 'border-box',
                        background: '#15120de6',
                        boxShadow: '0 1px 3px #000b',
                        zIndex: 1,
                      }}
                    >
                      <span
                        style={{
                          display: 'block',
                          width: '100%',
                          height: '100%',
                          transform: `scaleX(${cooldown.progress})`,
                          transformOrigin: 'left center',
                          background: 'linear-gradient(90deg, #e6ad35, #fff0b2)',
                          transition: 'transform 80ms linear',
                        }}
                      />
                    </span>
                  )}
                  {showEquipHint && (
                    <Box
                      component="svg"
                      aria-hidden="true"
                      focusable="false"
                      viewBox="0 0 36 44"
                      sx={{
                        position: 'absolute',
                        left: (BATTLE_TREASURE_SLOT_SIZE - 36) / 2,
                        top: -58,
                        width: 36,
                        height: 44,
                        pointerEvents: 'none',
                        filter: 'drop-shadow(0 2px 2px #0009) drop-shadow(0 0 6px #ffd70080)',
                        animation: 'treasure-float 2.2s ease-in-out infinite',
                        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
                      }}
                    >
                      <path
                        d="M13 3h10v22h10L18 41 3 25h10Z"
                        fill="#ffd76a"
                        stroke="#8c5c13"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                    </Box>
                  )}
                </GameButton>
              </GameTooltip>
            </div>
          );
        })}
      </Box>
      {editing !== undefined && onFormation && (
        <Popover
          id="battle-treasure-selection"
          open
          anchorEl={editing.anchor}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          onClose={() => setEditing(undefined)}
          sx={{ userSelect: 'none' }}
          slotProps={{
            paper: {
              sx: {
                width: 420,
                maxWidth: 'calc(100vw - 32px)',
                maxHeight: 'min(480px, calc(100vh - 32px))',
                p: 2,
              },
            },
          }}
        >
          <Typography sx={{ fontSize: '120%' }}>{t('Battle treasures')}</Typography>
          {treasureGroups.map(({ realm, items }) => (
            <Box key={realm}>
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <Divider sx={{ flexGrow: 1, mx: 1 }} />
                <Typography>{t(`${realmToName[realm]} (${realmToTier[realm]})`)}</Typography>
                <Divider sx={{ flexGrow: 1, mx: 1 }} />
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 1, p: 1 }}>
                {items.map((item, index) => {
                  const disabled = isEquippedElsewhere(item, editing.slot);
                  return (
                    <GameTooltip
                      key={`${item.name}:${index}`}
                      provider={() => <BattleTreasureTooltip item={item} />}
                    >
                      <Box sx={{ opacity: disabled ? 0.4 : 1 }}>
                        <ItemComponent
                          item={item}
                          equipped={
                            formation.treasures[editing.slot] === item.name &&
                            formation.treasureAugments?.[item.name]?.type ===
                              item.harmonyAugment?.type &&
                            formation.treasureAugments?.[item.name]?.quality ===
                              item.harmonyAugment?.quality
                          }
                          disabled={disabled}
                          onClick={() => equip(item)}
                          onKeyDown={(event) => {
                            if (!disabled && (event.key === 'Enter' || event.key === ' ')) {
                              event.preventDefault();
                              equip(item);
                            }
                          }}
                        />
                      </Box>
                    </GameTooltip>
                  );
                })}
              </Box>
            </Box>
          ))}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 1, p: 1 }}>
            {formation.treasures[editing.slot] && (
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>{t('Unequip')}</TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Box
                  component="button"
                  type="button"
                  aria-label={t('Unequip')}
                  onClick={() => equip()}
                  sx={{
                    width: 75,
                    height: 75,
                    p: 0,
                    border: `5px outset ${getItemBorderCol('battle_treasure')}`,
                    background: 'rgb(50,50,50)',
                    cursor: 'pointer',
                    '&:hover': { background: 'rgb(70,70,70)' },
                  }}
                >
                  <Box
                    component="img"
                    src={treasureSlotIcon}
                    alt=""
                    sx={{ width: '100%', height: '100%', opacity: 0.3, pointerEvents: 'none' }}
                  />
                </Box>
              </GameTooltip>
            )}
          </Box>
          {!owned.length && (
            <p>
              {t(
                'Acquire battle treasures through victories, traders, auctions, favour exchanges, crafting, and research.',
              )}
            </p>
          )}
        </Popover>
      )}
    </>
  );
}
