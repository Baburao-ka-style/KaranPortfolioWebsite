// GLSL for the landing scene. Colours arrive as linear THREE.Color uniforms and each fragment
// shader ends with three's colorspace chunk, so output matches the rest of the page.

const common = /* glsl */ `
  uniform sampler2D uAtlas;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  float hash1(float n) { return fract(sin(n) * 43758.5453123); }
  // one glyph from the 16 x 8 atlas; cont is the continuous cell coordinate, for mip selection
  float glyph(vec2 cuv, float g, vec2 cont) {
    float c = mod(g, 16.0);
    float r = floor(g / 16.0);
    vec2 uv = vec2((c + cuv.x) / 16.0, 1.0 - (r + 1.0 - cuv.y) / 8.0);
    vec2 dx = dFdx(cont) / vec2(16.0, 8.0);
    vec2 dy = dFdy(cont) / vec2(16.0, 8.0);
    return textureGrad(uAtlas, uv, dx, dy).r;
  }
  // a falling column of code on a screen grid: brightness for this cell
  float rainCell(vec2 cell, vec2 grid, float seed, float time, float trail) {
    float cs = hash(vec2(cell.x, seed * 7.0));
    float head = mod(time * (3.0 + cs * 7.0) + cs * 40.0, grid.y + trail + 4.0);
    float d = head - (grid.y - 1.0 - cell.y);
    return (d >= 0.0 && d < trail) ? pow(1.0 - d / trail, 2.0) : 0.0;
  }
`;

const fog = /* glsl */ `
  uniform float uFog;
  varying float vFog;
`;

const fogVertex = /* glsl */ `
  float fogDepth = -mv.z;
  vFog = 1.0 - exp(-uFog * uFog * fogDepth * fogDepth);
`;

// Billboarded glyphs falling in columns (the clouds above the city and the code waterfalls)
export const rainVertex = /* glsl */ `
  attribute vec4 aCol;   // x, z, top, spacing
  attribute vec4 aData;  // index in column, seed, speed, size
  attribute float aPeriod;
  uniform float uTime;
  varying vec2 vUv;
  varying float vBright;
  varying float vGlyph;
  ${fog}
  float hash1(float n) { return fract(sin(n) * 43758.5453123); }
  void main() {
    float idx = aData.x;
    float seed = aData.y;
    vec3 center = vec3(aCol.x, aCol.z - idx * aCol.w, aCol.y);
    float head = mod(uTime * aData.z + seed * aPeriod, aPeriod);
    float d = head - idx;
    float trail = 14.0;
    float b = (d >= 0.0 && d < trail) ? 1.0 - d / trail : 0.0;
    vBright = b * b + step(0.0, d) * step(d, 1.0) * 0.9 + 0.04;
    vGlyph = floor(hash1(seed * 91.7 + idx * 13.1 + floor(uTime * (2.0 + seed * 6.0) + idx)) * 96.0);
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 pos = center + (right * position.x + vec3(0.0, position.y, 0.0)) * aData.w;
    vec4 mv = viewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    vUv = uv;
    // glyphs right in front of the lens fade out instead of filling the screen
    vBright *= smoothstep(2.0, 7.0, -mv.z);
    ${fogVertex}
  }
`;

export const rainFragment = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec3 uColor;
  uniform vec3 uHead;
  uniform float uIntensity;
  varying vec2 vUv;
  varying float vBright;
  varying float vGlyph;
  ${fog}
  void main() {
    float c = mod(vGlyph, 16.0);
    float r = floor(vGlyph / 16.0);
    float a = texture2D(uAtlas, vec2((c + vUv.x) / 16.0, 1.0 - (r + 1.0 - vUv.y) / 8.0)).r;
    vec3 col = mix(uColor, uHead, clamp(vBright - 0.8, 0.0, 1.0));
    gl_FragColor = vec4(col * a * vBright * uIntensity * (1.0 - vFog), 1.0);
    #include <colorspace_fragment>
  }
`;

// Buildings: lit windows on the walls, plant and panels on the roofs, and a wash of neon from the street
export const buildingVertex = /* glsl */ `
  attribute vec2 aInfo; // seed, height of the street wash
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying vec2 vUv;
  flat varying vec2 vInfo;
  ${fog}
  void main() {
    vUv = uv;
    vInfo = aInfo;
    vNormal = normal;
    vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    ${fogVertex}
  }
