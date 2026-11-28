import { useEffect, useRef } from 'react';

interface HalftoneFieldProps {
  showClouds?: boolean;
  fadeOnScroll?: boolean;
}

export function HalftoneField({ showClouds = true, fadeOnScroll = true }: HalftoneFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const cx = cv.getContext('2d', { alpha: true });
    if (!cx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = window.innerWidth;
    let H = window.innerHeight;
    let targetX = -999;
    let targetY = -999;
    let mx = -999;
    let my = -999;
    let lastOpacity = -1;
    let raf = 0;

    const size = () => {
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * d;
      cv.height = H * d;
      cx.setTransform(d, 0, 0, d, 0, 0);
    };

    const draw = (t: number) => {
      if (fadeOnScroll) {
        const nextOp = Math.max(0.18, Number((1 - window.scrollY / (window.innerHeight * 0.85)).toFixed(2)));
        if (nextOp !== lastOpacity) {
          cv.style.opacity = String(nextOp);
          lastOpacity = nextOp;
        }
      }

      // Smooth cursor interpolation for silky wave response
      if (targetX > -500) {
        if (mx < -500) {
          mx = targetX;
          my = targetY;
        } else {
          mx += (targetX - mx) * 0.14;
          my += (targetY - my) * 0.14;
        }
      }

      const s = 16;
      const tt = t * 0.00085;
      cx.clearRect(0, 0, W, H);

      const Ax = W * 0.14 + Math.sin(tt * 0.5) * 40;
      const Ay = H * 0.62;
      const Bx = W * 0.86 - Math.sin(tt * 0.5 + 2) * 40;
      const By = H * 0.58;
      const invW2 = 1 / (W * 0.2);
      const invH28 = 1 / (H * 0.28);
      const invW4 = 1 / (W * 0.4);
      const invH26 = 1 / (H * 0.26);

      for (let y = s / 2; y < H; y += s) {
        const rowOffset = (((y / s) | 0) % 2) * (s / 2);
        const ay = (y - Ay) * invH28;
        const by = (y - By) * invH28;
        const cyn = (y - H * 0.5) * invH26;
        const ay2 = ay * ay;
        const by2 = by * by;
        const cyn2 = cyn * cyn;

        for (let x = s / 2 + rowOffset; x < W; x += s) {
          const ax = (x - Ax) * invW2;
          const bx = (x - Bx) * invW2;
          let v = Math.exp(-(ax * ax + ay2)) + Math.exp(-(bx * bx + by2));
          v += 0.16 * Math.sin(x * 0.012 + tt * 0.6) * Math.cos(y * 0.01 - tt * 0.4) + 0.09;

          const dx = x - mx;
          const dy = y - my;
          const distSq = dx * dx + dy * dy;
          if (distSq < 19600) {
            v += (1 - Math.sqrt(distSq) / 140) * 0.65;
          }

          const cxn = (x - W * 0.5) * invW4;
          v *= Math.min(1, 0.04 + (cxn * cxn + cyn2) * 1.1);

          const r = Math.min(s * 0.48, v * s * 0.45);
          if (r > 0.55) {
            cx.fillStyle = `rgba(11,11,11,${Math.min(0.36, 0.09 + v * 0.26).toFixed(2)})`;
            cx.beginPath();
            cx.arc(x, y, r, 0, Math.PI * 2);
            cx.fill();
          }
        }
      }

      if (!reduce) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    size();
    window.addEventListener('resize', size, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      window.removeEventListener('pointermove', onMove);
    };
  }, [fadeOnScroll]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full z-0 pointer-events-none"
      />
      {/* GPU-composited pastel clouds — zero main-thread blur cost */}
      {showClouds && (
        <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          <div
            className="absolute -top-24 -left-24 w-[420px] h-[300px] rounded-full opacity-55 blur-[72px] animate-flow-float"
            style={{
              background:
                'radial-gradient(circle at 35% 45%, rgba(79,131,255,0.65), rgba(150,120,255,0.45) 55%, transparent 78%)',
              willChange: 'transform',
            }}
          />
          <div
            className="absolute -bottom-24 -right-24 w-[440px] h-[320px] rounded-full opacity-55 blur-[76px] animate-flow-float"
            style={{
              animationDelay: '-3.5s',
              background:
                'radial-gradient(circle at 60% 55%, rgba(255,110,196,0.65), rgba(120,200,255,0.4) 55%, transparent 78%)',
              willChange: 'transform',
            }}
          />
        </div>
      )}
    </>
  );
}
