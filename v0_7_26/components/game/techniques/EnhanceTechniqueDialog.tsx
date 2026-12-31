import { DoubleArrow } from '@mui/icons-material';
import { Box, Divider, Typography } from '@mui/material';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { enhancementDust } from '../../../data/items/technique/dust';
import type { AppDispatch, RootState } from '../../../store';
import { removeItem } from '../../../store/slices/inventorySlice';
import { updateTechnique } from '../../../store/slices/playerSlice';
import { CombatEntity } from '../../../types/entity';
import { KnownTechnique, Technique } from '../../../types/technique';
import { PowerBuckets, calculatePower } from '../../../util/calculatePower';
import { getTechniqueTooltipString } from '../../../util/getTechniqueTooltipString';
import { t } from '../../../util/translation';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameButton } from '../../mui/GameButton';
import { NumericField } from '../../mui/NumericField';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import { TechniqueTooltip } from '../../tooltip/TechniqueTooltip';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { GameDialog } from '../GameDialog';
import ItemComponent from '../ItemComponent';
import { snapEnhanceAmount } from './snapEnhanceAmount';
import { TechniqueAvatar } from './TechniqueAvatar';
import { TechniqueStanceUsage } from './TechniqueStanceUsage';

interface EnhanceTechniqueDialogProps {
  technique: KnownTechnique;
  actual: Technique;
  entity: CombatEntity;
  variables: Record<string, number>;
  powerBuckets: PowerBuckets;
  onClose: () => void;
}

const tierCost = (tier: number) => Math.ceil(tier * 0.75);

const cumulativeTierCost = (tier: number) => {
  const fullBlocks = Math.floor(tier / 4);
  const remainder = tier % 4;
  return (
    6 * fullBlocks * fullBlocks +
    3 * fullBlocks +
    3 * fullBlocks * remainder +
    (remainder * (remainder + 1)) / 2
  );
};

