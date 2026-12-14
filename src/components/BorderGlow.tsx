import React, { useRef, useCallback, useEffect, useMemo } from 'react';
import './BorderGlow.css';

export interface BorderGlowProps {
  children?: React.ReactNode;
  className?: string;
  edgeSensitivity?: number;
  glowColor?: string;
  backgroundColor?: string;
  borderRadius?: number;
  glowRadius?: number;
  glowIntensity?: number;
  coneSpread?: number;
  animated?: boolean;
  colors?: string[];
  fillOpacity?: number;
}

function parseHSL(hslStr: string): { h: number; s: number; l: number } {
  const match = hslStr.match(/([\d.]+)\s*[\s,]\s*([\d.]+)%?\s*[\s,]\s*([\d.]+)%?/);
  if (!match) return { h: 40, s: 80, l: 80 };
  return {
    h: parseFloat(match[1]),
    s: parseFloat(match[2]),
    l: parseFloat(match[3]),
  };
}

function buildGlowVars(glowColor: string, intensity: number): Record<string, string> {
  const { h, s, l } = parseHSL(glowColor);
  const base = `${h}deg ${s}% ${l}%`;
  const opacities = [100, 60, 50, 40, 30, 20, 10];
  const keys = ['', '-60', '-50', '-40', '-30', '-20', '-10'];
  const vars: Record<string, string> = {};
  for (let i = 0; i < opacities.length; i++) {
    const scaled = Math.min(100, Math.max(0, opacities[i] * intensity));
    vars[`--glow-color${keys[i]}`] = `hsl(${base} / ${scaled}%)`;
  }
  return vars;
}

const GRADIENT_POSITIONS = [
  '80% 55%',
  '69% 34%',
  '8% 6%',
  '41% 38%',
  '86% 85%',
  '82% 18%',
  '51% 4%',
];

const GRADIENT_KEYS = [
  '--gradient-one',
  '--gradient-two',
  '--gradient-three',
  '--gradient-four',
  '--gradient-five',
  '--gradient-six',
  '--gradient-seven',
];

const COLOR_MAP = [0, 1, 2, 0, 1, 2, 1];

function buildGradientVars(colors: string[]): Record<string, string> {
  const safeColors = colors.length > 0 ? colors : ['#c084fc', '#f472b6', '#38bdf8'];
  const vars: Record<string, string> = {};
  for (let i = 0; i < GRADIENT_KEYS.length; i++) {
    const c = safeColors[Math.min(COLOR_MAP[i], safeColors.length - 1)];
    vars[GRADIENT_KEYS[i]] = `radial-gradient(at ${GRADIENT_POSITIONS[i]}, ${c} 0px, transparent 50%)`;
  }
  vars['--gradient-base'] = `linear-gradient(${safeColors[0]} 0 100%)`;
  return vars;
}

function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 3 && clean.length !== 6) return false;
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return false;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

function easeInCubic(x: number): number {
  return x * x * x;
}

interface AnimateValueOptions {
  start?: number;
  end?: number;
  duration?: number;
  delay?: number;
  ease?: (t: number) => number;
  onUpdate: (value: number) => void;
  onEnd?: () => void;
}

function animateValue({
  start = 0,
  end = 100,
  duration = 1000,
  delay = 0,
  ease = easeOutCubic,
  onUpdate,
  onEnd,
}: AnimateValueOptions): () => void {
  let rafId = 0;
  let cancelled = false;
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const startAnim = () => {
    if (cancelled) return;
    const t0 = performance.now();
    const tick = () => {
      if (cancelled) return;
      const elapsed = performance.now() - t0;
      const t = Math.min(elapsed / duration, 1);
      onUpdate(start + (end - start) * ease(t));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else if (onEnd) {
        onEnd();
      }
    };
    rafId = requestAnimationFrame(tick);
  };

  if (delay > 0) {
    timeoutId = setTimeout(startAnim, delay);
  } else {
    startAnim();
  }

  return () => {
    cancelled = true;
    if (timeoutId !== null) clearTimeout(timeoutId);
    if (rafId) cancelAnimationFrame(rafId);
  };
}