`;

export const buildingFragment = /* glsl */ `
  uniform vec3 uFogColor;
  uniform vec3 uWall;
  uniform vec3 uRoof;
  uniform vec3 uWarm;
  uniform vec3 uCool;
  uniform vec3 uWashA;
  uniform vec3 uWashB;
  varying vec3 vWorld;
  varying vec3 vNormal;
  varying vec2 vUv;
  // flat: the hashes below would turn any interpolation error in the seed into per-pixel noise
  flat varying vec2 vInfo;
  ${fog}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
  void main() {
    float seed = vInfo.x;
    vec3 col;
    if (vNormal.y > 0.5) {
      float panel = hash(floor(vWorld.xz / 2.4) + seed * 9.0);
      vec2 e = min(vUv, 1.0 - vUv);
      float edge = 1.0 - smoothstep(0.0, 0.02, min(e.x, e.y));
      col = uRoof * (0.55 + panel * 0.9) + uCool * edge * 0.1;
      col += uWarm * step(0.992, hash(floor(vWorld.xz * 1.5) + seed)) * 0.9;
    } else {
      float along = abs(vNormal.x) > 0.5 ? vWorld.z : vWorld.x;
      // some towers run a wider or tighter window grid
      vec2 size = vec2(0.48 + floor(seed * 3.0) * 0.12, 0.66 + floor(fract(seed * 7.0) * 2.0) * 0.14);
      vec2 g = vec2(along, vWorld.y) / size;
      vec2 cell = floor(g);
      vec2 f = fract(g);
      vec2 w = fwidth(g);
      float pane = smoothstep(0.16 - w.x, 0.16 + w.x, f.x) * smoothstep(0.84 + w.x, 0.84 - w.x, f.x)
                 * smoothstep(0.24 - w.y, 0.24 + w.y, f.y) * smoothstep(0.78 + w.y, 0.78 - w.y, f.y);
      float litShare = 0.1 + fract(seed * 13.0) * 0.3;
      float roll = hash(cell + seed * 37.0);
      float lit = step(1.0 - litShare, roll);
      // office towers light whole floors at a time
      if (fract(seed * 17.0) > 0.68) lit = step(0.5, hash(vec2(floor(cell.y / 2.0), seed * 5.0))) * step(0.12, roll);
      vec3 tint = mix(uWarm, uCool, step(0.42 + fract(seed * 5.0) * 0.4, hash(cell * 1.3 + seed)));
      vec3 glass = uWall * 1.5 + tint * lit * (0.22 + 0.5 * hash(cell * 2.1 + seed));
      col = mix(uWall, glass, pane);
      // far away the grid is smaller than a pixel: use its average instead of shimmering
      float far = clamp(max(w.x, w.y) * 1.3 - 0.25, 0.0, 1.0);
      col = mix(col, uWall * 1.15 + tint * litShare * 0.24, far);
      // neon from the street washes up the lower floors
      float wash = pow(1.0 - clamp(vWorld.y / vInfo.y, 0.0, 1.0), 2.0);
      col += mix(uWashA, uWashB, fract(seed * 3.7)) * wash * 0.08;

      // shop fronts along the pavement, and small signs crowding the floors above them
      float slot = floor(along / 1.3);
      float pick = hash(vec2(slot, seed * 11.0));
      vec3 neon = mix(uWarm, mix(uWashA, uWashB, step(0.5, fract(pick * 7.0))), step(0.74, pick));
      if (vWorld.y < 1.6) {
        col = neon * (0.1 + 0.5 * hash(vec2(slot * 1.7, seed)));
      } else if (vWorld.y < 4.6 && pick > 0.66) {
        float inSlot = fract(along / 1.3);
        float rows = floor((vWorld.y - 1.6) / 1.5);
        float sign = step(0.12, inSlot) * step(inSlot, 0.88) * step(0.5, hash(vec2(slot, rows + seed)));
        col = mix(col, neon * 0.6, sign);
      }
    }
    gl_FragColor = vec4(mix(col, uFogColor, vFog), 1.0);
    #include <colorspace_fragment>
  }
