// Shared typography and section layout for physical stat benefits.
export const statBoonTextSx = { fontSize: '100%', lineHeight: 1.4 };
export const statBoonModeSx = { fontSize: '100%', color: 'text.secondary', lineHeight: 1.5 };
export const statBoonSectionSx = { borderTop: 1, borderColor: 'divider', pt: 1 };
export const statBoonRowsSx = {
  display: 'grid',
  gridTemplateColumns: '20% minmax(0, 1fr)',
  columnGap: 1.5,
  rowGap: 0.75,
};
export const statBoonEffectsSx = {
  ...statBoonTextSx,
  '& .MuiTypography-root': { ...statBoonTextSx, fontWeight: 400 },
};
