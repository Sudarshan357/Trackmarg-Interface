import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import type { HTMLMotionProps, UseScrollOptions } from 'framer-motion';

export interface BlurRevealProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  /** Delay before the reveal starts, in seconds. */
  delay?: number;
  /** Animation duration in seconds (default: 0.6). */
  duration?: number;
  /** Vertical entrance offset in pixels (default: 20). */
  y?: number;
  /** Starting Gaussian blur radius in pixels (default: 8). */
  blur?: number;
}

/**
 * Scroll-triggered blur + fade + slide reveal wrapper.
 * Theme-agnostic: inherits Day/Night colors and surfaces from its children.
 */
export function BlurReveal({
  children,
  delay = 0,
  duration = 0.6,
  y = 20,
  blur = 8,
  viewport,
  transition,
  ...rest
}: BlurRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        shouldReduceMotion
          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
          : { opacity: 0, y, filter: `blur(${blur}px)` }
      }
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.25, ...viewport }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : {
              duration,
              delay,
              ease: [0.22, 1, 0.36, 1],
              ...transition,
            }
      }
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export interface FloatingBadgeProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode;
  /** Peak vertical float distance in pixels (default: 5, animating -5px to +5px). */
  amplitude?: number;
  /** Full oscillation cycle duration in seconds (default: 4). */
  duration?: number;
  /** Optional initial animation delay in seconds. */
  delay?: number;
}

/**
 * Gentle infinite vertical floating wrapper for status pills and callout chips.
 * Theme-agnostic: preserves Day/Night pill styling supplied by children.
 */
export function FloatingBadge({
  children,
  amplitude = 5,
  duration = 4,
  delay = 0,
  style,
  transition,
  ...rest
}: FloatingBadgeProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { y: 0 } : { y: -amplitude }}
      animate={
        shouldReduceMotion
          ? { y: 0 }
          : { y: [-amplitude, amplitude, -amplitude] }
      }
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : {
              duration,
              delay,
              ease: 'easeInOut',
              repeat: Infinity,
              ...transition,
            }
      }
      style={{ display: 'inline-block', ...style }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export interface ScrollTiltStageProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** 3D perspective depth in pixels on the stage container (default: 1200). */
  perspective?: number;
  /** Starting X-axis tilt in degrees before entering the center viewport (default: 12). */
  initialRotateX?: number;
  /** Starting scale before flattening (default: 0.94). */
  initialScale?: number;
  /** Scroll offset range controlling when tilt flattens (default: ['start end', 'center center']). */
  offset?: UseScrollOptions['offset'];
}

/**
 * Scroll-driven 3D stage that starts tilted (`rotateX: 12deg, scale: 0.94`) and
 * smoothly flattens (`rotateX: 0deg, scale: 1`) as the user scrolls it into view.
 * Theme-agnostic: adds zero background or surface colors so Day/Night cards render cleanly.
 */
export function ScrollTiltStage({
  children,
  className,
  style,
  perspective = 1200,
  initialRotateX = 12,
  initialScale = 0.94,
  offset = ['start end', 'center center'],
}: ScrollTiltStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset,
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [initialRotateX, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [initialScale, 1]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: 'relative',
        perspective: `${perspective}px`,
        ...style,
      }}
    >
      <motion.div
        style={{
          rotateX: shouldReduceMotion ? 0 : rotateX,
          scale: shouldReduceMotion ? 1 : scale,
          transformOrigin: 'center bottom',
          willChange: 'transform',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export interface NumberTickerProps {
  /** Target numeric value to count up to. */
  value: number;
  /** Number of decimal places (default: 0). */
  decimals?: number;
  /** Minimum integer digits, zero-padded (e.g. 2 for `00` -> `64`). */
  padStart?: number;
  /** Optional suffix rendered immediately after the number (e.g. `+` or `%`). */
  suffix?: string;
  /** Format integer grouping with commas (e.g. `2,500`). */
  useGrouping?: boolean;
  /** Animate immediately on mount instead of waiting for scroll whileInView. */
  triggerOnMount?: boolean;
  /** Count-up duration in seconds (default: 1.3). */
  duration?: number;
  className?: string;
  style?: CSSProperties;
}

function formatTickerValue(
  raw: number,
  decimals: number,
  padStart: number,
  useGrouping: boolean,
  suffix: string,
): string {
  const val = decimals === 0 ? Math.round(raw) : raw;
  let str = useGrouping
    ? val.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : val.toFixed(decimals);
  if (padStart > 0 && decimals === 0 && !useGrouping) {
    str = str.padStart(padStart, '0');
  }
  return `${str}${suffix}`;
}

/**
 * Telemetry/metric counter that smoothly animates from 0 to `value`,
 * either immediately on mount (`triggerOnMount`) or when scrolled into view.
 */
export function NumberTicker({
  value,
  decimals = 0,
  padStart = 0,
  suffix = '',
  useGrouping = false,
  triggerOnMount = false,
  duration = 1.3,
  className,
  style,
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const shouldReduceMotion = useReducedMotion();
  const shouldRun = triggerOnMount || inView;

  const [display, setDisplay] = useState<string>(() =>
    formatTickerValue(shouldReduceMotion ? value : 0, decimals, padStart, useGrouping, suffix),
  );

  useEffect(() => {
    if (!shouldRun) return;
    if (shouldReduceMotion) {
      setDisplay(formatTickerValue(value, decimals, padStart, useGrouping, suffix));
      return;
    }

    const controls = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplay(formatTickerValue(latest, decimals, padStart, useGrouping, suffix));
      },
    });

    return () => controls.stop();
  }, [decimals, duration, padStart, shouldReduceMotion, shouldRun, suffix, useGrouping, value]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: 'tabular-nums', ...style }}>
      {display}
    </span>
  );
}
