import { AttunementSection } from './AttunementSection';
import { EquipmentSetSection } from './EquipmentSetSection';
import { Divider, Box, Typography, Avatar } from '@mui/material';
import { ReactNode } from 'react';
import { ArtefactEnchantment, ArtefactTechnique } from '../../types/item';
import { rarityToName } from '../../types/rarity';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ArtefactTechniqueTooltip } from './ArtefactTechniqueTooltip';
import { getTechniqueEffectTemplate } from './artefactTechniqueTemplate';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import { TooltipLine } from './TooltipLine';
import { ArtefactEnchantmentTooltip } from './ArtefactEnchantmentTooltip';
import {
  renderCombatStats,
  renderItemBuffDiff,
  renderEquipmentDropletStats,
  statRowDiff,
  addedRowSx,
  removedRowSx,
  type BuffDiffState,
} from './renderCombatStats';
import { calculateActualNumber, parseTooltipLine, findMatchingBuff } from './tooltipUtils';
import { Buff } from '../../types/buff';
import { BuffTooltip } from './BuffTooltip';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { Lock } from '@mui/icons-material';
import { renderCorruption } from './renderCorruption';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { corruptionCounterFlag } from '../../util/applyEquipmentCorruption';
import type { ArtefactTooltipProps } from '../../types/components';

