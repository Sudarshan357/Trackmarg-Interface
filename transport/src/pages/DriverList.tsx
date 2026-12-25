import { useState } from 'react';
import {
  Box, Typography, Card, CardContent, Avatar, List, Paper,
  TextField, InputAdornment, IconButton, Chip, useTheme,
} from '@mui/material';
import { LocalShipping, Search, Phone, ArrowForward, Clear, Groups, PersonSearch } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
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

const DriverList = () => {
  const { drivers, getDriverTrips, group, isLoading } = useAppContext();
  const showSkeleton = isLoading && drivers.length === 0;
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [searchTerm, setSearchTerm] = useState('');

  const driverStats = drivers.map(driver => {
    const driverTrips = getDriverTrips(driver.id);
    const totalTrips = driverTrips.length;
    const totalAmount = driverTrips.reduce((s, t) => s + Number(t.amount || 0), 0);
    return { ...driver, totalTrips, totalAmount };
  });

  const visibleDrivers = driverStats.filter(
    d => d.name.toLowerCase().includes(searchTerm.toLowerCase()) || d.phone.includes(searchTerm)
  );

  const totalTripsAcrossDrivers = driverStats.reduce((s, d) => s + d.totalTrips, 0);
  const totalRevenueAcrossDrivers = driverStats.reduce((s, d) => s + d.totalAmount, 0);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box>
        <Typography
          component="h1"
          sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '1.75rem' }, letterSpacing: '-0.3px', color: 'text.primary' }}
        >
          Drivers &amp; Crew
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
          Everyone who has joined your fleet using code <strong style={{ fontFamily: FONT_MONO }}>{group?.code}</strong>.
        </Typography>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: { xs: 1.5, sm: 2.25 } }}>
        <EditorialHoverCard>
          <Card sx={{ height: '100%', ...editorialCardSx(isDark) }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>Total Drivers</Typography>
                <Avatar variant="rounded" sx={{ bgcolor: EDITORIAL_TOKENS.orangeTint, color: EDITORIAL_TOKENS.orangeHover, width: 36, height: 36, borderRadius: '8px' }}>
                  <Groups fontSize="small" />
                </Avatar>
              </Box>
              <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '2rem' }, color: 'text.primary', lineHeight: 1.1, ...tabularNumsSx }}>
                {drivers.length}
              </Typography>
            </CardContent>
          </Card>
        </EditorialHoverCard>

        <EditorialHoverCard>
          <Card sx={{ height: '100%', ...editorialCardSx(isDark) }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>Total Trips</Typography>
                <Avatar variant="rounded" sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.06)' : EDITORIAL_TOKENS.surfaceSubtle, color: isDark ? '#F8FAFC' : EDITORIAL_TOKENS.navy, width: 36, height: 36, borderRadius: '8px' }}>
                  <LocalShipping fontSize="small" />
                </Avatar>
              </Box>
              <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '2rem' }, color: 'text.primary', lineHeight: 1.1, ...tabularNumsSx }}>
                {totalTripsAcrossDrivers.toLocaleString('en-IN')}
              </Typography>
            </CardContent>
          </Card>
        </EditorialHoverCard>

        <EditorialHoverCard>
          <Card sx={{ height: '100%', ...editorialCardSx(isDark), gridColumn: { xs: 'span 2', md: 'span 1' } }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.5, minWidth: 0 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>Revenue Generated</Typography>
                <Chip label="Crew Total" size="small" sx={{ height: 22, fontSize: '0.68rem', ...editorialBadgeSx('emerald', isDark) }} />
              </Box>
              <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.35rem', sm: '1.85rem' }, color: 'text.primary', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...tabularNumsSx }}>
                ₹{totalRevenueAcrossDrivers.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
            </CardContent>
          </Card>
        </EditorialHoverCard>
      </Box>

      <Paper elevation={0} sx={{ p: 1.5, ...editorialCardSx(isDark), display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
        <TextField
          placeholder="Search drivers by name or phone..."
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          sx={{ width: { xs: '100%', sm: '340px' } }}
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
        <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600, px: 1, ...tabularNumsSx }}>
          {visibleDrivers.length} {visibleDrivers.length === 1 ? 'driver' : 'drivers'}
        </Typography>
      </Paper>

      <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark) }}>
        {showSkeleton ? (
          <ListRowsSkeleton />
        ) : visibleDrivers.length === 0 ? (
          searchTerm ? (
            <EmptyState
              icon={<PersonSearch />}
              title="No drivers match your search"
              description="Try a different name or phone number."
              action={{ label: 'Clear search', onClick: () => setSearchTerm('') }}
            />
          ) : (
            <EmptyState
              icon={<Groups />}
              title="No drivers have joined yet"
              description={`Share your group code (${group?.code}) with a driver so they can join.`}
            />
          )
        ) : (
          <List sx={{ p: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {visibleDrivers.map(driver => (
              <EditorialHoverCard key={driver.id} fullHeight={false}>
                <Box
                  onClick={() => navigate(`/driver/${driver.id}`)}
                  sx={{
                    p: 2,
                    borderRadius: '10px',
                    backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : EDITORIAL_TOKENS.surface,
                    border: `1px solid ${theme.palette.divider}`,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: { xs: 1.25, sm: 2 },
                    transition: 'border-color 150ms ease, box-shadow 150ms ease',
                    '&:hover': {
                      borderColor: isDark ? '#334155' : EDITORIAL_TOKENS.borderStrong,
                      boxShadow: isDark ? 'none' : EDITORIAL_TOKENS.hoverShadow,
                    },
                  }}
                >
                  <Avatar
                    variant="rounded"
                    sx={{
                      bgcolor: isDark ? 'rgba(249,115,22,0.16)' : EDITORIAL_TOKENS.navy,
                      color: isDark ? '#FB923C' : '#FFFFFF',
                      borderRadius: '10px',
                      width: 42,
                      height: 42,
                      fontWeight: 700,
                    }}
                  >
                    {driver.name.slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.96rem' }}>
                        {driver.name}
                      </Typography>
                      {driver.userCode && (
                        <Chip
                          size="small"
                          label={driver.userCode}
                          sx={{ height: 22, fontFamily: FONT_MONO, fontSize: '0.7rem', ...editorialBadgeSx('orange', isDark) }}
                        />
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, mt: 0.4, flexWrap: 'wrap', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Phone sx={{ fontSize: 13, mr: 0.5, color: 'text.secondary' }} />
                        <Typography variant="body2" sx={{ color: 'text.secondary', fontFamily: FONT_MONO, fontSize: '0.78rem', ...tabularNumsSx }}>
                          {driver.phone}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.82rem', ...tabularNumsSx }}>
                        {driver.totalTrips} trips · ₹{driver.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: { xs: 0, sm: 'auto' } }}>
                    {!driver.active ? (
                      <Chip label="Inactive" size="small" sx={editorialBadgeSx('error', isDark)} />
                    ) : (
                      <Chip label="Active" size="small" sx={editorialBadgeSx('emerald', isDark)} />
                    )}
                    <IconButton aria-label="details" size="small" sx={{ color: 'text.secondary' }}>
                      <ArrowForward fontSize="small" />
                    </IconButton>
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

export default DriverList;
