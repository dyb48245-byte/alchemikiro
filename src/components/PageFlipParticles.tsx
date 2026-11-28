import React, { useEffect, useRef } from 'react';

interface PageFlipParticlesProps {
  triggerKey: number;
  direction: 'next' | 'prev';
}

interface GoldSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  hue: string;
}

export const PageFlipParticles: React.FC<PageFlipParticlesProps> = ({
  triggerKey,
  direction,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (triggerKey === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Spawn directional golden stardust arc sweeping across the book spine
    const sparks: GoldSpark[] = [];
    const palette = ['#f5d061', '#d4af37', '#fff2c2', '#e0a938'];
    const startX = direction === 'next' ? width * 0.72 : width * 0.28;
    const dirSign = direction === 'next' ? -1 : 1;

    for (let i = 0; i < 68; i++) {
      const spreadX = (Math.random() - 0.5) * width * 0.22;
      sparks.push({
        x: startX + spreadX,
        y: height * (0.12 + Math.random() * 0.76),
        vx: dirSign * (4.5 + Math.random() * 9.5),
        vy: (Math.random() - 0.52) * 3.2,
        size: 1.5 + Math.random() * 3.4,
        alpha: 0.75 + Math.random() * 0.25,
        decay: 0.018 + Math.random() * 0.022,
        hue: palette[i % palette.length],
      });
    }

    let animId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = false;

      for (const p of sparks) {
        if (p.alpha <= 0.01) continue;
        alive = true;

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy += 0.03;
        p.alpha -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.hue;
        ctx.shadowColor = '#f5d061';
        ctx.shadowBlur = 10;

        // Draw subtle 4-point diamond star spark
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - p.size * 1.4);
        ctx.lineTo(p.x + p.size * 0.7, p.y);
        ctx.lineTo(p.x, p.y + p.size * 1.4);
        ctx.lineTo(p.x - p.size * 0.7, p.y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (alive) {
        animId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [triggerKey, direction]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-40 w-full h-full"
      aria-hidden="true"
    />
  );
};
