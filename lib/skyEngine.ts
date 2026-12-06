export interface SkyColors {
  deep: string; // e.g. #00AAFF
  mid: string;  // e.g. #77CCFF
  pale: string; // #FFFFFF
}

export interface SkyRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SkyCell {
  x: number;
  y: number;
  w: number;
  h: number;
  tone: number; // 0..4
  order: number;
}

export interface SkyDot {
  x: number;
  y: number;
  w: number;
  h: number;
  order: number;
  cloud: boolean;
}

export interface SkyField {
  sky: SkyRect;
  cells: SkyCell[];
  dots: SkyDot[];
}

export interface BuildSkyOptions {
  width: number;
  height: number;
  cell: number;
  seed: number;
  shift?: number;
  dither?: number;
  cover?: number;
  clouds?: boolean;
  clear?: SkyRect[];
  reveal?: "none" | "radial" | "rows";
  spill?: Partial<{ top: number; right: number; bottom: number; left: number }>;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 1831565813) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash3(x: number, y: number, seed: number): number {
  let h =
    (Math.imul(x, 374761393) +
      Math.imul(y, 668265263) +
      Math.imul(seed, 982451653)) |
    0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a =
    hash3(ix, iy, seed) + (hash3(ix + 1, iy, seed) - hash3(ix, iy, seed)) * ux;
  const b =
    hash3(ix, iy + 1, seed) +
    (hash3(ix + 1, iy + 1, seed) - hash3(ix, iy + 1, seed)) * ux;
  return a + (b - a) * uy;
}

export function fbm(x: number, y: number, seed: number): number {
  return (
    0.6 * valueNoise(x, y, seed) +
    0.3 * valueNoise(x * 2, y * 2, seed + 1) +
    0.1 * valueNoise(x * 4, y * 4, seed + 2)
  );
}

function seamDriftNoise(
  x: number,
  y: number,
  shift: number,
  seed: number
): number {
  if (shift === 0) return 0;
  const offset = shift / 48;
  return valueNoise(x + offset, y, seed) - valueNoise(x, y, seed);
}

const BASE_THRESHOLDS = [0.42, 0.49, 0.55, 0.61];

function getThresholds(dither = 0.5): number[] {
  if (dither === 0.5) return BASE_THRESHOLDS;
  const n = dither * 2;
  const [t0, t1, t2, t3] = BASE_THRESHOLDS;
  const low = [
    (t0 + t1) / 2 - ((t1 - t0) * n) / 2,
    (t0 + t1) / 2 + ((t1 - t0) * n) / 2,
  ];
  const high = [
    (t2 + t3) / 2 - ((t3 - t2) * n) / 2,
    (t2 + t3) / 2 + ((t3 - t2) * n) / 2,
  ];
  if (low[1] <= high[0]) return [...low, ...high];
  const mid = (low[1] + high[0]) / 2;
  return [low[0], mid, mid, high[1]];
}

function quantizeTone(val: number, thresholds = BASE_THRESHOLDS): number {
  return thresholds.filter((t) => val >= t).length;
}

function pointInRect(x: number, y: number, r: SkyRect, pad = 0): boolean {
  return (
    x >= r.x - pad &&
    x <= r.x + r.w + pad &&
    y >= r.y - pad &&
    y <= r.y + r.h + pad
  );
}

