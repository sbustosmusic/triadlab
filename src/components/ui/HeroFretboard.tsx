import { useEffect, useMemo, useRef } from 'react';
import {
  buildTriadShapes,
  DESKTOP_TRIAD_GEOMETRY,
  easeInOutCubic,
  MOBILE_TRIAD_GEOMETRY,
  TRIAD_CYCLE_MS,
  TRIAD_HOLD_MS,
  TRIAD_MORPH_MS,
  type TriadGeometry,
} from './triadShowcase';

type HeroVariant = 'desktop' | 'mobile';

interface HeroOrb {
  x: number;
  y: number;
  radius: number;
  fontSize: number;
  fontWeight: number;
  textY: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  textFill: string;
}

interface HeroLayout {
  geometry: TriadGeometry;
  viewBox: string;
  svgClass: string;
  surface: { x: number; y: number; width: number; height: number; rx: number };
  nut: { x: number; y: number; width: number; height: number; rx: number };
  fretStrokeWidth: number;
  fretLines: readonly number[];
  inlays: readonly { cx: number; cy: number; r: number }[];
  strings: readonly { y: number; width: number }[];
  contour: string;
  orbs: { p1: HeroOrb; p3: HeroOrb; p5: HeroOrb };
}

const ORB_STYLES = {
  p3: {
    fill: '#2B6878',
    stroke: '#FFFFFF',
    strokeWidth: 1.5,
    textFill: '#FFFFFF',
  },
  p5: {
    fill: '#E5B65D',
    stroke: '#192720',
    strokeWidth: 1.2,
    textFill: '#192720',
  },
} as const;

const HERO_LAYOUTS: Record<HeroVariant, HeroLayout> = {
  desktop: {
    geometry: DESKTOP_TRIAD_GEOMETRY,
    viewBox: '0 0 640 156',
    svgClass: 'w-full h-auto block drop-shadow-[0_10px_24px_rgba(43,104,120,0.12)]',
    surface: { x: 8, y: 12, width: 636, height: 132, rx: 10 },
    nut: { x: 22, y: 12, width: 6, height: 132, rx: 1.5 },
    fretStrokeWidth: 1.5,
    fretLines: [90, 154, 216, 276, 334, 390, 444, 496, 546, 594],
    inlays: [
      { cx: 185, cy: 78, r: 5.5 },
      { cx: 305, cy: 78, r: 5.5 },
      { cx: 417, cy: 78, r: 5.5 },
      { cx: 521, cy: 78, r: 5.5 },
    ],
    strings: [
      { y: 28, width: 0.9 },
      { y: 48, width: 1.1 },
      { y: 68, width: 1.35 },
      { y: 88, width: 1.6 },
      { y: 108, width: 1.9 },
      { y: 128, width: 2.2 },
    ],
    contour: 'M417 88 L305 68 L362 48 Z',
    orbs: {
      p3: { x: 417, y: 88, radius: 11, fontSize: 11, fontWeight: 600, textY: 4, ...ORB_STYLES.p3 },
      p5: { x: 305, y: 68, radius: 11, fontSize: 11, fontWeight: 600, textY: 4, ...ORB_STYLES.p5 },
      p1: {
        x: 362,
        y: 48,
        radius: 12,
        fontSize: 11.5,
        fontWeight: 700,
        textY: 4.5,
        fill: 'url(#invRootOrb-desktop)',
        stroke: '#FFFFFF',
        strokeWidth: 1.5,
        textFill: '#FFFFFF',
      },
    },
  },
  mobile: {
    geometry: MOBILE_TRIAD_GEOMETRY,
    viewBox: '0 0 540 132',
    svgClass: 'w-full h-auto block drop-shadow-[0_8px_18px_rgba(43,104,120,0.12)]',
    surface: { x: 6, y: 10, width: 538, height: 112, rx: 9 },
    nut: { x: 18, y: 10, width: 5, height: 112, rx: 1.5 },
    fretStrokeWidth: 1.4,
    fretLines: [78, 136, 192, 246, 298, 348, 396, 442, 486],
    inlays: [
      { cx: 164, cy: 66, r: 4.5 },
      { cx: 272, cy: 66, r: 4.5 },
      { cx: 372, cy: 66, r: 4.5 },
      { cx: 464, cy: 66, r: 4.5 },
    ],
    strings: [
      { y: 24, width: 0.9 },
      { y: 41, width: 1.1 },
      { y: 58, width: 1.3 },
      { y: 75, width: 1.5 },
      { y: 92, width: 1.8 },
      { y: 109, width: 2.1 },
    ],
    contour: 'M372 75 L272 58 L323 41 Z',
    orbs: {
      p3: { x: 372, y: 75, radius: 10.5, fontSize: 10.5, fontWeight: 600, textY: 4, ...ORB_STYLES.p3 },
      p5: { x: 272, y: 58, radius: 10.5, fontSize: 10.5, fontWeight: 600, textY: 4, ...ORB_STYLES.p5 },
      p1: {
        x: 323,
        y: 41,
        radius: 11.5,
        fontSize: 11,
        fontWeight: 700,
        textY: 4,
        fill: 'url(#invRootOrb-mobile)',
        stroke: '#FFFFFF',
        strokeWidth: 1.5,
        textFill: '#FFFFFF',
      },
    },
  },
};

