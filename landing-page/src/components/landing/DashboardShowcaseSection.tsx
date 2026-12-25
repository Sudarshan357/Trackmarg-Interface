import { useState } from 'react';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Fuel,
  Gauge,
  IndianRupee,
  Receipt,
  Truck,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { BlurReveal, FloatingBadge, ScrollTiltStage } from '../MotionPrimitives';
import type { LandingTokens } from './landingTheme';

type ShowcaseTabId = 'fleet' | 'excavator' | 'accounts';

interface ShowcaseTab {
  id: ShowcaseTabId;
  label: string;
  icon: LucideIcon;
}

const TABS: ShowcaseTab[] = [
  { id: 'fleet', label: 'Live Fleet & Driver Trips', icon: Truck },
  { id: 'excavator', label: 'Excavator & Heavy Machinery', icon: Wrench },
  { id: 'accounts', label: 'Accounts & Custom Billing', icon: Receipt },
];

interface KpiMetric {
  label: string;
  value: string;
  sublabel: string;
  icon: LucideIcon;
  tone?: 'accent' | 'success' | 'warning';
}

const FLEET_KPIS: KpiMetric[] = [
  { label: 'Active Vehicles', value: '18 / 22', sublabel: '4 in yard / service', icon: Truck, tone: 'accent' },
  { label: 'Today', value: '3,420 km', sublabel: 'Across 29 logged trips', icon: Gauge, tone: 'success' },
  { label: 'Avg Mileage', value: '4.2 km/L', sublabel: '+0.3 vs last week', icon: Fuel, tone: 'accent' },
];

const UTILIZATION_SEGMENTS = [
  { label: '64% On Trip', pct: 64, colorKey: 'accent' as const },
  { label: '18% Loading', pct: 18, colorKey: 'success' as const },
  { label: '18% Idle', pct: 18, colorKey: 'muted' as const },
];

const TRIP_APPROVALS = [
  {
    vehicle: 'MH 12 AB 1234',
    detail: 'Chakan MIDC → JNPT Port • Approved',
    badge: 'Approved',
    tone: 'success' as const,
  },
  {
    vehicle: 'MH 14 DX 8821',
    detail: 'Talegaon Quarry → Hinjewadi • Pending Approval',
    badge: 'Pending Approval',
    tone: 'warning' as const,
  },
  {
    vehicle: 'MH 12 PQ 4510',
    detail: 'Maintenance Due',
    badge: 'Maintenance Due',
    tone: 'danger' as const,
  },
];

const EXCAVATOR_KPIS: KpiMetric[] = [
  { label: 'Active Engine Hours', value: '68.5 hrs', sublabel: '7-day billable runtime', icon: Clock, tone: 'accent' },
  { label: 'Est. Unbilled Revenue', value: '₹1,64,400', sublabel: 'Ready for invoice run', icon: IndianRupee, tone: 'success' },
  { label: 'Diesel Burn', value: '11.4 L/hr', sublabel: 'Within target band', icon: Fuel, tone: 'warning' },
];

const WEEKLY_HOURS = [
  { day: 'Mon', billable: 9.5, idle: 1.5 },
  { day: 'Tue', billable: 10.2, idle: 1.8 },
  { day: 'Wed', billable: 8.8, idle: 2.2 },
  { day: 'Thu', billable: 11.0, idle: 1.0 },
  { day: 'Fri', billable: 10.5, idle: 1.5 },
  { day: 'Sat', billable: 9.8, idle: 1.7 },
  { day: 'Sun', billable: 8.7, idle: 1.3 },
];

const MACHINERY_ROWS = [
  { unit: 'CAT 320D #EX-04', site: 'Pune Ring Rd Sector 3', hours: '8.5 hrs', diesel: '96L Diesel' },
  { unit: 'JCB 3DX #BH-02', site: 'Talegaon Site B', hours: '7.0 hrs', diesel: '42L Diesel' },
];

const ACCOUNTS_KPIS: KpiMetric[] = [
  { label: 'Net Fleet Profit MTD', value: '₹6,84,500', sublabel: '42% operating margin', icon: IndianRupee, tone: 'success' },
  { label: 'Pending Receivables', value: '₹4,12,000', sublabel: '6 active party ledgers', icon: Clock, tone: 'warning' },
  { label: 'Diesel & Driver Bhatta', value: '₹9,45,200', sublabel: 'Verified vouchers MTD', icon: Fuel, tone: 'accent' },
];

