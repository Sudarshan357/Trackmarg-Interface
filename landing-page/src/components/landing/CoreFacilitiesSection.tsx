import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import {
  Calculator,
  Fuel,
  Layers,
  QrCode,
  Receipt,
  Server,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BlurReveal } from '../MotionPrimitives';
import type { LandingTokens } from './landingTheme';

interface FacilityCard {
  title: string;
  description: string;
  tag: string;
  icon: LucideIcon;
}

const FACILITIES: FacilityCard[] = [
  {
    title: 'Dual-Asset Management',
    description:
      'Manage per-km transport trucks and per-hour excavators/JCBs in one unified platform.',
    tag: 'Trucks + Excavators',
    icon: Layers,
  },
  {
    title: 'Driver App & QR Onboarding',
    description:
      'Drivers scan a business QR/group code on Android or iOS to submit trip logs, advances, and materials directly to your Pending Approvals queue.',
    tag: 'Android & iOS',
    icon: QrCode,
  },
  {
    title: 'Custom-Branded Client Billing',
    description:
      'Generate itemized customer bills with your own company logo, colors, GST details, and bank info in one click.',
    tag: '1-Click Invoices',
    icon: Receipt,
  },
  {
    title: 'Fuel & Maintenance Alerts',
    description:
      'Track mileage drops, diesel usage, and upcoming service, insurance, or PUC renewals per vehicle.',
    tag: 'Proactive Alerts',
    icon: Fuel,
  },
  {
    title: 'Automated Account Reconciliation',
    description:
      'Match trip revenues against diesel bills, FASTag tolls, and driver bhatta automatically.',
    tag: 'Zero Manual Math',
    icon: Calculator,
  },
  {
    title: 'Self-Hosted or Cloud-Ready',
    description:
      'Run securely on your office PC with zero mandatory cloud storage fees, or access anywhere via mobile and web.',
    tag: 'Your Data, Your Rules',
    icon: Server,
  },
];

interface CoreFacilitiesSectionProps {
  tokens: LandingTokens;
}

/**
 * 6-card Bento Grid highlighting the core fleet, billing, and deployment capabilities.
 */
export default function CoreFacilitiesSection({ tokens }: CoreFacilitiesSectionProps) {
  return (
    <Box component="section" sx={{ py: { xs: 8, md: 12 } }}>
      <BlurReveal>
        <Stack spacing={1.5} alignItems="center" textAlign="center" mb={{ xs: 5, md: 7 }}>
          <Chip
            size="small"
            label="Core Facilities"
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
              maxWidth: 780,
            }}
          >
            Everything You Need to Run a Profitable Fleet
          </Typography>
          <Typography
            sx={{
              color: tokens.textSecondary,
              fontSize: { xs: '0.96rem', sm: '1.05rem' },
              maxWidth: 620,
              lineHeight: 1.6,
            }}
          >
            Purpose-built modules for Indian transport owners, site contractors, and fleet
            dispatchers.
          </Typography>
        </Stack>
      </BlurReveal>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          gap: 2.75,
        }}
      >
        {FACILITIES.map((item, idx) => {
          const Icon = item.icon;
          return (
            <BlurReveal key={item.title} delay={idx * 0.08} style={{ height: '100%' }}>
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
                  gap: 2,
                  transition:
                    'border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease',
                  '&:hover': {
                    borderColor: tokens.accentBorder,
                    transform: 'translateY(-3px)',
                    boxShadow: tokens.isDark
                      ? '0 0 0 1px rgba(249, 115, 22, 0.25), 0 18px 38px rgba(249, 115, 22, 0.10)'
                      : '0 0 0 1px rgba(249, 115, 22, 0.22), 0 18px 38px rgba(249, 115, 22, 0.09)',
                  },
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: '12px',
                      bgcolor: tokens.accentSoft,
                      border: `1px solid ${tokens.accentBorder}`,
                      color: tokens.accentText,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={21} strokeWidth={2.1} />
                  </Box>
                  <Chip
                    size="small"
                    label={item.tag}
                    sx={{
                      bgcolor: tokens.subtleSurface,
                      border: `1px solid ${tokens.border}`,
                      color: tokens.textSecondary,
                      fontWeight: 700,
                      fontSize: '0.72rem',
                    }}
                  />
                </Stack>

                <Box>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 800,
                      fontSize: '1.08rem',
                      color: tokens.textPrimary,
                      mb: 0.9,
                    }}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: tokens.textSecondary,
                      lineHeight: 1.65,
                      fontSize: '0.9rem',
                    }}
                  >
                    {item.description}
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
