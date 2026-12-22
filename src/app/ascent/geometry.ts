export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);

// Everything on the mountain lives in the 1672 × 941 source space,
// regardless of the selected image resource and device pixel ratio.
export const stops = [
  { x: 1108, y: 747, scale: 1, anchor: 0.79, altitude: 1620 },
  { x: 1030, y: 629, scale: 1.34, anchor: 0.615, altitude: 2180 },
  { x: 1184, y: 488, scale: 1.51, anchor: 0.575, altitude: 2750 },
  { x: 1081, y: 385, scale: 1.78, anchor: 0.53, altitude: 3340 },
  { x: 1193, y: 265, scale: 2.06, anchor: 0.48, altitude: 3920 },
  { x: 1170, y: 144, scale: 2.4, anchor: 0.373, altitude: 4478 }
] as const;
export const worlds = [
  { name: 'earth', tint: '#3974b0', color: '#6bb8ff' },
  { name: 'mars', tint: '#a43a1c', color: '#ed8556' },
  { name: 'jupiter', tint: '#915638', color: '#f6c499' },
  { name: 'saturn', tint: '#966e46', color: '#f4d7a9' },
  { name: 'uranus', tint: '#25858d', color: '#b7ffef' },
  { name: 'neptune', tint: '#2c5bde', color: '#4c76ff' },
  { name: 'pluto', tint: '#716275', color: '#d9b9a3' }
] as const;
export const summit = stops.length - 1,
  earth = stops.length,
  last = earth + worlds.length - 1;
export const strideFor = (height: number) => Math.round(Math.max(360, height * 0.79));
export function sceneProgress(raw: number, reduced: boolean) {
  if (reduced) return Math.round(raw);
  // Small plateaus keep stops easy to land on with native touch scrolling.
  return Math.floor(raw) + smooth(clamp(((raw % 1) - 0.105) / 0.79));
}
export function cameraFrames(W: number, H: number) {
  const portrait = W <= H;
  const s = Math.max(W / 1672, H / 941);
  return stops.map((c, i) => {
    const mobileSky = H < 735 ? 0.35 : 0.345;
    const z = portrait
      ? i === 0
        ? Math.max(((1 - mobileSky) * H) / 941, W / 1672)
        : Math.max(H / 941, W / 1200) * [1, 1.06, 1.25, 1.4, 1.6, 1.8][i]
      : s * c.scale;
    const sy = portrait ? z : Math.min(z, (H / 820) * c.scale);
    let x = i === 0 ? W * (portrait ? 0.735 : 0.723) - 1170 * z : W * (portrait ? 0.515 : 0.698) - c.x * z;
    let y =
      i === 0
        ? portrait
          ? H - sy * 941
          : Math.min(0, 0.168 * H - 144 * sy)
        : (portrait ? H * 0.69 : H * c.anchor) - c.y * sy;
    // Leave the base marker above the footer on wide, short screens.
    if (!portrait && i === 0 && H < 591) y = Math.min(y, H * 0.81 - c.y * sy);
    x = clamp(x, W - z * 1672, 0);
    y = clamp(y, H - sy * 941, portrait ? H : 0);
    return { x, y, z, sy };
  });
}

const corners = [
  'M887 960 C888 914 1035 938 1046 897 C1051 875 918 886 944 850 C972 819 1021 827 1057 807 S976 772 1108 747',
  'M1108 747 C1149 739 1222 739 1229 716 S1140 692 1080 684 C1014 675 984 661 1030 629',
  'M1030 629 C1061 608 1166 608 1164 589 C1161 565 1086 575 1100 548 C1113 525 1210 524 1184 488',
  'M1184 488 C1161 458 1047 482 1031 452 C1019 431 1162 429 1123 407 C1114 400 1087 401 1081 385',
  'M1081 385 C1075 369 1103 367 1131 360 C1180 348 1221 339 1194 323 C1179 314 1121 317 1147 295 C1161 285 1192 281 1193 265',
  'M1193 265 C1196 247 1132 255 1143 232 C1152 218 1198 220 1182 201 C1174 190 1151 191 1161 175 Q1172 163 1170 144'
];

// Rasterize the glow once, independently of the camera zoom. Sample the
// very same curves once so the animation loop never queries SVG geometry.
export function buildTrail(cv: HTMLCanvasElement) {
  const pathTable: { x: number; y: number }[] = [],
    distances: number[] = [];
  const res = innerWidth > 750 && devicePixelRatio > 1 ? 3 : 2;
  cv.width = 660 * res;
  cv.height = 900 * res;
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  ctx.scale(res, res);
  ctx.translate(-690, -64);
  ctx.lineCap = ctx.lineJoin = 'round';
  let len = 0;
  for (const [i, d] of corners.entries()) {
    const seg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    seg.setAttribute('d', d);
    const arc = seg.getTotalLength();
    const count = Math.ceil(arc);
    for (let n = 0; n < count; n++) {
      const p = seg.getPointAtLength((n * arc) / count);
      pathTable.push({ x: p.x, y: p.y });
    }
    len += count;
    distances.push(len);
  }
  pathTable.push(stops[summit]);
  // A pale mint core over wider layers of green light. Narrower at altitude.
  const widths = [3.35, 2.8, 2.25, 1.92, 1.62, 1.25];
  const layers: [number, number, string][] = [
    [7.6, 10, '#00db5535'],
    [3.5, 4.5, '#00d75a77'],
    [1.9, 2, '#00e661d9'],
    [1, 0, '#43ed85'],
    [0.48, 0, '#cbffdf']
  ];
  const filters = typeof ctx.filter === 'string';
  for (const [w, blur, c] of layers) {
    if (!filters) {
      ctx.shadowColor = '#0ee366';
      ctx.shadowBlur = blur * res;
    } else ctx.filter = blur ? 'blur(' + blur * res + 'px)' : 'none';
    corners.forEach((d, i) => {
      ctx.lineWidth = widths[i] * w;
      ctx.strokeStyle = c;
      ctx.stroke(new Path2D(d));
    });
  }
  return { pathTable, distances };
}