function rectsOverlap(a: SkyRect, b: SkyRect): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function buildSky(opts: BuildSkyOptions): SkyField {
  const spill = { top: 0, right: 0, bottom: 0, left: 0, ...opts.spill };
  const sky: SkyRect = {
    x: spill.left,
    y: spill.top,
    w: Math.max(1, opts.width - spill.left - spill.right),
    h: Math.max(1, opts.height - spill.top - spill.bottom),
  };

  const { cell, seed, reveal = "none" } = opts;
  const clear = opts.clear ?? [];
  const shift = opts.shift ?? 0;
  const rand = mulberry32(seed);

  const getOrder = (cx: number, cy: number) => {
    const jitter = hash3(Math.round(cx), Math.round(cy), seed + 3) * 0.18;
    if (reveal === "radial") {
      const dx = (cx - (sky.x + sky.w / 2)) / (sky.w / 2);
      const dy = (cy - (sky.y + sky.h / 2)) / (sky.h / 2);
      return Math.min(1, Math.hypot(dx, dy) / Math.SQRT2) * 0.82 + jitter;
    }
    if (reveal === "rows") {
      return (1 - (cy - sky.y) / sky.h) * 0.82 + jitter;
    }
    return 0;
  };

  const freq = 2.4 / sky.w;
  const thresholds = getThresholds(opts.dither ?? 0.5);
  const coverBias = ((opts.cover ?? 0.5) - 0.5) * 0.25;
  const cells: SkyCell[] = [];

  for (let y = sky.y; y < sky.y + sky.h; y += cell) {
    for (let x = sky.x; x < sky.x + sky.w; x += cell) {
      const cw = Math.min(cell, sky.x + sky.w - x);
      const ch = Math.min(cell, sky.y + sky.h - y);
      const cx = x + cw / 2;
      const cy = y + ch / 2;
      const sx = cx - sky.x + shift;
      const sy = cy - sky.y;

      const isMacro =
        valueNoise(sx * freq * 1.3, sy * freq * 1.3, seed + 7) > 0.6;
      const macroStep = cell * 3;
      const qx = isMacro
        ? Math.floor(sx / macroStep) * macroStep + macroStep / 2
        : sx;
      const qy = isMacro
        ? Math.floor(sy / macroStep) * macroStep + macroStep / 2
        : sy;

      const tone = clear.some((r) => pointInRect(cx, cy, r, cell))
        ? 4
        : quantizeTone(
            fbm(qx * freq, qy * freq * 2.2, seed) - coverBias,
            thresholds
          );

      cells.push({ x, y, w: cw, h: ch, tone, order: getOrder(cx, cy) });
    }
  }

  const dotSize = Math.max(2, Math.round(cell * 0.26));
  const dotStride = Math.max(dotSize + 1, Math.round(cell * 0.44));
  const dots: SkyDot[] = [];
  const cloudCount =
    opts.clouds === false
      ? 0
      : Math.max(
          3,
          Math.min(12, Math.round((sky.w * sky.h) / (cell * cell * 260)))
        );

  for (let i = 0; i < cloudCount; i++) {
    const cols = 16 + Math.floor(rand() * 22);
    const maxLift = 3 + Math.floor(rand() * 5);
    const belly = rand() < 0.5 ? 1 + Math.floor(rand() * 2) : 0;
    const lobes = Array.from({ length: 1 + Math.floor(rand() * 3) }, () => ({
      at: 0.2 + rand() * 0.6,
      width: 0.12 + rand() * 0.18,
      lift: 0.55 + rand() * 0.45,
    }));
    const centerX = sky.x + rand() * sky.w;
    const baseY = sky.y + sky.h * (0.12 + rand() * 0.8);
    const bounds: SkyRect = {
      x: centerX - (cols * dotStride) / 2,
      y: baseY - maxLift * dotStride,
      w: cols * dotStride,
      h: (maxLift + belly) * dotStride,
    };

    if (
      clear.some((r) =>
        rectsOverlap(bounds, {
          x: r.x - cell,
          y: r.y - cell,
          w: r.w + cell * 2,
          h: r.h + cell * 2,
        })
      )
    ) {
      continue;
    }

    for (let c = 0; c < cols; c++) {
      const u = (c + 0.5) / cols;
      const envelope = 1 - Math.abs(2 * u - 1) ** 1.4;
      const peak = Math.max(
        ...lobes.map((l) => l.lift * Math.exp(-(((u - l.at) / l.width) ** 2)))
      );
      const topRows = Math.round(maxLift * envelope * (0.5 + 0.5 * peak));
      const botRows = Math.round(
        belly * Math.max(0, 1 - Math.abs(u - 0.5) * 2.6)
      );

      for (let r = -botRows; r < Math.max(1, topRows); r++) {
        if (rand() < 1 / 14) continue;
        const rawX = bounds.x + c * dotStride;
        const py = baseY - r * dotStride;
        const px = shift
          ? ((((rawX - shift - sky.x) % sky.w) + sky.w) % sky.w) + sky.x
          : rawX;
        if (px < 0 || px > opts.width - dotSize) continue;
        dots.push({
          x: px,
          y: py,
          w: dotSize,
          h: dotSize,
          order: pointInRect(px, py, sky) ? getOrder(px, py) : 1,
          cloud: true,
        });
      }
    }
  }

  return { sky, cells, dots };
}

