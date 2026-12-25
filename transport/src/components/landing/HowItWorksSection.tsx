import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import { ArrowRight, CheckCircle2, QrCode, Receipt } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BlurReveal } from '../MotionPrimitives';
import type { LandingTokens } from './landingTheme';

interface WorkflowStep {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const STEPS: WorkflowStep[] = [
  {
    number: '01',
    title: 'Set Up Fleet & Share QR Code',
    description:
      'Add your vehicles (MH 12...) and excavators, then let drivers join via QR code.',
    icon: QrCode,
  },
  {
    number: '02',
    title: 'Approve Trips & Site Hours',
    description:
      'Drivers log trips and machine hours from mobile; you verify and approve in one tap.',
    icon: CheckCircle2,
  },
  {
    number: '03',
    title: 'Generate Bills & Track Profit',
    description:
      'Instantly issue branded party invoices and monitor net profit per vehicle.',
    icon: Receipt,
  },
];

interface HowItWorksSectionProps {
  tokens: LandingTokens;
}

/**
 * Horizontal 3-step onboarding and daily operations workflow.
 */
export default function HowItWorksSection({ tokens }: HowItWorksSectionProps) {
  return (
    <Box component="section" sx={{ py: { xs: 7, md: 11 } }}>
      <BlurReveal>
        <Stack spacing={1.5} alignItems="center" textAlign="center" mb={{ xs: 5, md: 7 }}>
          <Chip
            size="small"
            label="How It Works"
            sx={{
              bgcolor: tokens.accentSoft,
              color: tokens.accentText,
              border: `1px solid ${tokens.accentBorder}`,
              fontWeight: 800,
              letterSpacing: '0.04em',
              px: 1,
            }}
          />
          <Typography
            variant="h2"
            sx={{
              fontWeight: 900,
              fontSize: { xs: '1.85rem', sm: '2.4rem', md: '2.75rem' },
              lineHeight: 1.12,
              letterSpacing: '-0.025em',
              color: tokens.textPrimary,
              maxWidth: 720,
            }}
          >
            From setup to profitable billing in three steps.
          </Typography>
          <Typography
            sx={{
              color: tokens.textSecondary,
              fontSize: { xs: '0.96rem', sm: '1.05rem' },
              maxWidth: 580,
              lineHeight: 1.6,
            }}
          >
            Get your entire transport business connected in minutes—no complex ERP training needed.
          </Typography>
        </Stack>
      </BlurReveal>

      <Box sx={{ position: 'relative' }}>
        {/* Horizontal connector line across desktop cards */}
        <Box
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
            top: 46,
            left: '16%',
            right: '16%',
            height: 2,
            borderTop: `2px dashed ${tokens.accentBorder}`,
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 3,
            position: 'relative',
            zIndex: 1,
          }}
        >
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <BlurReveal key={step.number} delay={idx * 0.12} style={{ height: '100%' }}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    height: '100%',
                    borderRadius: 4,
                    bgcolor: tokens.surface,
                    border: `1px solid ${tokens.border}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2.25,
                    position: 'relative',
                    transition:
                      'border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease',
                    '&:hover': {
                      borderColor: tokens.accentBorder,
                      transform: 'translateY(-3px)',
                      boxShadow: tokens.isDark
                        ? '0 0 0 1px rgba(249, 115, 22, 0.22), 0 16px 34px rgba(0, 0, 0, 0.4)'
                        : '0 0 0 1px rgba(249, 115, 22, 0.2), 0 16px 34px rgba(15, 23, 42, 0.08)',
                    },
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box
                      sx={{
                        px: 1.5,
                        py: 0.65,
                        borderRadius: '10px',
                        bgcolor: tokens.accent,
                        color: tokens.accentContrast,
                        fontWeight: 900,
                        fontSize: '0.95rem',
                        letterSpacing: '0.06em',
                        fontFamily: 'monospace',
                      }}
                    >
                      {step.number}
                    </Box>

                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: '10px',
                          bgcolor: tokens.accentSoft,
                          border: `1px solid ${tokens.accentBorder}`,
                          color: tokens.accentText,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon size={18} />
                      </Box>
                      {idx < STEPS.length - 1 && (
                        <Box
                          sx={{
                            display: { xs: 'none', md: 'flex' },
                            color: tokens.accentText,
                          }}
                        >
                          <ArrowRight size={16} />
                        </Box>
                      )}
                    </Stack>
                  </Stack>

                  <Box>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 800,
                        fontSize: '1.1rem',
                        color: tokens.textPrimary,
                        mb: 1,
                      }}
                    >
                      {step.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: tokens.textSecondary,
                        lineHeight: 1.65,
                        fontSize: '0.92rem',
                      }}
                    >
                      {step.description}
                    </Typography>
                  </Box>
                </Paper>
              </BlurReveal>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
