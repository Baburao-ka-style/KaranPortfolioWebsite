// Whether the landing journey runs. It plays on every visit, except for visitors who asked their
// device for less motion or less data. The same decision is made before first paint by the
// inline script in app/layout.tsx, so the page never flashes.

export function shouldPlayIntro() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return !reduced && !saveData;
}

// Inlined into <head>. Keep it tiny and dependency-free.
export const introBootScript = `(function(){try{var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;var sd=navigator.connection&&navigator.connection.saveData;if(!rm&&!sd){document.documentElement.dataset.intro="on"}}catch(e){}})();`;
