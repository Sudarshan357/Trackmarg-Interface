import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { Check, Expand } from 'lucide-react';
import ScreenshotImage from './ScreenshotImage';
import { SERVICE_ITEMS } from './showcaseData';
import type { ServiceShowcaseItem } from './showcaseData';

interface SpotlightCarouselSectionProps {
  onSelectIndex: (index: number) => void;
}

interface SpotlightCardProps {
  item: ServiceShowcaseItem;
  index: number;
  total: number;
  cardWidth: number;
  screenshotHeight: string;
  isActive: boolean;
  shouldReduceMotion: boolean;
  scrollYProgress: MotionValue<number>;
  onSelect: () => void;
}

function SpotlightCard({
  item,
  index,
  total,
  cardWidth,
  screenshotHeight,
  isActive,
  shouldReduceMotion,
  scrollYProgress,
  onSelect,
}: SpotlightCardProps) {
  const Icon = item.icon;
  const centerProgress = total > 1 ? index / (total - 1) : 0;
  const stepDelta = total > 1 ? 1 / (total - 1) : 1;

  const scale = useTransform(scrollYProgress, (p) => {
    if (shouldReduceMotion || total <= 1) return 1;
    const blend = Math.max(0, Math.min(1, 1 - Math.abs(p - centerProgress) / stepDelta));
    return 0.82 + 0.23 * blend;
  });
  const opacity = useTransform(scrollYProgress, (p) => {
    if (total <= 1) return 1;
    const blend = Math.max(0, Math.min(1, 1 - Math.abs(p - centerProgress) / stepDelta));
    return 0.4 + 0.6 * blend;
  });
  const rotateY = useTransform(scrollYProgress, (p) => {
    if (shouldReduceMotion || total <= 1) return 0;
    const signed = Math.max(-1, Math.min(1, (p - centerProgress) / stepDelta));
    return -12 * signed;
  });

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label={`Zoom ${item.screenshotLabel}`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      style={{
        width: cardWidth,
        maxWidth: 768,
        flexShrink: 0,
        scale,
        opacity,
        rotateY,
        transformPerspective: 1200,
        transformOrigin: 'center center',
        borderRadius: 18,
        background: '#161a23',
        border: isActive
          ? '1.5px solid rgba(47, 99, 255, 0.72)'
          : '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: isActive
          ? '0 28px 70px rgba(0, 0, 0, 0.68), 0 0 0 1px rgba(47, 99, 255, 0.25)'
          : '0 14px 36px rgba(0, 0, 0, 0.45)',
        padding: cardWidth >= 520 ? '18px 20px' : '14px',
        cursor: 'zoom-in',
        outline: 'none',
        userSelect: 'none',
      }}
    >
      {/* Top Bar: Module Code + Title + Click to Zoom */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(47, 99, 255, 0.18)',
              border: '1px solid rgba(47, 99, 255, 0.45)',
              color: '#9fb2ff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: 10,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#7fa1ff',
                marginBottom: 2,
              }}
            >
              Module {item.code} // {item.shortLabel}
            </div>
            <h3
              style={{
                margin: 0,
                fontFamily: "'Anton', Impact, sans-serif",
                fontSize: cardWidth >= 520 ? 25 : 20,
                fontWeight: 400,
                letterSpacing: '0.02em',
                lineHeight: 1.04,
                textTransform: 'uppercase',
                color: '#ffffff',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {item.titleLines.join(' ')}
            </h3>
          </div>
        </div>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 10px',
            borderRadius: 999,
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            color: '#e2e8f0',
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            fontSize: 10,
            fontWeight: 500,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            flexShrink: 0,
          }}
        >
          <Expand size={12} />
          {cardWidth >= 460 ? 'Zoom' : ''}
        </span>
      </div>

      {/* Real App Visual */}
      <div
        style={{
          width: '100%',
          height: screenshotHeight,
          borderRadius: 12,
          overflow: 'hidden',
          background: '#0b0e11',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          marginBottom: 14,
        }}
      >
        <ScreenshotImage
          src={item.screenshot}
          alt={item.screenshotLabel}
          label={item.screenshotLabel}
          icon={item.icon}
          phoneBezel={Boolean(item.isPhoneFrame)}
          compact={cardWidth < 460}
        />
      </div>

      {/* 3 Crisp Visual Highlight Pills */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        {item.highlights.map((highlight) => (
          <span
            key={highlight}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: cardWidth >= 520 ? '6px 12px' : '5px 9px',
              borderRadius: 999,
              background: 'rgba(47, 99, 255, 0.14)',
              border: '1px solid rgba(111, 146, 255, 0.32)',
              color: '#dbe7ff',
              fontFamily: "'Archivo', system-ui, sans-serif",
              fontSize: cardWidth >= 520 ? 12.5 : 11,
              fontWeight: 600,
              letterSpacing: '0.01em',
              whiteSpace: 'nowrap',
            }}
          >
            <Check size={12} color="#60a5fa" strokeWidth={2.5} />
            {highlight}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

/**
 * Sticky 420vh Horizontal Scroll-Zoom Spotlight showcasing TrackMarg's 6 core modules
 * with dynamic center scale (1.05x), side card 3D depth (0.82x, ±12deg rotateY),
 * concise highlight pills, and click-to-zoom lightbox support.
 */
export default function SpotlightCarouselSection({
  onSelectIndex,
}: SpotlightCarouselSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? document.documentElement.clientWidth : 1440
  );
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const updateSize = () => {
      setViewportWidth(document.documentElement.clientWidth);
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    return scrollYProgress.on('change', (latest) => {
      const next = Math.min(
        SERVICE_ITEMS.length - 1,
        Math.max(0, Math.round(latest * (SERVICE_ITEMS.length - 1)))
      );
      setActiveIndex(next);
    });
  }, [scrollYProgress]);

  const isDesktop = viewportWidth >= 900;
  const cardWidth = Math.min(
    768,
    Math.max(296, viewportWidth - (isDesktop ? 220 : 48))
  );
  const cardGap = isDesktop ? 56 : 24;
  const totalDistance = (SERVICE_ITEMS.length - 1) * (cardWidth + cardGap);
  const x = useTransform(scrollYProgress, (p) => -p * totalDistance);
  const screenshotHeight = isDesktop
    ? 'clamp(235px, 43vh, 390px)'
    : 'clamp(195px, 32vh, 270px)';

  const jumpToModule = (idx: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const containerTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetScrollY =
      containerTop + (idx / (SERVICE_ITEMS.length - 1)) * scrollable;
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  };

  return (
    <section
      id="services"
      ref={containerRef}
      style={{
        position: 'relative',
        height: '420vh',
        background: '#111111',
        color: '#ffffff',
        zIndex: 4,
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: isDesktop ? '28px 0 26px' : '20px 0 20px',
          background:
            'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(47, 99, 255, 0.14), transparent 65%), #111111',
        }}
      >
        {/* Top Heading + Active Counter */}
        <div
          style={{
            width: '100%',
            maxWidth: 1280,
            margin: '0 auto',
            padding: isDesktop ? '0 40px' : '0 20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: isDesktop ? 12 : 10.5,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#7fa1ff',
                marginBottom: 6,
              }}
            >
              PLATFORM SPOTLIGHT // SCROLL TO INSPECT MODULES
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: "'Anton', Impact, sans-serif",
                fontSize: isDesktop ? 'clamp(34px, 3.8vw, 52px)' : 'clamp(26px, 7vw, 34px)',
                fontWeight: 400,
                lineHeight: 0.96,
                letterSpacing: '0.01em',
                textTransform: 'uppercase',
                color: '#ffffff',
              }}
            >
              EVERYTHING YOUR FLEET NEEDS.{' '}
              <span style={{ color: '#2f63ff' }}>UNDER ONE ROOF.</span>
            </h2>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '7px 12px',
              borderRadius: 999,
              border: '1px solid rgba(255, 255, 255, 0.16)',
              background: 'rgba(255, 255, 255, 0.05)',
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: 11,
              color: '#dbe7ff',
            }}
          >
            <span>0{activeIndex + 1} / 0{SERVICE_ITEMS.length}</span>
            <span style={{ opacity: 0.4 }}>•</span>
            <span style={{ color: '#9fb2ff' }}>CLICK CARD TO ZOOM</span>
          </div>
        </div>

        {/* Center Sticky Horizontal 3D Track */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            overflow: 'visible',
          }}
        >
          <motion.div
            style={{
              position: 'relative',
              left: '50%',
              marginLeft: -cardWidth / 2,
              display: 'flex',
              alignItems: 'center',
              gap: cardGap,
              x,
              willChange: 'transform',
            }}
          >
            {SERVICE_ITEMS.map((item, idx) => (
              <SpotlightCard
                key={item.id}
                item={item}
                index={idx}
                total={SERVICE_ITEMS.length}
                cardWidth={cardWidth}
                screenshotHeight={screenshotHeight}
                isActive={idx === activeIndex}
                shouldReduceMotion={shouldReduceMotion}
                scrollYProgress={scrollYProgress}
                onSelect={() => onSelectIndex(idx)}
              />
            ))}
          </motion.div>
        </div>

        {/* Bottom Module Stepper */}
        <div
          style={{
            width: '100%',
            maxWidth: 1280,
            margin: '0 auto',
            padding: isDesktop ? '0 40px' : '0 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          {SERVICE_ITEMS.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpToModule(idx)}
                style={{
                  border: active
                    ? '1px solid #2f63ff'
                    : '1px solid rgba(255, 255, 255, 0.16)',
                  background: active
                    ? 'rgba(47, 99, 255, 0.25)'
                    : 'rgba(255, 255, 255, 0.04)',
                  color: active ? '#ffffff' : 'rgba(255, 255, 255, 0.65)',
                  borderRadius: 999,
                  padding: isDesktop ? '6px 14px' : '5px 10px',
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: isDesktop ? 11 : 10,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {item.code} {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