export function buildSeam(
  width: number,
  rows: number,
  cell: number,
  seed: number,
  solidRows = 0,
  shift = 0
): SkyField {
  const cells: SkyCell[] = [];
  const cols = Math.ceil(width / cell);
  const cutoff = rows - solidRows;
  const shiftCols = shift / cell;

  for (let c = 0; c < cols; c++) {
    const gc = c + shiftCols;
    const hVal = Math.min(
      1,
      Math.max(
        0,
        (fbm(gc * 0.09, 0.5, seed) +
          0.45 * hash3(Math.floor(gc / 3), 0, seed + 9) -
          0.42) /
          0.7
      )
    );
    const edgeRow = 2 + Math.round((1 - hVal) * (rows - 3));
    const x = c * cell;
    const w = Math.min(cell, width - x);

    for (let r = 0; r < rows; r++) {
      const n =
        hash3(c, r, seed + 5) + seamDriftNoise(c * 0.35, r * 0.8, shift, seed + 4);
      let tone: number | null = null;
      if (r >= edgeRow) tone = 4;
      else if (r === edgeRow - 1) tone = 3;
      else if (r >= cutoff) tone = n < 0.4 ? 0 : n < 0.75 ? 1 : 2;
      else if (r === edgeRow - 2 && hash3(Math.floor(c / 2), r, seed + 7) < 0.55)
        tone = 2;
      else if (r > 0 && r >= edgeRow - 5 && n < 0.07) tone = 4;

      if (tone !== null) {
        cells.push({ x, y: r * cell, w, h: cell, tone, order: 0 });
      }
    }
  }

  return { sky: { x: 0, y: 0, w: width, h: rows * cell }, cells, dots: [] };
}

const CLEAR_RING_TONES = [4, 3, 2, 1];

export function createTextClearMask(
  rects: SkyRect[],
  cell: number,
  seed: number
): (cx: number, cy: number) => number {
  const margin = 2;
  const jitterAmp = 3;

  return (cx: number, cy: number) => {
    let minDist = Infinity;
    for (const r of rects) {
      const dx = Math.max(r.x - cx, 0, cx - (r.x + r.w));
      const dy = Math.max(r.y - cy, 0, cy - (r.y + r.h));
      const d = Math.hypot(dx, dy);
      if (d < minDist) minDist = d;
    }

    const distCells = minDist / cell;
    if (distCells === 0) return 4;

    const jitter =
      (valueNoise(cx / (cell * 4), cy / (cell * 3), seed + 21) - 0.5) *
      2 *
      jitterAmp;
    const ring = Math.max(0, distCells - margin + jitter);
    if (ring === 0) return 4;
    return CLEAR_RING_TONES[Math.ceil(ring)] ?? -1;
  };
}

export function applyClearMask(
  cell: SkyCell,
  maskFn: (cx: number, cy: number) => number
): SkyCell {
  const tone = maskFn(cell.x + cell.w / 2, cell.y + cell.h / 2);
  return tone > cell.tone ? { ...cell, tone } : cell;
}

