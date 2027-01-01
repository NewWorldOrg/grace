import type { Theme } from '@blocknote/mantine'

const colors = {
  editor: {
    text: 'var(--foreground)',
    background: 'transparent',
  },
  menu: {
    text: 'var(--popover-foreground)',
    background: 'var(--popover)',
  },
  tooltip: {
    text: 'var(--background)',
    background: 'var(--foreground)',
  },
  hovered: {
    text: 'var(--accent-foreground)',
    background: 'var(--accent)',
  },
  selected: {
    text: 'var(--secondary-foreground)',
    background: 'var(--secondary)',
  },
  disabled: {
    text: 'var(--muted-foreground)',
    background: 'var(--muted)',
  },
  border: 'var(--border)',
  sideMenu: 'var(--muted-foreground)',
}

const shared = {
  borderRadius: 8,
  fontFamily: 'var(--font-sans)',
}

const lightTheme: Theme = {
  ...shared,
  colors: { ...colors, shadow: 'rgb(0 0 0 / 0.12)' },
}

const darkTheme: Theme = {
  ...shared,
  colors: { ...colors, shadow: 'rgb(0 0 0 / 0.4)' },
}

export const blockNoteTheme = {
  light: lightTheme,
  dark: darkTheme,
}
