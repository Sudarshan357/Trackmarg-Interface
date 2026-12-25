import { useEffect, useMemo, useRef } from 'react';
import { LAND_DOTS } from '../../data/landDots';

interface Pin {
  name: string;
  lat: number;
  lon: number;
}

interface ArcDef {
  from: number;
  to: number;
}

// TrackMarg logistics corridors spanning India & major maritime gateways
const PINS: Pin[] = [
  { name: 'DUBAI', lat: 25.2, lon: 55.27 },
  { name: 'MUMBAI', lat: 19.08, lon: 72.88 },
  { name: 'SINGAPORE', lat: 1.35, lon: 103.82 },
];

const ARCS: ArcDef[] = [
  { from: 0, to: 1 },
  { from: 1, to: 2 },
  { from: 0, to: 2 },
];

function toVec(latDeg: number, lonDeg: number): [number, number, number] {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  const c = Math.cos(lat);
  return [c * Math.sin(lon), Math.sin(lat), c * Math.cos(lon)];
}

function slerp(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): { vec: [number, number, number]; omega: number } {
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  if (omega < 1e-4) return { vec: a, omega: 0 };
  const s = Math.sin(omega);
  const wa = Math.sin((1 - t) * omega) / s;
  const wb = Math.sin(t * omega) / s;
  return {
    vec: [wa * a[0] + wb * b[0], wa * a[1] + wb * b[1], wa * a[2] + wb * b[2]],
    omega,
  };
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export interface GlobeStateRef {
  edge: number;
}

interface GlobeCanvasProps {
  globeStateRef: React.MutableRefObject<GlobeStateRef>;
  isPortrait: boolean;
}

/**
 * 3D orthographic dotted Earth canvas powered by precomputed world-atlas land dots,
 * cobalt rim/haze gradients, raised great-circle route arcs, and animated hub pins.
 */
export default function GlobeCanvas({ globeStateRef, isPortrait }: GlobeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isPortraitRef = useRef(isPortrait);

  useEffect(() => {
    isPortraitRef.current = isPortrait;
  }, [isPortrait]);

  const dotVectors = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let i = 0; i < LAND_DOTS.length; i += 2) {
      out.push(toVec(LAND_DOTS[i + 1] / 10, LAND_DOTS[i] / 10));
    }
    return out;
  }, []);

  const pinVectors = useMemo(() => PINS.map((p) => toVec(p.lat, p.lon)), []);

  const arcPoints = useMemo(() => {
    const steps = 56;
    return ARCS.map(({ from, to }) => {
      const a = pinVectors[from];
      const b = pinVectors[to];
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const { vec, omega } = slerp(a, b, frac);
        const lift = 1 + (0.07 + (0.42 * omega) / Math.PI) * Math.sin(Math.PI * frac);
        pts.push([vec[0] * lift, vec[1] * lift, vec[2] * lift]);
      }
      return pts;
    });
  }, [pinVectors]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const startTime = performance.now();
    const tilt = (9 * Math.PI) / 180;
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);
    let rafId = 0;

    function rotate(v: [number, number, number], viewLonRad: number): [number, number, number] {
      const dLon = -viewLonRad;
      const cosL = Math.cos(dLon);
      const sinL = Math.sin(dLon);
      // First rotate around Y axis by view longitude
      const rx = v[0] * cosL + v[2] * sinL;
      const rz = -v[0] * sinL + v[2] * cosL;
      const ry = v[1];
      // Then tilt around X axis so north pole leans toward viewer
      return [rx, ry * cosTilt - rz * sinTilt, ry * sinTilt + rz * cosTilt];
    }

    function drawFrame(nowMs: number) {
      const targetCanvas = canvasRef.current;
      if (!targetCanvas || !ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = targetCanvas.getBoundingClientRect();
      const vw = rect.width;
      const vh = rect.height;
      if (vw <= 0 || vh <= 0) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const pxW = Math.round(vw * dpr);
      const pxH = Math.round(vh * dpr);
      if (targetCanvas.width !== pxW || targetCanvas.height !== pxH) {
        targetCanvas.width = pxW;
        targetCanvas.height = pxH;
      }

      const e = globeStateRef.current.edge;
      if (e < -0.1) {
        ctx.clearRect(0, 0, pxW, pxH);
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const t = reduceMotion ? 10 : (nowMs - startTime) / 1000;
      const introAlpha = reduceMotion ? 1 : 1 - Math.pow(1 - clamp01(t / 1.1), 3);
      const scrollOpacity = 0.45 + 0.55 * clamp01(e / 0.7);
      const globalAlpha = introAlpha * scrollOpacity;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);
      ctx.globalAlpha = globalAlpha;

      // Frame geometry matching KV spec
      let cx: number;
      let cy: number;
      let r: number;
      let scaleUnit: number;

      if (isPortraitRef.current) {
        const up = (1.25 * vw) / 800;
        const ox = vw - 1440 * up;
        const oy = 16 - 130 * up;
        cx = ox + 1166 * up;
        cy = oy + 530 * up;
        r = 400 * up;
        scaleUnit = up;
      } else {
        const uv = Math.max(vw / 1440, vh / 900);
        const ox = vw - 1440 * uv;
        const oy = Math.min(0, (vh - 900 * uv) / 2);
        cx = ox + 1166 * uv;
        cy = oy + 530 * uv;
        r = 400 * uv;
        scaleUnit = uv;
      }

      // Start centered near India/Bay of Bengal (92° E) so Dubai, Mumbai, and Singapore fit cleanly
      const viewLonDeg = reduceMotion ? 92 : 92 - t * 2.4;
      const viewLonRad = (viewLonDeg * Math.PI) / 180;

      // 1. Haze & outer rim glow
      const haze = ctx.createRadialGradient(
        cx - 0.05 * r,
        cy + 0.08 * r,
        0.9 * r,
        cx - 0.05 * r,
        cy + 0.08 * r,
        1.5 * r,
      );
      haze.addColorStop(0, 'rgba(47,99,255,0.55)');
      haze.addColorStop(0.12, 'rgba(90,128,255,0.32)');
      haze.addColorStop(0.4, 'rgba(169,188,255,0.16)');
      haze.addColorStop(1, 'rgba(238,242,255,0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, vw, vh);

      // 2. Sphere body gradient
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      const bodyGrad = ctx.createRadialGradient(
        cx + 0.3 * r,
        cy - 0.42 * r,
        0.05 * r,
        cx + 0.1 * r,
        cy - 0.15 * r,
        1.25 * r,
      );
      bodyGrad.addColorStop(0, '#ffffff');
      bodyGrad.addColorStop(0.55, '#f6f8ff');
      bodyGrad.addColorStop(0.85, '#e8eeff');
      bodyGrad.addColorStop(1, '#d5dfff');
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // 3. Inner shading clipped to sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      const limbGrad = ctx.createRadialGradient(cx, cy, 0.8 * r, cx, cy, r);
      limbGrad.addColorStop(0, 'rgba(47,99,255,0)');
      limbGrad.addColorStop(0.75, 'rgba(47,99,255,0.10)');
      limbGrad.addColorStop(1, 'rgba(47,99,255,0.42)');
      ctx.fillStyle = limbGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      const bottomLeftShade = ctx.createLinearGradient(
        cx - 0.8 * r,
        cy + 0.8 * r,
        cx + 0.2 * r,
        cy - 0.2 * r,
      );
      bottomLeftShade.addColorStop(0, 'rgba(47,99,255,0.30)');
      bottomLeftShade.addColorStop(1, 'rgba(47,99,255,0)');
      ctx.fillStyle = bottomLeftShade;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // 4. Land dots in 5 depth buckets
      const buckets: { x: number; y: number; rad: number }[][] = [[], [], [], [], []];
      const baseDotR = Math.max(0.9, 1.75 * scaleUnit);

      for (let i = 0; i < dotVectors.length; i++) {
        const [rx, ry, rz] = rotate(dotVectors[i], viewLonRad);
        if (rz <= 0.02) continue;
        const b = Math.min(4, Math.floor(rz * 5.5));
        const rad = baseDotR * (0.5 + 0.5 * Math.sqrt(rz));
        buckets[b].push({ x: cx + r * rx, y: cy - r * ry, rad });
      }

      for (let b = 0; b < 5; b++) {
        const pts = buckets[b];
        if (pts.length === 0) continue;
        ctx.save();
        ctx.globalAlpha = globalAlpha * (0.22 + b * 0.19);
        ctx.fillStyle = '#111111';
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          ctx.moveTo(p.x + p.rad, p.y);
          ctx.arc(p.x, p.y, p.rad, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }

      ctx.restore(); // end sphere clip

      // 5. Rim & upper highlight arc
      ctx.lineWidth = Math.max(1, 1.4 * scaleUnit);
      ctx.strokeStyle = 'rgba(47,99,255,0.38)';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(cx, cy, r - 0.8, -2.4, -0.3);
      ctx.stroke();

      // 6. Raised cobalt route arcs
      ctx.lineWidth = Math.max(1, 1.15 * scaleUnit);
      for (let aIdx = 0; aIdx < arcPoints.length; aIdx++) {
        const arcProgress = reduceMotion ? 1 : clamp01((t - (1.0 + aIdx * 0.18)) / 1.1);
        if (arcProgress <= 0) continue;
        const pts = arcPoints[aIdx];
        const maxSeg = Math.floor((pts.length - 1) * arcProgress);
        if (maxSeg < 1) continue;

        ctx.save();
        ctx.globalAlpha = globalAlpha * 0.8;
        ctx.strokeStyle = '#2f63ff';
        ctx.beginPath();
        let penDown = false;
        for (let i = 0; i <= maxSeg; i++) {
          const [rx, ry, rz] = rotate(pts[i], viewLonRad);
          const outsideDisc = rx * rx + ry * ry > 1;
          if (rz > 0 || outsideDisc) {
            const sx = cx + r * rx;
            const sy = cy - r * ry;
            if (!penDown) {
              ctx.moveTo(sx, sy);
              penDown = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            penDown = false;
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // 7. City pins & JetBrains Mono labels
      const pinRadius = Math.max(3, 4.6 * scaleUnit);
      const labelSize = isPortraitRef.current ? Math.max(9.5, 12.5 * scaleUnit) : 12.5 * scaleUnit;
      ctx.font = `500 ${labelSize.toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';

      for (let i = 0; i < PINS.length; i++) {
        const pinProgress = reduceMotion ? 1 : clamp01((t - (0.8 + i * 0.16)) / 0.6);
        if (pinProgress <= 0) continue;

        const [rx, ry, rz] = rotate(pinVectors[i], viewLonRad);
        const vis = clamp01(rz * 5) * pinProgress;
        if (vis <= 0.01) continue;

        const sx = cx + r * rx;
        const sy = cy - r * ry;

        ctx.save();
        ctx.globalAlpha = globalAlpha * vis;

        // Cobalt dot + 1.5px white ring
        ctx.beginPath();
        ctx.arc(sx, sy, pinRadius, 0, Math.PI * 2);
        ctx.fillStyle = '#2f63ff';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        // Label centered above pin
        ctx.fillStyle = '#111111';
        ctx.fillText(PINS[i].name, sx, sy - (pinRadius + 0.55 * labelSize));
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(drawFrame);
    }

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [arcPoints, dotVectors, globeStateRef, pinVectors]);

  return <canvas ref={canvasRef} aria-label="Rotating 3D TrackMarg route globe" />;
}
