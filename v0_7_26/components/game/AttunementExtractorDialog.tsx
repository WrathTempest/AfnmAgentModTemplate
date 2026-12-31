import { Box, Typography, useTheme } from '@mui/material';
import { SouthRounded } from '@mui/icons-material';
import { attunementGem, craftingAttunementGem } from '../../data/items/attunementGems';
import ItemComponent from './ItemComponent';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import type { Item } from '../../types/item';
import { isSocketEquipmentKind, type GemEquipmentSlot } from '../../util/attunementGems';
import { changeAttunementGem } from '../../util/changeAttunementGem';
import { getFullItem } from '../../util/getFullItem';
import { getGemEquipmentSlots } from '../../util/getGemEquipmentSlots';
import { t } from '../../util/translation';
import { ExtractAnimationEffect } from '../../screens/enchantmentShop/ExtractAnimationEffect';
import { GameButton } from '../mui/GameButton';
import { AttunementSection } from '../tooltip/AttunementSection';
import { GameDialog } from './GameDialog';
import { ItemPicker } from './ItemPicker';

const ExtractionOutput = ({ item }: { item: Item }) => (
  <Box sx={{ minWidth: 0, p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
    <Box sx={{ display: 'grid', justifyItems: 'center', gap: 0.5, textAlign: 'center' }}>
      <ItemComponent item={{ ...item, stacks: 0 }} equipped={false} />
      <Typography>{t(item.displayName ?? item.name)}</Typography>
    </Box>
    {item.attunements?.length ? (
      <AttunementSection attunements={item.attunements} item={item} />
    ) : (
      <Typography sx={{ mt: 1, textAlign: 'center' }}>{t('No attunements')}</Typography>
    )}
  </Box>
);

export const AttunementExtractorDialog = ({ onClose }: { onClose: () => void }) => {
  const theme = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const player = useSelector((state: RootState) => state.player.player);
  const [result, setResult] = useState<{
    phase: 'animating' | 'complete';
    equipment: Item;
    gem: Item;
  }>();
  const [source, setSource] = useState<{ item: Item; slot?: GemEquipmentSlot }>();
  const [selectedIndex, setSelectedIndex] = useState<number>();
  const [error, setError] = useState(false);
  const choices = source?.item.attunements ?? [];
  const selected = selectedIndex === undefined ? undefined : choices[selectedIndex];
  const gem = selected && {
    ...(selected.crafting ? craftingAttunementGem : attunementGem),
    attunements: [selected],
  };
  const chooseSource = (item: Item, slot?: GemEquipmentSlot) => {
    setSelectedIndex(undefined);
    setError(false);
    setSource({ item, slot });
  };

  const equipment = source &&
    selected && {
      ...source.item,
      attunements: choices.filter((_, index) => index !== selectedIndex),
    };
  const extract = () => {
    if (!source || !selected || !equipment || !gem || result) return;
    if (dispatch(changeAttunementGem(source.item, { extract: selected, slot: source.slot }))) {
      setResult({ phase: 'animating', equipment, gem });
    } else {
      setError(true);
    }
    setSource(undefined);
  };

  return (
    <GameDialog
      id="attunement-extractor"
      title={t('Attunement Extractor', {}, 'buildingType')}
      width="md"
      mx="12px"
      height="min(560px, 80dvh)"
      showBackdrop
      onClose={onClose}
      removePad
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          flex: 1,
          px: { xs: 2, sm: 4 },
          pt: 5,
          pb: 2,
        }}
      >
        {error && (
          <Typography color="error">
            {t('The selected equipment is no longer available.')}
          </Typography>
        )}
        <Typography sx={{ textAlign: 'center', mb: 1 }}>
          {t('Select equipment to extract an attunement.')}
        </Typography>
        <Box sx={{ display: 'flex', flexGrow: 1, minHeight: 0 }}>
          <ItemPicker
            isValid={(item) =>
              (item.stacks ?? 0) > 0 &&
              isSocketEquipmentKind(item.kind) &&
              !!item.attunements?.length
            }
            onClick={(item) => chooseSource(item)}
            noValidMessage="No attuned equipment available"
            additionalItems={[
              {
                categoryName: t('Equipped'),
                items: getGemEquipmentSlots(player).flatMap(({ item, slot }) => {
                  if (!item?.attunements?.length) return [];
                  const equipped = getFullItem(item);
                  return [
                    {
                      item: equipped,
                      onClick: () => chooseSource(equipped, slot),
                    },
                  ];
                }),
              },
            ]}
          />
        </Box>
      </Box>
      {source && (
        <GameDialog
          id="confirm-attunement-extraction"
          title={t('Extract Attunement')}
          showBackdrop
          dialogZIndex={theme.zIndex.modal + 1}
          width="md"
          height="min(900px, 90dvh)"
          onClose={() => setSource(undefined)}
        >
          <Box sx={{ overflowY: 'auto', flex: 1, minHeight: 0, py: 2 }}>
            <Box sx={{ display: 'grid', justifyItems: 'center', gap: 0.5 }}>
              <ItemComponent item={{ ...source.item, stacks: 0 }} equipped={false} />
              <Typography>{t(source.item.displayName ?? source.item.name)}</Typography>
            </Box>
            <Box
              component="fieldset"
              sx={{ mx: 'auto', my: 1.5, p: 0, border: 0, maxWidth: 540, minWidth: 0 }}
            >
              <Typography component="legend" sx={{ mx: 'auto', mb: 0.5 }}>
                {t('Choose an attunement')}
              </Typography>
              {choices.map((entry, index) => (
                <Box
                  key={index}
                  component="label"
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    py: 0.5,
                    px: 1,
                    cursor: 'pointer',
                    borderRadius: 1,
                    '&:hover, &:focus-within': { bgcolor: 'action.hover' },
                  }}
                >
                  <input
                    type="radio"
                    name="extract-attunement"
                    checked={selectedIndex === index}
                    onChange={() => setSelectedIndex(index)}
                  />
                  <AttunementSection item={source.item} attunements={[entry]} showHeading={false} />
                </Box>
              ))}
            </Box>
            {gem && equipment && (
              <>
                <Box sx={{ textAlign: 'center', my: 1 }}>
                  <SouthRounded />
                </Box>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: 1.5,
                  }}
                >
                  <ExtractionOutput item={equipment} />
                  <ExtractionOutput item={gem} />
                </Box>
              </>
            )}
          </Box>
          <Box sx={{ flexShrink: 0, display: 'flex', justifyContent: 'center', pt: 1, pb: 1 }}>
            <GameButton fancyBorder disabled={!selected} onClick={extract}>
              {t('Confirm')}
            </GameButton>
          </Box>
        </GameDialog>
      )}
      {result?.phase === 'animating' && (
        <GameDialog
          id="attunement-extraction-effect"
          fullScreen
          removePad
          removeBorder
          showBackdrop
          dialogZIndex={theme.zIndex.modal + 1}
        >
          <ExtractAnimationEffect
            resultItem={result.gem}
            onComplete={() => setResult({ ...result, phase: 'complete' })}
          />
        </GameDialog>
      )}
      {result?.phase === 'complete' && (
        <GameDialog
          id="attunement-extraction-result"
          title={t('Extraction Complete')}
          width="md"
          height="min(540px, 84dvh)"
          showBackdrop
          dialogZIndex={theme.zIndex.modal + 1}
          onClose={() => setResult(undefined)}
        >
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              display: 'grid',
              alignContent: 'safe center',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 1.5,
              py: 2,
            }}
          >
            <ExtractionOutput item={result.equipment} />
            <ExtractionOutput item={result.gem} />
          </Box>
          <Box sx={{ textAlign: 'center', py: 1 }}>
            <GameButton onClick={() => setResult(undefined)}>{t('Done')}</GameButton>
          </Box>
        </GameDialog>
      )}
    </GameDialog>
  );
};
