import useEventData from './useEventData';
import { t } from '../../util/translation';
import { GameDialog } from '../../components/game/GameDialog';
import { Box, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { advanceEvent, cancelAddToExtracted } from '../../store/slices/event/eventSlice';
import { ItemPicker } from '../../components/game/ItemPicker';
import { GameButton } from '../../components/mui/GameButton';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import ItemComponent from '../../components/game/ItemComponent';
import { Item, ItemDesc } from '../../types';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { getFullItem } from '../../util/getFullItem';
import { getItemKey, itemsMatch } from '../../util/itemMatching';
import { duplicateFoundItem } from '../../store/slices/expeditionSlice';

const EventExtractComponent: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const { expedition, player, dispatch, currentStep } = useEventData();
  const playSfx = usePlaySfx();
  const [extractDialog, setDialog] = useState<boolean>(false);
  const [cancelDialog, setCancelDialog] = useState<boolean>(false);
  const [confirmDialog, setConfirmDialog] = useState<boolean>(false);
  const [extractSelection, setExtractSelection] = useState<Record<number, ItemDesc>>({});
  const [editingSlotIndex, setEditingSlotIndex] = useState<number | null>(null);

  // Issue #7709: build a deduplicated list of full Items from the expedition
  // foundItems pool. This is what the picker renders, so the player can
  // duplicate ANY item they found during the expedition (not just items
  // also present in their personal inventory, which was the old bug).
  //
  // Unique items (techniques, manuals, actions, trophies) cannot be
  // duplicated: the duplicateFoundItem reducer refuses them, so they
  // are filtered out of the selectable list as well.
  const foundItemsList = useMemo(() => {
    const seen = new Set<string>();
    const result: Item[] = [];
    for (const entry of expedition.foundItems ?? []) {
      const key = getItemKey(entry.item);
      if (seen.has(key)) continue;
      seen.add(key);
      const fullItem = getFullItem(entry.item);
      if (
        fullItem.kind === 'technique' ||
        fullItem.kind === 'manual' ||
        fullItem.kind === 'action' ||
        fullItem.kind === 'trophy'
      ) {
        continue;
      }
      result.push(fullItem);
    }
    return result;
  }, [expedition.foundItems]);

  // Look up the full Item for a given stored selection (used by slot icon
  // and tooltip). Always resolves via getFullItem so enchantment / harmony
  // data is preserved (the old code looked up by name only).
  const resolveSelectionItem = (desc: ItemDesc): Item => getFullItem(desc);

  if (currentStep?.kind !== 'addToExtracted') {
    return null;
  }

  const slots = currentStep.extractSlots;
  if (slots <= 0) {
    return null;
  }

  const hasSelection = Object.values(extractSelection).some((w) => w !== undefined);
  const selectedCount = Object.values(extractSelection).filter((w) => w).length;

  function updateExtractSelection(newItem: ItemDesc, slotIndex: number) {
    setExtractSelection({ ...extractSelection, [slotIndex]: newItem });
  }

  function doUpdateExpedition() {
    for (let i = 0; i < slots; i++) {
      const item = extractSelection[i];
      if (item) {
        // Duplicate the chosen item. The original stays in foundItems;
        // the new copy is added to the same pool.
        dispatch(duplicateFoundItem(item));
      }
    }
  }

  return (
    <GameDialog id="Extraction-Array" width="sm" height="70vh" title={t('Extraction Array')}>
      <Box
        sx={{
          display: 'flex',
          flexGrow: 1,
        }}
      ></Box>
      <Box
        sx={{
          position: 'relative',
          width: '360px',
          height: '360px',
          alignSelf: 'center',
          flexShrink: 0,
        }}
      >
        {/* Formation array: layered SVG background */}
        <Box
          component="svg"
          viewBox="0 0 360 360"
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            filter: 'drop-shadow(0 0 12px rgba(255, 200, 90, 0.35))',
          }}
        >
          <defs>
            <radialGradient id="ext-core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,235,170,0.85)" />
              <stop offset="35%" stopColor="rgba(220,140,40,0.45)" />
              <stop offset="75%" stopColor="rgba(80,30,10,0.15)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
            <radialGradient id="ext-ground" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(20,12,28,0.85)" />
              <stop offset="70%" stopColor="rgba(8,4,14,0.6)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>

          {/* Ground halo */}
          <circle cx="180" cy="180" r="172" fill="url(#ext-ground)" />

          {/* Outer slow-rotating ring with dashed runes */}
          <g
            style={{
              transformOrigin: '180px 180px',
              animation: 'extSpin 60s linear infinite',
            }}
          >
            <circle
              cx="180"
              cy="180"
              r="168"
              fill="none"
              stroke="rgba(255,210,120,0.55)"
              strokeWidth="1"
              strokeDasharray="3 7"
            />
            <circle
              cx="180"
              cy="180"
              r="160"
              fill="none"
              stroke="rgba(255,210,120,0.25)"
              strokeWidth="1"
            />
          </g>

          {/* Counter-rotating mid ring */}
          <g
            style={{
              transformOrigin: '180px 180px',
              animation: 'extSpinR 45s linear infinite',
            }}
          >
            <circle
              cx="180"
              cy="180"
              r="138"
              fill="none"
              stroke="rgba(255,220,140,0.7)"
              strokeWidth="1.5"
            />
            <circle
              cx="180"
              cy="180"
              r="132"
              fill="none"
              stroke="rgba(255,220,140,0.25)"
              strokeWidth="1"
              strokeDasharray="1 4"
            />
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i * Math.PI) / 4;
              const x1 = 180 + Math.cos(a) * 132;
              const y1 = 180 + Math.sin(a) * 132;
              const x2 = 180 + Math.cos(a) * 144;
              const y2 = 180 + Math.sin(a) * 144;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="rgba(255,230,170,0.85)"
                  strokeWidth="2"
                />
              );
            })}
          </g>

          {/* Cardinal connector lines from center to each slot anchor */}
          {[0, 1, 2, 3].map((i) => {
            const a = -Math.PI / 2 + (i * Math.PI) / 2;
            const x2 = 180 + Math.cos(a) * 130;
            const y2 = 180 + Math.sin(a) * 130;
            const active = i < slots && !!extractSelection[i];
            return (
              <line
                key={`spoke-${i}`}
                x1={180}
                y1={180}
                x2={x2}
                y2={y2}
                stroke={active ? 'rgba(255,225,140,0.9)' : 'rgba(255,225,140,0.25)'}
                strokeWidth={active ? 2 : 1}
                strokeDasharray={active ? '0' : '2 5'}
              />
            );
          })}

          {/* Inscribed diamond connecting slot points */}
          <path
            d="M180,50 L310,180 L180,310 L50,180 Z"
            fill="none"
            stroke="rgba(255,225,140,0.45)"
            strokeWidth="1.25"
          />

          {/* Inner ring */}
          <circle
            cx="180"
            cy="180"
            r="58"
            fill="none"
            stroke="rgba(255,235,170,0.6)"
            strokeWidth="1.25"
          />
          <circle
            cx="180"
            cy="180"
            r="48"
            fill="none"
            stroke="rgba(255,235,170,0.35)"
            strokeWidth="0.75"
            strokeDasharray="1 3"
          />

          {/* Glowing core */}
          <circle cx="180" cy="180" r="40" fill="url(#ext-core)">
            <animate attributeName="r" values="38;44;38" dur="3.5s" repeatCount="indefinite" />
          </circle>
          <g stroke="rgba(255,245,210,0.9)" strokeWidth="1.5" fill="none">
            <circle cx="180" cy="180" r="4" fill="rgba(255,245,210,0.9)" />
            <path d="M180,168 L180,192 M168,180 L192,180" />
          </g>

          {/* Cracks emanating into empty slots */}
          {[0, 1, 2, 3].map((i) => {
            if (i >= slots) return null;
            if (extractSelection[i]) return null;
            const a = -Math.PI / 2 + (i * Math.PI) / 2;
            const baseX = 180 + Math.cos(a) * 130;
            const baseY = 180 + Math.sin(a) * 130;
            const perp = a + Math.PI / 2;
            const px = Math.cos(perp);
            const py = Math.sin(perp);
            const ca = Math.cos(a);
            const sa = Math.sin(a);
            return (
              <g key={`crack-${i}`} stroke="rgba(60,40,80,0.85)" strokeWidth="1.5" fill="none">
                <path
                  d={`M${baseX - px * 22},${baseY - py * 22} L${baseX - px * 8 + ca * 4},${baseY - py * 8 + sa * 4} L${baseX + px * 6 - ca * 3},${baseY + py * 6 - sa * 3} L${baseX + px * 20},${baseY + py * 20}`}
                />
                <path
                  d={`M${baseX - px * 10},${baseY - py * 10} L${baseX - ca * 14},${baseY - sa * 14}`}
                  stroke="rgba(40,25,55,0.7)"
                />
              </g>
            );
          })}
        </Box>

        {/* Slot anchors: N / E / S / W */}
        {[0, 1, 2, 3].map((slotIndex) => {
          const item = extractSelection[slotIndex];
          const angle = -90 + slotIndex * 90;
          const rad = (angle * Math.PI) / 180;
          const radius = 130;
          const cx = 180 + Math.cos(rad) * radius;
          const cy = 180 + Math.sin(rad) * radius;

          return (
            <Box
              key={slotIndex}
              sx={{
                position: 'absolute',
                transform: 'translate(-50%, -50%)',
              }}
              style={{
                left: `${cx}px`,
                top: `${cy}px`,
              }}
            >
              {item ? (
                <GameTooltip
                  key={
                    item.name +
                    item.enchantment?.kind +
                    (item.harmonyAugment?.type ?? '') +
                    (item.harmonyAugment?.quality ?? 0) +
                    (item.hiddenPotential ?? 0)
                  }
                  provider={() => (
                    <ItemTooltip
                      item={resolveSelectionItem(item)}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={getPlayerCraftingEntity()}
                      player={player}
                    />
                  )}
                >
                  <GameButton
                    onClick={() => {
                      setEditingSlotIndex(slotIndex);
                      setDialog(true);
                      playSfx('ChangeTab');
                    }}
                    fancyBorder
                    sx={{
                      width: '70px',
                      height: '70px',
                      minWidth: 0,
                      p: 0,
                      pointerEvents: 'all',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={() => playSfx('Hover')}
                  >
                    <ItemComponent
                      item={resolveSelectionItem(item)}
                      equipped={false}
                      expedition={true}
                      showIfZero={true}
                    />
                  </GameButton>
                </GameTooltip>
              ) : slotIndex >= slots ? (
                <Box
                  sx={{
                    position: 'relative',
                    width: '82px',
                    height: '82px',
                    borderRadius: '5px',
                    p: 0,
                    border: '1px solid rgba(120,100,140,0.6)',
                    background:
                      'radial-gradient(circle, rgba(35,25,45,0.95) 0%, rgba(18,12,24,0.95) 70%, rgba(8,4,12,0.95) 100%)',
                    boxShadow:
                      'inset 0 0 16px rgba(0,0,0,0.85), inset 0 0 4px rgba(120,90,140,0.35), 0 0 6px rgba(0,0,0,0.6)',
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    component="svg"
                    viewBox="0 0 82 82"
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      pointerEvents: 'none',
                    }}
                  >
                    <g stroke="rgba(220,200,240,0.45)" strokeWidth="0.8" fill="none">
                      <path d="M41,8 L36,24 L44,34 L34,46 L42,58 L38,74" />
                      <path d="M10,38 L24,40 L32,34 L40,42 L52,38 L66,46 L74,42" />
                      <path d="M18,18 L30,30 L26,44 L40,52" />
                      <path d="M64,16 L52,28 L58,42 L48,52 L56,66" />
                      <path d="M14,60 L28,54 L36,62" />
                      <path d="M68,62 L56,56 L48,64" />
                    </g>
                    <g stroke="rgba(80,60,110,0.55)" strokeWidth="0.5" fill="none">
                      <path d="M22,12 L28,22" />
                      <path d="M60,24 L68,30" />
                      <path d="M16,48 L8,54" />
                      <path d="M70,52 L76,60" />
                      <path d="M30,70 L24,76" />
                    </g>
                  </Box>
                </Box>
              ) : (
                <GameButton
                  onClick={() => {
                    setEditingSlotIndex(slotIndex);
                    setDialog(true);
                    playSfx('ChangeTab');
                  }}
                  fancyBorder
                  sx={{
                    width: '70px',
                    height: '70px',
                    minWidth: 0,
                    p: 0,
                    pointerEvents: 'all',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={() => playSfx('Hover')}
                >
                  <Typography
                    sx={{
                      fontSize: '80%',
                    }}
                  >
                    {t('Insert Item')}
                  </Typography>
                </GameButton>
              )}
            </Box>
          );
        })}

        <Box
          component="style"
          sx={{ display: 'none' }}
          dangerouslySetInnerHTML={{
            __html: `
              @keyframes extSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
              @keyframes extSpinR { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
              @keyframes extPulse {
                0%, 100% { box-shadow: 0 0 14px 2px rgba(255,210,120,0.45), inset 0 0 10px rgba(255,235,170,0.35); }
                50% { box-shadow: 0 0 22px 4px rgba(255,210,120,0.7), inset 0 0 14px rgba(255,235,170,0.55); }
              }
            `,
          }}
        />
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexGrow: 1,
        }}
      ></Box>

      <Box
        sx={{
          display: 'flex',
          alignSelf: 'center',
        }}
      >
        <GameButton
          sx={{ m: 8, mb: 2 }}
          onClick={() => {
            setCancelDialog(true);
            playSfx('Confirm');
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('Cancel')}
          </Typography>
        </GameButton>
        <GameButton
          sx={{ m: 8, mb: 2 }}
          onClick={() => {
            setConfirmDialog(true);
            playSfx('Confirm');
          }}
          disabled={!hasSelection}
        >
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {hasSelection ? t('Confirm') : t('Empty')}
          </Typography>
        </GameButton>
      </Box>
      {extractDialog && (
        <GameDialog
          id="Extract-Dialog"
          onClose={() => {
            setDialog(false);
            playSfx('Cancel');
          }}
          width="sm"
          height="50vh"
          title={t('Found Items')}
          showBackdrop
        >
          <ItemPicker
            customItems={foundItemsList}
            isValid={(e) => !Object.values(extractSelection).some((w) => itemsMatch(w, e))}
            onClick={(e) => {
              if (editingSlotIndex !== null) {
                updateExtractSelection(
                  {
                    name: e.name,
                    enchantment: e.enchantment
                      ? {
                          kind: e.enchantment.kind,
                          rarity: e.enchantment.rarity,
                        }
                      : undefined,
                    harmonyAugment: e.harmonyAugment,
                    hiddenPotential: e.hiddenPotential,
                  },
                  editingSlotIndex,
                );
                setDialog(false);
                playSfx('SelectItem');
              }
            }}
            noValidMessage={t('No items available to duplicate')}
            mode={'expedition'}
          />
        </GameDialog>
      )}
      {cancelDialog && (
        <GameDialog
          id="Cancel-Extract-Dialog"
          onClose={() => {
            setCancelDialog(false);
            playSfx('Cancel');
          }}
          width="sm"
          height="30vh"
          title={t('Dismissal')}
          showBackdrop
        >
          <Box
            sx={{
              display: 'flex',
              alignSelf: 'center',
              flexGrow: 1,
              mt: 5,
            }}
          >
            <Typography
              sx={{
                fontSize: '200%',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {t('Exit Array?')}
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignSelf: 'center',
            }}
          >
            <GameButton
              onClick={() => {
                setCancelDialog(false);
                dispatch(cancelAddToExtracted());
                playSfx('Confirm');
              }}
            >
              <Typography
                sx={{
                  fontSize: '130%',
                }}
              >
                {t('Confirm')}
              </Typography>
            </GameButton>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignSelf: 'center',
              flexGrow: 1,
            }}
          ></Box>

          <Box
            sx={{
              display: 'flex',
              alignSelf: 'center',
              flexShrink: 1,
            }}
          >
            <Typography sx={{ color: 'grey', fontSize: '120%' }}>
              {t(`(Leaving does not prevent returning later)`)}
            </Typography>
          </Box>
        </GameDialog>
      )}
      {confirmDialog && (
        <GameDialog
          id="Confirm-Extract-Dialog"
          onClose={() => {
            setConfirmDialog(false);
            playSfx('Cancel');
          }}
          width="sm"
          height="50vh"
          title={t('Array Activation')}
          showBackdrop
        >
          <Box
            sx={{
              display: 'flex',
              alignSelf: 'center',
              mt: 5,
              flexShrink: 1,
            }}
          >
            <Typography
              sx={{
                fontSize: '200%',
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {t(selectedCount === 1 ? 'Duplicate this item?' : 'Duplicate these items?')}
            </Typography>
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignSelf: 'center',
              flexGrow: 1,
            }}
          >
            {Object.values(extractSelection).map((e) => {
              if (!e) return null;
              return (
                <GameTooltip
                  key={
                    e.name +
                    e.enchantment?.kind +
                    (e.harmonyAugment?.type ?? '') +
                    (e.harmonyAugment?.quality ?? 0) +
                    (e.hiddenPotential ?? 0)
                  }
                  provider={() => (
                    <ItemTooltip
                      item={resolveSelectionItem(e)}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={getPlayerCraftingEntity()}
                      player={player}
                    />
                  )}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      m: 1,
                      alignSelf: 'center',
                    }}
                  >
                    <ItemComponent
                      item={resolveSelectionItem(e)}
                      equipped={false}
                      expedition={true}
                      showIfZero={true}
                    />
                  </Box>
                </GameTooltip>
              );
            })}
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignSelf: 'center',
              flexShrink: 1,
              mb: 5,
            }}
          >
            <GameButton
              onClick={() => {
                setConfirmDialog(false);
                doUpdateExpedition();
                dispatch(advanceEvent());
                playSfx('Confirm');
              }}
            >
              <Typography
                sx={{
                  fontSize: '130%',
                }}
              >
                {t('Confirm')}
              </Typography>
            </GameButton>
          </Box>

          {slots - Object.values(extractSelection).filter((e) => e).length > 0 && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Typography
                sx={{
                  color: 'red',
                  fontSize: '150%',
                  textAlign: 'center',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  fontWeight: 'bold',
                }}
              >
                {t('⚠WARNING⚠')}
              </Typography>
              <Typography
                sx={{
                  color: 'red',
                  fontSize: '150%',
                  textAlign: 'center',
                  mb: 5,
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  fontWeight: 'bold',
                }}
              >
                {t('AVAILABLE SLOTS ARE EMPTY')}
              </Typography>
            </Box>
          )}
        </GameDialog>
      )}
    </GameDialog>
  );
};

export default EventExtractComponent;
