import { Avatar, Box, Divider, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import type { EquipmentAttunement, Item } from '../../types/item';
import type { PlayerEntity } from '../../types/entity';
import { craftingTechniqueMap } from '../../data/crafting/allActions';
import { getCraftingMasteryTooltipString } from '../../util/getCraftingMasteryTooltipString';
import { techniqueMap } from '../../data/techniques/techniques';
import { getAttunementEquipment, getAttunementMastery } from '../../util/attunements';
import { itemsMatch } from '../../util/itemMatching';
import { getMasteryTooltipString } from '../../util/getMasteryTooltipString';
import { getTechniqueBackgroundGradient } from '../../util/getTechniqueBackgroundGradient';
import { t } from '../../util/translation';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';

export const AttunementSection = ({
  attunements,
  item,
  player,
  previewEquippedAttunements = false,
  showHeading = true,
}: {
  attunements: EquipmentAttunement[] | undefined;
  item?: Item;
  player?: PlayerEntity;
  previewEquippedAttunements?: boolean;
  showHeading?: boolean;
}) => {
  const storedPlayer = useSelector((state: RootState) => state.player.player);
  if (!attunements?.length) return null;
  const crafting =
    item?.kind === 'attunement_gem'
      ? Boolean(attunements[0].crafting)
      : item?.kind === 'cauldron' || item?.kind === 'flame';
  const equipment = item ? getAttunementEquipment(player ?? storedPlayer, crafting) : [];
  const equippedIndex = equipment.findIndex((equipped) => itemsMatch(equipped, item));
  const priorEquipment = previewEquippedAttunements
    ? equipment
    : equipment.slice(0, Math.max(0, equippedIndex));
  const equippedTechniques = new Set(
    priorEquipment.flatMap((equipped) =>
      (equipped?.attunements ?? [])
        .filter((entry) => Boolean(entry.crafting) === crafting)
        .map((entry) => entry.technique),
    ),
  );
  const seen = new Set(equippedTechniques);
  return (
    <Box sx={{ mt: showHeading ? 1 : 0 }}>
      {showHeading && (
        <>
          <Divider sx={{ mb: 0.75 }} />
          <Typography sx={{ color: 'text.secondary', fontSize: '90%', mb: 0.75 }}>
            {t(
              '[[{count} | 1 : Attunement | Attunements]]',
              { count: attunements.length },
              'equipmentAttunement',
            )}
          </Typography>
        </>
      )}
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: 1 }}>
        {attunements.map((attunement, index) => {
          const combat = attunement.crafting ? undefined : techniqueMap[attunement.technique];
          const action = attunement.crafting
            ? craftingTechniqueMap[attunement.technique]
            : undefined;
          const technique = combat ?? action;
          const mastery = combat && getAttunementMastery(combat, attunement.mastery);
          const craftingMastery = action?.upgradeMasteries?.[attunement.mastery]?.incandescent;
          const wrongEquipment = Boolean(attunement.crafting) !== crafting;
          const inactive = wrongEquipment || seen.has(attunement.technique);
          seen.add(attunement.technique);
          return (
            <Box
              key={index}
              component="li"
              sx={{
                display: 'grid',
                gridTemplateColumns: technique ? '24px minmax(0, 1fr)' : 'minmax(0, 1fr)',
                columnGap: 0.75,
                minWidth: 0,
                overflowWrap: 'anywhere',
              }}
            >
              {technique && (
                <Avatar
                  src={technique.icon}
                  alt=""
                  sx={{
                    width: 24,
                    height: 24,
                    gridRow: '1 / span 3',
                    flexShrink: 0,
                    boxSizing: 'border-box',
                    border: '1px outset gold',
                    background: combat && getTechniqueBackgroundGradient(combat),
                    filter: inactive ? 'grayscale(1)' : undefined,
                  }}
                />
              )}
              <Typography sx={{ fontSize: '100%', fontWeight: 600, lineHeight: 1.4 }}>
                {t(technique?.displayName ?? attunement.technique)}
              </Typography>
              <TooltipLine sx={{ fontSize: '100%', fontWeight: 400, lineHeight: 1.4 }}>
                {parseTooltipLine(
                  craftingMastery
                    ? getCraftingMasteryTooltipString(craftingMastery)
                    : mastery
                      ? getMasteryTooltipString(mastery)
                      : t('Mastery not found.'),
                )}
              </TooltipLine>
              {inactive && (
                <Typography
                  sx={{ color: 'text.secondary', fontSize: '85%', lineHeight: 1.4, mt: 0.25 }}
                >
                  {wrongEquipment
                    ? t('Inactive on this equipment.')
                    : equippedTechniques.has(attunement.technique)
                      ? previewEquippedAttunements
                        ? t('This attunement is already provided by another equipped item.')
                        : t(
                            'Inactive. Another equipped item provides the attunement for this technique.',
                          )
                      : t(
                          'Inactive. An earlier attunement on this item already affects this technique.',
                        )}
                </Typography>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