const REVENUE_BREAKDOWN = [
  { label: 'Gross Revenue MTD', amount: '₹16,29,700', pct: 100, barType: 'success' as const },
  { label: 'Diesel & Driver Bhatta', amount: '₹9,45,200', pct: 58, barType: 'accent' as const },
  { label: 'Net Fleet Profit MTD', amount: '₹6,84,500', pct: 42, barType: 'info' as const },
];

const BILLING_FEED = [
  {
    party: 'Shree Infra Projects',
    detail: '₹3,36,000 • Paid',
    badge: 'Paid',
    tone: 'success' as const,
  },
  {
    party: 'MH 12 AB 1234',
    detail: '-₹18,450 Diesel & FASTag Verified',
    badge: 'Verified',
    tone: 'accent' as const,
  },
];

function KpiGrid({ items, tokens }: { items: KpiMetric[]; tokens: LandingTokens }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
        gap: 2,
      }}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const iconBg =
          item.tone === 'success'
            ? tokens.successSoft
            : item.tone === 'warning'
              ? tokens.warningSoft
              : tokens.accentSoft;
        const iconColor =
          item.tone === 'success'
            ? tokens.success
            : item.tone === 'warning'
              ? tokens.warning
              : tokens.accentText;

        return (
          <Box
            key={item.label}
            sx={{
              p: 2.25,
              borderRadius: 3,
              bgcolor: tokens.subtleSurface,
              border: `1px solid ${tokens.border}`,
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="caption" sx={{ color: tokens.textSecondary, fontWeight: 700 }}>
                {item.label}
              </Typography>
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '8px',
                  bgcolor: iconBg,
                  color: iconColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={15} />
              </Box>
            </Stack>
            <Typography
              variant="h5"
              sx={{ fontWeight: 900, color: tokens.textPrimary, letterSpacing: '-0.02em' }}
            >
              {item.value}
            </Typography>
            <Typography variant="caption" sx={{ color: tokens.textSecondary, display: 'block', mt: 0.4 }}>
              {item.sublabel}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}

function FleetTabContent({ tokens }: { tokens: LandingTokens }) {
  return (
    <Stack spacing={2.75}>
      <KpiGrid items={FLEET_KPIS} tokens={tokens} />

      {/* Fleet Utilization Bar */}
      <Box
        sx={{
          p: 2.25,
          borderRadius: 3,
          bgcolor: tokens.subtleSurface,
          border: `1px solid ${tokens.border}`,
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={1}
          mb={1.5}
        >
          <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: tokens.textPrimary }}>
            Fleet Utilization Snapshot
          </Typography>
          <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
            {UTILIZATION_SEGMENTS.map((seg) => {
              const dotColor =
                seg.colorKey === 'accent'
                  ? tokens.accent
                  : seg.colorKey === 'success'
                    ? tokens.success
                    : tokens.textSecondary;
              return (
                <Stack key={seg.label} direction="row" spacing={0.75} alignItems="center">
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: dotColor }} />
                  <Typography variant="caption" sx={{ color: tokens.textSecondary, fontWeight: 700 }}>
                    {seg.label}
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
        </Stack>

        <Box
          sx={{
            height: 12,
            borderRadius: 999,
            overflow: 'hidden',
            display: 'flex',
            bgcolor: tokens.elevatedSurface,
            gap: '2px',
          }}
        >
          {UTILIZATION_SEGMENTS.map((seg) => {
            const fill =
              seg.colorKey === 'accent'
                ? tokens.accent
                : seg.colorKey === 'success'
                  ? tokens.success
                  : tokens.mutedBar;
            return (
              <Box
                key={seg.label}
                sx={{
                  width: `${seg.pct}%`,
                  bgcolor: fill,
                  height: '100%',
                }}
              />
            );
          })}
        </Box>
      </Box>

      {/* Live Trip Approval List */}
      <Box
        sx={{
          borderRadius: 3,
          border: `1px solid ${tokens.border}`,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            px: 2.25,
            py: 1.35,
            bgcolor: tokens.elevatedSurface,
            borderBottom: `1px solid ${tokens.border}`,
          }}
        >
          <Typography variant="caption" sx={{ color: tokens.textSecondary, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Live Trip Approval Queue
          </Typography>
        </Box>
        {TRIP_APPROVALS.map((row, idx) => {
          const badgeBg =
            row.tone === 'success'
              ? tokens.successSoft
              : row.tone === 'warning'
                ? tokens.accentSoft
                : tokens.dangerSoft;
          const badgeColor =
            row.tone === 'success'
              ? tokens.success
              : row.tone === 'warning'
                ? tokens.accentText
                : tokens.danger;

          return (
            <Box
              key={row.vehicle}
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                px: 2.25,
                py: 1.6,
                bgcolor: idx % 2 === 0 ? 'transparent' : tokens.subtleSurface,
                borderBottom: idx < TRIP_APPROVALS.length - 1 ? `1px solid ${tokens.border}` : 'none',
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: '10px',
                    bgcolor: badgeBg,
                    color: badgeColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {row.tone === 'danger' ? <AlertTriangle size={16} /> : <Truck size={16} />}
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '0.94rem', color: tokens.textPrimary }}>
                    {row.vehicle}
                  </Typography>
                  <Typography variant="caption" sx={{ color: tokens.textSecondary, fontWeight: 500 }}>
                    {row.detail}
                  </Typography>
                </Box>
              </Stack>

              <Chip
                size="small"
                label={row.badge}
                sx={{
                  bgcolor: badgeBg,
                  color: badgeColor,
                  fontWeight: 700,
                }}
              />
            </Box>
          );
        })}
      </Box>
    </Stack>
  );
}

function ExcavatorTabContent({ tokens }: { tokens: LandingTokens }) {
  const maxTotalHours = 13;

  return (
    <Stack spacing={2.75}>
      <KpiGrid items={EXCAVATOR_KPIS} tokens={tokens} />

      {/* 7-Day Billable vs. Idle Hours Stacked Bar Chart */}
      <Box
        sx={{
          p: 2.25,
          borderRadius: 3,
          bgcolor: tokens.subtleSurface,
          border: `1px solid ${tokens.border}`,
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={1}
          mb={2.25}
        >
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: tokens.textPrimary }}>
              7-Day Billable vs. Idle Hours
            </Typography>
            <Typography variant="caption" sx={{ color: tokens.textSecondary }}>
              Total 68.5 billable hrs logged across active machines
            </Typography>
          </Box>
          <Stack direction="row" spacing={2}>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: tokens.accent }} />
              <Typography variant="caption" sx={{ color: tokens.textSecondary, fontWeight: 700 }}>
                Billable Hours
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: tokens.mutedBar }} />
              <Typography variant="caption" sx={{ color: tokens.textSecondary, fontWeight: 700 }}>
                Idle Hours
              </Typography>
            </Stack>
          </Stack>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            gap: { xs: 0.75, sm: 2 },
            alignItems: 'end',
            height: 150,
            pt: 1,
          }}
        >
          {WEEKLY_HOURS.map((entry) => {
            const billableHeightPct = (entry.billable / maxTotalHours) * 100;
            const idleHeightPct = (entry.idle / maxTotalHours) * 100;
            return (
              <Stack key={entry.day} spacing={0.75} alignItems="center" sx={{ height: '100%', minWidth: 0 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: tokens.textSecondary,
                    fontWeight: 700,
                    fontSize: { xs: '0.62rem', sm: '0.7rem' },
                  }}
                >
                  {entry.billable}h
                </Typography>
                <Box
                  sx={{
                    width: '100%',
                    maxWidth: 42,
                    flexGrow: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    gap: '2px',
                  }}
                >
                  <Box
                    title={`${entry.day}: ${entry.idle}h idle`}
                    sx={{
                      height: `${idleHeightPct}%`,
                      bgcolor: tokens.mutedBar,
                      borderTopLeftRadius: 6,
                      borderTopRightRadius: 6,
                    }}
                  />
                  <Box
                    title={`${entry.day}: ${entry.billable}h billable`}
                    sx={{
                      height: `${billableHeightPct}%`,
                      bgcolor: tokens.accent,
                      borderBottomLeftRadius: 6,
                      borderBottomRightRadius: 6,
                    }}
                  />
                </Box>
                <Typography variant="caption" sx={{ color: tokens.textSecondary, fontWeight: 700 }}>
                  {entry.day}
                </Typography>
              </Stack>
            );
          })}
        </Box>
      </Box>

      {/* Site Machinery Table */}
      <Box
        sx={{
          borderRadius: 3,
          border: `1px solid ${tokens.border}`,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            px: 2.25,
            py: 1.35,
            bgcolor: tokens.elevatedSurface,
            borderBottom: `1px solid ${tokens.border}`,
          }}
        >
          <Typography variant="caption" sx={{ color: tokens.textSecondary, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Site Machinery Log
          </Typography>
        </Box>
        {MACHINERY_ROWS.map((row, idx) => (
          <Box
            key={row.unit}
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              px: 2.25,
              py: 1.6,
              bgcolor: idx % 2 === 0 ? 'transparent' : tokens.subtleSurface,
              borderBottom: idx < MACHINERY_ROWS.length - 1 ? `1px solid ${tokens.border}` : 'none',
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '10px',
                  bgcolor: tokens.accentSoft,
                  color: tokens.accentText,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Wrench size={16} />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 800, fontSize: '0.94rem', color: tokens.textPrimary }}>
                  {row.unit}
                </Typography>
                <Typography variant="caption" sx={{ color: tokens.textSecondary }}>
                  {row.site}
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Chip
                size="small"
                label={row.hours}
                sx={{ bgcolor: tokens.successSoft, color: tokens.success, fontWeight: 700 }}
              />
              <Chip
                size="small"
                label={row.diesel}
                sx={{ bgcolor: tokens.accentSoft, color: tokens.accentText, fontWeight: 700 }}
              />
            </Stack>
          </Box>
        ))}
      </Box>
    </Stack>
  );
}

