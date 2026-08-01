export const ObsidianTheme = {
  color: {
    background: '#0B0A0C',
    surface: '#211C22',
    hairline: 'rgba(198,161,91,0.20)',
    text: '#F4EFE6',
    textSecondary: '#9C948A',
    gold: '#C6A15B',
    goldGradient: ['#E8CB86', '#B4863A'] as const,
    danger: '#E0745C',
  },
  font: {
    display: 'Fraunces_600SemiBold',
    body: 'System',
    mono: 'Menlo',
  },
} as const;
