import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ItemComponent from '../../components/game/ItemComponent';
import extractorIcon from '../../assets/item/devices/oreExtractors.png';
import { ItemPicker } from '../../components/game/ItemPicker';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { Item, OreExtractorItem } from '../../types/item';
import { Realm, realms } from '../../types/realm';
import { getFullItem } from '../../util/getFullItem';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { formatNumber } from '../../util/formatNumber';
import { t } from '../../util/translation';

interface Props {
  ore: string;
  realm: Realm;
  installed?: { extractorName?: string; ratePerMonth: number };
  onInstall: (item: OreExtractorItem) => void;
  onClose: () => void;
}

function monthlyRate(rate: number) {
  return parseTooltipLine(t('<num>{rate}</num>/mo', { rate: formatNumber(rate) }));
}

function ExtractorPreview({ label, item, rate }: { label: string; item?: Item; rate: number }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateRows: 'subgrid',
        gridRow: '1 / 4',
        justifyItems: 'center',
      }}
    >
      <Typography sx={{ fontWeight: 600 }}>{label}</Typography>
      {item ? (
        <ItemComponent item={item} equipped={false} size="72px" removeOverlays />
      ) : (
        <Box
          component="img"
          src={extractorIcon}
          alt={t('Ore Extractor', undefined, 'itemKind')}
          sx={{ width: 72, height: 72 }}
        />
      )}
      <Typography>{monthlyRate(rate)}</Typography>
    </Box>
  );
}

export function OreExtractorPickerDialog({ ore, realm, installed, onInstall, onClose }: Props) {
  const [replacement, setReplacement] = useState<OreExtractorItem>();
  const oreName = t(getFullItem({ name: ore }).displayName ?? ore);
  const currentItem = installed?.extractorName
    ? getFullItem({ name: installed.extractorName })
    : undefined;
  const currentName = currentItem
    ? t(currentItem.displayName ?? currentItem.name)
    : t('Ore Extractor', undefined, 'itemKind');

  return (
    <GameDialog
      id="event-ore-extractor"
      showBackdrop={installed ? true : undefined}
      width="md"
      height="70vh"
      onClose={onClose}
      title={t('{ore} Vein', { ore: oreName })}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, minHeight: 0, gap: 2 }}>
        <Typography sx={{ textAlign: 'center' }}>
          {installed
            ? parseTooltipLine(
                t('Choose a replacement for {extractor} (<num>{rate}</num>/mo).', {
                  extractor: currentName,
                  rate: formatNumber(installed.ratePerMonth),
                }),
              )
            : t(
                'The seam runs deep into the rock, far more than you could carry out by hand. Drive an ore extractor into it and it will mine the {ore} for you, month after month.',
                { ore: oreName },
              )}
        </Typography>
        <ItemPicker
          isValid={(item) =>
            item.kind === 'ore_extractor' &&
            item.realm !== 'any' &&
            realms.indexOf(item.realm) >= realms.indexOf(realm)
          }
          getItemCaption={(item) =>
            item.kind === 'ore_extractor' ? monthlyRate(item.extractionSpeed) : undefined
          }
          onClick={(item) => {
            if (item.kind !== 'ore_extractor') return;
            if (installed) setReplacement(item);
            else onInstall(item);
          }}
          noValidMessage={t('You have no ore extractor strong enough for this vein.')}
        />
      </Box>
      {installed && replacement && (
        <GameDialog
          id="mine-confirm-extractor-replacement"
          showBackdrop
          width="sm"
          height="min(350px, 85dvh)"
          title={t('Replace extractor?')}
          onClose={() => setReplacement(undefined)}
        >
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              display: 'grid',
              gridTemplateRows: '1fr auto auto',
              justifyItems: 'center',
              alignItems: 'center',
              textAlign: 'center',
              rowGap: 1.5,
              pt: 2,
              pb: 2,
            }}
          >
            <Box
              sx={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
                gridTemplateRows: 'auto auto auto',
                alignItems: 'center',
                rowGap: 0.5,
              }}
            >
              <ExtractorPreview
                label={t('Installed')}
                item={currentItem}
                rate={installed.ratePerMonth}
              />
              <ArrowForwardIcon aria-hidden sx={{ gridColumn: 2, gridRow: 2 }} />
              <ExtractorPreview
                label={t('Replacement')}
                item={replacement}
                rate={replacement.extractionSpeed}
              />
            </Box>
            <Typography>{t('Collect the stored ore and destroy the old extractor?')}</Typography>
            <GameButton fancyBorder onClick={() => onInstall(replacement)}>
              {t('Replace')}
            </GameButton>
          </Box>
        </GameDialog>
      )}
    </GameDialog>
  );
}
