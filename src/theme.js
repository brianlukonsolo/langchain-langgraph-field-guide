const themes = ['light', 'paper', 'dark'];
const colours = { light: '#f7f9f8', paper: '#faf7f0', dark: '#0c1110' };

export function setTheme(value, persist = true) {
  const theme = themes.includes(value) ? value : 'paper';
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colours[theme]);
  if (persist) {
    try { localStorage.setItem('bl-field-guide-theme', theme); } catch { /* Theme selection still works without storage. */ }
  }
  return theme;
}

let saved = 'paper';
try { saved = localStorage.getItem('bl-field-guide-theme') || 'paper'; } catch { /* Paper default when storage is unavailable. */ }
setTheme(saved, false);
