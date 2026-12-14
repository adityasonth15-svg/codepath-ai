import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface GridRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  strength: number;
}

const CELL_SIZE = 44;

const GRID_PALETTES = {
  midnight: {
    baseLine: 'rgba(255, 255, 255, 0.048)',
    fillRgb: '250, 204, 21',
    strokeRgb: '250, 204, 21',
    fillMax: 0.065,
    strokeMax: 0.34,
  },
  navy: {
    baseLine: 'rgba(250, 246, 238, 0.05)',
    fillRgb: '255, 107, 91',
    strokeRgb: '255, 107, 91',
    fillMax: 0.06,
    strokeMax: 0.32,
  },
  forest: {
    baseLine: 'rgba(247, 243, 232, 0.05)',
    fillRgb: '245, 158, 11',
    strokeRgb: '245, 158, 11',
    fillMax: 0.06,
    strokeMax: 0.32,
  },
} as const;

export function InteractiveGridBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const paletteRef = useRef(GRID_PALETTES[theme]);

  useEffect(() => {
    paletteRef.current = GRID_PALETTES[theme];
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cols = Math.ceil(width / CELL_SIZE) + 1;
    let rows = Math.ceil(height / CELL_SIZE) + 1;
    let cellEnergy = new Float32Array(cols * rows);

    const ripples: GridRipple[] = [];
    let pointerX = -9999;
    let pointerY = -9999;
    let prevPointerX = -9999;
    let prevPointerY = -9999;
    let pointerActive = false;
    let lastMoveTime = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / CELL_SIZE) + 1;
      rows = Math.ceil(height / CELL_SIZE) + 1;
      cellEnergy = new Float32Array(cols * rows);
    };

    const exciteAtPoint = (px: number, py: number, peak = 1) => {
      const centerCol = Math.floor(px / CELL_SIZE);
      const centerRow = Math.floor(py / CELL_SIZE);

      if (centerRow >= 0 && centerRow < rows && centerCol >= 0 && centerCol < cols) {
        const centerIdx = centerRow * cols + centerCol;
        if (peak > cellEnergy[centerIdx]) {
          cellEnergy[centerIdx] = Math.min(1, peak);
        }
      }

      for (let dr = -1; dr <= 1; dr++) {
        const r = centerRow + dr;
        if (r < 0 || r >= rows) continue;
        for (let dc = -1; dc <= 1; dc++) {
          const c = centerCol + dc;
          if (c < 0 || c >= cols || (dr === 0 && dc === 0)) continue;

          const cx = (c + 0.5) * CELL_SIZE;
          const cy = (r + 0.5) * CELL_SIZE;
          const dist = Math.hypot(px - cx, py - cy);
          const influenceRadius = CELL_SIZE * 1.1;

          if (dist < influenceRadius) {
            const falloff = 1 - dist / influenceRadius;
            const boost = peak * (0.2 + 0.8 * falloff * falloff);
            const idx = r * cols + c;
            if (boost > cellEnergy[idx]) {
              cellEnergy[idx] = Math.min(1, boost);
            }
          }
        }
      }
    };

    const handleMoveCoords = (nx: number, ny: number) => {
      lastMoveTime = performance.now();

      if (pointerActive && prevPointerX > -9000) {
        const dx = nx - prevPointerX;
        const dy = ny - prevPointerY;
        const distance = Math.hypot(dx, dy);
        const steps = Math.min(28, Math.max(1, Math.ceil(distance / (CELL_SIZE * 0.35))));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          exciteAtPoint(prevPointerX + dx * t, prevPointerY + dy * t, 0.9);
        }
      } else {
        exciteAtPoint(nx, ny, 0.9);
      }

      pointerX = nx;
      pointerY = ny;
      prevPointerX = nx;
      prevPointerY = ny;
      pointerActive = true;
    };

    const handlePointerMove = (e: PointerEvent) => handleMoveCoords(e.clientX, e.clientY);
    const handleMouseMove = (e: MouseEvent) => handleMoveCoords(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleMoveCoords(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      prevPointerX = -9999;
      prevPointerY = -9999;
    };

    const spawnRipple = (x: number, y: number, strength = 0.85) => {
      exciteAtPoint(x, y, strength);
      ripples.push({
        x,
        y,
        radius: CELL_SIZE * 0.3,
        maxRadius: Math.min(Math.max(width, height) * 0.42, 420),
        speed: 480,
        strength,
      });
      if (ripples.length > 6) ripples.shift();
    };

    let lastRippleStamp = 0;
    const handleClickCoords = (x: number, y: number) => {
      const now = performance.now();
      if (now - lastRippleStamp < 40) return;
      lastRippleStamp = now;
      spawnRipple(x, y, 0.85);
    };

    const handlePointerDown = (e: PointerEvent) => handleClickCoords(e.clientX, e.clientY);
    const handleMouseDown = (e: MouseEvent) => handleClickCoords(e.clientX, e.clientY);

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const pal = paletteRef.current;

      if (pointerActive && now - lastMoveTime < 15000) {
        exciteAtPoint(pointerX, pointerY, 0.85);
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.radius += rip.speed * dt;
        const progress = rip.radius / rip.maxRadius;
        if (progress >= 1) {
          ripples.splice(i, 1);
          continue;
        }

        const ringFade = Math.pow(1 - progress, 0.85) * rip.strength;
        const bandWidth = CELL_SIZE * 0.88;
        const minC = Math.max(0, Math.floor((rip.x - rip.radius - bandWidth) / CELL_SIZE));
        const maxC = Math.min(cols - 1, Math.ceil((rip.x + rip.radius + bandWidth) / CELL_SIZE));
        const minR = Math.max(0, Math.floor((rip.y - rip.radius - bandWidth) / CELL_SIZE));
        const maxR = Math.min(rows - 1, Math.ceil((rip.y + rip.radius + bandWidth) / CELL_SIZE));

        for (let r = minR; r <= maxR; r++) {
          const cy = (r + 0.5) * CELL_SIZE;
          for (let c = minC; c <= maxC; c++) {
            const cx = (c + 0.5) * CELL_SIZE;
            const dist = Math.hypot(cx - rip.x, cy - rip.y);
            const delta = Math.abs(dist - rip.radius);
            if (delta < bandWidth) {
              const intensity = (1 - delta / bandWidth) * ringFade;
              const idx = r * cols + c;
              if (intensity > cellEnergy[idx]) {
                cellEnergy[idx] = Math.min(1, intensity);
              }
            }
          }
        }
      }

      ctx.clearRect(0, 0, width, height);

      // Subtle monochrome architectural grid lines
      ctx.strokeStyle = pal.baseLine;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const x = c * CELL_SIZE + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let r = 0; r <= rows; r++) {
        const y = r * CELL_SIZE + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      const decay = Math.pow(0.055, dt);
      for (let r = 0; r < rows; r++) {
        const rowOffset = r * cols;
        const y = r * CELL_SIZE;
        for (let c = 0; c < cols; c++) {
          const idx = rowOffset + c;
          const energy = cellEnergy[idx];
          if (energy <= 0.01) {
            if (energy !== 0) cellEnergy[idx] = 0;
            continue;
          }

          const x = c * CELL_SIZE;
          const eased = energy * energy * (3 - 2 * energy);

          ctx.fillStyle = `rgba(${pal.fillRgb}, ${(eased * pal.fillMax).toFixed(4)})`;
          ctx.fillRect(x + 1, y + 1, CELL_SIZE - 1, CELL_SIZE - 1);

          ctx.strokeStyle = `rgba(${pal.strokeRgb}, ${(eased * pal.strokeMax).toFixed(4)})`;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, CELL_SIZE, CELL_SIZE);

          cellEnergy[idx] = energy * decay;
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      style={{
        maskImage:
          'radial-gradient(ellipse 96% 92% at 50% 42%, rgba(0,0,0,0.92) 55%, rgba(0,0,0,0.35) 90%, rgba(0,0,0,0.12) 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 96% 92% at 50% 42%, rgba(0,0,0,0.92) 55%, rgba(0,0,0,0.35) 90%, rgba(0,0,0,0.12) 100%)',
      }}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
