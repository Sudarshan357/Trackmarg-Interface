import { publicUrl } from '../../utils/publicUrl';
import { Fragment } from 'react';
import { Box, Typography } from '@mui/material';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Expand, IndianRupee, Smartphone } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BlurReveal } from '../MotionPrimitives';
import ScreenshotImage from './ScreenshotImage';

interface WorkflowPipelineSectionProps {
  onSelectIndex: (index: number) => void;
}

interface PipelineStep {
  step: string;
  tag: string;
  title: string;
  screenshot: string;
  screenshotLabel: string;
  lightboxIndex: number;
  phoneBezel?: boolean;
  icon: LucideIcon;
  pills: [string, string, string];
}

const PIPELINE_STEPS: PipelineStep[] = [
  {
    step: '01',
    tag: 'MOBILE LOG',
    title: 'Driver Mobile Entry',
    screenshot: publicUrl('/screenshots/driver-mobile.png'),
    screenshotLabel: 'Driver Mobile Submit Trip',
    lightboxIndex: 4,
    phoneBezel: true,
    icon: Smartphone,
    pills: ['Phone Frame UI', 'Route & Material', 'Offline Auto-Sync'],
  },
  {
    step: '02',
    tag: 'ADMIN QUEUE',
    title: '1-Tap Admin Approval',
    screenshot: publicUrl('/screenshots/approvals.png'),
    screenshotLabel: 'Pending Trip Approvals Queue',
    lightboxIndex: 1,
    icon: CheckCircle2,
    pills: ['1-Tap Approve', 'Advance & Weight', 'Zero Lost Slips'],
  },
  {
    step: '03',
    tag: '₹ BILLING',
    title: 'Auto GST Invoice & Ledger',
    screenshot: publicUrl('/screenshots/invoice.png'),
    screenshotLabel: 'Branded GST Invoice Preview',
    lightboxIndex: 3,
    icon: IndianRupee,
    pills: ['Branded GST PDF', 'Party Ledger Sync', 'UPI QR Settlement'],
  },
];

function HorizontalProgressBeam({
  delayIndex,
  reduceMotion,
}: {
  delayIndex: number;
  reduceMotion: boolean;
}) {
  return (
    <Box
      aria-hidden="true"
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        alignItems: 'center',
        justifyContent: 'center',
        height: { xs: 36, md: '100%' },
        width: '100%',
        position: 'relative',
      }}
    >
      {/* Desktop horizontal beam */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          alignItems: 'center',
          width: '100%',
          position: 'relative',
          height: 24,
        }}
      >
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            height: 3,
            borderRadius: 999,
            bgcolor: '#e2e8f0',
            overflow: 'hidden',
          }}
        >
          {reduceMotion ? (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                bgcolor: '#2f63ff',
                opacity: 0.7,
              }}
            />
          ) : (
            <motion.div
              animate={{ x: ['-100%', '190%'] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: delayIndex * 0.55,
              }}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                width: '55%',
                borderRadius: 999,
                background:
                  'linear-gradient(90deg, rgba(47,99,255,0) 0%, #2f63ff 55%, #60a5fa 100%)',
              }}
            />
          )}
        </Box>
        <Box
          sx={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 26,
            height: 26,
            borderRadius: '50%',
            bgcolor: '#ffffff',
            border: '1.5px solid #2f63ff',
            color: '#2f63ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(47, 99, 255, 0.2)',
          }}
        >
          <ArrowRight size={13} />
        </Box>
      </Box>

      {/* Mobile vertical connector */}
      <Box
        sx={{
          display: { xs: 'flex', md: 'none' },
          alignItems: 'center',
          justifyContent: 'center',
          width: 28,
          height: 28,
          borderRadius: '50%',
          bgcolor: '#eef2ff',
          border: '1px solid #bfdbfe',
          color: '#2f63ff',
          transform: 'rotate(90deg)',
        }}
      >
        <ArrowRight size={13} />
      </Box>
    </Box>
  );
}

/**
 * Clean, equally aligned 3-Step Visual Pipeline connecting Driver Mobile Entry,
 * 1-Tap Admin Approval, and Auto GST Invoice & Ledger with animated progress beams.
 */
