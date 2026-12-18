// Docker/Vite serve copied public assets from BASE_URL. Native GitHub Pages
// serves this repository directly, so those assets remain in public/.
const base = import.meta.env?.BASE_URL ?? new URL('public/', document.baseURI).pathname;
export const assetPath = (name) => `${base}${name}`;