function AccountsTabContent({ tokens }: { tokens: LandingTokens }) {
  return (
    <Stack spacing={2.75}>
      <KpiGrid items={ACCOUNTS_KPIS} tokens={tokens} />

      {/* Revenue vs. Expense Breakdown */}
      <Box
        sx={{
          p: 2.25,
          borderRadius: 3,
          bgcolor: tokens.subtleSurface,
          border: `1px solid ${tokens.border}`,
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: tokens.textPrimary }}>
              Revenue vs. Expense Breakdown (MTD)
            </Typography>
            <Typography variant="caption" sx={{ color: tokens.textSecondary }}>
              Automatically reconciled from approved trips & diesel vouchers
            </Typography>
          </Box>
          <Chip
            size="small"
            label="42% Net Margin"
            sx={{ bgcolor: tokens.successSoft, color: tokens.success, fontWeight: 800 }}
          />
        </Stack>

        <Stack spacing={1.75}>
          {REVENUE_BREAKDOWN.map((bar) => {
            const barColor =
              bar.barType === 'success'
                ? tokens.success
                : bar.barType === 'accent'
                  ? tokens.accent
                  : tokens.info;
            return (
              <Box key={bar.label}>
                <Stack direction="row" justifyContent="space-between" mb={0.6}>
                  <Typography variant="caption" sx={{ color: tokens.textSecondary, fontWeight: 700 }}>
                    {bar.label}
                  </Typography>
                  <Typography variant="caption" sx={{ color: tokens.textPrimary, fontWeight: 800 }}>
                    {bar.amount} ({bar.pct}%)
                  </Typography>
                </Stack>
                <Box
                  sx={{
                    height: 10,
                    borderRadius: 999,
                    bgcolor: tokens.elevatedSurface,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      width: `${bar.pct}%`,
                      height: '100%',
                      bgcolor: barColor,
                      borderRadius: 999,
                    }}
                  />
                </Box>
              </Box>
            );
          })}
        </Stack>
      </Box>

      {/* Billing & Expense Feed */}
      <Box
        sx={{
          borderRadius: 3,
          border: `1px solid ${tokens.border}`,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            px: 2.25,
            py: 1.35,
            bgcolor: tokens.elevatedSurface,
            borderBottom: `1px solid ${tokens.border}`,
          }}
        >
          <Typography variant="caption" sx={{ color: tokens.textSecondary, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Recent Billing & Ledger Feed
          </Typography>
        </Box>
        {BILLING_FEED.map((entry, idx) => {
          const isPaid = entry.tone === 'success';
          return (
            <Box
              key={entry.party}
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
                px: 2.25,
                py: 1.6,
                bgcolor: idx % 2 === 0 ? 'transparent' : tokens.subtleSurface,
                borderBottom: idx < BILLING_FEED.length - 1 ? `1px solid ${tokens.border}` : 'none',
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: '10px',
                    bgcolor: isPaid ? tokens.successSoft : tokens.accentSoft,
                    color: isPaid ? tokens.success : tokens.accentText,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isPaid ? <Receipt size={16} /> : <Fuel size={16} />}
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '0.94rem', color: tokens.textPrimary }}>
                    {entry.party}
                  </Typography>
                  <Typography variant="caption" sx={{ color: tokens.textSecondary }}>
                    {entry.detail}
                  </Typography>
                </Box>
              </Stack>

              <Chip
                size="small"
                label={entry.badge}
                sx={{
                  bgcolor: isPaid ? tokens.successSoft : tokens.accentSoft,
                  color: isPaid ? tokens.success : tokens.accentText,
                  fontWeight: 700,
                }}
              />
            </Box>
          );
        })}
      </Box>
    </Stack>
  );
}

