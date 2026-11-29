// Turns the editable theme colors into the CSS variables used by the invitation styles.
export function themeStyle(theme = {}) {
  const bg = theme.bg || '#f7f3ed';
  return {
    '--inv-bg': bg,
    '--inv-ink': theme.text || '#34332f',
    '--inv-accent': theme.accent || '#b87967',
    '--inv-card': `color-mix(in srgb, ${bg} 45%, #ffffff)`,
  };
}

// Only allow normal web links in buttons/links coming from editable content.
export const safeUrl = (url) => (/^https?:\/\//i.test((url || '').trim()) ? url.trim() : '');
