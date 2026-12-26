import { useEffect, useRef } from 'react';

function PlanktonBackdrop({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let animationFrameId = null;

    let marineSnow = [];
    let specimens = [];

    const createScene = () => {
      // Multi-depth marine snow / out-of-focus bokeh specks
      const snowCount = Math.min(85, Math.max(42, Math.floor((width * height) / 16000)));
      marineSnow = Array.from({ length: snowCount }, (_, i) => {
        const depth = 0.25 + Math.random() * 0.75;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: (0.7 + Math.random() * 1.9) * (depth > 0.7 ? 1 : 1.5),
          depth,
          vx: (Math.random() - 0.5) * 0.08 * depth,
          vy: (0.04 + Math.random() * 0.09) * depth,
          phase: i * 1.13,
          blur: depth < 0.55,
          tint: i % 3 === 0 ? [168, 206, 186] : [228, 229, 214],
          alpha: (0.06 + Math.random() * 0.16) * (depth < 0.5 ? 0.65 : 1),
        };
      });

      // Curated delicate plankton specimens drifting slowly in dark-field light
      const kinds = ['diatom-radial', 'diatom-pennate', 'radiolarian', 'chain-diatom'];
      const specimenCount = Math.min(10, Math.max(6, Math.floor(width / 165)));

      specimens = Array.from({ length: specimenCount }, (_, i) => {
        const kind = kinds[i % kinds.length];
        const depth = 0.45 + Math.random() * 0.55;
        const sizeBase = kind === 'chain-diatom' ? 26 : 16;
        const sideBias = i % 2 === 0;
        let x;
        if (width > 820 && i < 6) {
          x = sideBias
            ? Math.random() * (width * 0.27)
            : width * 0.73 + Math.random() * (width * 0.27);
        } else {
          x = Math.random() * width;
        }

        return {
          kind,
          x,
          y: Math.random() * height,
          size: (sizeBase + Math.random() * 20) * depth,
          angle: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.0014,
          vx: (Math.random() - 0.5) * 0.10 * depth,
          vy: (Math.random() - 0.5) * 0.07 * depth - 0.015,
          phase: i * 2.17,
          spokes: 6 + (i % 3) * 2,
          cells: 4 + (i % 2),
          tint: i % 3 === 0 ? [154, 194, 174] : i % 3 === 1 ? [214, 222, 206] : [142, 178, 172],
          alpha: (0.14 + Math.random() * 0.12) * depth,
        };
      });
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createScene();
    };

    const drawBackgroundField = (t) => {
      // Soft, off-center ambient light patches (no centered concentric banding)
      const patches = [
        { x: 0.22 + Math.sin(t * 0.07) * 0.06, y: 0.28 + Math.cos(t * 0.06) * 0.05, r: 0.52, rgb: [24, 34, 30], a: 0.28 },
        { x: 0.78 + Math.cos(t * 0.05) * 0.07, y: 0.72 + Math.sin(t * 0.08) * 0.06, r: 0.56, rgb: [22, 30, 28], a: 0.26 },
        { x: 0.64 + Math.sin(t * 0.09) * 0.05, y: 0.18 + Math.cos(t * 0.05) * 0.04, r: 0.42, rgb: [28, 36, 32], a: 0.18 },
      ];
      const base = Math.max(width, height);
      for (const p of patches) {
        const grad = ctx.createRadialGradient(p.x * width, p.y * height, 0, p.x * width, p.y * height, base * p.r);
        grad.addColorStop(0, `rgba(${p.rgb[0]}, ${p.rgb[1]}, ${p.rgb[2]}, ${p.a})`);
        grad.addColorStop(1, 'rgba(15, 20, 18, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }
    };

    const drawRadialDiatom = (s, t) => {
      const [r, g, b] = s.tint;
      const pulse = 1 + Math.sin(t * 0.35 + s.phase) * 0.03;
      const R = s.size * pulse;

      // Soft dark-field refraction halo
      const halo = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R * 1.45);
      halo.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.16).toFixed(4)})`);
      halo.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.08).toFixed(4)})`);
      halo.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Outer silica rim
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.92).toFixed(4)})`;
      ctx.lineWidth = 0.95;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.stroke();

      // Inner concentric rings
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.42).toFixed(4)})`;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.68, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, R * 0.26, 0, Math.PI * 2);
      ctx.stroke();

      // Fine radial striae (microscopic glass ribs)
      const ribs = 16;
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.34).toFixed(4)})`;
      ctx.lineWidth = 0.55;
      for (let i = 0; i < ribs; i += 1) {
        const a = (i / ribs) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3);
        ctx.lineTo(Math.cos(a) * R * 0.96, Math.sin(a) * R * 0.96);
        ctx.stroke();
      }
    };

    const drawPennateDiatom = (s) => {
      const [r, g, b] = s.tint;
      const L = s.size * 1.55;
      const W = s.size * 0.38;

      // Soft side-lit glow
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, L * 1.2);
      halo.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.18).toFixed(4)})`);
      halo.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, L * 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Boat-shaped silica frustule
      ctx.beginPath();
      ctx.moveTo(-L, 0);
      ctx.bezierCurveTo(-L * 0.55, -W * 1.25, L * 0.55, -W * 1.25, L, 0);
      ctx.bezierCurveTo(L * 0.55, W * 1.25, -L * 0.55, W * 1.25, -L, 0);
      ctx.closePath();

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.12).toFixed(4)})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.88).toFixed(4)})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Central raphe line
      ctx.beginPath();
      ctx.moveTo(-L * 0.88, 0);
      ctx.lineTo(L * 0.88, 0);
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.45).toFixed(4)})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // Delicate transverse ribs
      const ribCount = 9;
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.30).toFixed(4)})`;
      ctx.lineWidth = 0.5;
      for (let i = -ribCount; i <= ribCount; i += 1) {
        if (i === 0) continue;
        const u = i / (ribCount + 1);
        const rx = u * L;
        const rw = W * Math.sqrt(Math.max(0, 1 - u * u)) * 0.82;
        ctx.beginPath();
        ctx.moveTo(rx, -rw);
        ctx.lineTo(rx, rw);
        ctx.stroke();
      }

      // Faint inner chloroplast ovals
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.22).toFixed(4)})`;
      ctx.beginPath();
      ctx.ellipse(-L * 0.36, 0, L * 0.24, W * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(L * 0.36, 0, L * 0.24, W * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawRadiolarian = (s, t) => {
      const [r, g, b] = s.tint;
      const R = s.size * 0.72;
      const spineLen = R * (1.7 + Math.sin(t * 0.28 + s.phase) * 0.08);

      // Soft halo
      const halo = ctx.createRadialGradient(0, 0, R * 0.1, 0, 0, spineLen * 1.1);
      halo.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.24).toFixed(4)})`);
      halo.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, spineLen * 1.1, 0, Math.PI * 2);
      ctx.fill();

      // Delicate radiating glass spines
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.56).toFixed(4)})`;
      ctx.lineWidth = 0.65;
      for (let i = 0; i < s.spokes; i += 1) {
        const a = (i / s.spokes) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * R * 0.85, Math.sin(a) * R * 0.85);
        ctx.lineTo(Math.cos(a) * spineLen, Math.sin(a) * spineLen);
        ctx.stroke();
      }

      // Outer lattice polygon
      ctx.beginPath();
      for (let i = 0; i <= s.spokes; i += 1) {
        const a = (i / s.spokes) * Math.PI * 2;
        const px = Math.cos(a) * R;
        const py = Math.sin(a) * R;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.82).toFixed(4)})`;
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // Inner bright core capsule
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.26).toFixed(4)})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.72).toFixed(4)})`;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    };

    const drawChainDiatom = (s, t) => {
      const [r, g, b] = s.tint;
      const cellW = s.size * 0.52;
      const cellH = s.size * 0.42;
      const gap = cellW * 0.28;
      const total = s.cells * (cellW + gap) - gap;

      for (let i = 0; i < s.cells; i += 1) {
        const cx = -total * 0.5 + cellW * 0.5 + i * (cellW + gap);
        const cy = Math.sin(t * 0.45 + s.phase + i * 0.7) * 2.2;

        // Tiny connecting silica bridge
        if (i < s.cells - 1) {
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.48).toFixed(4)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(cx + cellW * 0.5, cy);
          ctx.lineTo(cx + cellW * 0.5 + gap, Math.sin(t * 0.45 + s.phase + (i + 1) * 0.7) * 2.2);
          ctx.stroke();
        }

        // Translucent cylindrical frustule
        ctx.beginPath();
        ctx.roundRect(cx - cellW * 0.5, cy - cellH * 0.5, cellW, cellH, 3);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.14).toFixed(4)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.78).toFixed(4)})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Inner pale band
        ctx.beginPath();
        ctx.moveTo(cx - cellW * 0.18, cy - cellH * 0.42);
        ctx.lineTo(cx - cellW * 0.18, cy + cellH * 0.42);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * 0.34).toFixed(4)})`;
        ctx.lineWidth = 0.55;
        ctx.stroke();
      }
    };

    const drawSpecimen = (s, t) => {
      s.x += s.vx + Math.sin(t * 0.22 + s.phase) * 0.04;
      s.y += s.vy + Math.cos(t * 0.19 + s.phase) * 0.03;
      s.angle += s.rotSpeed;

      const pad = s.size * 2.5 + 40;
      if (s.x < -pad) s.x = width + pad;
      if (s.x > width + pad) s.x = -pad;
      if (s.y < -pad) s.y = height + pad;
      if (s.y > height + pad) s.y = -pad;

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      if (s.kind === 'diatom-radial') drawRadialDiatom(s, t);
      else if (s.kind === 'diatom-pennate') drawPennateDiatom(s);
      else if (s.kind === 'radiolarian') drawRadiolarian(s, t);
      else drawChainDiatom(s, t);

      ctx.restore();
    };

    const drawSnow = (t) => {
      for (const p of marineSnow) {
        p.x += p.vx + Math.sin(t * 0.3 + p.phase) * 0.03;
        p.y += p.vy;

        const pad = 16;
        if (p.x < -pad) p.x = width + pad;
        if (p.x > width + pad) p.x = -pad;
        if (p.y > height + pad) {
          p.y = -pad;
          p.x = Math.random() * width;
        }

        const shimmer = 0.72 + 0.28 * Math.sin(t * 0.75 + p.phase);
        const alpha = p.alpha * shimmer;
        const [r, g, b] = p.tint;

        if (p.blur) {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.6);
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(4)})`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(4)})`;
          ctx.fill();
        }
      }
    };

    const drawFrame = (now) => {
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);
      drawBackgroundField(t);
      drawSnow(t);
      for (const s of specimens) {
        drawSpecimen(s, t);
      }
      animationFrameId = window.requestAnimationFrame(drawFrame);
    };

    resize();
    animationFrameId = window.requestAnimationFrame(drawFrame);
    window.addEventListener('resize', resize);

    return () => {
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return <canvas ref={canvasRef} className="plankton-backdrop" aria-hidden="true" />;
}

export default PlanktonBackdrop;