export const BorderGlow: React.FC<BorderGlowProps> = ({
  children,
  className = '',
  edgeSensitivity = 30,
  glowColor = '40 80 80',
  backgroundColor = '#120F17',
  borderRadius = 28,
  glowRadius = 40,
  glowIntensity = 1.0,
  coneSpread = 25,
  animated = false,
  colors = ['#c084fc', '#f472b6', '#38bdf8'],
  fillOpacity = 0.5,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const getCenterOfElement = useCallback((el: HTMLElement): [number, number] => {
    const { width, height } = el.getBoundingClientRect();
    return [width / 2, height / 2];
  }, []);

  const getEdgeProximity = useCallback(
    (el: HTMLElement, x: number, y: number): number => {
      const [cx, cy] = getCenterOfElement(el);
      const dx = x - cx;
      const dy = y - cy;
      let kx = Infinity;
      let ky = Infinity;
      if (dx !== 0) kx = cx / Math.abs(dx);
      if (dy !== 0) ky = cy / Math.abs(dy);
      return Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);
    },
    [getCenterOfElement]
  );

  const getCursorAngle = useCallback(
    (el: HTMLElement, x: number, y: number): number => {
      const [cx, cy] = getCenterOfElement(el);
      const dx = x - cx;
      const dy = y - cy;
      if (dx === 0 && dy === 0) return 0;
      const radians = Math.atan2(dy, dx);
      let degrees = radians * (180 / Math.PI) + 90;
      if (degrees < 0) degrees += 360;
      return degrees;
    },
    [getCenterOfElement]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const edge = getEdgeProximity(card, x, y);
      const angle = getCursorAngle(card, x, y);

      card.style.setProperty('--edge-proximity', `${(edge * 100).toFixed(3)}`);
      card.style.setProperty('--cursor-angle', `${angle.toFixed(3)}deg`);
    },
    [getEdgeProximity, getCursorAngle]
  );

  useEffect(() => {
    if (!animated || !cardRef.current) return;
    const card = cardRef.current;
    const angleStart = 110;
    const angleEnd = 465;

    card.classList.add('sweep-active');
    card.style.setProperty('--cursor-angle', `${angleStart}deg`);

    const cleanups: Array<() => void> = [];

    cleanups.push(
      animateValue({
        ease: easeOutCubic,
        delay: 300,
        duration: 1400,
        start: 0,
        end: 100,
        onUpdate: (v) => card.style.setProperty('--edge-proximity', `${v}`),
      })
    );

    cleanups.push(
      animateValue({
        ease: easeInCubic,
        delay: 300,
        duration: 1400,
        start: 0,
        end: 50,
        onUpdate: (v) => {
          const a = ((angleEnd - angleStart) * (v / 100)) + angleStart;
          card.style.setProperty('--cursor-angle', `${a}deg`);
        },
      })
    );

    cleanups.push(
      animateValue({
        ease: easeOutCubic,
        delay: 1700,
        duration: 2100,
        start: 50,
        end: 100,
        onUpdate: (v) => {
          const a = ((angleEnd - angleStart) * (v / 100)) + angleStart;
          card.style.setProperty('--cursor-angle', `${a}deg`);
        },
      })
    );

    cleanups.push(
      animateValue({
        ease: easeInCubic,
        delay: 2500,
        duration: 1400,
        start: 100,
        end: 0,
        onUpdate: (v) => card.style.setProperty('--edge-proximity', `${v}`),
        onEnd: () => card.classList.remove('sweep-active'),
      })
    );

    return () => {
      cleanups.forEach((fn) => fn());
      card.classList.remove('sweep-active');
    };
  }, [animated]);

  const glowVars = useMemo(() => buildGlowVars(glowColor, glowIntensity), [glowColor, glowIntensity]);
  const gradientVars = useMemo(() => buildGradientVars(colors), [colors]);
  const lightClass = useMemo(() => (isLightColor(backgroundColor) ? 'border-glow-card--light' : ''), [backgroundColor]);

  const cardStyle = useMemo(
    () =>
      ({
        '--card-bg': backgroundColor,
        '--edge-sensitivity': edgeSensitivity,
        '--border-radius': `${borderRadius}px`,
        '--glow-padding': `${glowRadius}px`,
        '--cone-spread': coneSpread,
        '--fill-opacity': fillOpacity,
        ...glowVars,
        ...gradientVars,
      }) as React.CSSProperties,
    [
      backgroundColor,
      edgeSensitivity,
      borderRadius,
      glowRadius,
      coneSpread,
      fillOpacity,
      glowVars,
      gradientVars,
    ]
  );

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={`border-glow-card ${lightClass} ${className}`.trim()}
      style={cardStyle}
    >
      <span className="edge-light" aria-hidden="true" />
      <div className="border-glow-inner">{children}</div>
    </div>
  );
};

export default BorderGlow;
