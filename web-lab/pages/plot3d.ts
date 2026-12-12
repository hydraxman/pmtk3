export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Camera3D {
  yaw: number;   // radians around Z
  pitch: number; // elevation radians
  cx: number;
  cy: number;
  scale: number;
}

export interface SurfaceMeshOptions {
  xs: number[];
  ys: number[];
  zGrid: number[][]; // [iy][ix], normalized roughly in [0, 1] or [zMin, zMax]
  zMin: number;
  zMax: number;
  camera: Camera3D;
  xLabel?: string;
  yLabel?: string;
  zLabel?: string;
  colorFn?: (t: number) => string;
  sliceY?: { yNorm: number; zCurve: { xNorm: number; zNorm: number }[] };
}

export interface Point3D {
  x: number; // normalized [-1, 1]
  y: number; // normalized [-1, 1]
  z: number; // normalized [0, 1]
  color: string;
  radius?: number;
}

export function project3D(p: Vec3, cam: Camera3D): { u: number; v: number; depth: number } {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  // Rotate around Z (yaw), then tilt by pitch
  const rx = p.x * cy - p.y * sy;
  const ry = p.x * sy + p.y * cy;
  const rz = p.z - 0.35;
  const u = cam.cx + rx * cam.scale;
  const v = cam.cy - (rz * cp * 1.15 - ry * sp) * cam.scale;
  const depth = ry * cp + rz * sp;
  return { u, v, depth };
}

// Editorial perceptually balanced ramp: deep teal -> sage -> warm sand -> terracotta
export function editorialRamp(t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const stops: [number, number, number, number][] = [
    [0.0, 238, 244, 239],
    [0.25, 169, 206, 189],
    [0.52, 57, 134, 108],
    [0.78, 214, 152, 74],
    [1.0, 194, 92, 43],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, r0, g0, b0] = stops[i];
    const [t1, r1, g1, b1] = stops[i + 1];
    if (c <= t1) {
      const f = (c - t0) / Math.max(1e-6, t1 - t0);
      const r = Math.round(r0 + (r1 - r0) * f);
      const g = Math.round(g0 + (g1 - g0) * f);
      const b = Math.round(b0 + (b1 - b0) * f);
      return `rgb(${r},${g},${b})`;
    }
  }
  return 'rgb(194,92,43)';
}

// Diverging probability ramp (0 -> warm orange, 0.5 -> paper ivory, 1 -> forest teal)
export function probRamp(p: number): string {
  const c = Math.max(0, Math.min(1, p));
  if (c < 0.5) {
    const f = c / 0.5;
    const r = Math.round(194 + (246 - 194) * f);
    const g = Math.round(99 + (243 - 99) * f);
    const b = Math.round(43 + (235 - 43) * f);
    return `rgb(${r},${g},${b})`;
  }
  const f = (c - 0.5) / 0.5;
  const r = Math.round(246 + (26 - 246) * f);
  const g = Math.round(243 + (104 - 243) * f);
  const b = Math.round(235 + (82 - 235) * f);
  return `rgb(${r},${g},${b})`;
}