export const EnhanceTechniqueDialog: React.FC<EnhanceTechniqueDialogProps> = ({
  technique,
  actual,
  entity,
  variables,
  powerBuckets,
  onClose,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const inventory = useSelector((state: RootState) => state.inventory);

  const [enhanceAmount, setEnhanceAmount] = useState<number>(1);
  const [isEditingAmount, setIsEditingAmount] = useState(false);

  const availableDust = inventory.items.find((e) => e.name === enhancementDust.name)?.stacks ?? 0;
  const currentTier = technique.enhancement ?? 0;

  const cumulativeCost = (count: number) =>
    cumulativeTierCost(currentTier + count) - cumulativeTierCost(currentTier);

  let maxAffordable = 0;
  let spent = 0;
  while (spent + tierCost(currentTier + maxAffordable + 1) <= availableDust) {
    spent += tierCost(currentTier + maxAffordable + 1);
    maxAffordable += 1;
  }

  const resolvedCount = enhanceAmount;
  const targetTier = currentTier + resolvedCount;

  const adjustAmount = (delta: number) =>
    setEnhanceAmount((a) => snapEnhanceAmount(a, delta));
  const totalCost = cumulativeCost(resolvedCount);
  const canAfford = resolvedCount > 0 && totalCost <= availableDust;

  const techniqueAtTier = (tier: number): Technique => ({ ...actual, enhancement: tier });

  const tieredVariables = (tier: number): Record<string, number> => ({
    ...variables,
    power: calculatePower({ ...powerBuckets, enhancement: tier }),
  });

  const renderTierPreview = (label: string, tier: number) => (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 1
      }}>
      <Typography
        sx={{
          fontSize: "90%",
          opacity: 0.7
        }}>
        {label}
      </Typography>
      <GameTooltip
        provider={() => (
          <TechniqueTooltip
            technique={techniqueAtTier(tier)}
            compareTechnique={tier > currentTier ? techniqueAtTier(currentTier) : undefined}
            entity={entity}
            opponent={undefined}
          />
        )}
      >
        <Box>
          <TechniqueAvatar
            technique={techniqueAtTier(tier)}
            entity={entity}
            size="large"
            showStanceRestriction
            showEnhancement
            enhancementPosition="top"
            showItemCosts
          />
        </Box>
      </GameTooltip>
      <Box sx={{
        mt: 2
      }}>
        {parseTooltipLine(
          getTechniqueTooltipString(techniqueAtTier(tier), {
            entity,
            variables: tieredVariables(tier),
          }),
        )}
      </Box>
    </Box>
  );

  const steps = [1, 10, 100];

  const applyEnhance = () => {
    if (!canAfford) {
      return;
    }
    dispatch(removeItem({ name: enhancementDust.name, stacks: totalCost }));
    dispatch(
      updateTechnique({
        ...technique,
        enhancement: targetTier,
      }),
    );
    playSfx('Confirm');
    onClose();
  };

  return (
    <GameDialog
      id="enhance-technique"
      showBackdrop
      onClose={onClose}
      width="md"
      height="70vh"
      title={t('Enhance {name}', { name: t(actual.displayName ?? actual.name) })}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          p: 3,
          gap: 3,
          mt: 4
        }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            gap: 3,
            flexGrow: 1,
            flexBasis: 0,
            overflowY: 'auto'
          }}>
          {renderTierPreview(t('Current'), currentTier)}
          <DoubleArrow sx={{ fontSize: '200%', alignSelf: 'center' }} />
          {renderTierPreview(t('After'), targetTier)}
        </Box>

        <TechniqueStanceUsage techniqueName={technique.name} />

        {!actual.mastery?.length && (
          <Typography align="center" variant="body2">
            {t('Enhancement also scales mastery values.')}
          </Typography>
        )}

        <Divider />

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 1.5
          }}>
          {[...steps].reverse().map((step) => (
            <GameButton
              key={'minus' + step}
              disabled={enhanceAmount <= 0}
              onClick={() => adjustAmount(-step)}
              sx={{ minWidth: '56px', fontSize: '80%' }}
            >
              {'-' + step}
            </GameButton>
          ))}
          {isEditingAmount ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography sx={{ fontSize: '160%', fontWeight: 600 }}>+</Typography>
              <NumericField
                autoFocus
                aria-label={t('Enhance +{count} (<num>{cost}</num>)', {
                  count: resolvedCount,
                  cost: totalCost,
                }).replace(/<\/?num>/g, '')}
                currentValue={String(enhanceAmount)}
                onNumericChange={(value) => {
                  setEnhanceAmount(Math.max(1, Number.parseInt(value, 10)));
                }}
                onBlur={() => setIsEditingAmount(false)}
                onFocus={(event) => event.target.select()}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.currentTarget.blur();
                  }
                }}
                numericType="integer"
                slotProps={{
                  htmlInput: {
                    min: 1,
                    style: { textAlign: 'center', fontWeight: 600 },
                  },
                }}
                sx={{ width: '72px', '& .MuiInputBase-input': { py: '5px' } }}
              />
            </Box>
          ) : (
            <Typography
              component="button"
              type="button"
              aria-label={t('Enhance +{count} (<num>{cost}</num>)', {
                count: resolvedCount,
                cost: totalCost,
              }).replace(/<\/?num>/g, '')}
              onClick={() => setIsEditingAmount(true)}
              sx={{
                background: 'none',
                border: 0,
                color: 'inherit',
                cursor: 'pointer',
                font: 'inherit',
                fontSize: '160%',
                fontWeight: 600,
                minWidth: '72px',
                p: 0,
                textAlign: 'center',
                '&:hover': { textDecoration: 'underline' },
                '&:focus-visible': { outline: '1px solid currentColor' },
              }}
            >
              {'+' + enhanceAmount}
            </Typography>
          )}
          {steps.map((step) => (
            <GameButton
              key={'plus' + step}
              onClick={() => adjustAmount(step)}
              sx={{ minWidth: '56px', fontSize: '80%' }}
            >
              {'+' + step}
            </GameButton>
          ))}
        </Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mt: "-20px"
          }}>
          <GameButton
            disabled={maxAffordable <= 0}
            onClick={() => setEnhanceAmount(maxAffordable)}
            sx={{ minWidth: '64px', fontSize: '80%' }}
          >
            {t('Max')}
          </GameButton>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 2
          }}>
          <GameTooltip
            provider={() => (
              <ItemTooltip
                item={enhancementDust}
                equipped={undefined}
                player={undefined}
                entity={undefined}
                craftingEntity={undefined}
              />
            )}
          >
            <Box>
              <ItemComponent
                item={enhancementDust}
                equipped={false}
                size="30px"
                borderThickness="3px"
              />
            </Box>
          </GameTooltip>
          <Typography>
            {parseTooltipLine(
              t('<num>{availableDust}</num> held', { availableDust: availableDust }),
            )}
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "center"
          }}>
          <GameButton disabled={!canAfford} onClick={applyEnhance} sx={{ minWidth: '180px' }}>
            {parseTooltipLine(
              t('Enhance +{count} (<num>{cost}</num>)', {
                count: resolvedCount,
                cost: totalCost,
              }),
            )}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
