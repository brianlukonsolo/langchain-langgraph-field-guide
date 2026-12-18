// Vite supplies '/' for Docker and the repository prefix for GitHub Pages.
export const assetPath = (name) => `${import.meta.env.BASE_URL}${name}`;
