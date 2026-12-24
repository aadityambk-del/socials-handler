import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

// Quiet black, white and grey. The training photos supply the colour.
export const trainingTheme = defineTheme({
  name: 'training',
  extends: neutralTheme,
  typography: {
    scale: {base: 15, ratio: 1.2},
    body: {family: 'Schibsted Grotesk', fallbacks: 'system-ui, sans-serif'},
    heading: {family: 'Schibsted Grotesk', fallbacks: 'system-ui, sans-serif'},
  },
  tokens: {
    '--color-background-body': ['#F6F7F7', '#131517'],
    '--color-background-surface': ['#FFFFFF', '#1C1F22'],
    '--color-background-card': ['#FFFFFF', '#1C1F22'],
    '--color-background-muted': ['#ECEEEF', '#24282B'],
    '--color-text-primary': ['#15181A', '#EDEFF0'],
    '--color-text-secondary': ['#586067', '#9CA4AB'],
    '--color-border': ['#DFE2E4', '#2C3034'],
    '--color-accent': ['#15181A', '#EDEFF0'],
    '--color-on-accent': ['#FFFFFF', '#131517'],
  },
});
