// Subtle, editorial-grade frosted Spectral Tiles backdrop (zero dependencies).
// Inspired by React Bits Spectral Tiles & Magic UI Flickering Grid, tuned to low-contrast
// warm ivory + forest green + muted amber so text, formulas, and plots stay crisp.

interface Ripple {
  x: number;
  y: number;
  t: number;
}

const PREF_KEY = 'pmtk3-backdrop-fx';

export function isBackdropEnabled(): boolean {
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    const saved = localStorage.getItem(PREF_KEY);
    return saved === null ? true : saved === 'on';
  } catch {
    return true;
  }
}

export function setBackdropEnabled(enabled: boolean) {
  try {
    localStorage.setItem(PREF_KEY, enabled ? 'on' : 'off');
  } catch { /* ignore */ }
}

export class SpectralTilesBackdrop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private raf = 0;
  private active = false;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private pointer = { x: -9999, y: -9999, smoothX: -9999, smoothY: -9999, inside: false };
  private ripples: Ripple[] = [];
  private phases: Float32Array = new Float32Array(0);
  private cols = 0;
  private rows = 0;
  private tileW = 54;
  private tileH = 34;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('pointermove', this.onMove, { passive: true });
    window.addEventListener('pointerdown', this.onClick, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibility);
    if (isBackdropEnabled()) this.start();
    else this.drawStaticFrame();
  }

  private onResize = () => {
    this.resize();
    if (!this.active) this.drawStaticFrame();
  };

  private onMove = (e: PointerEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.pointer.inside = x >= -60 && x <= rect.width + 60 && y >= -60 && y <= rect.height + 60;
    this.pointer.x = x;
    this.pointer.y = y;
    if (this.pointer.smoothX < -1000) {
      this.pointer.smoothX = x;
      this.pointer.smoothY = y;
    }
  };

  private onClick = (e: PointerEvent) => {
    if (!this.active) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
      this.ripples.push({ x, y, t: performance.now() });
      if (this.ripples.length > 4) this.ripples.shift();
    }
  };

  private onVisibility = () => {
    if (document.hidden) this.pauseLoop();
    else if (this.active) this.loop(performance.now());
  };

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
    this.height = Math.max(240, Math.round(rect.height || 520));
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.cols = Math.ceil(this.width / this.tileW) + 4;
    this.rows = Math.ceil(this.height / this.tileH) + 4;
    const total = this.cols * this.rows;
    this.phases = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      // Deterministic hash so static frame looks calm & balanced
      const h = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      this.phases[i] = (h - Math.floor(h)) * Math.PI * 2;
    }
  }

  public start() {
    this.active = true;
    this.canvas.style.opacity = '1';
    this.pauseLoop();
    this.loop(performance.now());
  }

  public stop() {
    this.active = false;
    this.pauseLoop();
    this.drawStaticFrame();
  }

  private pauseLoop() {
    if (this.raf) { cancelAnimationFrame(this.raf); this.raf = 0; }
  }

  private drawStaticFrame() {
    this.render(0, true);
  }

  private loop = (now: number) => {
    if (!this.active || document.hidden) return;
    this.render(now, false);
    this.raf = requestAnimationFrame(this.loop);
  };

  private render(now: number, isStatic: boolean) {
    const ctx = this.ctx;
    if (!ctx) return;
    const w = this.width, h = this.height;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, w, h);

    if (!isStatic && this.pointer.inside) {
      this.pointer.smoothX += (this.pointer.x - this.pointer.smoothX) * 0.11;
      this.pointer.smoothY += (this.pointer.y - this.pointer.smoothY) * 0.11;
    }

    const t = now * 0.00055;
    const tw = this.tileW, th = this.tileH;
    const px = this.pointer.smoothX, py = this.pointer.smoothY;

    // Clean expired click ripples
    this.ripples = this.ripples.filter(r => now - r.t < 1500);

    // Subtle slanted diamond / isometric spectral tile grid
    for (let r = -1; r < this.rows; r++) {
      const yBase = r * th;
      const rowOffset = (r & 1) ? tw * 0.5 : 0;
      for (let c = -1; c < this.cols; c++) {
        const xBase = c * tw + rowOffset;
        const cx = xBase + tw * 0.5;
        const cy = yBase + th * 0.5;
        const idx = Math.max(0, Math.min(this.phases.length - 1, (r + 1) * this.cols + (c + 1)));
        const phase = this.phases[idx];

        // Ambient breathing shimmer (extremely gentle)
        const breath = isStatic ? 0.35 : (Math.sin(t * 1.4 + phase) * 0.5 + 0.5);

        // Pointer proximity prism highlight
        let cursorGlow = 0;
        if (!isStatic && this.pointer.inside) {
          const dist = Math.hypot(cx - px, cy - py);
          if (dist < 220) {
            const norm = 1 - dist / 220;
            cursorGlow = norm * norm;
          }
        }

        // Click wave ripple
        let waveGlow = 0;
        for (const rip of this.ripples) {
          const age = (now - rip.t) / 1000;
          const radius = age * 280;
          const d = Math.abs(Math.hypot(cx - rip.x, cy - rip.y) - radius);
          if (d < 44) waveGlow = Math.max(waveGlow, (1 - d / 44) * Math.max(0, 1 - age / 1.5));
        }

        const energy = Math.min(1, breath * 0.16 + cursorGlow * 0.85 + waveGlow * 0.7);
        const lift = (cursorGlow * 3.5 + waveGlow * 2.5);

        // Soft spectral hue constrained to forest teal (160) -> sage/celadon (145) -> warm gold (36)
        const spectralMix = (Math.sin((cx * 0.008) - (cy * 0.006) + t * 0.7) * 0.5 + 0.5);
        const hue = spectralMix > 0.72 ? 36 + (1 - spectralMix) * 40 : 152 + spectralMix * 26;
        const fillAlpha = 0.014 + energy * 0.115;
        const strokeAlpha = 0.042 + energy * 0.15;

        // Draw tilted frosted tile polygon
        const x0 = xBase + 2, y0 = yBase + 2 - lift;
        const x1 = xBase + tw - 4, y1 = yBase + 2 - lift;
        const x2 = xBase + tw - 10, y2 = yBase + th - 3 - lift;
        const x3 = xBase - 4, y3 = yBase + th - 3 - lift;

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();

        ctx.fillStyle = `hsla(${hue.toFixed(0)}, 44%, 44%, ${fillAlpha.toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = `hsla(${hue.toFixed(0)}, 32%, 34%, ${strokeAlpha.toFixed(3)})`;
        ctx.lineWidth = cursorGlow > 0.25 ? 1.15 : 0.75;
        ctx.stroke();

        // Crisp specular rim on active tiles
        if (cursorGlow > 0.2 || waveGlow > 0.2) {
          ctx.beginPath();
          ctx.moveTo(x0 + 1, y0 + 1);
          ctx.lineTo(x1 - 1, y1 + 1);
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.45 * Math.max(cursorGlow, waveGlow)).toFixed(2)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }
}
