import { useEffect, useRef, useState } from "react";
import {
  createInitialDriftState,
  stepDriftState,
  type DriftTarget,
} from "../utils/bmwDriftPhysics";

interface SmokeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  tint: "violet" | "orchid" | "mist";
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface SkidSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  alpha: number;
}

interface TailSegment {
  lx: number;
  ly: number;
  rx: number;
  ry: number;
  alpha: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawBmwM4(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  heading: number,
  steer: number,
  slipAngle: number,
  scale: number,
  boost: boolean,
  openProgress: number,
  time: number,
) {
  const len = 84 * scale;
  const wid = 39 * scale;
  const halfL = len * 0.5;
  const halfW = wid * 0.5;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(heading);

  // Volumetric dual LED headlight beams cutting through sanctuary mist
  const beamAlpha = (0.18 + openProgress * 0.34) * (boost ? 1.25 : 1);
  for (const side of [-1, 1]) {
    const hy = side * halfW * 0.58;
    const beamGrad = ctx.createLinearGradient(halfL * 0.9, hy, halfL + 195 * scale, hy);
    beamGrad.addColorStop(0, `rgba(210, 244, 255, ${beamAlpha})`);
    beamGrad.addColorStop(0.45, `rgba(148, 198, 255, ${beamAlpha * 0.42})`);
    beamGrad.addColorStop(1, "rgba(110, 52, 238, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(halfL * 0.88, hy - 3 * scale);
    ctx.lineTo(halfL + 195 * scale, hy - 42 * scale);
    ctx.lineTo(halfL + 195 * scale, hy + 42 * scale);
    ctx.lineTo(halfL * 0.88, hy + 3 * scale);
    ctx.closePath();
    ctx.fill();
  }

  // Lateral-G drop shadow & subtle cosmic violet underglow
  ctx.save();
  ctx.translate(-3 * scale, Math.sin(slipAngle) * 5 * scale + 3 * scale);
  ctx.fillStyle = "rgba(3, 1, 14, 0.78)";
  drawRoundedRect(ctx, -halfL - 2 * scale, -halfW - 2 * scale, len + 4 * scale, wid + 4 * scale, 11 * scale);
  ctx.fill();
  ctx.restore();

  const glow = ctx.createRadialGradient(0, 0, 4 * scale, 0, 0, halfL * 1.15);
  glow.addColorStop(0, boost ? "rgba(255, 176, 255, 0.28)" : "rgba(139, 77, 255, 0.2)");
  glow.addColorStop(1, "rgba(109, 52, 238, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(0, 0, halfL * 1.25, halfW * 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Four wheels — front pair visibly counter-steers into the slide
  const wheelPositions = [
    { x: halfL * 0.56, y: -halfW + 1.5 * scale, angle: steer },
    { x: halfL * 0.56, y: halfW - 1.5 * scale, angle: steer },
    { x: -halfL * 0.56, y: -halfW + 1 * scale, angle: 0 },
    { x: -halfL * 0.56, y: halfW - 1 * scale, angle: 0 },
  ];
  for (const w of wheelPositions) {
    ctx.save();
    ctx.translate(w.x, w.y);
    ctx.rotate(w.angle);
    ctx.fillStyle = "#090714";
    drawRoundedRect(ctx, -8 * scale, -3.4 * scale, 16 * scale, 6.8 * scale, 2.2 * scale);
    ctx.fill();
    ctx.fillStyle = "rgba(195, 182, 255, 0.55)";
    ctx.fillRect(-4 * scale, -3.4 * scale, 8 * scale, 1 * scale);
    ctx.fillRect(-4 * scale, 2.4 * scale, 8 * scale, 1 * scale);
    ctx.restore();
  }

  // Sculpted widebody BMW M4 Competition chassis
  const bodyGrad = ctx.createLinearGradient(0, -halfW, 0, halfW);
  bodyGrad.addColorStop(0, "#1d1a33");
  bodyGrad.addColorStop(0.24, "#110e24");
  bodyGrad.addColorStop(0.5, "#191530");
  bodyGrad.addColorStop(0.76, "#0d0a1c");
  bodyGrad.addColorStop(1, "#221b3d");

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = "rgba(214, 194, 255, 0.34)";
  ctx.lineWidth = 1.1 * scale;
  ctx.beginPath();
  ctx.moveTo(halfL, -halfW * 0.62);
  ctx.quadraticCurveTo(halfL * 1.03, 0, halfL, halfW * 0.62);
  ctx.lineTo(halfL * 0.82, halfW * 0.94);
  ctx.quadraticCurveTo(halfL * 0.5, halfW * 1.06, halfL * 0.25, halfW * 0.96);
  ctx.lineTo(-halfL * 0.28, halfW * 0.96);
  ctx.quadraticCurveTo(-halfL * 0.6, halfW * 1.07, -halfL * 0.88, halfW * 0.92);
  ctx.lineTo(-halfL, halfW * 0.72);
  ctx.quadraticCurveTo(-halfL * 1.03, 0, -halfL, -halfW * 0.72);
  ctx.lineTo(-halfL * 0.88, -halfW * 0.92);
  ctx.quadraticCurveTo(-halfL * 0.6, -halfW * 1.07, -halfL * 0.28, -halfW * 0.96);
  ctx.lineTo(halfL * 0.25, -halfW * 0.96);
  ctx.quadraticCurveTo(halfL * 0.5, -halfW * 1.06, halfL * 0.82, -halfW * 0.94);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hood power-dome & twin air-vent creases
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 1 * scale;
  ctx.beginPath();
  ctx.moveTo(halfL * 0.24, -halfW * 0.42);
  ctx.lineTo(halfL * 0.82, -halfW * 0.24);
  ctx.moveTo(halfL * 0.24, halfW * 0.42);
  ctx.lineTo(halfL * 0.82, halfW * 0.24);
  ctx.stroke();

  // M4 signature vertical double kidney grille at nose
  ctx.fillStyle = "#05030e";
  ctx.strokeStyle = "rgba(216, 200, 255, 0.48)";
  ctx.lineWidth = 0.8 * scale;
  drawRoundedRect(ctx, halfL * 0.91, -halfW * 0.34, 4.2 * scale, halfW * 0.3, 1.5 * scale);
  ctx.fill();
  ctx.stroke();
  drawRoundedRect(ctx, halfL * 0.91, halfW * 0.04, 4.2 * scale, halfW * 0.3, 1.5 * scale);
  ctx.fill();
  ctx.stroke();

  // Cabin glass & carbon roof
  ctx.fillStyle = "#070515";
  ctx.beginPath();
  ctx.moveTo(halfL * 0.24, -halfW * 0.66);
  ctx.lineTo(-halfL * 0.56, -halfW * 0.62);
  ctx.lineTo(-halfL * 0.68, -halfW * 0.52);
  ctx.lineTo(-halfL * 0.68, halfW * 0.52);
  ctx.lineTo(-halfL * 0.56, halfW * 0.62);
  ctx.lineTo(halfL * 0.24, halfW * 0.66);
  ctx.closePath();
  ctx.fill();

  const roofGrad = ctx.createLinearGradient(-halfL * 0.36, 0, halfL * 0.04, 0);
  roofGrad.addColorStop(0, "#14102b");
  roofGrad.addColorStop(0.5, "#231c48");
  roofGrad.addColorStop(1, "#120d26");
  ctx.fillStyle = roofGrad;
  drawRoundedRect(ctx, -halfL * 0.42, -halfW * 0.54, halfL * 0.44, halfW * 1.08, 5 * scale);
  ctx.fill();

  // Windshield specular highlight
  ctx.strokeStyle = "rgba(224, 210, 255, 0.28)";
  ctx.lineWidth = 1.4 * scale;
  ctx.beginPath();
  ctx.moveTo(halfL * 0.16, -halfW * 0.52);
  ctx.lineTo(halfL * 0.08, halfW * 0.46);
  ctx.stroke();

  // Sculpted M side mirrors
  ctx.fillStyle = "#181430";
  ctx.fillRect(halfL * 0.16, -halfW * 1.08, 5 * scale, 3.6 * scale);
  ctx.fillRect(halfL * 0.16, halfW * 1.08 - 3.6 * scale, 5 * scale, 3.6 * scale);

  // Iconic glowing white-cyan BMW twin angel-eye LED headlights
  ctx.save();
  ctx.shadowColor = "#bfe8ff";
  ctx.shadowBlur = 12 * scale;
  ctx.strokeStyle = "#f2fbff";
  ctx.lineWidth = 2.1 * scale;
  for (const side of [-1, 1]) {
    const hy = side * halfW * 0.62;
    ctx.beginPath();
    ctx.moveTo(halfL * 0.87, hy - 3.2 * scale);
    ctx.lineTo(halfL * 0.96, hy - 1.4 * scale);
    ctx.lineTo(halfL * 0.89, hy + 1.6 * scale);
    ctx.moveTo(halfL * 0.84, hy + 3.2 * scale);
    ctx.lineTo(halfL * 0.94, hy + 4.2 * scale);
    ctx.stroke();
  }
  ctx.restore();

  // Glowing crimson M4 laser taillights
  ctx.save();
  ctx.shadowColor = "#ff2e63";
  ctx.shadowBlur = 14 * scale;
  ctx.strokeStyle = "#ff5c8a";
  ctx.lineWidth = 2.4 * scale;
  for (const side of [-1, 1]) {
    const ty = side * halfW * 0.62;
    ctx.beginPath();
    ctx.moveTo(-halfL * 0.94, ty - 4 * scale);
    ctx.lineTo(-halfL * 0.98, ty);
    ctx.lineTo(-halfL * 0.94, ty + 4 * scale);
    ctx.stroke();
  }
  ctx.restore();

  // Twin quad-exhaust backfire flame pops when boosting or high-slip
  const flamePulse = boost || Math.sin(time * 19) > 0.86;
  if (flamePulse && openProgress > 0.25) {
    const fLen = (boost ? 18 : 11) * scale * (0.75 + 0.25 * Math.sin(time * 43));
    for (const side of [-1, 1]) {
      const ey = side * halfW * 0.42;
      const flameGrad = ctx.createLinearGradient(-halfL, ey, -halfL - fLen, ey);
      flameGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      flameGrad.addColorStop(0.4, "rgba(180, 140, 255, 0.85)");
      flameGrad.addColorStop(1, "rgba(109, 52, 238, 0)");
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(-halfL, ey - 2.6 * scale);
      ctx.lineTo(-halfL - fLen, ey);
      ctx.lineTo(-halfL, ey + 2.6 * scale);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}

export function BmwDriftCanvas({ openProgress }: { openProgress: number }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const openRef = useRef(openProgress);
  const pointerTargetRef = useRef<DriftTarget | null>(null);
  const boostingRef = useRef(false);
  const [telemetry, setTelemetry] = useState({ slipDeg: 28, rpm: 5600, boosting: false });

  openRef.current = openProgress;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 340;
    let height = 450;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(220, Math.round(rect.width));
      height = Math.max(280, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let inView = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(wrap);

    let state = createInitialDriftState();
    const smoke: SmokeParticle[] = [];
    const sparks: SparkParticle[] = [];
    const skids: SkidSegment[] = [];
    const tailHistory: TailSegment[] = [];
    let prevWheels: { lx: number; ly: number; rx: number; ry: number } | null = null;
    let lastHudUpdate = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const renderFrame = (now: number, dt: number) => {
      const open = openRef.current;
      const boost = boostingRef.current;
      const scale = Math.min(width, height) / 360;

      if (!reduced) {
        state = stepDriftState(state, dt, pointerTargetRef.current, boost);
      }

      const cx = state.x * width;
      const cy = state.y * height;
      const halfL = 42 * scale;
      const halfW = 19.5 * scale;
      const cosH = Math.cos(state.heading);
      const sinH = Math.sin(state.heading);

      // Rear-left and rear-right wheel world coordinates
      const rearX = cx - halfL * 0.62 * cosH;
      const rearY = cy - halfL * 0.62 * sinH;
      const lx = rearX - halfW * 0.84 * -sinH;
      const ly = rearY - halfW * 0.84 * cosH;
      const rx = rearX + halfW * 0.84 * -sinH;
      const ry = rearY + halfW * 0.84 * cosH;

      // Tail light world coordinates
      const tailCenterX = cx - halfL * 0.96 * cosH;
      const tailCenterY = cy - halfL * 0.96 * sinH;
      const tlx = tailCenterX - halfW * 0.62 * -sinH;
      const tly = tailCenterY - halfW * 0.62 * cosH;
      const trx = tailCenterX + halfW * 0.62 * -sinH;
      const try_ = tailCenterY + halfW * 0.62 * cosH;

      const slipDeg = Math.round((Math.abs(state.slipAngle) * 180) / Math.PI);

      if (!reduced) {
        if (prevWheels && (slipDeg > 10 || boost)) {
          skids.push({
            x1: prevWheels.lx,
            y1: prevWheels.ly,
            x2: lx,
            y2: ly,
            alpha: boost ? 0.55 : 0.4,
          });
          skids.push({
            x1: prevWheels.rx,
            y1: prevWheels.ry,
            x2: rx,
            y2: ry,
            alpha: boost ? 0.55 : 0.4,
          });
          if (skids.length > 220) skids.splice(0, 2);
        }
        prevWheels = { lx, ly, rx, ry };

        tailHistory.push({ lx: tlx, ly: tly, rx: trx, ry: try_, alpha: 0.72 });
        if (tailHistory.length > 28) tailHistory.shift();

        // Spawn multi-layered tire smoke & sparks from rear tires
        if (slipDeg > 8 || boost) {
          const spawnCount = boost ? 3 : 2;
          for (let s = 0; s < spawnCount; s++) {
            const leftSide = (s + Math.floor(now)) % 2 === 0;
            const sx = leftSide ? lx : rx;
            const sy = leftSide ? ly : ry;
            const tints: SmokeParticle["tint"][] = ["violet", "orchid", "mist"];
            if (smoke.length < 140) {
              smoke.push({
                x: sx + (Math.random() - 0.5) * 6,
                y: sy + (Math.random() - 0.5) * 6,
                vx: -state.vx * 45 + (Math.random() - 0.5) * 26,
                vy: -state.vy * 45 + (Math.random() - 0.5) * 26,
                radius: (7 + Math.random() * 7) * scale,
                alpha: boost ? 0.42 : 0.3,
                life: 0,
                maxLife: 0.75 + Math.random() * 0.65,
                tint: tints[(s + smoke.length) % tints.length],
              });
            }
            if ((boost || slipDeg > 28) && sparks.length < 48 && Math.random() > 0.35) {
              sparks.push({
                x: sx,
                y: sy,
                vx: -state.vx * 180 + (Math.random() - 0.5) * 90,
                vy: -state.vy * 180 + (Math.random() - 0.5) * 90,
                life: 0,
                maxLife: 0.25 + Math.random() * 0.22,
              });
            }
          }
        }
      }

      // 1. Dark wet obsidian sanctuary floor & ambient lighting
      const floorGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.46,
        12,
        width * 0.5,
        height * 0.52,
        height * 0.72,
      );
      floorGrad.addColorStop(0, open > 0.3 ? "#190e4a" : "#0b0626");
      floorGrad.addColorStop(0.55, "#090522");
      floorGrad.addColorStop(1, "#040212");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle sanctuary stone floor perspective grid
      ctx.strokeStyle = "rgba(185, 163, 255, 0.06)";
      ctx.lineWidth = 1;
      const step = Math.round(44 * scale);
      for (let gx = (width % step) * 0.5; gx < width; gx += step) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = (height % step) * 0.5; gy < height; gy += step) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Center sanctuary violet-orchid reflection pool
      const pool = ctx.createRadialGradient(
        width * 0.5,
        height * 0.52,
        8,
        width * 0.5,
        height * 0.52,
        width * 0.46,
      );
      pool.addColorStop(0, `rgba(255, 176, 255, ${0.12 + open * 0.14})`);
      pool.addColorStop(0.5, `rgba(109, 52, 238, ${0.08 + open * 0.1})`);
      pool.addColorStop(1, "rgba(5, 3, 26, 0)");
      ctx.fillStyle = pool;
      ctx.fillRect(0, 0, width, height);

      // 2. Persistent fading dual tire skid marks
      ctx.lineCap = "round";
      for (let i = skids.length - 1; i >= 0; i--) {
        const seg = skids[i];
        seg.alpha *= 0.992;
        if (seg.alpha < 0.02) {
          skids.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(6, 4, 18, ${seg.alpha})`;
        ctx.lineWidth = 4.2 * scale;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(180, 140, 255, ${seg.alpha * 0.25})`;
        ctx.lineWidth = 1.2 * scale;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
      }

      // 3. Laser taillight ribbons
      if (tailHistory.length > 1) {
        for (let i = 1; i < tailHistory.length; i++) {
          const prevSeg = tailHistory[i - 1];
          const currSeg = tailHistory[i];
          const a = (i / tailHistory.length) * (0.28 + open * 0.35);
          ctx.strokeStyle = `rgba(255, 62, 118, ${a})`;
          ctx.lineWidth = 2.4 * scale;
          ctx.beginPath();
          ctx.moveTo(prevSeg.lx, prevSeg.ly);
          ctx.lineTo(currSeg.lx, currSeg.ly);
          ctx.moveTo(prevSeg.rx, prevSeg.ry);
          ctx.lineTo(currSeg.rx, currSeg.ry);
          ctx.stroke();
        }
      }

      // 4. Volumetric tire smoke particles
      for (let i = smoke.length - 1; i >= 0; i--) {
        const p = smoke[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          smoke.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.radius += 26 * scale * dt;

        const prog = p.life / p.maxLife;
        const a = p.alpha * (1 - prog) * (0.4 + open * 0.6);
        const rgb =
          p.tint === "orchid"
            ? "240, 194, 255"
            : p.tint === "violet"
              ? "168, 128, 255"
              : "226, 220, 248";

        const sg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.radius);
        sg.addColorStop(0, `rgba(${rgb}, ${a})`);
        sg.addColorStop(0.55, `rgba(${rgb}, ${a * 0.45})`);
        sg.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Asphalt sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const a = 1 - sp.life / sp.maxLife;
        ctx.strokeStyle = `rgba(255, 224, 175, ${a})`;
        ctx.lineWidth = 1.6 * scale;
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y);
        ctx.lineTo(sp.x - sp.vx * 0.03, sp.y - sp.vy * 0.03);
        ctx.stroke();
      }

      // 6. Matte-black BMW M4 Competition
      drawBmwM4(
        ctx,
        cx,
        cy,
        state.heading,
        state.steer,
        state.slipAngle,
        scale,
        boost,
        open,
        now / 1000,
      );

      // Soft bottom arch vignette
      const vig = ctx.createLinearGradient(0, height * 0.72, 0, height);
      vig.addColorStop(0, "rgba(5, 3, 26, 0)");
      vig.addColorStop(1, "rgba(5, 3, 26, 0.78)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, height * 0.72, width, height * 0.28);

      if (now - lastHudUpdate > 110) {
        lastHudUpdate = now;
        setTelemetry({ slipDeg, rpm: state.rpm, boosting: boost });
      }
    };

    if (reduced) {
      renderFrame(performance.now(), 0.016);
    } else {
      const loop = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        if (inView && !document.hidden) {
          renderFrame(now, dt);
        }
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  function updatePointer(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerTargetRef.current = {
      x: (e.clientX - rect.left) / Math.max(1, rect.width),
      y: (e.clientY - rect.top) / Math.max(1, rect.height),
    };
  }

  return (
    <div
      ref={wrapRef}
      className="ns-door-canvas-wrap"
      onPointerMove={updatePointer}
      onPointerEnter={updatePointer}
      onPointerLeave={() => {
        pointerTargetRef.current = null;
        boostingRef.current = false;
      }}
      onPointerDown={() => {
        boostingRef.current = true;
      }}
      onPointerUp={() => {
        boostingRef.current = false;
      }}
      onPointerCancel={() => {
        boostingRef.current = false;
      }}
    >
      <canvas
        ref={canvasRef}
        className="ns-door-canvas"
        role="img"
        aria-label="Live drifting matte-black BMW M4 Competition inside the portal chamber"
      />
      <div
        className="ns-door-hud"
        data-visible={openProgress > 0.45 ? "true" : undefined}
        aria-hidden="true"
      >
        <span className="ns-door-hud-live">
          <i className="ns-door-hud-dot" />
          M4 DRIFT
        </span>
        <span>SLIP {String(telemetry.slipDeg).padStart(2, "0")}°</span>
        <span>{telemetry.rpm} RPM</span>
        <span>{telemetry.boosting ? "BOOST" : "Hold to boost"}</span>
      </div>
    </div>
  );
}
