import { useEffect, useRef } from 'react';

export function MagneticField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (reducedMotion || isTouch) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let targetX = -9999;
    let targetY = -9999;
    let curX = -9999;
    let curY = -9999;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
    };

    const onMouseLeave = () => {
      targetX = -9999;
      targetY = -9999;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    const spacing = 56;
    const influenceRadius = 240;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate cursor position
      curX += (targetX - curX) * 0.1;
      curY += (targetY - curY) * 0.1;

      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);

      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const x = c * spacing + spacing * 0.5;
          const y = r * spacing + spacing * 0.5;

          const dx = curX - x;
          const dy = curY - y;
          const dist = Math.hypot(dx, dy);

          let angle = -Math.PI / 4;
          let strength = 0;
          let shiftX = 0;
          let shiftY = 0;

          if (dist < influenceRadius && curX > -1000) {
            strength = 1 - dist / influenceRadius;
            angle = Math.atan2(dy, dx);
            const pull = strength * 7;
            shiftX = Math.cos(angle) * pull;
            shiftY = Math.sin(angle) * pull;
          }

          const len = 7 + strength * 7;
          const alpha = 0.08 + strength * 0.24;

          ctx.save();
          ctx.translate(x + shiftX, y + shiftY);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(-len * 0.5, 0);
          ctx.lineTo(len * 0.5, 0);
          ctx.strokeStyle =
            strength > 0.35
              ? `rgba(255, 65, 108, ${alpha.toFixed(3)})`
              : `rgba(27, 27, 27, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}
