import { useEffect } from 'react';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import ScreenshotImage from './ScreenshotImage';
import type { ServiceShowcaseItem } from './showcaseData';

interface ScreenshotLightboxProps {
  items: ServiceShowcaseItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

/**
 * Full-screen dark-backdrop Lightbox modal using Framer Motion AnimatePresence,
 * with Previous/Next buttons and Left/Right/Escape keyboard navigation.
 */
export default function ScreenshotLightbox({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: ScreenshotLightboxProps) {
  const shouldReduceMotion = useReducedMotion();
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const activeItem = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % items.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, isOpen, items.length, onChangeIndex, onClose]);

  const handlePrev = () => {
    if (activeIndex === null) return;
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (activeIndex === null) return;
    onChangeIndex((activeIndex + 1) % items.length);
  };

  return (
    <AnimatePresence>
      {isOpen && activeItem && activeIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.screenshotLabel}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1400,
            backgroundColor: 'rgba(9, 13, 22, 0.9)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <motion.div
            key={activeItem.screenshot}
            initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 980,
              backgroundColor: '#111622',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              boxShadow: '0 30px 80px rgba(0, 0, 0, 0.65)',
              overflow: 'hidden',
              color: '#f8fafc',
            }}
          >
            {/* Header */}
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                px: { xs: 2, sm: 3 },
                py: 1.75,
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                gap: 2,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: '0.72rem',
                    color: '#a9bcff',
                    letterSpacing: '0.08em',
                  }}
                >
                  PREVIEW {activeIndex + 1} / {items.length}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: "'Anton', Impact, sans-serif",
                    fontSize: { xs: '1.25rem', sm: '1.55rem' },
                    letterSpacing: '0.02em',
                    textTransform: 'uppercase',
                    color: '#ffffff',
                    lineHeight: 1.1,
                  }}
                >
                  {activeItem.screenshotLabel}
                </Typography>
              </Box>

              <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
                <IconButton
                  onClick={handlePrev}
                  aria-label="Previous screenshot"
                  size="small"
                  sx={{
                    color: '#ffffff',
                    bgcolor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    '&:hover': { bgcolor: '#2f63ff', borderColor: '#2f63ff' },
                  }}
                >
                  <ChevronLeft size={18} />
                </IconButton>
                <IconButton
                  onClick={handleNext}
                  aria-label="Next screenshot"
                  size="small"
                  sx={{
                    color: '#ffffff',
                    bgcolor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    '&:hover': { bgcolor: '#2f63ff', borderColor: '#2f63ff' },
                  }}
                >
                  <ChevronRight size={18} />
                </IconButton>
                <IconButton
                  onClick={onClose}
                  aria-label="Close lightbox"
                  size="small"
                  sx={{
                    color: '#ffffff',
                    bgcolor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    '&:hover': { bgcolor: '#ef4444', borderColor: '#ef4444' },
                  }}
                >
                  <X size={18} />
                </IconButton>
              </Stack>
            </Stack>

            {/* Enlarged Screenshot Stage */}
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16 / 10',
                maxHeight: '66vh',
                bgcolor: '#090d16',
                overflow: 'hidden',
              }}
            >
              <ScreenshotImage
                src={activeItem.screenshot}
                alt={activeItem.screenshotLabel}
                label={activeItem.screenshotLabel}
                icon={activeItem.icon}
                phoneBezel={activeItem.isPhoneFrame}
              />
            </Box>

            {/* Footer Benefit Caption */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              justifyContent="space-between"
              spacing={1.5}
              sx={{
                px: { xs: 2, sm: 3 },
                py: 1.75,
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                bgcolor: '#0d121d',
              }}
            >
              <Typography sx={{ color: '#cbd5e1', fontSize: '0.94rem', lineHeight: 1.45 }}>
                {activeItem.benefit}
              </Typography>
              <Typography
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '0.72rem',
                  color: '#64748b',
                  whiteSpace: 'nowrap',
                }}
              >
                ← / → to switch · ESC to close
              </Typography>
            </Stack>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