`;

// Billboards: an ad from the artwork atlas that wipes over to a second one every so often,
// or live code rain. The launch sends a bright wave out across all of them.
export const adVertex = /* glsl */ `
  attribute vec4 aAdA;   // atlas rect: u, v, width, height
  attribute vec4 aAdB;
  attribute vec3 aInfo;  // shows code, seed, when the launch wave arrives
  attribute vec2 aSize;
  varying vec2 vUv;
  varying vec4 vAdA;
  varying vec4 vAdB;
  flat varying vec3 vInfo;
  varying vec2 vSize;
  ${fog}
  void main() {
    vUv = uv;
    vAdA = aAdA;
    vAdB = aAdB;
    vInfo = aInfo;
    vSize = aSize;
    vec4 mv = viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    ${fogVertex}
  }
`;

export const adFragment = /* glsl */ `
  ${common}
  uniform sampler2D uAds;
  uniform float uTime;
  uniform float uWake;
  uniform vec3 uFogColor;
  uniform vec3 uCode;
  uniform vec3 uCodeBright;
  varying vec2 vUv;
  varying vec4 vAdA;
  varying vec4 vAdB;
  flat varying vec3 vInfo;
  varying vec2 vSize;
  ${fog}
  void main() {
    float seed = vInfo.y;
    vec3 col;
    if (vInfo.x > 0.5) {
      vec2 grid = max(floor(vSize / 0.5), vec2(4.0));
      vec2 cont = vUv * grid;
      vec2 cell = floor(cont);
      float b = rainCell(cell, grid, seed, uTime, 10.0);
      float g = floor(hash(cell + floor(uTime * (1.0 + hash1(seed * 13.0 + cell.x) * 4.0))) * 96.0);
      float a = glyph(fract(cont), g, cont);
      col = vec3(0.004, 0.018, 0.01) + a * (b * uCodeBright * 1.5 + uCode * 0.3);
    } else {
      // every 7 to 16 seconds this screen wipes across to its other ad
      float period = 7.0 + seed * 9.0;
      float t = uTime / period + seed * 11.0;
      float wipe = smoothstep(0.86, 1.0, fract(t));
      float showB = mod(floor(t), 2.0);
      float edge = step(1.0 - vUv.y, wipe);
      float useB = abs(showB - edge);
      vec2 uv = mix(vAdA.xy + vUv * vAdA.zw, vAdB.xy + vUv * vAdB.zw, useB);
      col = texture2D(uAds, uv).rgb;
      // a faint LED scan, so the screens read as lit rather than printed
      col *= 0.94 + 0.06 * sin(vUv.y * 90.0 + uTime * 2.0 + seed * 20.0);
    }
    float wave = smoothstep(vInfo.z - 0.1, vInfo.z, uWake) * (1.0 - smoothstep(vInfo.z, vInfo.z + 0.14, uWake));
    col *= 1.12 + wave * 1.2;
    gl_FragColor = vec4(mix(col, uFogColor, vFog * 0.8), 1.0);
    #include <colorspace_fragment>
  }
`;

// Cars: dark, white or taxi-yellow bodies with headlights and tail lights, driving in the vertex shader
export const carVertex = /* glsl */ `
  attribute vec4 aStart; // x, z, dx, dz
  attribute vec4 aDrive; // length of road, speed, seed, colour pick
  uniform float uTime;
  varying vec2 vUv;
  varying float vTone;
  varying float vEdge;
  ${fog}
  void main() {
    float s = mod(uTime * aDrive.y + aDrive.z * aDrive.x, aDrive.x);
    vec2 dir = aStart.zw;
    vec2 at = aStart.xy + dir * s;
    vec2 side = vec2(-dir.y, dir.x);
    vec2 p = at + dir * position.y * 1.7 + side * position.x * 0.85;
    vec4 mv = viewMatrix * vec4(p.x, 0.14, p.y, 1.0);
    gl_Position = projectionMatrix * mv;
    vUv = uv;
    vTone = aDrive.w;
    // cars appear and leave gently at the ends of their road
    vEdge = clamp(min(s, aDrive.x - s) / 3.0, 0.0, 1.0);
    ${fogVertex}
  }
