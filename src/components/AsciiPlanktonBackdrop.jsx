import { useEffect, useRef } from 'react';

const ASCII_FORMS = {
  radial: [
    '    .  |  .    ',
    '  .  \\ : /  .  ',
    '   .-*---*-.   ',
    ' -- :  o  : -- ',
    '   \'-*---*-\'   ',
    '  .  / : \\  .  ',
    '    \'  |  \'    ',
  ],
  radiolarian: [
    '      \\|/      ',
    '   .  :+:  .   ',
    '  --= (·) =--  ',
    '   \'  :+:  \'   ',
    '      /|\\      ',
  ],
  pennate: [
    '   .-\':::::\'-.   ',
    '<-:===( · )===:->',
    '   \'-..:::..-\'   ',
  ],
  chain: [
    ' (·)--(o)--(o)--(·) ',
  ],
  copepod: [
    '   .---.   ',
    '  (  o  )  ',
    '   \'-:-\'   ',
    '   ~ | ~   ',
    '  ,  :  ,  ',
    '     .     ',
  ],
  diatomSmall: [
    '  .---.  ',
    ' :  ·  : ',
    '  \'---\'  ',
  ],
};

function AsciiPlanktonBackdrop({ active }) {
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

    let specks = [];
    let specimens = [];

    const createScene = () => {
      const snowGlyphs = ['.', '·', ':', '°', '˚', ',', '\''];
      const speckCount = Math.min(95, Math.max(46, Math.floor((width * height) / 14000)));
      specks = Array.from({ length: speckCount }, (_, i) => {
        const depth = 0.35 + Math.random() * 0.65;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          char: snowGlyphs[i % snowGlyphs.length],
          depth,
          size: Math.round(9 + depth * 4),
          vx: (Math.random() - 0.5) * 0.08 * depth,
          vy: (0.04 + Math.random() * 0.09) * depth,
          phase: i * 1.17,
          tint: i % 3 === 0 ? [156, 184, 166] : [228, 228, 218],
          alpha: (0.08 + Math.random() * 0.16) * depth,
        };
      });

      const kinds = ['radial', 'pennate', 'radiolarian', 'chain', 'copepod', 'diatomSmall'];
      const count = Math.min(11, Math.max(7, Math.floor(width / 145)));

      specimens = Array.from({ length: count }, (_, i) => {
        const kind = kinds[Math.floor(Math.random() * kinds.length)];
        const depth = 0.5 + Math.random() * 0.5;
        let x;
        if (width > 820 && Math.random() < 0.65) {
          x = Math.random() < 0.5
            ? Math.random() * (width * 0.30)
            : width * 0.70 + Math.random() * (width * 0.30);
        } else {
          x = Math.random() * width;
        }

        return {
          kind,
          lines: ASCII_FORMS[kind],
          x,
          y: Math.random() * height,
          fontSize: Math.round((10 + Math.random() * 4.5) * depth),
          angle: (Math.random() - 0.5) * 1.4,
          rotSpeed: (Math.random() - 0.5) * 0.0014,
          vx: (Math.random() - 0.5) * 0.11 * depth,
          vy: (Math.random() - 0.5) * 0.08 * depth - 0.012,
          phase: Math.random() * Math.PI * 2 + i * 0.7,
          tint:
            Math.random() < 0.4
              ? [156, 184, 166]
              : Math.random() < 0.75
                ? [222, 224, 210]
                : [140, 172, 166],
          alpha: (0.15 + Math.random() * 0.14) * depth,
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

    const drawField = (t) => {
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

    const drawSpecks = (t) => {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const p of specks) {
        p.x += p.vx + Math.sin(t * 0.32 + p.phase) * 0.03;
        p.y += p.vy;

        const pad = 16;
        if (p.x < -pad) p.x = width + pad;
        if (p.x > width + pad) p.x = -pad;
        if (p.y > height + pad) {
          p.y = -pad;
          p.x = Math.random() * width;
        }

        const shimmer = 0.7 + 0.3 * Math.sin(t * 0.78 + p.phase);
        const alpha = p.alpha * shimmer;
        const [r, g, b] = p.tint;

        ctx.font = `400 ${p.size}px "IBM Plex Mono", ui-monospace, monospace`;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(4)})`;
        ctx.fillText(p.char, p.x, p.y);
      }
    };

    const drawSpecimen = (s, t) => {
      s.x += s.vx + Math.sin(t * 0.24 + s.phase) * 0.04;
      s.y += s.vy + Math.cos(t * 0.20 + s.phase) * 0.03;
      s.angle += s.rotSpeed;

      const pad = 110;
      if (s.x < -pad) s.x = width + pad;
      if (s.x > width + pad) s.x = -pad;
      if (s.y < -pad) s.y = height + pad;
      if (s.y > height + pad) s.y = -pad;

      const [r, g, b] = s.tint;
      const lineHeight = s.fontSize * 1.18;
      const totalHeight = s.lines.length * lineHeight;
      const breathe = 0.82 + 0.18 * Math.sin(t * 0.45 + s.phase);
      const alpha = s.alpha * breathe;

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.font = `400 ${s.fontSize}px "IBM Plex Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(4)})`;

      // Whisper-soft glow behind each specimen like dark-field scatter
      ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${(alpha * 0.65).toFixed(4)})`;
      ctx.shadowBlur = 10;

      for (let i = 0; i < s.lines.length; i += 1) {
        const y = -totalHeight * 0.5 + (i + 0.5) * lineHeight;
        // Gentle row sway on trailing tendrils of copepods & chains
        const sway =
          s.kind === 'copepod' && i >= 3
            ? Math.sin(t * 1.1 + s.phase + i * 0.8) * (i - 2) * 1.1
            : 0;
        ctx.fillText(s.lines[i], sway, y);
      }

      ctx.restore();
    };

    const drawFrame = (now) => {
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);
      drawField(t);
      drawSpecks(t);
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

export default AsciiPlanktonBackdrop;
