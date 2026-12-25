import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import {
  ArrowDown,
  CheckCircle2,
  Fuel,
  Receipt,
  Smartphone,
  XCircle,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BlurReveal } from '../MotionPrimitives';
import type { LandingTokens } from './landingTheme';

interface ComparisonItem {
  problem: string;
  problemDetail: string;
  solution: string;
  solutionDetail: string;
  icon: LucideIcon;
}

const COMPARISONS: ComparisonItem[] = [
  {
    problem: 'Paper Trip Slips & Missed Entries',
    problemDetail: 'Lost site challans, illegible driver notes, and unverified trip claims in chat.',
    solution: 'Instant Driver Mobile Logs & Admin Approval Queue',
    solutionDetail:
      'Drivers submit trips in seconds even offline; admins approve every entry in one queue.',
    icon: Smartphone,
  },
  {
    problem: 'Unaccounted Diesel & Idle Excavator Hours',
    problemDetail: 'Fuel leakage, untracked machine idle time, and guesswork at site handover.',
    solution: 'Real-Time Fuel & Engine-Hour Tracking',
    solutionDetail:
      'Compare billable hours vs. idle time and monitor diesel burn per vehicle or excavator.',
    icon: Fuel,
  },
  {
    problem: 'Scattered Khata & Manual Invoicing',
    problemDetail: 'Hours wasted reconciling notebooks and rebuilding customer bills at month-end.',
    solution: 'Party-Wise Ledgers & Custom-Branded Bills',
    solutionDetail:
      'Automatic customer balances, advance tracking, and one-click GST-ready PDF invoices.',
    icon: Receipt,
  },
];

interface WhyTrackMargSectionProps {
  tokens: LandingTokens;
}

/**
 * Problem vs. Solution comparison grid highlighting why fleets move from
 * manual logbooks/WhatsApp threads to TrackMarg.
 */
export default function WhyTrackMargSection({ tokens }: WhyTrackMargSectionProps) {
  return (
    <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
      <BlurReveal>
        <Stack spacing={1.5} alignItems="center" textAlign="center" mb={{ xs: 5, md: 7 }}>
          <Chip
            size="small"
            label="Why TrackMarg?"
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
              maxWidth: 740,
            }}
          >
            Built to replace paper logbooks and WhatsApp chaos.
          </Typography>
          <Typography
            sx={{
              color: tokens.textSecondary,
              fontSize: { xs: '0.96rem', sm: '1.05rem' },
              maxWidth: 620,
              lineHeight: 1.6,
            }}
          >
            Every trip slip, diesel fill, machine hour, and customer invoice flows into one structured
            operating system.
          </Typography>
        </Stack>
      </BlurReveal>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 3,
        }}
      >
        {COMPARISONS.map((item, idx) => {
          const SolutionIcon = item.icon;
          return (
            <BlurReveal key={item.problem} delay={idx * 0.1} style={{ height: '100%' }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2.75,
                  height: '100%',
                  borderRadius: 4,
                  bgcolor: tokens.surface,
                  border: `1px solid ${tokens.border}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 2,
                  transition: 'border-color 0.2s ease, transform 0.2s ease',
                  '&:hover': {
                    borderColor: tokens.accentBorder,
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                {/* Problem Block */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    bgcolor: tokens.dangerSoft,
                    border: `1px solid ${tokens.isDark ? 'rgba(239, 68, 68, 0.24)' : 'rgba(220, 38, 38, 0.18)'}`,
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                    <XCircle size={16} color={tokens.danger} />
                    <Typography
                      variant="caption"
                      sx={{
                        color: tokens.danger,
                        fontWeight: 800,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Old Way
                    </Typography>
                  </Stack>
                  <Typography
                    sx={{
                      fontWeight: 800,
                      fontSize: '1.02rem',
                      lineHeight: 1.35,
                      color: tokens.textPrimary,
                      mb: 0.75,
                    }}
                  >
                    {item.problem}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: tokens.textSecondary, fontSize: '0.86rem', lineHeight: 1.5 }}
                  >
                    {item.problemDetail}
                  </Typography>
                </Box>

                {/* Transition Arrow */}
                <Box sx={{ display: 'flex', justifyContent: 'center', my: -0.5 }}>
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      bgcolor: tokens.accentSoft,
                      border: `1px solid ${tokens.accentBorder}`,
                      color: tokens.accentText,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ArrowDown size={16} strokeWidth={2.4} />
                  </Box>
                </Box>

                {/* Solution Block */}
                <Box
                  sx={{
                    p: 2.25,
                    borderRadius: 3,
                    flexGrow: 1,
                    bgcolor: tokens.elevatedSurface,
                    border: `1px solid ${tokens.accentBorder}`,
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.25}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CheckCircle2 size={16} color={tokens.success} />
                      <Typography
                        variant="caption"
                        sx={{
                          color: tokens.accentText,
                          fontWeight: 800,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                        }}
                      >
                        TrackMarg
                      </Typography>
                    </Stack>
                    <Box
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: '8px',
                        bgcolor: tokens.accentSoft,
                        color: tokens.accentText,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <SolutionIcon size={16} />
                    </Box>
                  </Stack>
                  <Typography
                    sx={{
                      fontWeight: 800,
                      fontSize: '1.05rem',
                      lineHeight: 1.35,
                      color: tokens.textPrimary,
                      mb: 0.75,
                    }}
                  >
                    {item.solution}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: tokens.textSecondary, fontSize: '0.86rem', lineHeight: 1.55 }}
                  >
                    {item.solutionDetail}
                  </Typography>
                </Box>
              </Paper>
            </BlurReveal>
          );
        })}
      </Box>
    </Box>
  );
}
