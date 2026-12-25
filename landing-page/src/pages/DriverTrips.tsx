import { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  GridLegacy as Grid,
  InputAdornment,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { CheckCircle, HourglassTop, Cancel, LocalShipping, Add, Edit, Send } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import LoadingOverlay from '../components/LoadingOverlay';
import type { Trip, TripStatus } from '../types';
import EmptyState from '../components/EmptyState';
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

function statusMeta(status: TripStatus | undefined, isDark: boolean) {
  if (status === 'approved') {
    return {
      label: 'Approved',
      color: EDITORIAL_TOKENS.emerald,
      badge: editorialBadgeSx('emerald', isDark),
      icon: <CheckCircle />,
    };
  }
  if (status === 'rejected') {
    return {
      label: 'Rejected',
      color: EDITORIAL_TOKENS.error,
      badge: editorialBadgeSx('error', isDark),
      icon: <Cancel />,
    };
  }
  return {
    label: 'Pending',
    color: EDITORIAL_TOKENS.orange,
    badge: editorialBadgeSx('orange', isDark),
    icon: <HourglassTop />,
  };
}

type EditForm = {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  date: string;
  pickupLocation: string;
  dropLocation: string;
  vehicleType: string;
  vehicleNumber: string;
  materialType: string;
  amount: string;
};

const DriverTrips = () => {
  const { allTrips, user, group, tripEditRequests, updateTrip, requestTripEdit } = useAppContext();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const navigate = useNavigate();
  const myTrips = allTrips.filter((trip: Trip) => trip.driverId === user?.id);

  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  const [requestingTrip, setRequestingTrip] = useState<Trip | null>(null);
  const [requestMessage, setRequestMessage] = useState('');
  const [sendingRequest, setSendingRequest] = useState(false);
  const [requestError, setRequestError] = useState('');

  const openEdit = (trip: Trip) => {
    setEditForm({
      customerName: trip.customerName || '',
      customerPhone: trip.customerPhone || '',
      customerAddress: trip.customerAddress || '',
      date: trip.date ? trip.date.slice(0, 10) : new Date().toISOString().slice(0, 10),
      pickupLocation: trip.pickupLocation || '',
      dropLocation: trip.dropLocation || '',
      vehicleType: trip.vehicleType || '',
      vehicleNumber: trip.vehicleNumber || '',
      materialType: trip.materialType || '',
      amount: String(trip.amount || ''),
    });
    setEditError('');
    setEditingTrip(trip);
  };

  const updateEditField = (key: keyof EditForm, value: string) =>
    setEditForm(prev => (prev ? { ...prev, [key]: value } : prev));

  const handleSaveEdit = async () => {
    if (!editingTrip || !editForm) return;
    setSavingEdit(true);
    setEditError('');
    try {
      await updateTrip(editingTrip.id, {
        ...editForm,
        date: new Date(editForm.date).toISOString(),
        amount: Number(editForm.amount) || 0,
      });
      setEditingTrip(null);
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Could not save changes');
    } finally {
      setSavingEdit(false);
    }
  };

  const openRequestUpdate = (trip: Trip) => {
    setRequestMessage('');
    setRequestError('');
    setRequestingTrip(trip);
  };

  const handleSendRequest = async () => {
    if (!requestingTrip) return;
    const message = requestMessage.trim();
    if (!message) {
      setRequestError('Describe what needs to change.');
      return;
    }
    setSendingRequest(true);
    setRequestError('');
    try {
      await requestTripEdit(requestingTrip.id, message);
      setRequestingTrip(null);
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Could not send the request');
    } finally {
      setSendingRequest(false);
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
            My Submitted Trips
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            Fleet group <strong style={{ fontFamily: FONT_MONO }}>{group?.code}</strong> · Status updates appear in real time.
          </Typography>
        </Box>
        <Button
          component={Link}
          to="/submit"
          variant="contained"
          startIcon={<Add />}
          sx={primaryOrangeBtnSx}
        >
          Submit Trip
        </Button>
      </Box>

      <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark) }}>
        {myTrips.length === 0 ? (
          <EmptyState
            icon={<LocalShipping />}
            title="No trips submitted yet"
            description="Submit your first trip and it'll show up here with its approval status."
            action={{ label: 'Submit a Trip', onClick: () => navigate('/submit'), icon: <Add /> }}
          />
        ) : (
          <List sx={{ p: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {myTrips.map(trip => {
              const meta = statusMeta(trip.status, isDark);
              const pendingRequest = tripEditRequests.find(r => r.tripId === trip.id && r.status === 'pending');
              return (
                <EditorialHoverCard key={trip.id} fullHeight={false}>
                  <ListItem
                    sx={{
                      p: { xs: 2, sm: 2.25 },
                      bgcolor: isDark ? 'rgba(255,255,255,0.03)' : EDITORIAL_TOKENS.surface,
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: '10px',
                      alignItems: 'flex-start',
                      flexDirection: 'column',
                      gap: 1.25,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', width: '100%', gap: 1.5 }}>
                      <ListItemAvatar sx={{ minWidth: 44 }}>
                        <Avatar
                          variant="rounded"
                          sx={{
                            borderRadius: '10px',
                            bgcolor: trip.status === 'approved' ? EDITORIAL_TOKENS.emeraldTint : trip.status === 'rejected' ? EDITORIAL_TOKENS.errorTint : EDITORIAL_TOKENS.orangeTint,
                            color: trip.status === 'approved' ? EDITORIAL_TOKENS.onEmeraldTint : trip.status === 'rejected' ? EDITORIAL_TOKENS.onErrorTint : EDITORIAL_TOKENS.onOrangeTint,
                          }}
                        >
                          {meta.icon}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        sx={{ m: 0 }}
                        primaryTypographyProps={{ component: 'div' }}
                        secondaryTypographyProps={{ component: 'div' }}
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            <Typography sx={{ fontFamily: FONT_HEADLINE, color: 'text.primary', fontWeight: 600, fontSize: '1.05rem' }}>
                              {trip.customerName || 'Customer'}
                            </Typography>
                            <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, color: 'text.primary', fontSize: '1rem', ...tabularNumsSx }}>
                              ₹{Number(trip.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Box sx={{ color: 'text.secondary', mt: 0.5 }}>
                            <Typography variant="body2" sx={{ color: 'text.secondary', ...tabularNumsSx }}>
                              {new Date(trip.date).toLocaleDateString('en-IN')} · {trip.pickupLocation} → {trip.dropLocation}
                            </Typography>
                            {trip.rejectionReason && (
                              <Typography variant="body2" sx={{ color: EDITORIAL_TOKENS.error, mt: 0.5, fontWeight: 600 }}>
                                Reason: {trip.rejectionReason}
                              </Typography>
                            )}
                            {pendingRequest && (
                              <Typography variant="body2" sx={{ color: EDITORIAL_TOKENS.orangeHover, mt: 0.5, fontWeight: 600 }}>
                                Update requested: "{pendingRequest.message}" — waiting for admin.
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                      <Chip
                        label={meta.label}
                        size="small"
                        sx={{ ...meta.badge, flexShrink: 0 }}
                      />
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1, pl: { xs: 0, sm: 7 } }}>
                      {trip.status === 'pending' && (
                        <Button size="small" variant="outlined" startIcon={<Edit />} onClick={() => openEdit(trip)} sx={secondaryNavyOutlineBtnSx(isDark)}>
                          Edit
                        </Button>
                      )}
                      {trip.status === 'approved' && !pendingRequest && (
                        <Button size="small" variant="outlined" startIcon={<Send />} onClick={() => openRequestUpdate(trip)} sx={secondaryNavyOutlineBtnSx(isDark)}>
                          Request Update
                        </Button>
                      )}
                    </Box>
                  </ListItem>
                </EditorialHoverCard>
              );
            })}
          </List>
        )}
      </Paper>

      {/* Edit a still-pending trip directly */}
      <Dialog
        open={Boolean(editingTrip)}
        onClose={() => setEditingTrip(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { position: 'relative', overflow: 'hidden' } }}
      >
        <LoadingOverlay open={savingEdit} absolute label="Saving trip…" />
        <DialogTitle>Edit Trip</DialogTitle>
        <DialogContent>
          {editError && <Typography variant="body2" sx={{ color: '#F6465D', mb: 2 }}>{editError}</Typography>}
          {editForm && (
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              <Grid item xs={12} sm={6}>
                <TextField label="Customer Name" value={editForm.customerName} onChange={e => updateEditField('customerName', e.target.value)} fullWidth />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Customer Phone" value={editForm.customerPhone} onChange={e => updateEditField('customerPhone', e.target.value)} fullWidth />
              </Grid>
              <Grid item xs={12}>
                <TextField label="Customer Address" value={editForm.customerAddress} onChange={e => updateEditField('customerAddress', e.target.value)} fullWidth multiline rows={2} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Trip Date" type="date" value={editForm.date} onChange={e => updateEditField('date', e.target.value)} fullWidth InputLabelProps={{ shrink: true }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Vehicle Type (Optional)" value={editForm.vehicleType} onChange={e => updateEditField('vehicleType', e.target.value)} fullWidth />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Vehicle Number" value={editForm.vehicleNumber} onChange={e => updateEditField('vehicleNumber', e.target.value.toUpperCase())} fullWidth />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Pickup Location" value={editForm.pickupLocation} onChange={e => updateEditField('pickupLocation', e.target.value)} fullWidth />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Drop Location" value={editForm.dropLocation} onChange={e => updateEditField('dropLocation', e.target.value)} fullWidth />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Material Type" value={editForm.materialType} onChange={e => updateEditField('materialType', e.target.value)} fullWidth />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Amount"
                  type="number"
                  value={editForm.amount}
                  onChange={e => updateEditField('amount', e.target.value)}
                  fullWidth
                  InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setEditingTrip(null)} disabled={savingEdit} sx={secondaryNavyOutlineBtnSx(isDark)}>Cancel</Button>
          <Button onClick={handleSaveEdit} variant="contained" disabled={savingEdit} sx={primaryOrangeBtnSx}>
            {savingEdit ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Request a change to an already-approved trip */}
      <Dialog
        open={Boolean(requestingTrip)}
        onClose={() => setRequestingTrip(null)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { position: 'relative', overflow: 'hidden' } }}
      >
        <LoadingOverlay open={sendingRequest} absolute label="Sending request…" />
        <DialogTitle>Request an Update</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            This trip is already approved, so changes need admin sign-off. Describe what needs to
            change and the admin will update it.
          </Typography>
          {requestError && <Typography variant="body2" sx={{ color: '#F6465D', mb: 2 }}>{requestError}</Typography>}
          <TextField
            autoFocus
            label="What needs to change?"
            placeholder="e.g. Amount should be ₹5000, not ₹4500"
            value={requestMessage}
            onChange={e => setRequestMessage(e.target.value)}
            fullWidth
            multiline
            rows={3}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setRequestingTrip(null)} disabled={sendingRequest} sx={secondaryNavyOutlineBtnSx(isDark)}>Cancel</Button>
          <Button onClick={handleSendRequest} variant="contained" disabled={sendingRequest} sx={primaryOrangeBtnSx}>
            {sendingRequest ? 'Sending...' : 'Send Request'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DriverTrips;