export const ArtefactTooltip: React.FC<ArtefactTooltipProps> = ({
  artefact,
  player,
  otherItem,
  entity,
  alreadyCreated = new Set(),
  isAux,
  inLoadout,
}) => {
  const effects: ReactNode[] = [];
  const buffs: ReactNode[] = [];
  const variables = getVariablesFromEntity(entity).asRecord();

  // Only diff against a genuinely different item.
  const other = otherItem && otherItem !== artefact ? otherItem : undefined;

  const slotBonus = artefact.extraArtefactSlots ?? 0;
  const slotDiff = statRowDiff(slotBonus, other ? (other.extraArtefactSlots ?? 0) : undefined);
  if (slotDiff.show) {
    effects.push(
      <TooltipLine key="extraArtefactSlots" sx={slotDiff.rowSx}>
        {parseTooltipLine(
          t('Artefact Slots: <num>+{value}</num> while equipped', {
            value: slotBonus,
          }) + slotDiff.diff,
        )}
      </TooltipLine>,
    );
  }

  const charismaVal = artefact.charisma ?? 0;
  const charismaDiff = statRowDiff(charismaVal, other ? (other.charisma ?? 0) : undefined);
  if (charismaDiff.show) {
    effects.push(
      <TooltipLine sx={charismaDiff.rowSx}>
        {parseTooltipLine(
          t('Charisma: <num>+{value}</num>', { value: charismaVal }) + charismaDiff.diff,
        )}
      </TooltipLine>,
    );
  }

  renderEquipmentDropletStats(artefact, effects, other);
  renderCombatStats(
    artefact.combatStats ?? {},
    effects,
    buffs,
    alreadyCreated,
    other ? (other.combatStats ?? {}) : undefined,
  );

  const addBuff = (buff: Buff, diffState?: BuffDiffState) => {
    if (!alreadyCreated.has(buff.name)) {
      alreadyCreated.add(buff.name);
      // A wholly added / removed buff colours its whole tooltip; only a buff
      // shared by both artefacts looks up its counterpart for inline stat /
      // stack deltas.
      const otherBuff = diffState ? undefined : findMatchingBuff(buff, other?.buffs);
      buffs.push(
        <BuffTooltip
          key={'buff' + buff.name}
          buff={buff}
          entity={entity}
          alreadyCreated={alreadyCreated}
          isAux
          otherBuff={otherBuff}
          diffState={diffState}
        />,
      );
    }
  };

  renderItemBuffDiff(
    artefact.buffs ?? [],
    other ? (other.buffs ?? []) : undefined,
    effects,
    'On combat start:',
    (buffStacks) => calculateActualNumber(buffStacks, variables, entity),
    addBuff,
  );

  if (artefact.techniques) {
    effects.push(<Divider sx={{ my: 1 }} />);
    effects.push(<Typography>{t('Techniques', undefined, 'techniques')}</Typography>);

    // A technique repeated in the stance is shown once.
    const dedupe = (techniques: ArtefactTechnique[]): ArtefactTechnique[] => {
      const seen = new Set<string>();
      const out: ArtefactTechnique[] = [];
      for (const technique of techniques) {
        const json = JSON.stringify(technique);
        if (seen.has(json)) continue;
        seen.add(json);
        out.push(technique);
      }
      return out;
    };

    const currentTechs = dedupe(artefact.techniques);
    // Match techniques by their number-stripped effect template so the same technique at different
    // power levels pairs up for an inline number diff. Unmatched techniques are added/removed.
    const otherPool =
      other && other.techniques
        ? dedupe(other.techniques).map((tech) => ({
            tech,
            key: getTechniqueEffectTemplate(other, tech, entity),
            used: false,
          }))
        : undefined;

    for (const technique of currentTechs) {
      let otherTechnique: ArtefactTechnique | undefined;
      if (otherPool) {
        const key = getTechniqueEffectTemplate(artefact, technique, entity);
        const match = otherPool.find((o) => !o.used && o.key === key);
        if (match) {
          match.used = true;
          otherTechnique = match.tech;
        }
      }
      // When comparing and there is no match, the technique is new to this artefact (green).
      const techAdded = otherPool !== undefined && !otherTechnique;

      effects.push(
        <Box
          sx={[
            { display: 'flex', mt: 1 },
            ...(techAdded ? (Array.isArray(addedRowSx) ? addedRowSx : [addedRowSx]) : []),
          ]}
        >
          <Avatar src={technique.icon} sx={{ border: '3px outset gold', alignSelf: 'center' }} />
          <Box
            sx={{
              alignSelf: 'center',
              ml: 1,
            }}
          >
            <ArtefactTechniqueTooltip
              artefact={artefact}
              technique={technique}
              otherArtefact={otherTechnique ? other : undefined}
              otherTechnique={otherTechnique}
              entity={entity}
              alreadyCreated={alreadyCreated}
              nonStandalone
            />
          </Box>
        </Box>,
      );
    }

    // Techniques only the other artefact grants are shown as removed (red).
    if (otherPool && other) {
      for (const entry of otherPool) {
        if (entry.used) continue;
        effects.push(
          <Box
            sx={[
              {
                display: 'flex',
                mt: 1,
              },
              ...(Array.isArray(removedRowSx) ? removedRowSx : [removedRowSx]),
            ]}
          >
            <Avatar src={entry.tech.icon} sx={{ border: '3px outset gold', alignSelf: 'center' }} />
            <Box
              sx={{
                alignSelf: 'center',
                ml: 1,
              }}
            >
              <ArtefactTechniqueTooltip
                artefact={other}
                technique={entry.tech}
                entity={entity}
                alreadyCreated={alreadyCreated}
                nonStandalone
              />
            </Box>
          </Box>,
        );
      }
    }

    effects.push(<Divider sx={{ my: 1 }} />);
    effects.push(<Typography>{t('Stance', undefined, 'combat')}</Typography>);
    effects.push(
      <Box
        sx={{
          display: 'flex',
          gap: '10px',
          mb: 1,
        }}
      >
        {artefact.techniques.map((e) => (
          <Avatar src={e.icon} sx={{ border: '3px outset gold' }} />
        ))}
      </Box>,
    );
  }

  const corruptionCounter = useSelector((state: RootState) =>
    artefact.corruption
      ? (state.gameData.flags?.[corruptionCounterFlag(artefact.corruption)] ?? 0)
      : 0,
  );
  renderCorruption(artefact.corruption, corruptionCounter, effects, addBuff);

  if (artefact.enchantment) {
    const ench = artefact.enchantment as ArtefactEnchantment;

    effects.push(<Divider sx={{ my: 1 }} />);
    effects.push(
      <ArtefactEnchantmentTooltip
        enchantment={ench}
        entity={entity}
        addBuff={addBuff}
        alreadyCreated={alreadyCreated}
      />,
    );
  }

  return (
    <>
      <GameTooltipBox isAux={isAux}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            mb: 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
            }}
          >
            <Typography>
              {t(`${realmToName[artefact.realm]} (${realmToTier[artefact.realm]})`)}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            {inLoadout && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  mr: 1,
                }}
              >
                <Lock
                  sx={{
                    color: 'gold',
                    width: '14px',
                    height: '14px',
                    filter: 'drop-shadow(0 0 2px rgba(0, 0, 0, 0.8))',
                  }}
                />
                <Typography sx={{ color: 'gold', fontSize: '90%', fontStyle: 'italic' }}>
                  {t('Used in loadout')}
                </Typography>
              </Box>
            )}
          </Box>
          <ItemHeaderComponent item={artefact} />
          {effects}
          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Typography>{t(rarityToName[artefact.rarity], {}, 'rarity')}</Typography>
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
              {t('Artefact', undefined, 'itemKind')}
            </Typography>
          </Box>
          <EquipmentSetSection set={artefact.setBonus} entity={entity} />
          <AttunementSection attunements={artefact.attunements} item={artefact} player={player} />
        </Box>
      </GameTooltipBox>
      {buffs}
    </>
  );
};
