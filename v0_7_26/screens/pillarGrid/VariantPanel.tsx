import { cssVariableStyle } from '../../util/inlineStyles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { updateBreakthrough } from '../../store/slices/breakthroughSlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { getFullItem } from '../../util/getFullItem';
import { PillarShardItem } from '../../types';

import { t } from '../../util/translation';

export const VariantPanel: React.FC = () => {
  const dispatch = useDispatch();
  const playSfx = usePlaySfx();
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const placedShards = breakthrough.pillarCreation?.shards ?? [];

  // Find all multi-variant shards
  const multiVariantShards = placedShards
    .map((placedShard) => ({
      placedShard,
      shard: getFullItem({ name: placedShard.shard }) as PillarShardItem,
    }))
    .filter(({ shard }) => {
      return shard.variants && shard.variants.length > 1;
    });

  if (multiVariantShards.length === 0) {
    return null;
  }

  const changeVariant = (placedShardIndex: number, newVariantIndex: number) => {
    const updatedShards = [...placedShards];
    updatedShards[placedShardIndex] = {
      ...updatedShards[placedShardIndex],
      variantIndex: newVariantIndex,
    };

    dispatch(
      updateBreakthrough({
        ...breakthrough,
        pillarCreation: {
          ...breakthrough.pillarCreation!,
          shards: updatedShards,
        },
      }),
    );

    playSfx('SelectItem');
  };

  return (
    <Box>
      <Typography
        sx={{
          fontSize: "110%",
          fontWeight: 600,
          mb: 1,
          opacity: 0.9
        }}>
        {t('Adaptive ({multiVariantShards_length})', {
          multiVariantShards_length: multiVariantShards.length,
        })}
      </Typography>
      <Box
        sx={{
          maxHeight: '200px',
          overflowY: 'auto',
          '&::-webkit-scrollbar': {
            width: '4px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '2px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(255,255,255,0.3)',
            borderRadius: '2px',
            '&:hover': {
              background: 'rgba(255,255,255,0.5)',
            },
          },
        }}
      >
        {multiVariantShards.map(({ placedShard, shard }, _index) => {
          const currentVariantIndex = placedShard.variantIndex ?? 0;
          const currentVariant = shard.variants?.[currentVariantIndex];
          const placedShardIndex = placedShards.indexOf(placedShard);

          return (
            <Box
              key={`${placedShard.pos.x}-${placedShard.pos.y}`}
              sx={{
                mb: 1.5,
                padding: '6px 8px',
                borderRadius: '4px',
                backgroundColor: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',

                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.2)',
                }
              }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 0.5
                }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1
                  }}>
                  <Typography
                    sx={{
                      fontSize: "90%",
                      fontWeight: 500,
                      opacity: 0.9
                    }}>
                    {shard.name}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "75%",
                      opacity: 0.6
                    }}>
                    {t('({placedShard_pos_x}, {placedShard_pos_y})', {
                      placedShard_pos_x: placedShard.pos.x,
                      placedShard_pos_y: placedShard.pos.y,
                    })}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    flexShrink: 0,
                  }}
                />
              </Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between"
                }}>
                <Typography
                  sx={{
                    fontSize: "80%",
                    opacity: 0.7,
                    fontStyle: 'italic'
                  }}>
                  {currentVariant && t(currentVariant.displayName ?? currentVariant?.title)}
                </Typography>

                <Box
                  sx={{
                    display: "flex",
                    gap: 0.3
                  }}>
                  {shard.variants?.map((variant, variantIndex) => {
                    const isActive = variantIndex === currentVariantIndex;
                    return (
                      <Box
                        role="button"
                        tabIndex={0}
                        key={variantIndex}
                        onClick={() => !isActive && changeVariant(placedShardIndex, variantIndex)}
                        sx={{
                          width: 16,
                          height: 16,
                          borderRadius: '2px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s',
                          '&:where([data-afnm-variantpanel-style-13-0="true"]):hover': {
                            backgroundColor: 'rgba(102, 126, 234, 0.3)',
                            border: '1px solid #667eea',
                          },
                          backgroundColor: 'var(--afnm-cascade-variantpanel-12-0)',
                          border: 'var(--afnm-cascade-variantpanel-12-1)',
                        }}
                        title={t(variant.displayName ?? variant.title)}
                        style={cssVariableStyle({
                          '--afnm-cascade-variantpanel-12-0': isActive
                            ? 'rgba(102, 126, 234, 0.6)'
                            : 'rgba(255,255,255,0.1)',
                          '--afnm-cascade-variantpanel-12-1': isActive
                            ? '1px solid #667eea'
                            : '1px solid rgba(255,255,255,0.2)',
                          cursor: isActive ? 'default' : 'pointer',
                        })}
                        data-afnm-variantpanel-style-13-0={!isActive ? 'true' : 'false'}
                      >
                        <Typography
                          style={{
                            color: isActive ? 'white' : 'rgba(255,255,255,0.7)',
                            fontWeight: isActive ? 600 : 400,
                          }}
                          sx={{
                            fontSize: "10px",
                            lineHeight: 1
                          }}>
                          {variantIndex + 1}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
