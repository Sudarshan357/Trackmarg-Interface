import { useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  Avatar,
  useTheme,
  Button,
  Popover,
  TextField,
  Chip,
} from '@mui/material';
import {
  Person,
  LocalShipping,
  AccountBalanceWallet,
  TrendingUp,
  TrendingDown,
  ArrowForward,
  CalendarMonth,
  ExpandMore,
  QueryStats,
} from '@mui/icons-material';
import EmptyState from './EmptyState';
import { StatCardsSkeleton, PanelSkeleton } from './Skeletons';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip,
  PieChart, Pie, Cell,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import type { Trip } from '../types';
import {
  EDITORIAL_TOKENS,
  EditorialHoverCard,
  FONT_HEADLINE,
  FONT_MONO,
  FONT_UI,
  editorialBadgeSx,
  editorialCardSx,
  primaryOrangeBtnSx,
  secondaryNavyOutlineBtnSx,
  tabularNumsSx,
} from '../theme/editorialTheme';

// ── Date-range helpers ───────────────────────────────────────────────────────
function startOfDay(d: Date) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function endOfDay(d: Date) { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; }
function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function toInputValue(d: Date) { return d.toISOString().slice(0, 10); }
function formatShort(d: Date, withYear = false) {
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', ...(withYear ? { year: '2-digit' } : {}) });
}
function dayKey(d: Date | string) { return new Date(d).toISOString().slice(0, 10); }

// Financial year here runs 31 March -> 30 March the following year
function financialYearBounds(startYear: number) {
  return { from: startOfDay(new Date(startYear, 2, 31)), to: endOfDay(new Date(startYear + 1, 2, 30)) };
}
function currentFinancialYearStart(d: Date) {
  const marchThirtyFirst = new Date(d.getFullYear(), 2, 31);
  return d.getTime() >= marchThirtyFirst.getTime() ? d.getFullYear() : d.getFullYear() - 1;
}

function tripAmount(trip: Trip) {
  return typeof trip.amount === 'number' ? trip.amount : parseFloat(String(trip.amount)) || 0;
}
function tripPaid(trip: Trip) {
  return typeof trip.paidAmount === 'number' ? trip.paidAmount : (trip.isPaid ? tripAmount(trip) : 0);
}

const DONUT_COLORS = [EDITORIAL_TOKENS.emerald, EDITORIAL_TOKENS.error];