export default function WorkflowPipelineSection({
  onSelectIndex,
}: WorkflowPipelineSectionProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());

  return (
    <Box
      component="section"
      id="workflow-pipeline"
      sx={{
        position: 'relative',
        zIndex: 5,
        bgcolor: '#ffffff',
        color: '#111111',
        py: { xs: 8, md: 11 },
        px: { xs: 2.5, md: 5 },
        borderTop: '1px solid #e2e8f0',
      }}
    >
      <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
        <BlurReveal>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 2,
              mb: { xs: 4, md: 5.5 },
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: '0.74rem',
                  fontWeight: 500,
                  letterSpacing: '0.1em',
                  color: '#2f63ff',
                  textTransform: 'uppercase',
                  mb: 0.9,
                }}
              >
                END-TO-END WORKFLOW // ZERO PAPERWORK
              </Typography>
              <Typography
                component="h2"
                sx={{
                  fontFamily: "'Anton', Impact, sans-serif",
                  fontSize: { xs: '2.15rem', sm: '2.75rem', md: '3.25rem' },
                  fontWeight: 400,
                  lineHeight: 0.96,
                  color: '#111111',
                  textTransform: 'uppercase',
                  letterSpacing: '0.01em',
                }}
              >
                FROM SITE LOG TO{' '}
                <Box component="span" sx={{ color: '#2f63ff' }}>
                  PAID INVOICE.
                </Box>
              </Typography>
            </Box>

            <Typography
              sx={{
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                fontSize: '0.72rem',
                color: '#5d6270',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              3 AUTOMATED STEPS • CLICK VISUAL TO ZOOM
            </Typography>
          </Box>
        </BlurReveal>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'minmax(0, 1fr) 56px minmax(0, 1fr) 56px minmax(0, 1fr)',
            },
            alignItems: 'stretch',
            gap: { xs: 0.5, md: 0 },
          }}
        >
          {PIPELINE_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Fragment key={item.step}>
                <BlurReveal delay={idx * 0.08} style={{ height: '100%' }}>
                  <Box
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect step ${item.step}: ${item.title}`}
                    onClick={() => onSelectIndex(item.lightboxIndex)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectIndex(item.lightboxIndex);
                      }
                    }}
                    sx={{
                      height: '100%',
                      borderRadius: '14px',
                      border: '1px solid #d9dbe0',
                      bgcolor: '#f8fafc',
                      p: { xs: 2, md: 2.25 },
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      cursor: 'zoom-in',
                      outline: 'none',
                      transition:
                        'transform 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease',
                      '&:hover, &:focus-visible': {
                        transform: 'translateY(-4px)',
                        borderColor: '#2f63ff',
                        boxShadow: '0 18px 38px rgba(47, 99, 255, 0.12)',
                      },
                    }}
                  >
                    <Box>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1,
                          mb: 1.4,
                        }}
                      >
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.75,
                            px: 1.1,
                            py: 0.4,
                            borderRadius: 999,
                            bgcolor: '#eef2ff',
                            border: '1px solid #c7d2fe',
                            color: '#2f63ff',
                            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                            fontSize: '0.68rem',
                            fontWeight: 600,
                            letterSpacing: '0.07em',
                          }}
                        >
                          <Icon size={12} />
                          <span>STEP {item.step} // {item.tag}</span>
                        </Box>

                        <Box
                          sx={{
                            color: '#64748b',
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          <Expand size={14} />
                        </Box>
                      </Box>

                      <Typography
                        component="h3"
                        sx={{
                          fontFamily: "'Anton', Impact, sans-serif",
                          fontSize: { xs: '1.45rem', md: '1.6rem' },
                          fontWeight: 400,
                          lineHeight: 1.05,
                          color: '#111111',
                          textTransform: 'uppercase',
                          letterSpacing: '0.015em',
                          mb: 1.5,
                        }}
                      >
                        {item.title}
                      </Typography>

                      <Box
                        sx={{
                          width: '100%',
                          height: { xs: 215, md: 230 },
                          borderRadius: '10px',
                          overflow: 'hidden',
                          bgcolor: '#0b0e11',
                          border: '1px solid #cbd5e1',
                          mb: 1.6,
                        }}
                      >
                        <ScreenshotImage
                          src={item.screenshot}
                          alt={item.screenshotLabel}
                          label={item.screenshotLabel}
                          icon={item.icon}
                          phoneBezel={Boolean(item.phoneBezel)}
                          compact
                        />
                      </Box>
                    </Box>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                      {item.pills.map((pill) => (
                        <Box
                          key={pill}
                          component="span"
                          sx={{
                            px: 1.05,
                            py: 0.4,
                            borderRadius: 999,
                            bgcolor: '#ffffff',
                            border: '1px solid #d9dbe0',
                            color: '#1e293b',
                            fontFamily: "'Archivo', system-ui, sans-serif",
                            fontSize: '0.73rem',
                            fontWeight: 600,
                          }}
                        >
                          {pill}
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </BlurReveal>

                {idx < PIPELINE_STEPS.length - 1 && (
                  <HorizontalProgressBeam
                    delayIndex={idx}
                    reduceMotion={shouldReduceMotion}
                  />
                )}
              </Fragment>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
