import { publicUrl } from '../../utils/publicUrl';
import { motion, useReducedMotion } from 'framer-motion';
import { Gauge } from 'lucide-react';
import { FloatingBadge, NumberTicker } from '../MotionPrimitives';

interface HeroCraneStageProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  visualRef: React.RefObject<HTMLDivElement | null>;
  lettersRef: React.RefObject<HTMLDivElement | null>;
  ready?: boolean;
}

/**
 * Restored Black Excavator/Crane & Tipper Truck Hero Stage:
 * - Pure white studio backdrop seamlessly hosting `/images/landing/excavator-truck-studio.jpg`
 * - Giant `#e9e9e9` display typography sliding behind the dark equipment via `mix-blend-mode: darken`
 * - Anchored onto a `#0e0f11` obsidian ground plinth with 3D perspective + scroll camera pullback
 * - Paired with the instant-mount `64 KM/H` ticker and floating live telemetry pills
 */
export default function HeroCraneStage({
  stageRef,
  visualRef,
  lettersRef,
  ready = true,
}: HeroCraneStageProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());

  return (
    <div className="tm-hero-crane" ref={stageRef}>
      {/* Upper White Studio Stage + 3D Crane/Truck Silhouette */}
      <div className="tm-crane-sky">
        <div className="tm-crane-speed">
          <Gauge size={13} color="#2f63ff" />
          <span>
            <NumberTicker
              key={ready ? 'spd-live' : 'spd-wait'}
              value={64}
              padStart={2}
              triggerOnMount={ready}
              duration={1.2}
            />{' '}
            KM/H
          </span>
        </div>

        <div className="tm-crane-viewport" ref={visualRef}>
          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 1, scale: 1, rotateY: 0, y: 0 }
                : { opacity: 0, scale: 1.09, rotateY: -6, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: '100%',
              height: '100%',
              transformPerspective: 1200,
              transformOrigin: '50% 80.5%',
            }}
          >
            <img
              src={publicUrl('/images/landing/excavator-truck-studio.jpg')}
              alt="Black hydraulic excavator loading a heavy black tipper truck"
              className="tm-crane-img"
            />
          </motion.div>
        </div>

        <div className="tm-crane-letters" ref={lettersRef} aria-hidden="true">
          TRACKMARG
        </div>
      </div>

      {/* Seamless #0e0f11 Ground Plinth + Floating Live Status Badges */}
      <div className="tm-crane-ground">
        <FloatingBadge delay={0} amplitude={3} duration={4} style={{ maxWidth: '100%' }}>
          <div className="tm-crane-chip">
            <span className="tm-pulse-dot" />
            <span>
              <strong>MH 12 AB 1234</strong> · Chakan → JNPT ·{' '}
              <span style={{ color: '#34d399' }}>In Transit</span>
            </span>
          </div>
        </FloatingBadge>

        <FloatingBadge delay={1.1} amplitude={3} duration={4} style={{ maxWidth: '100%' }}>
          <div className="tm-crane-chip">
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '999px',
                background: '#2f63ff',
                boxShadow: '0 0 0 3px rgba(47, 99, 255, 0.25)',
                flexShrink: 0,
              }}
            />
            <span>
              <strong>CAT 320D (#EX-04)</strong> · 8.5 Hrs ·{' '}
              <span style={{ color: '#93c5fd' }}>₹20,400 Unbilled</span>
            </span>
          </div>
        </FloatingBadge>
      </div>
    </div>
  );
}