export function HeroFretboard({ variant }: { variant: HeroVariant }) {
  const layout = HERO_LAYOUTS[variant];
  const shapes = useMemo(() => buildTriadShapes(layout.geometry), [layout.geometry]);
  const orb1Ref = useRef<SVGGElement>(null);
  const orb3Ref = useRef<SVGGElement>(null);
  const orb5Ref = useRef<SVGGElement>(null);
  const contourRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (shapes.length === 0) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const label3 = orb3Ref.current?.querySelector<SVGTextElement>('text') ?? null;
    const label5 = orb5Ref.current?.querySelector<SVGTextElement>('text') ?? null;
    let lastStep: string | null = null;
    let startTime: number | null = null;
    let rafId = 0;

    const render = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const stepIndex = Math.floor(elapsed / TRIAD_CYCLE_MS) % shapes.length;
      const stepTime = elapsed % TRIAD_CYCLE_MS;
      const from = shapes[stepIndex];
      const to = shapes[(stepIndex + 1) % shapes.length];
      const t =
        stepTime <= TRIAD_HOLD_MS
          ? 0
          : easeInOutCubic((stepTime - TRIAD_HOLD_MS) / TRIAD_MORPH_MS);

      const activeShape = t > 0.5 ? to : from;
      const activeKey = `${stepIndex}-${t > 0.5 ? 1 : 0}`;
      if (activeKey !== lastStep) {
        lastStep = activeKey;
        if (label3) label3.textContent = activeShape.labels[1];
        if (label5) label5.textContent = activeShape.labels[2];
      }

      const x1 = lerpValue(from.p1[0], to.p1[0], t);
      const y1 = lerpValue(from.p1[1], to.p1[1], t);
      const x3 = lerpValue(from.p3[0], to.p3[0], t);
      const y3 = lerpValue(from.p3[1], to.p3[1], t);
      const x5 = lerpValue(from.p5[0], to.p5[0], t);
      const y5 = lerpValue(from.p5[1], to.p5[1], t);

      orb1Ref.current?.setAttribute('transform', `translate(${x1.toFixed(2)}, ${y1.toFixed(2)})`);
      orb3Ref.current?.setAttribute('transform', `translate(${x3.toFixed(2)}, ${y3.toFixed(2)})`);
      orb5Ref.current?.setAttribute('transform', `translate(${x5.toFixed(2)}, ${y5.toFixed(2)})`);
      contourRef.current?.setAttribute(
        'd',
        `M${x3.toFixed(2)} ${y3.toFixed(2)} L${x5.toFixed(2)} ${y5.toFixed(2)} L${x1.toFixed(2)} ${y1.toFixed(2)} Z`,
      );

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [shapes]);

  const { surface, nut, orbs } = layout;
  const fretLineTop = surface.y + 1;
  const fretLineBottom = surface.y + surface.height - 1;
  const stringX1 = surface.x;
  const stringX2 = surface.x + surface.width;

  return (
    <svg className={layout.svgClass} viewBox={layout.viewBox} fill="none" aria-hidden="true">
      <defs>
        <linearGradient
          id={`neckWoodGlass-${variant}`}
          x1="0"
          y1={surface.y}
          x2="0"
          y2={surface.y + surface.height}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="55%" stopColor="#FAFCF6" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#E4F2F5" stopOpacity="0.72" />
        </linearGradient>
        <radialGradient id={`invRootOrb-${variant}`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#E89A72" />
          <stop offset="45%" stopColor="#D77F54" />
          <stop offset="100%" stopColor="#A84B24" />
        </radialGradient>
      </defs>

      <rect
        x={surface.x}
        y={surface.y}
        width={surface.width}
        height={surface.height}
        rx={surface.rx}
        fill={`url(#neckWoodGlass-${variant})`}
        stroke="#315E46"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />

      <rect
        x={nut.x}
        y={nut.y}
        width={nut.width}
        height={nut.height}
        rx={nut.rx}
        fill="#192720"
        fillOpacity="0.88"
      />

      <g stroke="#7A9484" strokeOpacity="0.38" strokeWidth={layout.fretStrokeWidth}>
        {layout.fretLines.map((x) => (
          <line key={x} x1={x} y1={fretLineTop} x2={x} y2={fretLineBottom} />
        ))}
      </g>

      <g fill="#83B9C7" fillOpacity="0.40">
        {layout.inlays.map((inlay) => (
          <circle key={inlay.cx} cx={inlay.cx} cy={inlay.cy} r={inlay.r} />
        ))}
      </g>

      <g stroke="#43574B" strokeOpacity="0.44">
        {layout.strings.map((string) => (
          <line
            key={string.y}
            x1={stringX1}
            y1={string.y}
            x2={stringX2}
            y2={string.y}
            strokeWidth={string.width}
          />
        ))}
      </g>

      <path
        ref={contourRef}
        d={layout.contour}
        fill="#E4F2F5"
        fillOpacity="0.32"
        stroke="#315E46"
        strokeOpacity="0.22"
        strokeWidth="1.2"
        strokeDasharray="3 3"
        strokeLinejoin="round"
      />

      <g
        ref={orb3Ref}
        transform={`translate(${orbs.p3.x}, ${orbs.p3.y})`}
      >
        <circle
          r={orbs.p3.radius}
          fill={orbs.p3.fill}
          stroke={orbs.p3.stroke}
          strokeWidth={orbs.p3.strokeWidth}
        />
        <text
          x="0"
          y={orbs.p3.textY}
          textAnchor="middle"
          fill={orbs.p3.textFill}
          fontFamily="Spline Sans Mono, monospace"
          fontSize={orbs.p3.fontSize}
          fontWeight={orbs.p3.fontWeight}
        >
          3
        </text>
      </g>

      <g
        ref={orb5Ref}
        transform={`translate(${orbs.p5.x}, ${orbs.p5.y})`}
      >
        <circle
          r={orbs.p5.radius}
          fill={orbs.p5.fill}
          stroke={orbs.p5.stroke}
          strokeWidth={orbs.p5.strokeWidth}
        />
        <text
          x="0"
          y={orbs.p5.textY}
          textAnchor="middle"
          fill={orbs.p5.textFill}
          fontFamily="Spline Sans Mono, monospace"
          fontSize={orbs.p5.fontSize}
          fontWeight={orbs.p5.fontWeight}
        >
          5
        </text>
      </g>

      <g
        ref={orb1Ref}
        transform={`translate(${orbs.p1.x}, ${orbs.p1.y})`}
      >
        <circle
          r={orbs.p1.radius}
          fill={orbs.p1.fill}
          stroke={orbs.p1.stroke}
          strokeWidth={orbs.p1.strokeWidth}
        />
        <text
          x="0"
          y={orbs.p1.textY}
          textAnchor="middle"
          fill={orbs.p1.textFill}
          fontFamily="Spline Sans Mono, monospace"
          fontSize={orbs.p1.fontSize}
          fontWeight={orbs.p1.fontWeight}
        >
          1
        </text>
      </g>
    </svg>
  );
}

function lerpValue(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