export function renderSurface3DSvg(opts: SurfaceMeshOptions): string {
  const { xs, ys, zGrid, zMin, zMax, camera, colorFn = editorialRamp } = opts;
  const nx = xs.length, ny = ys.length;
  const xMin = xs[0], xMax = xs[nx - 1];
  const yMin = ys[0], yMax = ys[ny - 1];
  const normX = (v: number) => -1 + (2 * (v - xMin)) / Math.max(1e-9, xMax - xMin);
  const normY = (v: number) => -1 + (2 * (v - yMin)) / Math.max(1e-9, yMax - yMin);
  const normZ = (v: number) => Math.max(0, Math.min(1.05, (v - zMin) / Math.max(1e-9, zMax - zMin)));

  // Floor wireframe grid at z = 0
  const floorLines: string[] = [];
  for (let i = -1; i <= 1; i += 0.5) {
    const a = project3D({ x: i, y: -1, z: 0 }, camera);
    const b = project3D({ x: i, y: 1, z: 0 }, camera);
    const c = project3D({ x: -1, y: i, z: 0 }, camera);
    const d = project3D({ x: 1, y: i, z: 0 }, camera);
    floorLines.push(
      `<line x1="${a.u.toFixed(1)}" y1="${a.v.toFixed(1)}" x2="${b.u.toFixed(1)}" y2="${b.v.toFixed(1)}" stroke="#e1e5dc" stroke-width="1"/>`,
      `<line x1="${c.u.toFixed(1)}" y1="${c.v.toFixed(1)}" x2="${d.u.toFixed(1)}" y2="${d.v.toFixed(1)}" stroke="#e1e5dc" stroke-width="1"/>`
    );
  }

  // Axis edge frame
  const p000 = project3D({ x: -1, y: -1, z: 0 }, camera);
  const p100 = project3D({ x: 1, y: -1, z: 0 }, camera);
  const p010 = project3D({ x: -1, y: 1, z: 0 }, camera);
  const p001 = project3D({ x: -1, y: -1, z: 1.05 }, camera);
  const lx = project3D({ x: 0.15, y: -1.24, z: 0 }, camera);
  const ly = project3D({ x: -1.26, y: 0.15, z: 0 }, camera);
  const lz = project3D({ x: -1.08, y: -1.08, z: 1.15 }, camera);

  const items: { depth: number; svg: string }[] = [];

  for (let iy = 0; iy < ny - 1; iy++) {
    for (let ix = 0; ix < nx - 1; ix++) {
      const z00 = normZ(zGrid[iy][ix]);
      const z10 = normZ(zGrid[iy][ix + 1]);
      const z11 = normZ(zGrid[iy + 1][ix + 1]);
      const z01 = normZ(zGrid[iy + 1][ix]);
      const p1 = project3D({ x: normX(xs[ix]), y: normY(ys[iy]), z: z00 }, camera);
      const p2 = project3D({ x: normX(xs[ix + 1]), y: normY(ys[iy]), z: z10 }, camera);
      const p3 = project3D({ x: normX(xs[ix + 1]), y: normY(ys[iy + 1]), z: z11 }, camera);
      const p4 = project3D({ x: normX(xs[ix]), y: normY(ys[iy + 1]), z: z01 }, camera);
      const avgZ = (z00 + z10 + z11 + z01) / 4;
      const depth = (p1.depth + p2.depth + p3.depth + p4.depth) / 4;
      const fill = colorFn(avgZ);
      const pts = `${p1.u.toFixed(1)},${p1.v.toFixed(1)} ${p2.u.toFixed(1)},${p2.v.toFixed(1)} ${p3.u.toFixed(1)},${p3.v.toFixed(1)} ${p4.u.toFixed(1)},${p4.v.toFixed(1)}`;
      items.push({
        depth,
        svg: `<polygon points="${pts}" fill="${fill}" stroke="rgba(24,38,32,0.14)" stroke-width="0.6"/>`,
      });
    }
  }

  // Optional vertical slice plane (for 2D Gaussian conditioning)
  if (opts.sliceY) {
    const sy = opts.sliceY.yNorm;
    const c1 = project3D({ x: -1, y: sy, z: 0 }, camera);
    const c2 = project3D({ x: 1, y: sy, z: 0 }, camera);
    const c3 = project3D({ x: 1, y: sy, z: 1.05 }, camera);
    const c4 = project3D({ x: -1, y: sy, z: 1.05 }, camera);
    const planeDepth = (c1.depth + c2.depth) / 2 + 0.01;
    const curvePts = opts.sliceY.zCurve.map(pt => {
      const pr = project3D({ x: pt.xNorm, y: sy, z: pt.zNorm }, camera);
      return `${pr.u.toFixed(1)},${pr.v.toFixed(1)}`;
    }).join(' ');
    const areaPts = `${c1.u.toFixed(1)},${c1.v.toFixed(1)} ${curvePts} ${c2.u.toFixed(1)},${c2.v.toFixed(1)}`;
    items.push({
      depth: planeDepth,
      svg: `<polygon points="${c1.u.toFixed(1)},${c1.v.toFixed(1)} ${c2.u.toFixed(1)},${c2.v.toFixed(1)} ${c3.u.toFixed(1)},${c3.v.toFixed(1)} ${c4.u.toFixed(1)},${c4.v.toFixed(1)}" fill="rgba(194,99,43,0.11)" stroke="#c2632b" stroke-width="1.2" stroke-dasharray="4 3"/>
        <polygon points="${areaPts}" fill="rgba(194,99,43,0.28)"/>
        <polyline points="${curvePts}" fill="none" stroke="#b64816" stroke-width="2.6"/>`,
    });
  }

  // Painter's algorithm: farthest first (larger depth is further from camera)
  items.sort((a, b) => b.depth - a.depth);

  return `<g pointer-events="none">
    ${floorLines.join('')}
    <line x1="${p000.u.toFixed(1)}" y1="${p000.v.toFixed(1)}" x2="${p100.u.toFixed(1)}" y2="${p100.v.toFixed(1)}" stroke="#8a968e" stroke-width="1.2"/>
    <line x1="${p000.u.toFixed(1)}" y1="${p000.v.toFixed(1)}" x2="${p010.u.toFixed(1)}" y2="${p010.v.toFixed(1)}" stroke="#8a968e" stroke-width="1.2"/>
    <line x1="${p000.u.toFixed(1)}" y1="${p000.v.toFixed(1)}" x2="${p001.u.toFixed(1)}" y2="${p001.v.toFixed(1)}" stroke="#8a968e" stroke-width="1.2"/>
    ${items.map(i => i.svg).join('')}
    ${opts.xLabel ? `<text x="${lx.u.toFixed(1)}" y="${lx.v.toFixed(1)}" text-anchor="middle" class="ilab-axis">${opts.xLabel}</text>` : ''}
    ${opts.yLabel ? `<text x="${ly.u.toFixed(1)}" y="${ly.v.toFixed(1)}" text-anchor="middle" class="ilab-axis">${opts.yLabel}</text>` : ''}
    ${opts.zLabel ? `<text x="${lz.u.toFixed(1)}" y="${lz.v.toFixed(1)}" text-anchor="middle" class="ilab-axis">${opts.zLabel}</text>` : ''}
  </g>`;
}

