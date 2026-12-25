import { useEffect, useRef, useState } from 'react';
import {
  buildTriadShapes,
  DESKTOP_TRIAD_GEOMETRY,
  easeInOutSine,
  lerp,
  TRIAD_CYCLE_MS,
} from './triadShowcase';

export function HeaderTriadConstellation({
  className = 'w-[56px] h-[36px]',
  paused = false,
}: {
  className?: string;
  paused?: boolean;
} = {}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const orb1Ref = useRef<SVGCircleElement>(null);
  const orb3Ref = useRef<SVGCircleElement>(null);
  const orb5Ref = useRef<SVGCircleElement>(null);
  const contourRef = useRef<SVGPathElement>(null);
  const [inView, setInView] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  );

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          setInView(entries[0]?.isIntersecting ?? false);
        },
        { threshold: 0 },
      );
      observer.observe(svg);
    }

    const handleVisibilityChange = () => {
      setPageVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const shapes = buildTriadShapes(DESKTOP_TRIAD_GEOMETRY);
    if (shapes.length === 0) return undefined;
    if (paused || !inView || !pageVisible) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    let startTime: number | null = null;
    let rafId = 0;

    const render = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const stepIndex = Math.floor(elapsed / TRIAD_CYCLE_MS) % shapes.length;
      const stepTime = elapsed % TRIAD_CYCLE_MS;
      const from = shapes[stepIndex];
      const to = shapes[(stepIndex + 1) % shapes.length];
      const th = easeInOutSine(stepTime / TRIAD_CYCLE_MS);

      const rx1 = lerp(from.p1[0], to.p1[0], th);
      const ry1 = lerp(from.p1[1], to.p1[1], th);
      const rx3 = lerp(from.p3[0], to.p3[0], th);
      const ry3 = lerp(from.p3[1], to.p3[1], th);
      const rx5 = lerp(from.p5[0], to.p5[0], th);
      const ry5 = lerp(from.p5[1], to.p5[1], th);

      const cx = (rx1 + rx3 + rx5) / 3;
      const cy = (ry1 + ry3 + ry5) / 3;
      const mapX = (x: number) => (28 + (x - cx) * 0.13).toFixed(2);
      const mapY = (y: number) => (18 + (y - cy) * 0.55).toFixed(2);
      const hx1 = mapX(rx1);
      const hy1 = mapY(ry1);
      const hx3 = mapX(rx3);
      const hy3 = mapY(ry3);
      const hx5 = mapX(rx5);
      const hy5 = mapY(ry5);

      orb1Ref.current?.setAttribute('cx', hx1);
      orb1Ref.current?.setAttribute('cy', hy1);
      orb3Ref.current?.setAttribute('cx', hx3);
      orb3Ref.current?.setAttribute('cy', hy3);
      orb5Ref.current?.setAttribute('cx', hx5);
      orb5Ref.current?.setAttribute('cy', hy5);
      contourRef.current?.setAttribute('d', `M${hx3} ${hy3} L${hx5} ${hy5} L${hx1} ${hy1} Z`);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [inView, pageVisible, paused]);

  return (
    <svg
      ref={svgRef}
      className={`${className} overflow-visible`}
      viewBox="0 0 56 36"
      fill="none"
      aria-hidden="true"
    >
      <path
        ref={contourRef}
        d="M35 29 L21 18 L28 7 Z"
        fill="#E4F2F5"
        fillOpacity="0.45"
        stroke="#315E46"
        strokeOpacity="0.48"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <circle
        ref={orb3Ref}
        cx="35"
        cy="29"
        r="3.4"
        fill="#2B6878"
        stroke="#FFFFFF"
        strokeWidth="1"
      />
      <circle
        ref={orb5Ref}
        cx="21"
        cy="18"
        r="3.4"
        fill="#E5B65D"
        stroke="#192720"
        strokeWidth="0.9"
      />
      <circle
        ref={orb1Ref}
        cx="28"
        cy="7"
        r="3.8"
        fill="#A84B24"
        stroke="#FFFFFF"
        strokeWidth="1"
      />
    </svg>
  );
}
