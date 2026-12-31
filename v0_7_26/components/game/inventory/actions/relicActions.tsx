import { Typography } from '@mui/material';
import type { ItemActionHandler } from '../itemAction';
import { RelicAppraiserDialog } from '../../RelicAppraiserDialog';
import { getRelicIdentificationCost, isRelicAppraiserAvailable } from '../../../../util/identifyRelic';
import { isUnidentifiedRelic } from '../../../../util/relics';
import { t } from '../../../../util/translation';
import { formatNumber } from '../../../../util/formatNumber';

export const handleRelicActions: ItemActionHandler = ({
  item, dispatch, setResult, setClicked, usageRestricted, playSfx,
}) => {
  if (!isUnidentifiedRelic(item)) return { groups: [] };
  return {
    groups: [{
      id: 'relic',
      buttons: [{
        label: t('Identify relic'),
        subtitle: t('{cost} Spirit Stones at a Relic Appraiser', {
          cost: formatNumber(getRelicIdentificationCost(item)),
        }),
        disabled: usageRestricted,
        onClick: () => {
          setClicked(false);
          const available = dispatch((_dispatch, getState) => isRelicAppraiserAvailable(getState()));
          if (available) {
            playSfx('BuildingEnter');
            setResult(<RelicAppraiserDialog initialItem={item} onClose={() => setResult(undefined)} />);
          } else {
            setResult(<Typography>{t('Bring this relic to the Relic Appraiser at Heavenfall Wreckage.')}</Typography>);
          }
        },
      }],
    }],
  };
};
