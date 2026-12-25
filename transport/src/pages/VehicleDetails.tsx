import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Typography, Paper, Avatar, IconButton, Chip, useTheme, Button, Tabs, Tab, TextField,
  MenuItem, Dialog, DialogTitle, DialogContent, DialogActions, Autocomplete, InputAdornment,
} from '@mui/material';
import {
  ArrowBack, LocalShipping, Person, Edit, DeleteOutline, Add, Build, Speed, LocationOn,
  CalendarMonth, VerifiedUser, WarningAmber, ErrorOutline, Description, Search,
} from '@mui/icons-material';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../components/ToastProvider';
import EmptyState from '../components/EmptyState';
import type { VehicleDocument } from '../types';
import { documentStatus, DEFAULT_REMINDER_DAYS, type DocumentStatus } from '../utils/documentStatus';
import { currentOdometer, maintenanceCost, tripIncome, tripsForVehicle } from '../utils/vehicleStats';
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

const VEHICLE_TYPES = ['Truck', 'Tempo', 'Trailer', 'Tanker', 'Pickup', 'Mini Truck', 'Container'];
const MAINTENANCE_TYPES = [
  'Tyre Change', 'Engine Oil Change', 'General Service', 'Brake Work', 'Battery', 'Clutch',
  'Wheel Alignment', 'Repair',
];
const DOCUMENT_LABELS = ['Insurance', 'PUC', 'Fitness Certificate', 'Permit', 'National Permit', 'Road Tax'];

const todayLocalDateString = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
};

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

function statusMeta(status: DocumentStatus, isDark: boolean) {
  if (status.state === 'expired') {
    return {
      color: isDark ? '#FCA5A5' : EDITORIAL_TOKENS.onErrorTint,
      bg: isDark ? 'rgba(185,26,36,0.22)' : EDITORIAL_TOKENS.errorTint,
      icon: <ErrorOutline sx={{ fontSize: 16 }} />,
      label: `Expired ${Math.abs(status.daysUntilExpiry)}d ago`,
    };
  }
  if (status.state === 'due-soon') {
    return {
      color: isDark ? '#FB923C' : EDITORIAL_TOKENS.onOrangeTint,
      bg: isDark ? 'rgba(249,115,22,0.18)' : EDITORIAL_TOKENS.orangeTint,
      icon: <WarningAmber sx={{ fontSize: 16 }} />,
      label: status.daysUntilExpiry === 0 ? 'Expires today' : `Due in ${status.daysUntilExpiry}d`,
    };
  }
  return {
    color: isDark ? '#34D399' : EDITORIAL_TOKENS.onEmeraldTint,
    bg: isDark ? 'rgba(16,185,129,0.16)' : EDITORIAL_TOKENS.emeraldTint,
    icon: <VerifiedUser sx={{ fontSize: 16 }} />,
    label: `Valid · ${status.daysUntilExpiry}d left`,
  };
}

const emptyMaintenanceForm = () => ({ type: '', date: todayLocalDateString(), odometer: '', cost: '', notes: '' });
const EMPTY_DOC_FORM = { label: '', expiryDate: '' };

const VehicleDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const toast = useToast();
  const {
    vehicles, trips, drivers, updateVehicle, deleteVehicle,
    addVehicleMaintenance, deleteVehicleMaintenance,
    addVehicleDocument, updateVehicleDocument, deleteVehicleDocument,
  } = useAppContext();

  const vehicle = vehicles.find(v => v.id === id);
  const [tab, setTab] = useState(0);
  const [maintenanceSearch, setMaintenanceSearch] = useState('');

  const [numberDialogOpen, setNumberDialogOpen] = useState(false);
  const [numberDraft, setNumberDraft] = useState('');
  const [typeDraft, setTypeDraft] = useState('');
  const [numberError, setNumberError] = useState('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const [maintenanceOpen, setMaintenanceOpen] = useState(false);
  const [maintenanceForm, setMaintenanceForm] = useState(emptyMaintenanceForm);
  const [maintenanceError, setMaintenanceError] = useState('');

  const [docDialog, setDocDialog] = useState<{ document?: VehicleDocument } | null>(null);
  const [docForm, setDocForm] = useState(EMPTY_DOC_FORM);
  const [docError, setDocError] = useState('');

  const [saving, setSaving] = useState(false);

  const vehicleTrips = useMemo(
    () => (vehicle ? [...tripsForVehicle(vehicle, trips)].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) : []),
    [vehicle, trips],
  );

  if (!vehicle) {
    return (
      <Box sx={{ textAlign: 'center', py: 6 }}>
        <Typography variant="h4" gutterBottom color="error.main">Vehicle Not Found</Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>This vehicle doesn't exist in your group (or hasn't loaded yet).</Typography>
        <IconButton onClick={() => navigate('/vehicles')} sx={{ bgcolor: 'action.hover' }} aria-label="back">
          <ArrowBack />
        </IconButton>
      </Box>
    );
  }

  const income = tripIncome(vehicleTrips);
  const odometer = currentOdometer(vehicle);
  const spentOnMaintenance = maintenanceCost(vehicle);
  const driverOptions = drivers.filter(d => d.active || d.id === vehicle.assignedDriverId);

  const handleAssignDriver = async (driverId: string) => {
    setAssigning(true);
    try {
      await updateVehicle(vehicle.id, { assignedDriverId: driverId || null });
      toast.success(driverId ? 'Driver assigned.' : 'Driver unassigned.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update the driver');
    } finally {
      setAssigning(false);
    }
  };

  const handleSaveNumber = async () => {
    const vehicleNumber = numberDraft.trim();
    if (!vehicleNumber) { setNumberError('Number plate is required'); return; }
    setSaving(true);
    setNumberError('');
    try {
      await updateVehicle(vehicle.id, { vehicleNumber, vehicleType: typeDraft.trim() });
      toast.success('Vehicle updated.');
      setNumberDialogOpen(false);
    } catch (error) {
      setNumberError(error instanceof Error ? error.message : 'Could not update the number plate');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVehicle = async () => {
    setSaving(true);
    try {
      await deleteVehicle(vehicle.id);
      toast.success('Vehicle removed.');
      navigate('/vehicles');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not remove vehicle');
      setSaving(false);
    }
  };

  const openMaintenance = () => {
    setMaintenanceForm(emptyMaintenanceForm());
    setMaintenanceError('');
    setMaintenanceOpen(true);
  };

  const handleSaveMaintenance = async () => {
    const type = maintenanceForm.type.trim();
    if (!type) { setMaintenanceError('Say what was done (e.g. Tyre Change)'); return; }
    if (!maintenanceForm.date) { setMaintenanceError('Date is required'); return; }
    const odometerText = maintenanceForm.odometer.trim();
    const odometerValue = odometerText ? Number(odometerText) : undefined;
    if (odometerValue !== undefined && (!Number.isFinite(odometerValue) || odometerValue < 0)) {
      setMaintenanceError('Enter a valid odometer reading');
      return;
    }
    const cost = Number(maintenanceForm.cost) || 0;
    if (cost < 0) { setMaintenanceError('Cost cannot be negative'); return; }

    setSaving(true);
    setMaintenanceError('');
    try {
      await addVehicleMaintenance(vehicle.id, {
        type, date: maintenanceForm.date, odometer: odometerValue, cost, notes: maintenanceForm.notes.trim(),
      });
      toast.success('Maintenance entry added.');
      setMaintenanceOpen(false);
    } catch (error) {
      setMaintenanceError(error instanceof Error ? error.message : 'Could not save the entry');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMaintenance = async (maintenanceId: string) => {
    try {
      await deleteVehicleMaintenance(vehicle.id, maintenanceId);
      toast.success('Maintenance entry removed.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not remove the entry');
    }
  };

  const openDocument = (document?: VehicleDocument) => {
    setDocForm(document ? { label: document.label, expiryDate: document.expiryDate.slice(0, 10) } : EMPTY_DOC_FORM);
    setDocError('');
    setDocDialog({ document });
  };

  const handleSaveDocument = async () => {
    if (!docDialog) return;
    const label = docForm.label.trim();
    if (!label) { setDocError('Document name is required'); return; }
    if (!docForm.expiryDate) { setDocError('Expiry date is required'); return; }
    setSaving(true);
    setDocError('');
    try {
      if (docDialog.document) {
        await updateVehicleDocument(vehicle.id, docDialog.document.id, { label, expiryDate: docForm.expiryDate });
        toast.success('Document updated.');
      } else {
        await addVehicleDocument(vehicle.id, { label, expiryDate: docForm.expiryDate });
        toast.success('Document added.');
      }
      setDocDialog(null);
    } catch (error) {
      setDocError(error instanceof Error ? error.message : 'Could not save document');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    try {
      await deleteVehicleDocument(vehicle.id, documentId);
      toast.success('Document removed.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not remove document');
    }
  };

  const stats = [
    { label: 'Total Trips', value: String(vehicleTrips.length), tone: 'orange' as const },
    { label: 'Income Generated', value: `₹${income.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, tone: 'emerald' as const },
    { label: 'Odometer', value: odometer !== undefined ? `${odometer.toLocaleString('en-IN')} km` : '—', tone: 'subtle' as const },
    { label: 'Maintenance Cost', value: `₹${spentOnMaintenance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, tone: 'error' as const },
  ];

  const rowSx = {
    p: 2,
    borderRadius: '10px',
    border: `1px solid ${theme.palette.divider}`,
    bgcolor: isDark ? 'rgba(255,255,255,0.03)' : EDITORIAL_TOKENS.surfaceSubtle,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 1.5,
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <IconButton
          onClick={() => navigate('/vehicles')}
          aria-label="back"
          sx={{
            border: `1px solid ${theme.palette.divider}`,
            bgcolor: 'background.paper',
            color: 'text.primary',
          }}
        >
          <ArrowBack fontSize="small" />
        </IconButton>
        <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.4rem', sm: '1.75rem' }, color: 'text.primary' }}>
          Vehicle Profile
        </Typography>
      </Box>

      <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark) }}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Avatar
            variant="rounded"
            sx={{
              bgcolor: isDark ? 'rgba(249,115,22,0.16)' : EDITORIAL_TOKENS.navy,
              color: isDark ? '#FB923C' : '#FFFFFF',
              width: 56,
              height: 56,
              borderRadius: '12px',
            }}
          >
            <LocalShipping />
          </Avatar>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography sx={{ fontFamily: FONT_MONO, fontWeight: 600, color: 'text.primary', fontSize: '1.3rem', letterSpacing: '0.03em' }}>
                {vehicle.vehicleNumber}
              </Typography>
              {vehicle.vehicleType && (
                <Chip size="small" label={vehicle.vehicleType} sx={{ height: 22, fontSize: '0.72rem', ...editorialBadgeSx('subtle', isDark) }} />
              )}
            </Box>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
              {vehicle.assignedDriverName ? `Driven by ${vehicle.assignedDriverName}` : 'No driver assigned'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<Edit fontSize="small" />}
              onClick={() => { setNumberDraft(vehicle.vehicleNumber); setTypeDraft(vehicle.vehicleType || ''); setNumberError(''); setNumberDialogOpen(true); }}
              sx={secondaryNavyOutlineBtnSx(isDark)}
            >
              Edit
            </Button>
            <Button variant="outlined" color="error" startIcon={<DeleteOutline fontSize="small" />} onClick={() => setDeleteOpen(true)} sx={{ borderRadius: '8px' }}>
              Delete
            </Button>
          </Box>
        </Box>
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: { xs: 1.5, sm: 2.25 } }}>
        {stats.map(stat => (
          <EditorialHoverCard key={stat.label}>
            <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.25 }, height: '100%', ...editorialCardSx(isDark), minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>{stat.label}</Typography>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: stat.tone === 'orange' ? EDITORIAL_TOKENS.orange : stat.tone === 'emerald' ? EDITORIAL_TOKENS.emerald : stat.tone === 'error' ? EDITORIAL_TOKENS.error : EDITORIAL_TOKENS.navy }} />
              </Box>
              <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.15rem', sm: '1.5rem' }, color: 'text.primary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...tabularNumsSx }}>
                {stat.value}
              </Typography>
            </Paper>
          </EditorialHoverCard>
        ))}
      </Box>

      <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark) }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Person sx={{ color: EDITORIAL_TOKENS.orange }} />
          <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, color: 'text.primary', fontSize: '1.05rem' }}>
            Assigned Driver
          </Typography>
        </Box>
        <TextField
          select
          fullWidth
          size="small"
          label="Driver"
          value={vehicle.assignedDriverId || ''}
          disabled={assigning}
          onChange={e => handleAssignDriver(e.target.value)}
          sx={{ maxWidth: 360 }}
          helperText={drivers.length === 0 ? 'No drivers have joined your group yet.' : undefined}
        >
          <MenuItem value="">No driver</MenuItem>
          {driverOptions.map(d => (
            <MenuItem key={d.id} value={d.id}>{d.name}{d.active ? '' : ' (inactive)'}</MenuItem>
          ))}
        </TextField>
      </Paper>

      <Paper elevation={0} sx={{ ...editorialCardSx(isDark), overflow: 'hidden' }}>
        <Tabs
          value={tab}
          onChange={(_e, value) => setTab(value)}
          variant="fullWidth"
          sx={{
            borderBottom: `1px solid ${theme.palette.divider}`,
            bgcolor: isDark ? 'rgba(255,255,255,0.02)' : EDITORIAL_TOKENS.surfaceSubtle,
            '& .MuiTab-root': { fontWeight: 600, color: 'text.secondary', textTransform: 'none', ...tabularNumsSx },
            '& .Mui-selected': { color: `${isDark ? EDITORIAL_TOKENS.orange : EDITORIAL_TOKENS.navy} !important` },
            '& .MuiTabs-indicator': { bgcolor: isDark ? EDITORIAL_TOKENS.orange : EDITORIAL_TOKENS.navy, height: 2.5 },
          }}
        >
          <Tab label={`Trips (${vehicleTrips.length})`} />
          <Tab label={`Maintenance (${vehicle.maintenance.length})`} />
          <Tab label={`Documents (${vehicle.documents.length})`} />
        </Tabs>

        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          {tab === 0 && (
            vehicleTrips.length === 0 ? (
              <EmptyState
                size="compact"
                icon={<LocalShipping />}
                title="No trips for this vehicle yet"
                description={`Trips count here when their Vehicle Number is ${vehicle.vehicleNumber}.`}
              />
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {vehicleTrips.map(trip => (
                  <Box key={trip.id} sx={rowSx}>
                    <Box sx={{ minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography sx={{ fontWeight: 600, color: 'text.primary', fontSize: 14 }}>
                          {trip.pickupLocation} → {trip.dropLocation}
                        </Typography>
                      </Box>
                      <Typography sx={{ color: 'text.secondary', fontSize: 12, mt: 0.25, ...tabularNumsSx }}>
                        {formatDate(trip.date)} · {trip.customerName}{trip.driverName ? ` · ${trip.driverName}` : ''}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                      {trip.status === 'pending' && (
                        <Chip label="Pending" size="small" sx={{ ...editorialBadgeSx('orange', isDark) }} />
                      )}
                      <Typography sx={{ fontWeight: 700, color: 'text.primary', ...tabularNumsSx }}>
                        ₹{Number(trip.amount || 0).toFixed(2)}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            )
          )}

          {tab === 1 && (() => {
            const q = maintenanceSearch.toLowerCase().trim();
            const filtered = q
              ? vehicle.maintenance.filter(e =>
                  e.type.toLowerCase().includes(q)
                  || String(e.cost).includes(q)
                  || (e.notes && e.notes.toLowerCase().includes(q)))
              : vehicle.maintenance;
            return (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'space-between', flexWrap: 'wrap' }}>
                  {vehicle.maintenance.length > 0 && (
                    <TextField
                      size="small"
                      placeholder="Search item, cost, notes…"
                      value={maintenanceSearch}
                      onChange={e => setMaintenanceSearch(e.target.value)}
                      slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> } }}
                      sx={{ minWidth: 180, flex: 1, maxWidth: 320 }}
                    />
                  )}
                  <Button variant="contained" startIcon={<Add />} onClick={openMaintenance} sx={{ ...primaryOrangeBtnSx, flexShrink: 0, ml: 'auto' }}>
                    Add Maintenance
                  </Button>
                </Box>
                {vehicle.maintenance.length === 0 ? (
                  <EmptyState
                    size="compact"
                    icon={<Build />}
                    title="No maintenance logged yet"
                    description="Record tyre changes, services and repairs with the odometer reading and cost."
                  />
                ) : filtered.length === 0 ? (
                  <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>No results for "{maintenanceSearch}"</Typography>
                ) : (
                  filtered.map(entry => (
                    <Box key={entry.id} sx={rowSx}>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 600, color: 'text.primary', fontSize: 14 }}>{entry.type}</Typography>
                        <Box sx={{ display: 'flex', columnGap: 2, rowGap: 0.25, flexWrap: 'wrap', mt: 0.25 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <CalendarMonth sx={{ fontSize: 14, mr: 0.5, color: 'text.secondary' }} />
                            <Typography sx={{ color: 'text.secondary', fontSize: 12, ...tabularNumsSx }}>{formatDate(entry.date)}</Typography>
                          </Box>
                          {entry.odometer !== undefined && (
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Speed sx={{ fontSize: 14, mr: 0.5, color: 'text.secondary' }} />
                              <Typography sx={{ color: 'text.secondary', fontSize: 12, ...tabularNumsSx }}>{entry.odometer.toLocaleString('en-IN')} km</Typography>
                            </Box>
                          )}
                        </Box>
                        {entry.notes && (
                          <Typography sx={{ color: 'text.secondary', fontSize: 12, mt: 0.5 }}>{entry.notes}</Typography>
                        )}
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                        <Typography sx={{ fontWeight: 700, color: 'text.primary', ...tabularNumsSx }}>₹{Number(entry.cost || 0).toFixed(2)}</Typography>
                        <IconButton size="small" aria-label="remove maintenance entry" onClick={() => handleDeleteMaintenance(entry.id)} sx={{ color: 'text.secondary', '&:hover': { color: EDITORIAL_TOKENS.error } }}>
                          <DeleteOutline fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  ))
                )}
              </Box>
            );
          })()}

          {tab === 2 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="contained" startIcon={<Add />} onClick={() => openDocument()} sx={primaryOrangeBtnSx}>
                  Add Document
                </Button>
              </Box>
              {vehicle.documents.length === 0 ? (
                <EmptyState
                  size="compact"
                  icon={<Description />}
                  title="No documents tracked yet"
                  description="Add PUC, insurance, fitness or permit expiry dates to get a reminder before they lapse."
                />
              ) : (
                vehicle.documents.map(document => {
                  const meta = statusMeta(documentStatus(document), isDark);
                  return (
                    <Box key={document.id} sx={rowSx}>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 600, color: 'text.primary', fontSize: 14 }}>{document.label}</Typography>
                        <Typography sx={{ color: 'text.secondary', fontSize: 12, ...tabularNumsSx }}>Expires {formatDate(document.expiryDate)}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                        <Chip icon={meta.icon} label={meta.label} size="small" sx={{ bgcolor: meta.bg, color: meta.color, fontWeight: 700, '& .MuiChip-icon': { color: 'inherit' }, ...tabularNumsSx }} />
                        <IconButton size="small" aria-label="edit document" onClick={() => openDocument(document)} sx={{ color: 'text.secondary' }}>
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton size="small" aria-label="remove document" onClick={() => handleDeleteDocument(document.id)} sx={{ color: 'text.secondary', '&:hover': { color: EDITORIAL_TOKENS.error } }}>
                          <DeleteOutline fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  );
                })
              )}
            </Box>
          )}
        </Box>
      </Paper>

      {/* Edit number plate */}
      <Dialog open={numberDialogOpen} onClose={() => setNumberDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600 }}>Edit Vehicle</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              autoFocus
              required
              label="Number Plate"
              fullWidth
              value={numberDraft}
              onChange={e => setNumberDraft(e.target.value.toUpperCase())}
              error={Boolean(numberError)}
              helperText={numberError || 'Trips are matched to this vehicle by number plate.'}
            />
            <Autocomplete
              freeSolo
              options={VEHICLE_TYPES}
              inputValue={typeDraft}
              onInputChange={(_e, value) => setTypeDraft(value)}
              renderInput={params => (
                <TextField {...params} label="Vehicle Type (Optional)" placeholder="e.g. Truck, Tempo" fullWidth />
              )}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setNumberDialogOpen(false)} sx={secondaryNavyOutlineBtnSx(isDark)}>Cancel</Button>
          <Button onClick={handleSaveNumber} variant="contained" disabled={saving} sx={primaryOrangeBtnSx}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete vehicle */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600 }}>Delete {vehicle.vehicleNumber}?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            This removes the vehicle with its maintenance log and document reminders. Its trips are kept.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDeleteOpen(false)} sx={secondaryNavyOutlineBtnSx(isDark)}>Cancel</Button>
          <Button onClick={handleDeleteVehicle} color="error" variant="contained" disabled={saving} sx={{ fontWeight: 700 }}>
            {saving ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add maintenance */}
      <Dialog open={maintenanceOpen} onClose={() => setMaintenanceOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600 }}>Add Maintenance</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <Autocomplete
              freeSolo
              options={MAINTENANCE_TYPES}
              inputValue={maintenanceForm.type}
              onInputChange={(_e, value) => setMaintenanceForm(prev => ({ ...prev, type: value }))}
              renderInput={params => (
                <TextField {...params} autoFocus required label="What was done" placeholder="Tyre Change, service, or anything else" />
              )}
            />
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 2 }}>
              <TextField
                label="Date"
                type="date"
                fullWidth
                value={maintenanceForm.date}
                onChange={e => setMaintenanceForm(prev => ({ ...prev, date: e.target.value }))}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Odometer (km)"
                type="number"
                fullWidth
                value={maintenanceForm.odometer}
                onChange={e => setMaintenanceForm(prev => ({ ...prev, odometer: e.target.value }))}
                inputProps={{ min: 0 }}
                helperText={odometer !== undefined ? `Last reading: ${odometer.toLocaleString('en-IN')} km` : undefined}
              />
            </Box>
            <TextField
              label="Cost (₹)"
              type="number"
              fullWidth
              value={maintenanceForm.cost}
              onChange={e => setMaintenanceForm(prev => ({ ...prev, cost: e.target.value }))}
              inputProps={{ min: 0 }}
            />
            <TextField
              label="Notes"
              placeholder="e.g. 2 rear tyres, MRF"
              fullWidth
              multiline
              minRows={2}
              value={maintenanceForm.notes}
              onChange={e => setMaintenanceForm(prev => ({ ...prev, notes: e.target.value }))}
            />
            {maintenanceError && <Typography variant="body2" sx={{ color: EDITORIAL_TOKENS.error }}>{maintenanceError}</Typography>}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setMaintenanceOpen(false)} sx={secondaryNavyOutlineBtnSx(isDark)}>Cancel</Button>
          <Button onClick={handleSaveMaintenance} variant="contained" disabled={saving} sx={primaryOrangeBtnSx}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add/Edit document */}
      <Dialog open={Boolean(docDialog)} onClose={() => setDocDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600 }}>
          {docDialog?.document ? 'Edit Document' : 'Add Document'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <Autocomplete
              freeSolo
              options={DOCUMENT_LABELS}
              inputValue={docForm.label}
              onInputChange={(_e, value) => setDocForm(prev => ({ ...prev, label: value }))}
              renderInput={params => (
                <TextField {...params} autoFocus label="Document Name" placeholder="Insurance, PUC, or anything else" />
              )}
            />
            <TextField
              label="Expiry Date"
              type="date"
              fullWidth
              value={docForm.expiryDate}
              onChange={e => setDocForm(prev => ({ ...prev, expiryDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
              helperText={`You'll be reminded ${DEFAULT_REMINDER_DAYS} days before — change that under Document Reminders.`}
            />
            {docError && <Typography variant="body2" sx={{ color: EDITORIAL_TOKENS.error }}>{docError}</Typography>}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDocDialog(null)} sx={secondaryNavyOutlineBtnSx(isDark)}>Cancel</Button>
          <Button onClick={handleSaveDocument} variant="contained" disabled={saving} sx={primaryOrangeBtnSx}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VehicleDetails;