const Dashboard = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const navigate = useNavigate();
  const { customers, trips, getCustomerTrips, user, isLoading } = useAppContext();
  const showSkeleton = isLoading && customers.length === 0 && trips.length === 0;

  const today = useMemo(() => startOfDay(new Date()), []);
  const [rangeFrom, setRangeFrom] = useState(() => addDays(today, -29));
  const [rangeTo, setRangeTo] = useState(() => today);
  const [pickerAnchor, setPickerAnchor] = useState<HTMLElement | null>(null);
  const [draftFrom, setDraftFrom] = useState(() => toInputValue(addDays(today, -29)));
  const [draftTo, setDraftTo] = useState(() => toInputValue(today));

  const applyPreset = (days: number) => {
    const to = today;
    const from = addDays(today, -(days - 1));
    setRangeFrom(from);
    setRangeTo(to);
    setDraftFrom(toInputValue(from));
    setDraftTo(toInputValue(to));
    setPickerAnchor(null);
  };

  const applyCustomRange = () => {
    const from = startOfDay(new Date(draftFrom));
    const to = endOfDay(new Date(draftTo));
    if (from > to) return;
    setRangeFrom(from);
    setRangeTo(to);
    setPickerAnchor(null);
  };

  const applyFinancialYear = (startYear: number) => {
    const { from, to } = financialYearBounds(startYear);
    setRangeFrom(from);
    setRangeTo(to);
    setDraftFrom(toInputValue(from));
    setDraftTo(toInputValue(to));
    setPickerAnchor(null);
  };

  const currentFyStart = currentFinancialYearStart(today);
  const financialYearOptions = Array.from({ length: 5 }, (_, i) => currentFyStart - i);

  const rangeDays = Math.max(1, Math.round((endOfDay(rangeTo).getTime() - startOfDay(rangeFrom).getTime()) / 86400000) + 1);
  const prevRangeTo = addDays(rangeFrom, -1);
  const prevRangeFrom = addDays(prevRangeTo, -(rangeDays - 1));

  const tripsInRange = useMemo(
    () => trips.filter(t => { const d = new Date(t.date).getTime(); return d >= startOfDay(rangeFrom).getTime() && d <= endOfDay(rangeTo).getTime(); }),
    [trips, rangeFrom, rangeTo],
  );
  const tripsInPrevRange = useMemo(
    () => trips.filter(t => { const d = new Date(t.date).getTime(); return d >= startOfDay(prevRangeFrom).getTime() && d <= endOfDay(prevRangeTo).getTime(); }),
    [trips, prevRangeFrom, prevRangeTo],
  );

  const totalCustomers = customers.length;
  const totalTrips = tripsInRange.length;
  const totalRevenue = tripsInRange.reduce((s, t) => s + tripAmount(t), 0);
  const avgTripValue = totalTrips > 0 ? totalRevenue / totalTrips : 0;
  const collectedRevenue = tripsInRange.reduce((s, t) => s + tripPaid(t), 0);
  const pendingRevenue = totalRevenue - collectedRevenue;
  const collectedPct = totalRevenue > 0 ? Math.round((collectedRevenue / totalRevenue) * 100) : 0;

  const prevTrips = tripsInPrevRange.length;
  const prevRevenue = tripsInPrevRange.reduce((s, t) => s + tripAmount(t), 0);
  const prevAvg = prevTrips > 0 ? prevRevenue / prevTrips : 0;

  const trend = (current: number, previous: number) => {
    if (previous <= 0) return current > 0 ? { pct: 100, up: true } : { pct: 0, up: true };
    const pct = Math.round(((current - previous) / previous) * 100);
    return { pct: Math.abs(pct), up: pct >= 0 };
  };
  const tripsTrend = trend(totalTrips, prevTrips);
  const revenueTrend = trend(totalRevenue, prevRevenue);
  const avgTrend = trend(avgTripValue, prevAvg);
  const customersTrend = trend(totalCustomers, totalCustomers);

  const dailySeries = useMemo(() => {
    const byDay = new Map<string, { collected: number; pending: number; trips: number }>();
    for (let i = 0; i < rangeDays; i++) {
      const key = dayKey(addDays(rangeFrom, i));
      byDay.set(key, { collected: 0, pending: 0, trips: 0 });
    }
    for (const t of tripsInRange) {
      const key = dayKey(t.date);
      const bucket = byDay.get(key);
      if (!bucket) continue;
      const paid = tripPaid(t);
      bucket.collected += paid;
      bucket.pending += tripAmount(t) - paid;
      bucket.trips += 1;
    }
    return Array.from(byDay.entries()).map(([key, v]) => ({
      date: formatShort(new Date(key)),
      collected: Math.round(v.collected),
      pending: Math.round(v.pending),
      trips: v.trips,
    }));
  }, [tripsInRange, rangeFrom, rangeDays]);

  const revenueSparkline = dailySeries.map(d => ({ date: d.date, value: d.collected + d.pending }));
  const tripsSparkline = dailySeries.map(d => ({ date: d.date, value: d.trips }));

  const todaysTrips = trips.filter(t => dayKey(t.date) === dayKey(today));
  const yesterdaysTrips = trips.filter(t => dayKey(t.date) === dayKey(addDays(today, -1)));
  const todaysRevenue = todaysTrips.reduce((s, t) => s + tripAmount(t), 0);
  const yesterdaysRevenue = yesterdaysTrips.reduce((s, t) => s + tripAmount(t), 0);
  const todaysTripsTrend = trend(todaysTrips.length, yesterdaysTrips.length);
  const todaysRevenueTrend = trend(todaysRevenue, yesterdaysRevenue);

  const recentTrips = [...trips]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const topCustomers = useMemo(() => {
    return customers
      .map(customer => {
        const customerTrips = getCustomerTrips(customer.id).filter(t => {
          const d = new Date(t.date).getTime();
          return d >= startOfDay(rangeFrom).getTime() && d <= endOfDay(rangeTo).getTime();
        });
        const total = customerTrips.reduce((s, t) => s + tripAmount(t), 0);
        const paid = customerTrips.reduce((s, t) => s + tripPaid(t), 0);
        return { id: customer.id, name: customer.name, tripCount: customerTrips.length, netPayable: total - paid };
      })
      .filter(c => c.tripCount > 0)
      .sort((a, b) => b.tripCount - a.tripCount)
      .slice(0, 5);
  }, [customers, getCustomerTrips, rangeFrom, rangeTo]);

  const greetingHour = new Date().getHours();
  const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';

  const kpiCards = [
    {
      key: 'customers',
      label: 'Active Customers',
      value: totalCustomers.toLocaleString('en-IN'),
      icon: <Person fontSize="small" />,
      color: EDITORIAL_TOKENS.orange,
      trendVal: customersTrend,
      sparkline: null,
      onClick: () => navigate('/customers'),
    },
    {
      key: 'trips',
      label: 'Total Trips',
      value: totalTrips.toLocaleString('en-IN'),
      icon: <LocalShipping fontSize="small" />,
      color: isDark ? '#94A3B8' : EDITORIAL_TOKENS.navy,
      trendVal: tripsTrend,
      sparkline: tripsSparkline,
      onClick: () => navigate('/trips', { state: { from: toInputValue(rangeFrom), to: toInputValue(rangeTo) } }),
    },
    {
      key: 'revenue',
      label: 'Total Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      icon: <AccountBalanceWallet fontSize="small" />,
      color: EDITORIAL_TOKENS.emerald,
      trendVal: revenueTrend,
      sparkline: revenueSparkline,
      onClick: undefined,
    },
    {
      key: 'avg',
      label: 'Avg. Trip Value',
      value: `₹${avgTripValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`,
      icon: <TrendingUp fontSize="small" />,
      color: '#6366F1',
      trendVal: avgTrend,
      sparkline: null,
      onClick: undefined,
    },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2.5, sm: 3 } }}>
      {/* Editorial Header Row */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box>
          <Typography
            sx={{
              color: 'text.secondary',
              fontFamily: FONT_UI,
              fontSize: '0.82rem',
              fontWeight: 600,
              letterSpacing: '0.02em',
              mb: 0.25,
            }}
          >
            {greeting}, {user?.name || 'Operations Lead'}
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontFamily: FONT_HEADLINE,
              fontWeight: 600,
              letterSpacing: '-0.4px',
              color: 'text.primary',
              fontSize: { xs: '1.65rem', sm: '2rem' },
              lineHeight: 1.15,
            }}
          >
            Business Overview
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.875rem', mt: 0.25 }}>
            Live fleet earnings, collection velocity, and customer ledger performance.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          onClick={e => setPickerAnchor(e.currentTarget)}
          startIcon={<CalendarMonth fontSize="small" />}
          endIcon={<ExpandMore fontSize="small" />}
          sx={{
            ...secondaryNavyOutlineBtnSx(isDark),
            ...tabularNumsSx,
            borderRadius: '9999px',
            px: 2,
            height: 38,
            whiteSpace: 'nowrap',
          }}
        >
          {formatShort(rangeFrom, rangeFrom.getFullYear() !== rangeTo.getFullYear())} – {formatShort(rangeTo, rangeFrom.getFullYear() !== rangeTo.getFullYear())}
        </Button>

        <Popover
          open={Boolean(pickerAnchor)}
          anchorEl={pickerAnchor}
          onClose={() => setPickerAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{
            paper: {
              sx: {
                borderRadius: '12px',
                border: `1px solid ${theme.palette.divider}`,
                boxShadow: '0 12px 32px rgba(15,23,42,0.14)',
              },
            },
          }}
        >
          <Box sx={{ p: 2.5, bgcolor: 'background.paper', minWidth: 290 }}>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              {[{ label: '7D', days: 7 }, { label: '30D', days: 30 }, { label: '90D', days: 90 }].map(preset => (
                <Chip
                  key={preset.label}
                  label={preset.label}
                  onClick={() => applyPreset(preset.days)}
                  sx={{ ...editorialBadgeSx('orange', isDark), cursor: 'pointer', fontVariantNumeric: 'tabular-nums' }}
                />
              ))}
            </Box>
            <Typography sx={{ color: 'text.secondary', fontSize: 12, fontWeight: 700, mb: 1 }}>
              Financial Year (31 Mar – 30 Mar)
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              {financialYearOptions.map(startYear => (
                <Chip
                  key={startYear}
                  label={`FY ${startYear}–${String(startYear + 1).slice(-2)}`}
                  onClick={() => applyFinancialYear(startYear)}
                  sx={{ ...editorialBadgeSx('subtle', isDark), cursor: 'pointer', fontVariantNumeric: 'tabular-nums' }}
                />
              ))}
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <TextField
                label="From" type="date" size="small" value={draftFrom}
                onChange={e => setDraftFrom(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="To" type="date" size="small" value={draftTo}
                onChange={e => setDraftTo(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <Button variant="contained" onClick={applyCustomRange} sx={primaryOrangeBtnSx}>
                Apply Range
              </Button>
            </Box>
          </Box>
        </Popover>
      </Box>

      {/* KPI Cards */}
      {showSkeleton ? <StatCardsSkeleton count={4} /> : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, 1fr)',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(4, 1fr)',
            },
            gap: { xs: 1.5, sm: 2.25 },
            alignItems: 'stretch',
          }}
        >
          {kpiCards.map(card => (
            <EditorialHoverCard key={card.key}>
              <Card
                onClick={card.onClick}
                sx={{
                  height: '100%',
                  ...editorialCardSx(isDark),
                  cursor: card.onClick ? 'pointer' : 'default',
                  '&:hover': {
                    borderColor: isDark ? '#334155' : EDITORIAL_TOKENS.borderStrong,
                    boxShadow: isDark ? 'none' : EDITORIAL_TOKENS.hoverShadow,
                  },
                }}
              >
                <CardContent sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, gap: 1 }}>
                    <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: { xs: '0.78rem', sm: '0.84rem' } }}>
                      {card.label}
                    </Typography>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '8px',
                        bgcolor: isDark ? 'rgba(255,255,255,0.06)' : EDITORIAL_TOKENS.surfaceSubtle,
                        border: `1px solid ${theme.palette.divider}`,
                        color: card.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {card.icon}
                    </Box>
                  </Box>

                  <Typography
                    sx={{
                      fontFamily: FONT_HEADLINE,
                      fontWeight: 600,
                      color: 'text.primary',
                      lineHeight: 1.15,
                      fontSize: { xs: '1.35rem', sm: '1.75rem' },
                      ...tabularNumsSx,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {card.value}
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1.25, gap: 1 }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.4,
                        px: 1,
                        py: 0.25,
                        ...(card.trendVal.up ? editorialBadgeSx('emerald', isDark) : editorialBadgeSx('error', isDark)),
                      }}
                    >
                      {card.trendVal.up ? <TrendingUp sx={{ fontSize: 13 }} /> : <TrendingDown sx={{ fontSize: 13 }} />}
                      <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, ...tabularNumsSx }}>
                        {card.trendVal.pct}%
                      </Typography>
                      <Typography sx={{ fontSize: '0.68rem', opacity: 0.85, display: { xs: 'none', sm: 'inline' } }}>
                        vs {rangeDays}d
                      </Typography>
                    </Box>

                    {card.sparkline && (
                      <Box sx={{ width: { xs: 44, sm: 68 }, height: 24 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={card.sparkline} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
                            <defs>
                              <linearGradient id={`spark-${card.key}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={card.color} stopOpacity={0.35} />
                                <stop offset="100%" stopColor={card.color} stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="value" stroke={card.color} strokeWidth={1.75} fill={`url(#spark-${card.key})`} isAnimationActive={false} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </Box>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </EditorialHoverCard>
          ))}
        </Box>
      )}

      {/* Revenue chart + Collection donut + Today's summary */}
      {showSkeleton ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.6fr 1fr 1fr' }, gap: { xs: 2, sm: 2.5 } }}>
          <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, ...editorialCardSx(isDark) }}><PanelSkeleton height={260} /></Paper>
          <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, ...editorialCardSx(isDark) }}><PanelSkeleton height={170} /></Paper>
          <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.5 }, ...editorialCardSx(isDark) }}><PanelSkeleton height={170} /></Paper>
        </Box>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1.6fr 1fr 1fr' },
            gap: { xs: 2, sm: 2.25 },
            alignItems: 'stretch',
          }}
        >
          <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark), minWidth: 0 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
              <Box>
                <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
                  Revenue Overview
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.82rem', ...tabularNumsSx }}>
                  Total ₹{totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1.5, fontSize: '0.75rem', fontWeight: 600 }}>
                <Box component="span" sx={{ color: EDITORIAL_TOKENS.emerald, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                  <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: EDITORIAL_TOKENS.emerald }} /> Collected
                </Box>
                <Box component="span" sx={{ color: EDITORIAL_TOKENS.error, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                  <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: EDITORIAL_TOKENS.error }} /> Pending
                </Box>
              </Box>
            </Box>

            <Box sx={{ width: '100%', height: { xs: 200, sm: 255 } }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySeries} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="collectedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={EDITORIAL_TOKENS.emerald} stopOpacity={0.28} />
                      <stop offset="100%" stopColor={EDITORIAL_TOKENS.emerald} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="pendingGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={EDITORIAL_TOKENS.error} stopOpacity={0.22} />
                      <stop offset="100%" stopColor={EDITORIAL_TOKENS.error} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                  <XAxis dataKey="date" stroke={theme.palette.text.secondary} fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke={theme.palette.text.secondary} fontSize={11} tickLine={false} axisLine={false} width={54} />
                  <RTooltip
                    contentStyle={{
                      background: theme.palette.background.paper,
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 10,
                      color: theme.palette.text.primary,
                      boxShadow: '0 8px 20px rgba(15,23,42,0.1)',
                    }}
                  />
                  <Area type="monotone" dataKey="collected" name="Collected" stroke={EDITORIAL_TOKENS.emerald} strokeWidth={2} fill="url(#collectedGrad)" isAnimationActive={false} />
                  <Area type="monotone" dataKey="pending" name="Pending" stroke={EDITORIAL_TOKENS.error} strokeWidth={2} fill="url(#pendingGrad)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>

          <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark), minWidth: 0, display: 'flex', flexDirection: 'column' }}>
            <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, color: 'text.primary', fontSize: '1.1rem', mb: 1.5 }}>
              Collection Summary
            </Typography>
            <Box sx={{ position: 'relative', width: '100%', height: { xs: 145, sm: 170 } }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[{ name: 'Collected', value: collectedRevenue || 0.0001 }, { name: 'Pending', value: pendingRevenue || 0 }]}
                    dataKey="value" innerRadius="68%" outerRadius="100%" startAngle={90} endAngle={-270} isAnimationActive={false}
                  >
                    {DONUT_COLORS.map(color => <Cell key={color} fill={color} stroke="none" />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, color: 'text.primary', fontSize: '1.5rem', ...tabularNumsSx }}>
                  {collectedPct}%
                </Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>Collected</Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.9, mt: 'auto', pt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography component="div" sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary', fontSize: '0.82rem' }}>
                  <Box component="span" sx={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', bgcolor: EDITORIAL_TOKENS.emerald }} /> Collected
                </Typography>
                <Typography sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.84rem', ...tabularNumsSx }}>
                  ₹{collectedRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography component="div" sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary', fontSize: '0.82rem' }}>
                  <Box component="span" sx={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', bgcolor: EDITORIAL_TOKENS.error }} /> Pending
                </Typography>
                <Typography sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.84rem', ...tabularNumsSx }}>
                  ₹{pendingRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 1, mt: 0.25, borderTop: `1px solid ${theme.palette.divider}` }}>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.82rem', fontWeight: 600 }}>Total Billed</Typography>
                <Typography sx={{ color: EDITORIAL_TOKENS.orangeHover, fontWeight: 700, fontSize: '0.88rem', ...tabularNumsSx }}>
                  ₹{totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </Typography>
              </Box>
            </Box>
          </Paper>

          <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark), minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
              Today's Pulse
            </Typography>
            <Box
              sx={{
                p: 1.75,
                borderRadius: '10px',
                bgcolor: isDark ? 'rgba(255,255,255,0.04)' : EDITORIAL_TOKENS.surfaceSubtle,
                border: `1px solid ${theme.palette.divider}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                <Avatar sx={{ bgcolor: EDITORIAL_TOKENS.orangeTint, color: EDITORIAL_TOKENS.orangeHover, width: 38, height: 38, borderRadius: '8px' }} variant="rounded">
                  <LocalShipping fontSize="small" />
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, color: 'text.primary', fontSize: '1.25rem', lineHeight: 1.15, ...tabularNumsSx }}>
                    {todaysTrips.length}
                  </Typography>
                  <Typography sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>Trips Logged Today</Typography>
                </Box>
              </Box>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.4,
                  px: 1,
                  py: 0.25,
                  ...(todaysTripsTrend.up ? editorialBadgeSx('emerald', isDark) : editorialBadgeSx('error', isDark)),
                }}
              >
                {todaysTripsTrend.up ? <TrendingUp sx={{ fontSize: 13 }} /> : <TrendingDown sx={{ fontSize: 13 }} />}
                <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, ...tabularNumsSx }}>{todaysTripsTrend.pct}%</Typography>
              </Box>
            </Box>

            <Box
              sx={{
                p: 1.75,
                borderRadius: '10px',
                bgcolor: isDark ? 'rgba(255,255,255,0.04)' : EDITORIAL_TOKENS.surfaceSubtle,
                border: `1px solid ${theme.palette.divider}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                <Avatar sx={{ bgcolor: EDITORIAL_TOKENS.emeraldTint, color: EDITORIAL_TOKENS.onEmeraldTint, width: 38, height: 38, borderRadius: '8px' }} variant="rounded">
                  <AccountBalanceWallet fontSize="small" />
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, color: 'text.primary', fontSize: { xs: '1.1rem', lg: '1.08rem', xl: '1.22rem' }, lineHeight: 1.15, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...tabularNumsSx }}>
                    ₹{todaysRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </Typography>
                  <Typography sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>Today's Revenue</Typography>
                </Box>
              </Box>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.4,
                  px: 1,
                  py: 0.25,
                  ...(todaysRevenueTrend.up ? editorialBadgeSx('emerald', isDark) : editorialBadgeSx('error', isDark)),
                }}
              >
                {todaysRevenueTrend.up ? <TrendingUp sx={{ fontSize: 13 }} /> : <TrendingDown sx={{ fontSize: 13 }} />}
                <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, ...tabularNumsSx }}>{todaysRevenueTrend.pct}%</Typography>
              </Box>
            </Box>

            <Typography sx={{ color: 'text.secondary', fontSize: '0.75rem', mt: 'auto' }}>
              Compared against yesterday's trip & billing volume.
            </Typography>
          </Paper>
        </Box>
      )}

      {/* Recent Trips + Top Customers */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.35fr 1fr' }, gap: { xs: 2, sm: 2.25 } }}>
        <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark), minWidth: 0 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
              Recent Trips
            </Typography>
            {trips.length > 0 && (
              <Button
                size="small"
                onClick={() => navigate('/trips', { state: { from: toInputValue(rangeFrom), to: toInputValue(rangeTo) } })}
                sx={{ color: EDITORIAL_TOKENS.orangeHover, fontWeight: 700 }}
              >
                View All Trips
              </Button>
            )}
          </Box>
          {recentTrips.length === 0 ? (
            <EmptyState
              size="compact"
              icon={<LocalShipping />}
              title="No trips recorded yet"
              description="Approved trips will show up here as they come in."
            />
          ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', minWidth: 500 }}>
                <Box component="thead" sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.04)' : EDITORIAL_TOKENS.surfaceSubtle }}>
                  <Box component="tr">
                    {['Customer', 'Route', 'Date', 'Amount', 'Status'].map((h, i) => (
                      <Box
                        component="th"
                        key={h}
                        sx={{
                          textAlign: h === 'Amount' || h === 'Status' ? 'right' : 'left',
                          color: isDark ? '#CBD5E1' : EDITORIAL_TOKENS.onSurfaceSubtle,
                          fontFamily: FONT_UI,
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                          py: 1.2,
                          px: 1.25,
                          pl: i === 0 ? 1.5 : 1.25,
                          pr: i === 4 ? 1.5 : 1.25,
                          borderBottom: `1px solid ${theme.palette.divider}`,
                        }}
                      >
                        {h}
                      </Box>
                    ))}
                  </Box>
                </Box>
                <Box component="tbody">
                  {recentTrips.map(trip => {
                    const customer = customers.find(c => c.id === trip.customerId);
                    const clickable = Boolean(trip.customerId);
                    return (
                      <Box
                        component="tr"
                        key={trip.id}
                        onClick={() => clickable && navigate(`/customer/${trip.customerId}`)}
                        sx={{
                          cursor: clickable ? 'pointer' : 'default',
                          '&:hover td': clickable ? { bgcolor: isDark ? 'rgba(255,255,255,0.04)' : EDITORIAL_TOKENS.surfaceSubtle } : {},
                        }}
                      >
                        <Box component="td" sx={{ py: 1.35, pl: 1.5, pr: 1.25, borderBottom: `1px solid ${theme.palette.divider}` }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar
                              sx={{
                                width: 28,
                                height: 28,
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                bgcolor: isDark ? 'rgba(249,115,22,0.16)' : EDITORIAL_TOKENS.navy,
                                color: isDark ? '#FB923C' : '#FFFFFF',
                              }}
                            >
                              {(customer?.name || trip.customerName || '?').slice(0, 2).toUpperCase()}
                            </Avatar>
                            <Typography sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
                              {customer?.name || trip.customerName || 'Unknown'}
                            </Typography>
                          </Box>
                        </Box>
                        <Box component="td" sx={{ py: 1.35, px: 1.25, borderBottom: `1px solid ${theme.palette.divider}`, color: 'text.secondary', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                          {trip.pickupLocation} → {trip.dropLocation}
                          {trip.vehicleNumber ? (
                            <Box component="span" sx={{ ml: 1, fontFamily: FONT_MONO, fontSize: '0.72rem', color: 'text.secondary' }}>
                              · {trip.vehicleNumber}
                            </Box>
                          ) : null}
                        </Box>
                        <Box component="td" sx={{ py: 1.35, px: 1.25, borderBottom: `1px solid ${theme.palette.divider}`, color: 'text.secondary', fontSize: '0.8rem', whiteSpace: 'nowrap', ...tabularNumsSx }}>
                          {new Date(trip.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        </Box>
                        <Box component="td" sx={{ py: 1.35, px: 1.25, borderBottom: `1px solid ${theme.palette.divider}`, textAlign: 'right', fontWeight: 600, color: 'text.primary', fontSize: '0.84rem', whiteSpace: 'nowrap', ...tabularNumsSx }}>
                          ₹{tripAmount(trip).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                        </Box>
                        <Box component="td" sx={{ py: 1.35, pl: 1.25, pr: 1.5, borderBottom: `1px solid ${theme.palette.divider}`, textAlign: 'right' }}>
                          <Chip
                            label={trip.isPaid ? 'Paid' : 'Pending'}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: '0.68rem',
                              ...(trip.isPaid ? editorialBadgeSx('emerald', isDark) : editorialBadgeSx('orange', isDark)),
                            }}
                          />
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            </Box>
          )}
        </Paper>

        <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark), minWidth: 0 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, color: 'text.primary', fontSize: '1.1rem' }}>
              Top Customers
            </Typography>
            {customers.length > 0 && (
              <Button size="small" onClick={() => navigate('/customers')} sx={{ color: EDITORIAL_TOKENS.orangeHover, fontWeight: 700 }}>
                View All
              </Button>
            )}
          </Box>
          {topCustomers.length === 0 ? (
            <EmptyState
              size="compact"
              icon={<QueryStats />}
              title="Nothing in this range yet"
              description="Try a wider date range to see your top customers."
            />
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {topCustomers.map((customer, index) => (
                <Box
                  key={customer.id}
                  onClick={() => navigate(`/customer/${customer.id}`)}
                  sx={{
                    p: 1.5,
                    borderRadius: '10px',
                    backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : EDITORIAL_TOKENS.surfaceSubtle,
                    border: `1px solid ${theme.palette.divider}`,
                    transition: 'background-color 150ms ease, border-color 150ms ease, transform 150ms ease',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    '&:hover': {
                      bgcolor: isDark ? 'rgba(255,255,255,0.06)' : EDITORIAL_TOKENS.surface,
                      borderColor: isDark ? '#334155' : EDITORIAL_TOKENS.borderStrong,
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
                    <Avatar
                      sx={{
                        bgcolor: isDark ? 'rgba(249,115,22,0.16)' : EDITORIAL_TOKENS.navy,
                        color: isDark ? '#FB923C' : '#FFFFFF',
                        width: 32,
                        height: 32,
                        mr: 1.5,
                        fontSize: 12,
                        fontWeight: 700,
                        flexShrink: 0,
                        ...tabularNumsSx,
                      }}
                    >
                      {index + 1}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.86rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {customer.name}
                      </Typography>
                      <Typography sx={{ color: 'text.secondary', fontSize: '0.75rem', ...tabularNumsSx }}>
                        {customer.tripCount} trip{customer.tripCount === 1 ? '' : 's'}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography sx={{ color: 'text.secondary', fontSize: '0.68rem', lineHeight: 1.2 }}>Net Payable</Typography>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          ...tabularNumsSx,
                          color: customer.netPayable > 0 ? EDITORIAL_TOKENS.error : EDITORIAL_TOKENS.emerald,
                        }}
                      >
                        ₹{customer.netPayable.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </Typography>
                    </Box>
                    <ArrowForward sx={{ fontSize: 16, color: 'text.secondary' }} />
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default Dashboard;