export function renderScatter3DSvg(
  points: Point3D[],
  camera: Camera3D,
  opts: { planeZ?: number; showDropLines?: boolean; xLabel?: string; yLabel?: string; zLabel?: string } = {}
): string {
  const floorLines: string[] = [];
  for (let i = -1; i <= 1; i += 0.5) {
    const a = project3D({ x: i, y: -1, z: 0 }, camera);
    const b = project3D({ x: i, y: 1, z: 0 }, camera);
    const c = project3D({ x: -1, y: i, z: 0 }, camera);
    const d = project3D({ x: 1, y: i, z: 0 }, camera);
    floorLines.push(
      `<line x1="${a.u.toFixed(1)}" y1="${a.v.toFixed(1)}" x2="${b.u.toFixed(1)}" y2="${b.v.toFixed(1)}" stroke="#e3e7de" stroke-width="1"/>`,
      `<line x1="${c.u.toFixed(1)}" y1="${c.v.toFixed(1)}" x2="${d.u.toFixed(1)}" y2="${d.v.toFixed(1)}" stroke="#e3e7de" stroke-width="1"/>`
    );
  }
  const p000 = project3D({ x: -1, y: -1, z: 0 }, camera);
  const p100 = project3D({ x: 1, y: -1, z: 0 }, camera);
  const p010 = project3D({ x: -1, y: 1, z: 0 }, camera);
  const p001 = project3D({ x: -1, y: -1, z: 1.05 }, camera);
  const lx = project3D({ x: 0.1, y: -1.24, z: 0 }, camera);
  const ly = project3D({ x: -1.24, y: 0.1, z: 0 }, camera);
  const lz = project3D({ x: -1.05, y: -1.05, z: 1.14 }, camera);

  const below: { depth: number; svg: string }[] = [];
  const above: { depth: number; svg: string }[] = [];
  const pz = opts.planeZ;

  for (const pt of points) {
    const pr = project3D(pt, camera);
    const r = pt.radius ?? 4.2;
    let svg = '';
    if (opts.showDropLines && pt.z > 0.02) {
      const base = project3D({ x: pt.x, y: pt.y, z: 0 }, camera);
      svg += `<line x1="${base.u.toFixed(1)}" y1="${base.v.toFixed(1)}" x2="${pr.u.toFixed(1)}" y2="${pr.v.toFixed(1)}" stroke="rgba(90,104,96,0.22)" stroke-width="1"/>`;
    }
    svg += `<circle cx="${pr.u.toFixed(1)}" cy="${pr.v.toFixed(1)}" r="${r}" fill="${pt.color}" stroke="#ffffff" stroke-width="1.1"/>`;
    if (pz !== undefined && pt.z >= pz) above.push({ depth: pr.depth, svg });
    else below.push({ depth: pr.depth, svg });
  }
  below.sort((a, b) => b.depth - a.depth);
  above.sort((a, b) => b.depth - a.depth);

  let planeSvg = '';
  if (pz !== undefined) {
    const q1 = project3D({ x: -1.02, y: -1.02, z: pz }, camera);
    const q2 = project3D({ x: 1.02, y: -1.02, z: pz }, camera);
    const q3 = project3D({ x: 1.02, y: 1.02, z: pz }, camera);
    const q4 = project3D({ x: -1.02, y: 1.02, z: pz }, camera);
    planeSvg = `<polygon points="${q1.u.toFixed(1)},${q1.v.toFixed(1)} ${q2.u.toFixed(1)},${q2.v.toFixed(1)} ${q3.u.toFixed(1)},${q3.v.toFixed(1)} ${q4.u.toFixed(1)},${q4.v.toFixed(1)}" fill="rgba(31,107,86,0.16)" stroke="#1f6b56" stroke-width="1.5" stroke-dasharray="6 3"/>`;
  }

  return `<g pointer-events="none">
    ${floorLines.join('')}
    <line x1="${p000.u.toFixed(1)}" y1="${p000.v.toFixed(1)}" x2="${p100.u.toFixed(1)}" y2="${p100.v.toFixed(1)}" stroke="#8a968e" stroke-width="1.2"/>
    <line x1="${p000.u.toFixed(1)}" y1="${p000.v.toFixed(1)}" x2="${p010.u.toFixed(1)}" y2="${p010.v.toFixed(1)}" stroke="#8a968e" stroke-width="1.2"/>
    <line x1="${p000.u.toFixed(1)}" y1="${p000.v.toFixed(1)}" x2="${p001.u.toFixed(1)}" y2="${p001.v.toFixed(1)}" stroke="#8a968e" stroke-width="1.2"/>
    ${below.map(i => i.svg).join('')}
    ${planeSvg}
    ${above.map(i => i.svg).join('')}
    ${opts.xLabel ? `<text x="${lx.u.toFixed(1)}" y="${lx.v.toFixed(1)}" text-anchor="middle" class="ilab-axis">${opts.xLabel}</text>` : ''}
    ${opts.yLabel ? `<text x="${ly.u.toFixed(1)}" y="${ly.v.toFixed(1)}" text-anchor="middle" class="ilab-axis">${opts.yLabel}</text>` : ''}
    ${opts.zLabel ? `<text x="${lz.u.toFixed(1)}" y="${lz.v.toFixed(1)}" text-anchor="middle" class="ilab-axis">${opts.zLabel}</text>` : ''}
  </g>`;
}

export function bindDragRotate3D(
  hitEl: Element | null,
  cam: { yaw: number; pitch: number },
  onChange: () => void
) {
  if (!hitEl) return;
  let dragging = false, lastX = 0, lastY = 0;
  hitEl.addEventListener('pointerdown', event => {
    const e = event as PointerEvent;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    (hitEl as HTMLElement).setPointerCapture?.(e.pointerId);
  });
  hitEl.addEventListener('pointermove', event => {
    if (!dragging) return;
    const e = event as PointerEvent;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    cam.yaw += dx * 0.012;
    cam.pitch = Math.max(0.14, Math.min(1.38, cam.pitch + dy * 0.01));
    onChange();
  });
  const stop = () => { dragging = false; };
  hitEl.addEventListener('pointerup', stop);
  hitEl.addEventListener('pointercancel', stop);
}
