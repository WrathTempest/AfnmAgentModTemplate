import { cssVariableStyle } from '../../util/inlineStyles';
import { Avatar, Box, SxProps, Theme } from '@mui/material';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { stanceTechniques } from '../../data/tutorial/tutorialIds';
import { CombatEntity, AutoUseItem } from '../../types/entity';
import { Technique } from '../../types/technique';
import { getTechniqueBackgroundGradient } from '../../util/getTechniqueBackgroundGradient';
import ItemComponent from '../../components/game/ItemComponent';
import { getFullItem } from '../../util/getFullItem';
import type { RootState } from '../../store';
import { t } from '../../util/translation';

interface StanceComponent {
  roundTechniques: Technique[];
  usedTechniques: Technique[] | undefined;
  entity: React.MutableRefObject<CombatEntity>;
  opponent: React.MutableRefObject<CombatEntity>;
  left: boolean;
  autoUseItems?: AutoUseItem[];
  consumedPills?: number;
  pillsPerRound?: number;
  roundNum?: number;
}

const size = 40;
const padding = 5;

const TECHNIQUE_APPEAR_KEYFRAME: SxProps<Theme> = {
  '@keyframes tAppear': {
    '0%': { transform: 'translate3d(0,0,0)' },
    '100%': { transform: 'translate3d(var(--t-left),0,0)' },
  },
};

const StanceComponent: React.FC<StanceComponent> = (props) => {
  const speedMult = useContext(CombatContext).speedMult;
  const inventory = useSelector((state: RootState) => state.inventory);

  const [justUsed, setJustUsed] = useState<Technique | undefined>(undefined);

  const lastUsed = props.usedTechniques ? props.usedTechniques.at(-1) : undefined;
  useEffect(() => {
    setJustUsed(lastUsed);

    if (lastUsed) {
      setTimeout(() => setJustUsed(undefined), 500 * speedMult);
    }
  }, [`${lastUsed?.name}` + props.usedTechniques?.length]);

  const autoUseDisplayData = useMemo(() => {
    const displayItems = (props.autoUseItems ?? []).slice(0, 8);
    const inventoryItems = inventory.items ?? [];
    return displayItems.map((slot) => {
      const itemName = slot.item ?? '';
      return {
        slot,
        fullItem: getFullItem(
          inventoryItems.find((e) => e.name === itemName) ?? {
            name: itemName,
            stacks: 0,
          },
        ),
      };
    });
  }, [props.autoUseItems, inventory.items]);

  const techniques = props.roundTechniques;

  return (
    <TutorialWrapper elementId={stanceTechniques} enabled={props.left}>
      <Box
        id="stance"
        role="region"
        aria-label={t('Stance techniques')}
        sx={{
          mt: '3px',
          display: 'flex',
          position: 'relative',
        }}
      >
        {justUsed && (
          <Avatar
            sx={{
              position: 'absolute',
              left: 0,
              top: 0,
              border: '1px outset gold',
              opacity: 0,
              '@keyframes used': {
                '0%': {
                  transform: 'scale3d(1,1,1)',
                  opacity: 1,
                },
                '100%': {
                  transform: 'scale3d(3,3,1)',
                  opacity: 0,
                },
              },
            }}
            src={justUsed.icon}
            role="img"
            key={justUsed.name}
            style={{
              width: size + 'px',
              height: size + 'px',
              background: getTechniqueBackgroundGradient(justUsed),
              animation: `used ${500 * speedMult}ms forwards`,
            }}
          />
        )}
        {techniques.map((e, i) => {
          const left = i * (size + padding);
          const style = cssVariableStyle({
            position: 'absolute',
            left: 0,
            top: 0,
            '--t-left': `${left}px`,
            transform: 'translate3d(var(--t-left),0,0)',
            width: size + 'px',
            height: size + 'px',
            border: '1px outset gold',
            background: getTechniqueBackgroundGradient(e),
            transition: `transform ${1 * speedMult}s`,
            animation: e.i !== undefined ? undefined : 'tAppear 1s normal forwards',
          });

          return (
            <GameTooltip
              key={'t' + (e.i ?? i)}
              provider={() => (
                <TechniqueTooltip
                  technique={e}
                  entity={props.entity.current}
                  opponent={props.opponent.current}
                />
              )}
            >
              <Avatar
                sx={TECHNIQUE_APPEAR_KEYFRAME}
                style={style}
                src={e.icon}
                role="img"
                aria-label={e.name}
                tabIndex={0}
              />
            </GameTooltip>
          );
        })}
        {props.autoUseItems &&
          props.autoUseItems.length > 0 &&
          (() => {
            const pillsPerRound = props.pillsPerRound ?? 1;
            const consumedPills = props.consumedPills ?? 0;
            const remainingThisRound = Math.max(0, pillsPerRound - consumedPills);

            if (autoUseDisplayData.length === 0) return null;

            const getRoundForItem = (index: number) => {
              if (remainingThisRound > 0 && index < remainingThisRound) {
                return 1;
              }
              const indexInFutureRounds = index - remainingThisRound;
              return 2 + Math.floor(indexInFutureRounds / pillsPerRound);
            };

            return (
              <Box
                sx={{
                  display: 'flex',
                  gap: '4px',
                  mt: '4px',
                  position: 'absolute',
                  top: '52px',
                  height: 0,
                  left: 0,
                }}
              >
                {autoUseDisplayData.map(({ fullItem }, index) => {
                  const roundIndex = getRoundForItem(index);
                  const displayItem = { ...fullItem, stacks: roundIndex };

                  return (
                    <GameTooltip
                      key={index}
                      provider={() => (
                        <ItemTooltip
                          item={fullItem}
                          equipped={undefined}
                          entity={props.entity.current}
                          player={undefined}
                          craftingEntity={undefined}
                        />
                      )}
                    >
                      <Box
                        style={{
                          opacity: roundIndex === 1 ? 1 : 0.5,
                        }}
                        sx={{
                          position: 'relative',
                          transition: 'opacity 0.2s',
                        }}
                      >
                        <ItemComponent
                          item={displayItem}
                          equipped={false}
                          size="32px"
                          showIfZero
                          disabled={fullItem.stacks <= 0}
                        />
                      </Box>
                    </GameTooltip>
                  );
                })}
              </Box>
            );
          })()}
      </Box>
    </TutorialWrapper>
  );
};

export const MemoStanceComponent = React.memo(StanceComponent);
