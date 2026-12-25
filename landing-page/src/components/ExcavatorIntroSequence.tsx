import { publicUrl } from '../utils/publicUrl';
import { TrackMargMark } from './brand/TrackMargLogo';
import { useCallback, useEffect, useRef, useState } from 'react';

export const INTRO_SEEN_KEY = 'tm_intro_seen_v2';

export function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) !== '1';
  } catch {
    return false;
  }
}

interface ExcavatorIntroSequenceProps {
  targetLogoRef: React.RefObject<HTMLElement | null>;
  onRevealHero: () => void;
  onComplete: () => void;
}

const LETTERS = ['T', 'R', 'A', 'C', 'K', 'M', 'A', 'R', 'G'];

export default function ExcavatorIntroSequence({
  targetLogoRef,
  onRevealHero,
  onComplete,
}: ExcavatorIntroSequenceProps) {
  const [emblemLanded, setEmblemLanded] = useState(false);
  const [stampedCount, setStampedCount] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [showSub, setShowSub] = useState(false);
  const [docking, setDocking] = useState(false);
  const [handoff, setHandoff] = useState(false);
  const [flyTransform, setFlyTransform] = useState<string>('');
  const [done, setDone] = useState(false);

  const flyGroupRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(true);
  const finishedRef = useRef(false);
  const onRevealHeroRef = useRef(onRevealHero);
  const onCompleteRef = useRef(onComplete);
  onRevealHeroRef.current = onRevealHero;
  onCompleteRef.current = onComplete;

  const finishImmediately = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    activeRef.current = false;
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      /* ignore */
    }
    document.body.style.overflow = '';
    setDone(true);
    onRevealHeroRef.current();
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    finishedRef.current = false;
    activeRef.current = true;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishImmediately();
      return;
    }

    const timers: number[] = [];
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // 1. Slam excavator emblem + shockwave ring
    timers.push(
      window.setTimeout(() => {
        setEmblemLanded(true);
        setShaking(true);
        timers.push(window.setTimeout(() => setShaking(false), 240));
      }, 220),
    );

    // 2. Stamp each letter T-R-A-C-K-M-A-R-G one by one
    const startMs = 520;
    const stepMs = 95;
    LETTERS.forEach((_, idx) => {
      timers.push(
        window.setTimeout(() => {
          setStampedCount(idx + 1);
          if (idx === LETTERS.length - 1) {
            setShaking(true);
            timers.push(window.setTimeout(() => setShaking(false), 240));
          }
        }, startMs + idx * stepMs),
      );
    });

    const afterLetters = startMs + LETTERS.length * stepMs;

    // 3. Reveal subtitle
    timers.push(window.setTimeout(() => setShowSub(true), afterLetters + 80));

    // 4. Fly logo directly into exact top-left navbar slot
    timers.push(
      window.setTimeout(() => {
        const fromEl = flyGroupRef.current;
        const toEl = targetLogoRef.current;
        if (fromEl && toEl) {
          const fromRect = fromEl.getBoundingClientRect();
          const toRect = toEl.getBoundingClientRect();
          const scale = Math.min(toRect.width / fromRect.width, toRect.height / fromRect.height);
          const dx = toRect.left - fromRect.left;
          const dy = toRect.top - fromRect.top + (toRect.height - fromRect.height * scale) / 2;
          setFlyTransform(`translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`);
        }
        setDocking(true);

        // Reveal landing hero with blur-to-sharp entrance mid-flight
        timers.push(
          window.setTimeout(() => {
            document.body.style.overflow = prevOverflow;
            onRevealHeroRef.current();
          }, 260),
        );

        // Seamless handoff to permanent navbar logo
        timers.push(
          window.setTimeout(() => {
            setHandoff(true);
          }, 760),
        );

        // Fully unmount overlay cleanly
        timers.push(
          window.setTimeout(() => {
            finishImmediately();
          }, 920),
        );
      }, afterLetters + 520),
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      document.body.style.overflow = prevOverflow;
    };
  }, [finishImmediately, targetLogoRef]);

  // Subtle floating dust motes during intro
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const motes = Array.from({ length: 36 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.5 + 0.5,
      vx: (Math.random() - 0.3) * 0.00022,
      vy: (Math.random() - 0.5) * 0.00014,
      a: Math.random() * 0.4 + 0.12,
    }));

    const tick = () => {
      if (!activeRef.current) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x = (m.x + m.vx + 1) % 1;
        m.y = (m.y + m.vy + 1) % 1;
        ctx.fillStyle = `rgba(245, 198, 120, ${m.a})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  if (done) return null;

  return (
    <div className="tm-intro-overlay" role="presentation">
      <div className={`tm-intro-backdrop ${docking ? 'fade-out' : ''}`}>
        <div className="tm-intro-bg-wrap">
          <img src={publicUrl('/images/landing/excavator-site.jpg')} alt="" aria-hidden="true" />
        </div>
        <div className="tm-intro-vignette" />
        <div className="tm-intro-sweep" />
        <canvas className="tm-intro-dust" ref={canvasRef} />
        <div className={`tm-intro-reticle ${docking ? 'hide' : ''}`} />
      </div>

      <div className={`tm-intro-stage-center ${shaking ? 'shake' : ''}`}>
        <div
          ref={flyGroupRef}
          className={`tm-intro-fly-group ${docking ? 'docking' : ''} ${handoff ? 'handoff' : ''}`}
          style={flyTransform ? { transform: flyTransform } : undefined}
        >
          <div className="tm-intro-emblem-wrap">
            <div className={`tm-shock-ring ${emblemLanded ? 'fire' : ''}`} />
            <TrackMargMark
              className={`tm-intro-emblem ${emblemLanded ? 'land' : ''}`}
              size={64}
            />
          </div>

          <div className="tm-boom-word" aria-label="TrackMarg">
            {LETTERS.map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                className={`tm-boom-char ${idx >= 5 ? 'accent' : ''} ${idx < stampedCount ? 'stamp' : ''}`}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>

        <div className={`tm-intro-meta ${docking ? 'fade' : ''}`}>
          <div className="tm-intro-rule">
            <div
              className="tm-intro-rule-fill"
              style={{ width: `${((stampedCount / LETTERS.length) * 100).toFixed(1)}%` }}
            />
          </div>
          <div className={`tm-intro-sub ${showSub ? 'show' : ''}`}>
            Transport &amp; Excavator Command
          </div>
        </div>
      </div>

      <button
        type="button"
        className={`tm-intro-skip ${docking ? 'hide' : ''}`}
        onClick={finishImmediately}
      >
        Skip Intro
      </button>
    </div>
  );
}