interface DashboardShowcaseSectionProps {
  tokens: LandingTokens;
}

/**
 * Interactive 3-tab product showcase wrapped in ScrollTiltStage, using Framer Motion
 * `layoutId` for smooth active-tab pill transitions in both Day and Night modes.
 */
export default function DashboardShowcaseSection({ tokens }: DashboardShowcaseSectionProps) {
  const [activeTab, setActiveTab] = useState<ShowcaseTabId>('fleet');
  const shouldReduceMotion = useReducedMotion();

  return (
    <Box component="section" id="dashboard-showcase" sx={{ py: { xs: 6, md: 10 } }}>
      <BlurReveal>
        <Stack spacing={1.25} alignItems="center" textAlign="center" mb={{ xs: 4, md: 6 }}>
          <Chip
            size="small"
            label="Interactive Command Center"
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
            See every vehicle, excavator, and rupee in real time.
          </Typography>
          <Typography
            sx={{
              color: tokens.textSecondary,
              fontSize: { xs: '0.96rem', sm: '1.05rem' },
              maxWidth: 600,
              lineHeight: 1.6,
            }}
          >
            Switch between live fleet trips, heavy machinery hours, and party billing inside the
            scroll-tilted dashboard preview.
          </Typography>
        </Stack>
      </BlurReveal>

      <ScrollTiltStage>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3.5 },
            borderRadius: 4,
            bgcolor: tokens.surface,
            border: `1px solid ${tokens.border}`,
            boxShadow: tokens.stageShadow,
          }}
        >
          {/* Showcase Header + Live Badge */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={2}
            pb={2.5}
            mb={2.5}
            sx={{ borderBottom: `1px solid ${tokens.border}` }}
          >
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: tokens.textPrimary }}>
                TrackMarg Operations Workspace
              </Typography>
              <Typography variant="body2" sx={{ color: tokens.textSecondary }}>
                Live multi-branch sync · Role-based Admin & Driver views
              </Typography>
            </Box>

            <FloatingBadge amplitude={4} duration={4}>
              <Chip
                icon={<CheckCircle2 size={15} color={tokens.success} />}
                label="Live Sync Active"
                sx={{
                  bgcolor: tokens.successSoft,
                  color: tokens.success,
                  fontWeight: 700,
                }}
              />
            </FloatingBadge>
          </Stack>

          {/* Animated Tab Bar with Framer Motion layoutId */}
          <LayoutGroup id="showcase-dashboard-tabs">
            <Box
              role="tablist"
              aria-label="Dashboard feature views"
              sx={{
                display: 'inline-flex',
                flexWrap: 'wrap',
                gap: 0.75,
                p: 0.75,
                mb: 3,
                borderRadius: 3,
                bgcolor: tokens.elevatedSurface,
                border: `1px solid ${tokens.border}`,
                width: { xs: '100%', md: 'auto' },
              }}
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <Box
                    key={tab.id}
                    component="button"
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab.id)}
                    sx={{
                      position: 'relative',
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      px: 1.75,
                      py: 1,
                      borderRadius: 2.25,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      flex: { xs: '1 1 auto', md: '0 0 auto' },
                      justifyContent: 'center',
                      color: isSelected ? tokens.accentContrast : tokens.textSecondary,
                      fontFamily: 'inherit',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                      transition: 'color 0.2s ease',
                      '&:hover': {
                        color: isSelected ? tokens.accentContrast : tokens.textPrimary,
                      },
                    }}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="showcase-active-tab"
                        transition={
                          shouldReduceMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 32 }
                        }
                        style={{
                          position: 'absolute',
                          inset: 0,
                          borderRadius: 9,
                          backgroundColor: tokens.accent,
                          zIndex: 0,
                        }}
                      />
                    )}
                    <Box
                      component="span"
                      sx={{
                        position: 'relative',
                        zIndex: 1,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.85,
                      }}
                    >
                      <Icon size={15} />
                      <span>{tab.label}</span>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </LayoutGroup>

          {/* Animated Tab Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              role="tabpanel"
              initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.22, ease: 'easeOut' }}
            >
              {activeTab === 'fleet' && <FleetTabContent tokens={tokens} />}
              {activeTab === 'excavator' && <ExcavatorTabContent tokens={tokens} />}
              {activeTab === 'accounts' && <AccountsTabContent tokens={tokens} />}
            </motion.div>
          </AnimatePresence>
        </Paper>
      </ScrollTiltStage>
    </Box>
  );
}