`;

export const carFragment = /* glsl */ `
  uniform vec3 uFogColor;
  varying vec2 vUv;
  varying float vTone;
  varying float vEdge;
  ${fog}
  void main() {
    vec2 c = abs(vUv - 0.5) * 2.0;
    if (vEdge < 0.02 || max(c.x, c.y) > 0.98) discard;
    vec3 body = vTone < 0.22 ? vec3(0.95, 0.68, 0.08) : vTone < 0.5 ? vec3(0.62, 0.65, 0.72) : vec3(0.05, 0.06, 0.09);
    vec3 col = body * (0.55 + 0.45 * smoothstep(0.9, 0.3, c.x));
    col += vec3(1.0, 0.95, 0.82) * 3.0 * step(0.86, vUv.y);
    col += vec3(1.0, 0.06, 0.05) * 2.4 * step(vUv.y, 0.1);
    gl_FragColor = vec4(mix(col, uFogColor, vFog) * vEdge, 1.0);
    #include <colorspace_fragment>
  }
`;

// The crowd: tiny dots walking back and forth over the crossing
export const crowdVertex = /* glsl */ `
  attribute vec4 aPath;  // from x, z, to x, z
  attribute vec3 aInfo;  // phase, speed, tone
  uniform float uTime;
  uniform float uScale;
  varying float vTone;
  ${fog}
  void main() {
    float t = fract(aInfo.x + uTime * aInfo.y);
    float back = abs(t * 2.0 - 1.0);
    vec2 p = mix(aPath.xy, aPath.zw, back);
    vec4 mv = viewMatrix * vec4(p.x, 0.5, p.y, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = max(1.2, uScale * 0.17 / -mv.z);
    vTone = aInfo.z;
    ${fogVertex}
  }
`;

export const crowdFragment = /* glsl */ `
  uniform vec3 uFogColor;
  varying float vTone;
  ${fog}
  void main() {
    vec3 col = vTone < 0.45 ? vec3(0.1, 0.1, 0.14) : vTone < 0.75 ? vec3(0.62, 0.6, 0.62) : vTone < 0.88 ? vec3(0.9, 0.3, 0.32) : vec3(0.28, 0.5, 0.9);
    gl_FragColor = vec4(mix(col, uFogColor, vFog), 1.0);
    #include <colorspace_fragment>
  }
`;

// Street trees: rounded by a simple light from above, with a little colour caught from the street
export const treeVertex = /* glsl */ `
  attribute float aTone;
  varying float vUp;
  varying float vTone;
  ${fog}
  void main() {
    vUp = normal.y * 0.5 + 0.5;
    vTone = aTone;
    vec4 mv = viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    ${fogVertex}
  }
`;

export const treeFragment = /* glsl */ `
  uniform vec3 uFogColor;
  varying float vUp;
  varying float vTone;
  ${fog}
  void main() {
    vec3 leaf = mix(vec3(0.012, 0.05, 0.03), vec3(0.03, 0.13, 0.065), vTone);
    vec3 col = leaf * (0.35 + vUp * 1.3) + vec3(0.03, 0.012, 0.03) * (1.0 - vUp);
    gl_FragColor = vec4(mix(col, uFogColor, vFog), 1.0);
    #include <colorspace_fragment>
  }
`;

const simpleVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// The hero billboard and the tall screen beside it: dark, then wireframe, then code, then the full-colour site
export const buildScreenVertex = simpleVertex;

export const buildScreenFragment = /* glsl */ `
  ${common}
  uniform sampler2D uSite;
  uniform sampler2D uWire;
  uniform sampler2D uHero;
  uniform vec2 uGrid;
  uniform float uTime;
  uniform float uOn;
  uniform float uWireAmt;
  uniform float uRain;
  uniform float uReveal;
  uniform float uHeroAmt;
  uniform float uFlash;
  uniform vec3 uColor;
  uniform vec3 uBright;
  varying vec2 vUv;
  void main() {
    vec2 cont = vUv * uGrid;
    vec2 cell = floor(cont);
    vec2 cuv = fract(cont);
    // cells resolve in a jittered sweep from the top of the screen down
    float rowT = 1.0 - (cell.y + 0.5) / uGrid.y;
    float n = rowT * 0.6 + hash(cell * 1.37 + 3.1) * 0.4;
    float n2 = rowT * 0.6 + hash(cell * 2.71 + 8.3) * 0.4;

    vec3 col = vec3(0.006, 0.016, 0.01);

    // wireframe draws itself from the top down
    float drawn = step(1.0 - vUv.y, uWireAmt * 1.05);
    float wire = texture2D(uWire, vUv).r * drawn * (1.0 - uReveal);
    col += uColor * wire * 1.3;

    // code rain fills the screen
    float b = rainCell(cell, uGrid, 3.0, uTime, 9.0);
    float g = floor(hash(cell + floor(uTime * (2.0 + hash1(cell.x) * 5.0))) * 96.0);
    float a = glyph(cuv, g, cont);
    float revealed = step(n, uReveal);
    col += uColor * a * (b * 1.2 + 0.16) * uRain * (1.0 - revealed);

    // cells resolve into the finished site; the ones about to resolve flash bright
    vec3 site = texture2D(uSite, vUv).rgb;
    col = mix(col, site, revealed);
    col += uBright * a * step(n, uReveal + 0.07) * (1.0 - revealed) * step(0.001, uReveal) * 0.9;

    float heroOn = step(n2, uHeroAmt);
    col = mix(col, texture2D(uHero, vUv).rgb, heroOn);
    col += uBright * a * step(n2, uHeroAmt + 0.07) * (1.0 - heroOn) * step(0.001, uHeroAmt) * 0.7;

    col = col * uOn + vec3(0.012, 0.018, 0.024) * (0.6 + 0.4 * vUv.y) * (1.0 - uOn) + uFlash * vec3(0.45, 1.0, 0.65) * 0.55;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

// The name the journey opens on, written in code characters. It decodes left to right like the
// page headings: each cell scrambles, then locks onto its character with a small flash.
export const nameFragment = /* glsl */ `
  ${common}
  uniform sampler2D uMask;
  uniform vec2 uGrid;
  uniform float uTime;
  uniform float uDecode;
  uniform vec3 uColor;
  uniform vec3 uBright;
  varying vec2 vUv;
  void main() {
    vec2 cont = vUv * uGrid;
    vec2 cell = floor(cont);
    // characters are clipped to the true letter shapes, so the edges stay crisp
    float shape = texture2D(uMask, vUv).r;
    if (shape < 0.02) discard;
    vec2 cuv = fract(cont);
    float n = hash(cell * 1.91 + 0.7);

    float lockAt = (cell.x + 0.5) / uGrid.x * 0.72 + n * 0.28;
    float locked = step(lockAt, uDecode);
    float started = step(lockAt - 0.3, uDecode);
    float flash = locked * (1.0 - smoothstep(0.0, 0.09, uDecode - lockAt));

    float scramble = floor(hash(cell + floor(uTime * 16.0)) * 96.0);
    // a few characters keep changing once it has settled, so the name stays alive
    float settled = floor(hash(cell + 5.0 + step(0.86, n) * floor(uTime * 1.5 + n * 40.0)) * 96.0);
    float a = glyph(cuv, locked > 0.5 ? settled : scramble, cont);

    vec3 col = uColor * 0.2 * locked;
    col += uColor * a * started * (1.0 - locked) * 1.1;
    col += uBright * a * locked * 1.15;
    col += uBright * flash * 0.5;
    gl_FragColor = vec4(col * shape, 1.0);
    #include <colorspace_fragment>
  }
`;

// Routes along the streets in the Discovery beat: drawn out to their end, with a bright head
export const ribbonVertex = /* glsl */ `
  attribute float aDist;
  attribute float aSide;
  varying float vDist;
  varying float vSide;
  void main() {
    vDist = aDist;
    vSide = aSide;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ribbonFragment = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uBright;
  varying float vDist;
  varying float vSide;
  void main() {
    if (vDist > uProgress) discard;
    float core = 1.0 - abs(vSide);
    float head = 1.0 - smoothstep(0.0, 0.08, uProgress - vDist);
    float pulse = 0.55 + 0.45 * sin(vDist * 36.0 - uTime * 6.0);
    vec3 col = uColor * pulse * core + uBright * head * core * 1.5;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;
