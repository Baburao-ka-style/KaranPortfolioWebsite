export type Tier = "high" | "medium" | "low";

type NavigatorHints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

// Low means the journey is skipped and visitors get the plain hero.
export function detectTier(): Tier {
  const nav = navigator as NavigatorHints;
  if (nav.connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return "low";

  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2");
  if (!gl) return "low";
  gl.getExtension("WEBGL_lose_context")?.loseContext();

  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  if (memory <= 2 || cores <= 2) return "low";
  if (matchMedia("(pointer: coarse)").matches || memory <= 4 || cores <= 4) return "medium";
  return "high";
}
