import { useState } from 'react';
import {
  Box, Typography, Paper, List, TextField, InputAdornment, IconButton, Chip, Button, useTheme,
} from '@mui/material';
import { Search, Clear, LocationOn, CalendarMonth, LocalShipping, Person, SearchOff } from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import EmptyState from '../components/EmptyState';
import { ListRowsSkeleton } from '../components/Skeletons';
import {
  EDITORIAL_TOKENS,
  EditorialHoverCard,
  FONT_HEADLINE,
  FONT_MONO,
  editorialBadgeSx,
  editorialCardSx,
  tabularNumsSx,
} from '../theme/editorialTheme';

interface AllTripsNavState {
  from?: string;
  to?: string;
}

const AllTrips = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { trips, isLoading } = useAppContext();
  const showSkeleton = isLoading && trips.length === 0;
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const navState = location.state as AllTripsNavState | null;
  const [dateFrom, setDateFrom] = useState(navState?.from || '');
  const [dateTo, setDateTo] = useState(navState?.to || '');
  const isDateFiltered = Boolean(dateFrom || dateTo);

  const sortedTrips = [...trips].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const fromBound = dateFrom ? new Date(`${dateFrom}T00:00:00`) : null;
  const toBound = dateTo ? new Date(`${dateTo}T23:59:59.999`) : null;
  const dateFilteredTrips = sortedTrips.filter(trip => {
    const tripDate = new Date(trip.date);
    if (fromBound && tripDate < fromBound) return false;
    if (toBound && tripDate > toBound) return false;
    return true;
  });

  const visibleTrips = dateFilteredTrips.filter(trip => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      (trip.customerName || '').toLowerCase().includes(q) ||
      (trip.driverName || '').toLowerCase().includes(q) ||
      trip.pickupLocation.toLowerCase().includes(q) ||
      trip.dropLocation.toLowerCase().includes(q) ||
      (trip.vehicleNumber || '').toLowerCase().includes(q)
    );
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box>
        <Typography
          component="h1"
          sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '1.75rem' }, letterSpacing: '-0.3px', color: 'text.primary' }}
        >
          All Trips Ledger
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25, ...tabularNumsSx }}>
          Every approved trip across all customers and drivers ({trips.length} total).
        </Typography>
      </Box>

      <Paper elevation={0} sx={{ p: 1.5, ...editorialCardSx(isDark), display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
        <TextField
          placeholder="Search customer, driver, truck, or route..."
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          sx={{ width: { xs: '100%', sm: '360px' } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
              </InputAdornment>
            ),
            endAdornment: searchTerm && (
              <InputAdornment position="end">
                <IconButton aria-label="clear search" onClick={() => setSearchTerm('')} edge="end" size="small" sx={{ color: 'text.secondary' }}>
                  <Clear fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        <TextField
          label="From" type="date" size="small"
          value={dateFrom} onChange={e => setDateFrom(e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ minWidth: 150 }}
        />
        <TextField
          label="To" type="date" size="small"
          value={dateTo} onChange={e => setDateTo(e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ minWidth: 150 }}
        />
        {isDateFiltered && (
          <Button size="small" startIcon={<Clear />} onClick={() => { setDateFrom(''); setDateTo(''); }} sx={{ color: 'text.secondary' }}>
            Clear dates
          </Button>
        )}
      </Paper>

      <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark) }}>
        <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: '1.05rem', mb: 2, color: 'text.primary', ...tabularNumsSx }}>
          {visibleTrips.length} {visibleTrips.length === 1 ? 'trip' : 'trips'} shown
          {isDateFiltered && (
            <Typography component="span" variant="body2" sx={{ ml: 1, color: 'text.secondary', fontWeight: 500 }}>
              (of {trips.length} total, date filtered)
            </Typography>
          )}
        </Typography>

        {showSkeleton ? (
          <ListRowsSkeleton />
        ) : visibleTrips.length === 0 ? (
          searchTerm ? (
            <EmptyState
              icon={<SearchOff />}
              title="No trips match your search"
              description="Try a different customer, driver, or route."
              action={{ label: 'Clear search', onClick: () => setSearchTerm('') }}
            />
          ) : isDateFiltered ? (
            <EmptyState
              icon={<SearchOff />}
              title="No trips in this date range"
              description="Try widening the From/To dates."
              action={{ label: 'Clear dates', onClick: () => { setDateFrom(''); setDateTo(''); } }}
            />
          ) : (
            <EmptyState
              icon={<LocalShipping />}
              title="No trips recorded yet"
              description="Trips you approve or add will show up here."
            />
          )
        ) : (
          <List sx={{ p: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {visibleTrips.map(trip => (
              <EditorialHoverCard key={trip.id} fullHeight={false}>
                <Box
                  onClick={() => trip.customerId && navigate(`/customer/${trip.customerId}`)}
                  sx={{
                    p: 2,
                    borderRadius: '10px',
                    backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : EDITORIAL_TOKENS.surface,
                    border: `1px solid ${theme.palette.divider}`,
                    cursor: trip.customerId ? 'pointer' : 'default',
                    transition: 'border-color 150ms ease, box-shadow 150ms ease',
                    '&:hover': trip.customerId ? {
                      borderColor: isDark ? '#334155' : EDITORIAL_TOKENS.borderStrong,
                      boxShadow: isDark ? 'none' : EDITORIAL_TOKENS.hoverShadow,
                    } : {},
                  }}
                >
                  <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 1, mb: 0.75 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Person sx={{ color: EDITORIAL_TOKENS.orange, fontSize: 19 }} />
                      <Typography sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.96rem' }}>
                        {trip.customerName || 'Walk-in Customer'}
                      </Typography>
                      {trip.vehicleNumber && (
                        <Chip
                          size="small"
                          label={trip.vehicleNumber}
                          sx={{ height: 22, fontFamily: FONT_MONO, fontSize: '0.7rem', ...editorialBadgeSx('subtle', isDark) }}
                        />
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: '1.08rem', color: trip.isPaid ? EDITORIAL_TOKENS.emerald : EDITORIAL_TOKENS.error, ...tabularNumsSx }}>
                        ₹{Number(trip.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </Typography>
                      <Chip
                        label={trip.isPaid ? 'Paid' : 'Unpaid'}
                        size="small"
                        sx={trip.isPaid ? editorialBadgeSx('emerald', isDark) : editorialBadgeSx('error', isDark)}
                      />
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <LocationOn sx={{ mr: 0.5, color: 'text.secondary', fontSize: 16 }} />
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>{trip.pickupLocation} → {trip.dropLocation}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <CalendarMonth sx={{ mr: 0.5, color: 'text.secondary', fontSize: 16 }} />
                      <Typography variant="body2" sx={{ color: 'text.secondary', ...tabularNumsSx }}>{new Date(trip.date).toLocaleDateString('en-IN')}</Typography>
                    </Box>
                    {trip.driverName && (
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <LocalShipping sx={{ mr: 0.5, color: 'text.secondary', fontSize: 16 }} />
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{trip.driverName}</Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              </EditorialHoverCard>
            ))}
          </List>
        )}
      </Paper>
    </Box>
  );
};

export default AllTrips;
