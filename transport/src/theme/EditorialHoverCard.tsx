import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

interface EditorialHoverCardProps {
  children: ReactNode;
  disabled?: boolean;
  fullHeight?: boolean;
}

/**
 * Lightweight Framer Motion lift wrapper implementing `hover:-translate-y-0.5`
 * (150ms ease-out) while automatically disabling motion under reduced-motion settings.
 */
export const EditorialHoverCard = ({
  children,
  disabled = false,
  fullHeight = true,
}: EditorialHoverCardProps) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={shouldReduceMotion || disabled ? undefined : { y: -2 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      style={{
        height: fullHeight ? '100%' : 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {children}
    </motion.div>
  );
};
