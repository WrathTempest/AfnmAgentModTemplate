import React from 'react';
import { Avatar, Box, Typography } from '@mui/material';
import { GroupOffOutlined } from '@mui/icons-material';
import { GameDialog } from '../GameDialog';
import { GameButton } from '../../mui/GameButton';
import { Character } from '../../../types/character';
import { t } from '../../../util/translation';
import { characterMap } from '../../../data/characters/characters';
import { getCharacterVisuals } from '../../../util/getCharacterVisuals';
import { useGameFlags } from '../../hooks/useGameFlags';

interface ReplacePartyMemberDialogProps {
  /** The character the player is trying to bring along. */
  newCharacter: Character;
  /** Current members offered for dismissal. One name is a straight confirm. */
  candidates: string[];
  onPick: (characterName: string) => void;
  /** Omit for forced event recruitment, where the player must make room. */
  onClose?: () => void;
}

export const ReplacePartyMemberDialog: React.FC<ReplacePartyMemberDialogProps> = ({
  newCharacter,
  candidates,
  onPick,
  onClose,
}) => {
  const { flags } = useGameFlags();

  const newName = newCharacter.displayName ?? newCharacter.name;
  const single = candidates.length === 1;

  const displayNameOf = (name: string) => t(characterMap[name]?.displayName ?? name);

  return (
    <GameDialog id="replace-party-member" showBackdrop onClose={onClose} width="md" height="75vh">
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          flexGrow: 1,
          p: 3,
          gap: 2
        }}>
        <GroupOffOutlined sx={{ fontSize: 40, color: '#d4af37', mt: 2 }} />

        <Typography
          sx={{
            fontSize: "150%",
            fontWeight: 600,
            textAlign: "center"
          }}>
          {single
            ? t('Dismiss {occupantName} so {newName} can travel with you?', {
                occupantName: displayNameOf(candidates[0]),
                newName,
              })
            : t(
                'Your active companion slots are full. Choose someone to dismiss so {newName} can join.',
                {
                  newName,
                },
              )}
        </Typography>

        <Box sx={{
          flexGrow: 1
        }} />

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 3,
            mb: 2
          }}>
          {candidates.map((name) => {
            const character = characterMap[name];
            if (!character) {
              return null;
            }
            const portrait = getCharacterVisuals(character, flags).portrait;
            return (
              <GameButton
                key={name}
                fancyBorder
                onClick={() => {
                  onPick(name);
                  onClose?.();
                }}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1,
                  py: 2,
                  width: '200px',
                }}
              >
                <Avatar
                  src={portrait}
                  sx={{
                    width: 64,
                    height: 64,
                    border: '3px solid #d4af37',
                    boxShadow: '0 0 12px rgba(212, 175, 55, 0.4)',
                  }}
                />
                <Typography sx={{
                  fontSize: "110%"
                }}>
                  {single
                    ? t('Dismiss {name}', { name: displayNameOf(name) })
                    : displayNameOf(name)}
                </Typography>
              </GameButton>
            );
          })}
        </Box>

        <Box sx={{
          flexGrow: 1
        }} />
      </Box>
    </GameDialog>
  );
};