export function trimBottomEdge(
  cells: SkyCell[],
  cell: number,
  cutoffY: number,
  fringeHeight: number,
  seed: number,
  shift = 0
): Array<SkyCell | null> {
  const baseRow = Math.floor(cutoffY / cell);
  const fringeRows = Math.max(1, Math.round(fringeHeight / cell));
  const shiftCols = shift / cell;

  const edgeRowAt = (col: number) => {
    const gc = col + shiftCols;
    const hVal = Math.min(
      1,
      Math.max(
        0,
        (fbm(gc * 0.09, 0.5, seed) +
          0.45 * hash3(Math.floor(gc / 3), 0, seed + 9) -
          0.42) /
          0.7
      )
    );
    return baseRow + Math.round((1 - hVal) * fringeRows);
  };

  return cells.map((c) => {
    const col = Math.round(c.x / cell);
    const row = Math.round(c.y / cell);
    const p = edgeRowAt(col);
    const driftN =
      shift === 0
        ? 0
        : valueNoise(col * 0.35 + shift / 48, row * 0.8, seed + 4) -
          valueNoise(col * 0.35, row * 0.8, seed + 4);

    if (row === p - 1) return { ...c, tone: 4 };
    if (
      row === p - 2 &&
      hash3(Math.floor(col / 2), row, seed + 7) < 0.5 + driftN
    ) {
      return { ...c, tone: 3 };
    }
    if (row < p) return c;
    if (row < p + 3 && hash3(col, row, seed + 5) < 0.05 + driftN) {
      return { ...c, tone: 4 };
    }
    return null;
  });
}

function makeCheckerPattern(
  ctx: CanvasRenderingContext2D,
  bg: string,
  fg: string,
  dotPx: number
): CanvasPattern | string {
  const tile = document.createElement("canvas");
  tile.width = tile.height = dotPx * 2;
  const tctx = tile.getContext("2d");
  if (!tctx) return bg;
  tctx.fillStyle = bg;
  tctx.fillRect(0, 0, dotPx * 2, dotPx * 2);
  tctx.fillStyle = fg;
  tctx.fillRect(0, 0, dotPx, dotPx);
  tctx.fillRect(dotPx, dotPx, dotPx, dotPx);
  return ctx.createPattern(tile, "repeat") ?? bg;
}

export function makeToneFills(
  ctx: CanvasRenderingContext2D,
  colors: SkyColors,
  dpr: number,
  cell: number
): Array<string | CanvasPattern> {
  const dotPx = Math.max(1, Math.round((cell * dpr) / 10));
  return [
    colors.deep,
    makeCheckerPattern(ctx, colors.deep, colors.mid, dotPx),
    colors.mid,
    makeCheckerPattern(ctx, colors.mid, colors.pale, dotPx),
    colors.pale,
  ];
}

export function paintSky(
  ctx: CanvasRenderingContext2D,
  field: SkyField,
  colors: SkyColors,
  reveal = 1,
  dpr = 1,
  cell = 36,
  skipTone4 = false
) {
  const fills = makeToneFills(ctx, colors, dpr, cell);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  for (const c of field.cells) {
    if (c.order > reveal) continue;
    if (skipTone4 && c.tone === 4) continue;
    ctx.fillStyle = fills[c.tone];
    ctx.fillRect(
      Math.round(c.x * dpr),
      Math.round(c.y * dpr),
      Math.ceil(c.w * dpr),
      Math.ceil(c.h * dpr)
    );
  }

  ctx.fillStyle = colors.pale;
  for (const d of field.dots) {
    if (d.order > reveal) continue;
    ctx.fillRect(
      Math.round(d.x * dpr),
      Math.round(d.y * dpr),
      Math.round(d.w * dpr),
      Math.round(d.h * dpr)
    );
  }
}