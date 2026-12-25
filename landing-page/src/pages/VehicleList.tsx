import { useMemo, useState } from 'react';
import {
  Autocomplete, Box, Typography, Card, CardContent, Avatar, List, Paper, TextField, InputAdornment, IconButton,
  Chip, useTheme, Button, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem,
} from '@mui/material';
import {
  Search, Clear, Add, Garage, LocalShipping, ArrowForward, Person, Speed, WarningAmber,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import EmptyState from '../components/EmptyState';
import { ListRowsSkeleton } from '../components/Skeletons';
import { documentStatus } from '../utils/documentStatus';
import { currentOdometer, tripIncome, tripsForVehicle } from '../utils/vehicleStats';
import {
  EDITORIAL_TOKENS,
  EditorialHoverCard,
  FONT_HEADLINE,
  FONT_MONO,
  editorialBadgeSx,
  editorialCardSx,
  primaryOrangeBtnSx,
  secondaryNavyOutlineBtnSx,
  tabularNumsSx,
} from '../theme/editorialTheme';

const ADD_FORM_DOCUMENTS = [
  { key: 'puc', label: 'PUC' },
  { key: 'insurance', label: 'Insurance' },
  { key: 'fitness', label: 'Fitness Certificate' },
  { key: 'permit', label: 'Permit' },
] as const;

type DocKey = typeof ADD_FORM_DOCUMENTS[number]['key'];

const VEHICLE_TYPES = ['Truck', 'Tempo', 'Trailer', 'Tanker', 'Pickup', 'Mini Truck', 'Container'];

const EMPTY_FORM = {
  vehicleNumber: '',
  vehicleType: '',
  assignedDriverId: '',
  puc: '',
  insurance: '',
  fitness: '',
  permit: '',
};

const VehicleList = () => {
  const { vehicles, trips, drivers, isLoading, addVehicle } = useAppContext();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const toast = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const showSkeleton = isLoading && vehicles.length === 0;

  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const vehicleStats = useMemo(() => vehicles.map(vehicle => {
    const vehicleTrips = tripsForVehicle(vehicle, trips);
    const docsNeedingAttention = vehicle.documents.filter(d => documentStatus(d).state !== 'ok').length;
    return {
      ...vehicle,
      totalTrips: vehicleTrips.length,
      totalIncome: tripIncome(vehicleTrips),
      odometer: currentOdometer(vehicle),
      docsNeedingAttention,
    };
  }), [vehicles, trips]);

  const visibleVehicles = vehicleStats.filter(v => {
    const q = searchTerm.trim().toLowerCase();
    return !q || v.vehicleNumber.toLowerCase().includes(q) || (v.assignedDriverName || '').toLowerCase().includes(q);
  });

  const totalTrips = vehicleStats.reduce((s, v) => s + v.totalTrips, 0);
  const totalIncome = vehicleStats.reduce((s, v) => s + v.totalIncome, 0);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setFormError('');
    setAddOpen(true);
  };

  const handleAdd = async () => {
    const vehicleNumber = form.vehicleNumber.trim();
    if (!vehicleNumber) {
      setFormError('Number plate is required');
      return;
    }
    const documents = ADD_FORM_DOCUMENTS
      .filter(d => form[d.key])
      .map(d => ({ label: d.label, expiryDate: form[d.key] }));

    setSaving(true);
    setFormError('');
    try {
      const vehicle = await addVehicle(vehicleNumber, {
        vehicleType: form.vehicleType.trim() || undefined,
        assignedDriverId: form.assignedDriverId || undefined,
        documents,
      });
      toast.success('Vehicle added.');
      setAddOpen(false);
      navigate(`/vehicle/${vehicle.id}`);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not add vehicle');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography
            component="h1"
            sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '1.75rem' }, letterSpacing: '-0.3px', color: 'text.primary' }}
          >
            Vehicles &amp; Fleet Roster
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            Every truck in your fleet — driver pairings, trips, income, odometer readings, and maintenance.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openAdd} sx={{ ...primaryOrangeBtnSx, whiteSpace: 'nowrap' }}>
          Add Vehicle
        </Button>
      </Box>

      {/* Summary KPI Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: { xs: 1.5, sm: 2.25 } }}>
        <EditorialHoverCard>
          <Card sx={{ height: '100%', ...editorialCardSx(isDark) }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.5, height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>Total Vehicles</Typography>
                <Avatar variant="rounded" sx={{ bgcolor: EDITORIAL_TOKENS.orangeTint, color: EDITORIAL_TOKENS.orangeHover, width: 36, height: 36, borderRadius: '8px' }}>
                  <Garage fontSize="small" />
                </Avatar>
              </Box>
              <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '2rem' }, color: 'text.primary', lineHeight: 1.1, ...tabularNumsSx }}>
                {vehicles.length}
              </Typography>
            </CardContent>
          </Card>
        </EditorialHoverCard>

        <EditorialHoverCard>
          <Card sx={{ height: '100%', ...editorialCardSx(isDark) }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.5, height: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>Total Trips</Typography>
                <Avatar variant="rounded" sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.06)' : EDITORIAL_TOKENS.surfaceSubtle, color: isDark ? '#F8FAFC' : EDITORIAL_TOKENS.navy, width: 36, height: 36, borderRadius: '8px' }}>
                  <LocalShipping fontSize="small" />
                </Avatar>
              </Box>
              <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '2rem' }, color: 'text.primary', lineHeight: 1.1, ...tabularNumsSx }}>
                {totalTrips.toLocaleString('en-IN')}
              </Typography>
            </CardContent>
          </Card>
        </EditorialHoverCard>

        <EditorialHoverCard>
          <Card sx={{ height: '100%', ...editorialCardSx(isDark), gridColumn: { xs: 'span 2', md: 'span 1' } }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.5, height: '100%', minWidth: 0 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>Income Generated</Typography>
                <Chip label="Fleet Gross" size="small" sx={{ height: 22, fontSize: '0.68rem', ...editorialBadgeSx('emerald', isDark) }} />
              </Box>
              <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.35rem', sm: '1.85rem' }, color: 'text.primary', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...tabularNumsSx }}>
                ₹{totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
            </CardContent>
          </Card>
        </EditorialHoverCard>
      </Box>

      {/* Compact Toolbar */}
      <Paper elevation={0} sx={{ p: 1.5, ...editorialCardSx(isDark), display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
        <TextField
          placeholder="Search by number plate or driver..."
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
          {visibleVehicles.length} {visibleVehicles.length === 1 ? 'vehicle' : 'vehicles'} shown
        </Typography>
      </Paper>

      <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark) }}>
        {showSkeleton ? (
          <ListRowsSkeleton />
        ) : visibleVehicles.length === 0 ? (
          searchTerm ? (
            <EmptyState
              icon={<Search />}
              title="No vehicles match your search"
              description="Try a different number plate or driver name."
              action={{ label: 'Clear search', onClick: () => setSearchTerm('') }}
            />
          ) : (
            <EmptyState
              icon={<Garage />}
              title="No vehicles registered yet"
              description="Add your trucks to assign drivers, see trips and income per vehicle, and log maintenance."
              action={{ label: 'Add Vehicle', onClick: openAdd, icon: <Add /> }}
            />
          )
        ) : (
          <List sx={{ p: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {visibleVehicles.map(vehicle => (
              <EditorialHoverCard key={vehicle.id} fullHeight={false}>
                <Box
                  onClick={() => navigate(`/vehicle/${vehicle.id}`)}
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
                    }}
                  >
                    <LocalShipping fontSize="small" />
                  </Avatar>

                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography sx={{ fontFamily: FONT_MONO, fontWeight: 600, fontSize: '0.98rem', color: 'text.primary', letterSpacing: '0.02em' }}>
                        {vehicle.vehicleNumber}
                      </Typography>
                      {vehicle.vehicleType && (
                        <Chip size="small" label={vehicle.vehicleType} sx={{ height: 22, fontSize: '0.7rem', ...editorialBadgeSx('subtle', isDark) }} />
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', columnGap: 2, rowGap: 0.5, mt: 0.6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Person sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>
                          {vehicle.assignedDriverName || 'No driver assigned'}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600, fontSize: '0.82rem', ...tabularNumsSx }}>
                        {vehicle.totalTrips} trips · ₹{vehicle.totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </Typography>
                      {vehicle.odometer !== undefined && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Speed sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem', ...tabularNumsSx }}>
                            {vehicle.odometer.toLocaleString('en-IN')} km
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: { xs: 0, sm: 'auto' } }}>
                    {vehicle.docsNeedingAttention > 0 && (
                      <Chip
                        icon={<WarningAmber sx={{ fontSize: 15 }} />}
                        label={`${vehicle.docsNeedingAttention} doc${vehicle.docsNeedingAttention === 1 ? '' : 's'} due`}
                        size="small"
                        sx={{ ...editorialBadgeSx('orange', isDark), '& .MuiChip-icon': { color: 'inherit' }, ...tabularNumsSx }}
                      />
                    )}
                    <IconButton edge="end" aria-label="details" sx={{ color: 'text.secondary' }}>
                      <ArrowForward fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </EditorialHoverCard>
            ))}
          </List>
        )}
      </Paper>

      {/* Add Vehicle Dialog */}
      <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600 }}>Add Vehicle</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              autoFocus
              required
              label="Number Plate"
              placeholder="e.g. MH12AB1234"
              fullWidth
              value={form.vehicleNumber}
              onChange={e => setForm(prev => ({ ...prev, vehicleNumber: e.target.value.toUpperCase() }))}
              error={Boolean(formError) && !form.vehicleNumber.trim()}
            />
            <Autocomplete
              freeSolo
              options={VEHICLE_TYPES}
              inputValue={form.vehicleType}
              onInputChange={(_e, value) => setForm(prev => ({ ...prev, vehicleType: value }))}
              renderInput={params => (
                <TextField {...params} label="Vehicle Type (Optional)" placeholder="e.g. Truck, Tempo, Trailer" fullWidth />
              )}
            />
            <TextField
              select
              label="Assigned Driver (optional)"
              fullWidth
              value={form.assignedDriverId}
              onChange={e => setForm(prev => ({ ...prev, assignedDriverId: e.target.value }))}
            >
              <MenuItem value="">No driver</MenuItem>
              {drivers.filter(d => d.active).map(d => (
                <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>
              ))}
            </TextField>

            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                Document expiry dates (optional)
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Fill in the ones you have — you'll be reminded before each expires. You can add or change them later.
              </Typography>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2 }}>
              {ADD_FORM_DOCUMENTS.map(doc => (
                <TextField
                  key={doc.key}
                  label={doc.label}
                  type="date"
                  fullWidth
                  value={form[doc.key as DocKey]}
                  onChange={e => setForm(prev => ({ ...prev, [doc.key]: e.target.value }))}
                  InputLabelProps={{ shrink: true }}
                />
              ))}
            </Box>
            {formError && <Typography variant="body2" sx={{ color: EDITORIAL_TOKENS.error }}>{formError}</Typography>}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setAddOpen(false)} sx={secondaryNavyOutlineBtnSx(isDark)}>Cancel</Button>
          <Button onClick={handleAdd} variant="contained" disabled={saving} sx={primaryOrangeBtnSx}>
            {saving ? 'Adding...' : 'Add Vehicle'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VehicleList;
