import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  GridLegacy as Grid,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { CheckCircle, Close, Edit, HourglassTop, RateReview, Block, LocalShipping } from '@mui/icons-material';
import { useAppContext } from '../context/AppContext';
import LoadingOverlay from '../components/LoadingOverlay';
import EmptyState from '../components/EmptyState';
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

type EditableKey =
  | 'customerName'
  | 'customerPhone'
  | 'customerAddress'
  | 'date'
  | 'pickupLocation'
  | 'dropLocation'
  | 'vehicleType'
  | 'vehicleNumber'
  | 'materialType'
  | 'amount'
  | 'advanceAmount';

const AdminTripApprovals = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { pendingTrips, allTrips, approveTrip, rejectTrip, updateTrip, tripEditRequests, resolveTripEditRequest } = useAppContext();
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [editingRequestId, setEditingRequestId] = useState<string | null>(null);
  const [rejectingTrip, setRejectingTrip] = useState<Trip | null>(null);
  const [resolvingRequestId, setResolvingRequestId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'pending' | 'edits'>('pending');
  const [editForm, setEditForm] = useState<Record<EditableKey, string>>({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    date: '',
    pickupLocation: '',
    dropLocation: '',
    vehicleType: '',
    vehicleNumber: '',
    materialType: '',
    amount: '',
    advanceAmount: '',
  });
  const [rejectReason, setRejectReason] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [processing, setProcessing] = useState<{ tripId: string; action: 'approve' | 'reject' } | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const openEdit = (trip: Trip, requestId: string | null = null) => {
    setEditingTrip(trip);
    setEditingRequestId(requestId);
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
      advanceAmount: String(trip.advanceAmount || ''),
    });
  };

  const saveEdit = async () => {
    if (!editingTrip) return;
    setSavingEdit(true);
    try {
      await updateTrip(editingTrip.id, {
        ...editForm,
        date: new Date(editForm.date).toISOString(),
        amount: Number(editForm.amount),
        advanceAmount: Number(editForm.advanceAmount || 0),
      });
      if (editingRequestId) {
        await resolveTripEditRequest(editingRequestId, 'resolved');
      }
      setEditingTrip(null);
      setEditingRequestId(null);
      setMessage({ type: 'success', text: 'Trip updated.' });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Could not update trip' });
    } finally {
      setSavingEdit(false);
    }
  };

  const dismissRequest = async (requestId: string) => {
    setResolvingRequestId(requestId);
    try {
      await resolveTripEditRequest(requestId, 'dismissed');
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Could not dismiss the request' });
    } finally {
      setResolvingRequestId(null);
    }
  };

  const approve = async (tripId: string) => {
    setProcessing({ tripId, action: 'approve' });
    try {
      await approveTrip(tripId);
      setMessage({ type: 'success', text: 'Trip approved and added to billing.' });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Could not approve trip' });
    } finally {
      setProcessing(null);
    }
  };

  const reject = async () => {
    if (!rejectingTrip) return;
    setProcessing({ tripId: rejectingTrip.id, action: 'reject' });
    try {
      await rejectTrip(rejectingTrip.id, rejectReason || 'Rejected by admin');
      setRejectingTrip(null);
      setRejectReason('');
      setMessage({ type: 'success', text: 'Trip rejected. Driver can see the update.' });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Could not reject trip' });
    } finally {
      setProcessing(null);
    }
  };

  const pendingEditRequests = tripEditRequests
    .filter(r => r.status === 'pending')
    .map(request => ({ request, trip: allTrips.find(t => t.id === request.tripId) }))
    .filter((entry): entry is { request: typeof tripEditRequests[number]; trip: Trip } => Boolean(entry.trip));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page Action Header + Editorial Pill Switcher */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography
            component="h1"
            sx={{
              fontFamily: FONT_HEADLINE,
              fontWeight: 600,
              fontSize: { xs: '1.5rem', sm: '1.75rem' },
              letterSpacing: '-0.3px',
              color: 'text.primary',
            }}
          >
            Approvals Queue
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            Review incoming driver trip submissions and approved-trip update requests in real time.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'inline-flex',
            p: 0.5,
            borderRadius: '10px',
            bgcolor: isDark ? 'rgba(255,255,255,0.06)' : EDITORIAL_TOKENS.surfaceSubtle,
            border: `1px solid ${theme.palette.divider}`,
            gap: 0.5,
          }}
        >
          <Button
            size="small"
            onClick={() => setActiveTab('pending')}
            startIcon={<HourglassTop sx={{ fontSize: 16 }} />}
            sx={{
              borderRadius: '7px',
              px: 1.75,
              py: 0.75,
              fontFamily: FONT_UI,
              fontWeight: 600,
              fontSize: '0.8rem',
              ...tabularNumsSx,
              bgcolor: activeTab === 'pending' ? (isDark ? EDITORIAL_TOKENS.orange : EDITORIAL_TOKENS.navy) : 'transparent',
              color: activeTab === 'pending' ? (isDark ? EDITORIAL_TOKENS.navy : '#FFFFFF') : 'text.secondary',
              '&:hover': {
                bgcolor: activeTab === 'pending' ? (isDark ? EDITORIAL_TOKENS.orangeHover : EDITORIAL_TOKENS.navy) : 'rgba(15,33,62,0.06)',
              },
            }}
          >
            Pending ({pendingTrips.length})
          </Button>
          <Button
            size="small"
            onClick={() => setActiveTab('edits')}
            startIcon={<RateReview sx={{ fontSize: 16 }} />}
            sx={{
              borderRadius: '7px',
              px: 1.75,
              py: 0.75,
              fontFamily: FONT_UI,
              fontWeight: 600,
              fontSize: '0.8rem',
              ...tabularNumsSx,
              bgcolor: activeTab === 'edits' ? (isDark ? EDITORIAL_TOKENS.orange : EDITORIAL_TOKENS.navy) : 'transparent',
              color: activeTab === 'edits' ? (isDark ? EDITORIAL_TOKENS.navy : '#FFFFFF') : 'text.secondary',
              '&:hover': {
                bgcolor: activeTab === 'edits' ? (isDark ? EDITORIAL_TOKENS.orangeHover : EDITORIAL_TOKENS.navy) : 'rgba(15,33,62,0.06)',
              },
            }}
          >
            Update Requests ({pendingEditRequests.length})
          </Button>
        </Box>
      </Box>

      {message && <Alert severity={message.type} onClose={() => setMessage(null)}>{message.text}</Alert>}

      {activeTab === 'pending' ? (
        pendingTrips.length === 0 ? (
          <Paper elevation={0} sx={{ ...editorialCardSx(isDark) }}>
            <EmptyState
              icon={<CheckCircle />}
              title="All caught up"
              description="No pending driver trip submissions waiting in your queue."
            />
          </Paper>
        ) : (
          <Stack spacing={2}>
            {pendingTrips.map(trip => {
              const isThisProcessing = processing?.tripId === trip.id;
              const isApproving = isThisProcessing && processing?.action === 'approve';
              return (
                <EditorialHoverCard key={trip.id} fullHeight={false}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2, sm: 2.75 },
                      ...editorialCardSx(isDark),
                      position: 'relative',
                      overflow: 'hidden',
                      '&:hover': {
                        borderColor: isDark ? '#334155' : EDITORIAL_TOKENS.borderStrong,
                        boxShadow: isDark ? 'none' : EDITORIAL_TOKENS.hoverShadow,
                      },
                    }}
                  >
                    <LoadingOverlay
                      open={isThisProcessing}
                      absolute
                      label={processing?.action === 'reject' ? 'Rejecting trip…' : 'Approving trip…'}
                    />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, gap: 2, flexWrap: 'wrap' }}>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap', mb: 0.75 }}>
                          <Typography sx={{ fontFamily: FONT_HEADLINE, fontSize: '1.15rem', fontWeight: 600, color: 'text.primary' }}>
                            {trip.customerName || 'Customer'}
                          </Typography>
                          <Chip
                            size="small"
                            label={`₹${Number(trip.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                            sx={{
                              height: 24,
                              fontFamily: FONT_HEADLINE,
                              fontSize: '0.8rem',
                              ...tabularNumsSx,
                              ...editorialBadgeSx('emerald', isDark),
                            }}
                          />
                          {trip.vehicleNumber && (
                            <Chip
                              size="small"
                              icon={<LocalShipping sx={{ fontSize: 13 }} />}
                              label={trip.vehicleNumber}
                              sx={{
                                height: 24,
                                fontFamily: FONT_MONO,
                                fontSize: '0.72rem',
                                ...editorialBadgeSx('subtle', isDark),
                              }}
                            />
                          )}
                        </Box>

                        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, color: 'text.secondary', fontSize: '0.84rem' }}>
                          <Typography component="span" sx={{ fontWeight: 600, color: 'text.primary', fontSize: 'inherit' }}>
                            {trip.pickupLocation} → {trip.dropLocation}
                          </Typography>
                          <Typography component="span" sx={{ fontSize: 'inherit' }}>
                            · Driver: <strong style={{ fontWeight: 600 }}>{trip.driverName || 'Unknown'}</strong>
                          </Typography>
                          <Typography component="span" sx={{ fontSize: 'inherit', ...tabularNumsSx }}>
                            · {new Date(trip.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </Typography>
                        </Box>

                        {(trip.materialType || trip.vehicleType || Number(trip.advanceAmount || 0) > 0) && (
                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1.25 }}>
                            {trip.vehicleType && (
                              <Chip size="small" label={trip.vehicleType} sx={{ height: 22, fontSize: '0.7rem', ...editorialBadgeSx('subtle', isDark) }} />
                            )}
                            {trip.materialType && (
                              <Chip size="small" label={`Material: ${trip.materialType}`} sx={{ height: 22, fontSize: '0.7rem', ...editorialBadgeSx('subtle', isDark) }} />
                            )}
                            {Number(trip.advanceAmount || 0) > 0 && (
                              <Chip
                                size="small"
                                label={`Advance: ₹${Number(trip.advanceAmount || 0).toLocaleString('en-IN')}`}
                                sx={{ height: 22, fontSize: '0.7rem', ...tabularNumsSx, ...editorialBadgeSx('orange', isDark) }}
                              />
                            )}
                          </Box>
                        )}
                      </Box>

                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap', flexShrink: 0 }}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<Edit fontSize="small" />}
                          onClick={() => openEdit(trip)}
                          disabled={isThisProcessing}
                          sx={secondaryNavyOutlineBtnSx(isDark)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          color="error"
                          startIcon={<Close fontSize="small" />}
                          onClick={() => setRejectingTrip(trip)}
                          disabled={isThisProcessing}
                          sx={{
                            borderRadius: '8px',
                            borderColor: isDark ? 'rgba(185,26,36,0.45)' : '#FECACA',
                            bgcolor: isDark ? 'transparent' : EDITORIAL_TOKENS.errorTint,
                            color: isDark ? '#FCA5A5' : EDITORIAL_TOKENS.onErrorTint,
                            fontWeight: 600,
                            '&:hover': {
                              borderColor: EDITORIAL_TOKENS.error,
                              bgcolor: isDark ? 'rgba(185,26,36,0.18)' : '#FEE2E2',
                            },
                          }}
                        >
                          Reject
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={isApproving ? <CircularProgress size={15} sx={{ color: 'inherit' }} /> : <CheckCircle fontSize="small" />}
                          onClick={() => approve(trip.id)}
                          disabled={isThisProcessing}
                          sx={primaryOrangeBtnSx}
                        >
                          {isApproving ? 'Approving…' : 'Approve'}
                        </Button>
                      </Box>
                    </Box>
                  </Paper>
                </EditorialHoverCard>
              );
            })}
          </Stack>
        )
      ) : (
        pendingEditRequests.length === 0 ? (
          <Paper elevation={0} sx={{ ...editorialCardSx(isDark) }}>
            <EmptyState
              icon={<RateReview />}
              title="No update requests"
              description="Driver change requests for approved trips will appear here."
            />
          </Paper>
        ) : (
          <Stack spacing={2}>
            {pendingEditRequests.map(({ request, trip }) => {
              const isResolving = resolvingRequestId === request.id;
              return (
                <EditorialHoverCard key={request.id} fullHeight={false}>
                  <Paper elevation={0} sx={{ p: { xs: 2, sm: 2.75 }, ...editorialCardSx(isDark) }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap', mb: 0.5 }}>
                          <Typography sx={{ fontFamily: FONT_HEADLINE, fontSize: '1.1rem', fontWeight: 600, color: 'text.primary' }}>
                            {trip.customerName || 'Customer'}
                          </Typography>
                          <Chip
                            size="small"
                            label={`₹${Number(trip.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                            sx={{ height: 22, fontSize: '0.75rem', ...tabularNumsSx, ...editorialBadgeSx('subtle', isDark) }}
                          />
                        </Box>
                        <Typography variant="body2" sx={{ color: 'text.secondary', ...tabularNumsSx }}>
                          Driver: {request.driverName || 'Unknown'} · {new Date(trip.date).toLocaleDateString('en-IN')} · {trip.pickupLocation} → {trip.dropLocation}
                        </Typography>
                        <Box
                          sx={{
                            mt: 1.25,
                            p: 1.25,
                            borderRadius: '8px',
                            bgcolor: isDark ? 'rgba(249,115,22,0.14)' : EDITORIAL_TOKENS.orangeTint,
                            border: `1px solid ${isDark ? 'rgba(249,115,22,0.28)' : 'rgba(249,115,22,0.22)'}`,
                          }}
                        >
                          <Typography variant="body2" sx={{ color: isDark ? '#FB923C' : EDITORIAL_TOKENS.onOrangeTint, fontWeight: 600 }}>
                            "{request.message}"
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<Block fontSize="small" />}
                          onClick={() => dismissRequest(request.id)}
                          disabled={isResolving}
                          sx={{ borderRadius: '8px' }}
                        >
                          Dismiss
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          startIcon={<Edit fontSize="small" />}
                          onClick={() => openEdit(trip, request.id)}
                          disabled={isResolving}
                          sx={primaryOrangeBtnSx}
                        >
                          Edit Trip
                        </Button>
                      </Box>
                    </Box>
                  </Paper>
                </EditorialHoverCard>
              );
            })}
          </Stack>
        )
      )}

      {/* Also surface edit requests below Pending tab if admin has pending edit requests waiting */}
      {activeTab === 'pending' && pendingEditRequests.length > 0 && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5, p: 2, borderRadius: '12px', bgcolor: isDark ? 'rgba(249,115,22,0.12)' : EDITORIAL_TOKENS.orangeTint, border: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: isDark ? '#FB923C' : EDITORIAL_TOKENS.onOrangeTint }}>
            {pendingEditRequests.length} driver update request{pendingEditRequests.length > 1 ? 's' : ''} also waiting for review.
          </Typography>
          <Button size="small" onClick={() => setActiveTab('edits')} sx={{ fontWeight: 700, color: isDark ? '#FB923C' : EDITORIAL_TOKENS.onOrangeTint }}>
            Review Requests
          </Button>
        </Box>
      )}

      <Dialog
        open={Boolean(editingTrip)}
        onClose={() => { setEditingTrip(null); setEditingRequestId(null); }}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { position: 'relative', overflow: 'hidden', borderRadius: '12px' } }}
      >
        <LoadingOverlay open={savingEdit} absolute label="Saving trip…" />
        <DialogTitle sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600 }}>
          {editingRequestId ? 'Edit Trip' : 'Edit Trip Before Approval'}
        </DialogTitle>
        <DialogContent>
          {editingRequestId && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Driver's request: "{tripEditRequests.find(r => r.id === editingRequestId)?.message}"
            </Alert>
          )}
          <Grid container spacing={2} sx={{ pt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField label="Customer Name" value={editForm.customerName} onChange={event => setEditForm(prev => ({ ...prev, customerName: event.target.value }))} fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Customer Phone" value={editForm.customerPhone} onChange={event => setEditForm(prev => ({ ...prev, customerPhone: event.target.value }))} fullWidth />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Customer Address" value={editForm.customerAddress} onChange={event => setEditForm(prev => ({ ...prev, customerAddress: event.target.value }))} fullWidth multiline rows={2} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Trip Date" type="date" value={editForm.date} onChange={event => setEditForm(prev => ({ ...prev, date: event.target.value }))} fullWidth InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Vehicle Type (Optional)" value={editForm.vehicleType} onChange={event => setEditForm(prev => ({ ...prev, vehicleType: event.target.value }))} fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Vehicle Number" value={editForm.vehicleNumber} onChange={event => setEditForm(prev => ({ ...prev, vehicleNumber: event.target.value.toUpperCase() }))} fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Pickup Location" value={editForm.pickupLocation} onChange={event => setEditForm(prev => ({ ...prev, pickupLocation: event.target.value }))} fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Drop Location" value={editForm.dropLocation} onChange={event => setEditForm(prev => ({ ...prev, dropLocation: event.target.value }))} fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Material Type" value={editForm.materialType} onChange={event => setEditForm(prev => ({ ...prev, materialType: event.target.value }))} fullWidth />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField label="Amount" type="number" value={editForm.amount} onChange={event => setEditForm(prev => ({ ...prev, amount: event.target.value }))} fullWidth InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField label="Advance" type="number" value={editForm.advanceAmount} onChange={event => setEditForm(prev => ({ ...prev, advanceAmount: event.target.value }))} fullWidth InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => { setEditingTrip(null); setEditingRequestId(null); }} disabled={savingEdit} sx={secondaryNavyOutlineBtnSx(isDark)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={saveEdit}
            disabled={savingEdit}
            startIcon={savingEdit ? <CircularProgress size={16} sx={{ color: 'inherit' }} /> : undefined}
            sx={{ ...primaryOrangeBtnSx, minWidth: 148 }}
          >
            {savingEdit ? 'Saving…' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(rejectingTrip)}
        onClose={() => setRejectingTrip(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { position: 'relative', overflow: 'hidden', borderRadius: '12px' } }}
      >
        <LoadingOverlay open={processing?.action === 'reject'} absolute label="Rejecting trip…" />
        <DialogTitle sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600 }}>Reject Trip</DialogTitle>
        <DialogContent>
          <TextField
            label="Reason"
            value={rejectReason}
            onChange={event => setRejectReason(event.target.value)}
            fullWidth
            multiline
            rows={3}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setRejectingTrip(null)} disabled={Boolean(processing)} sx={secondaryNavyOutlineBtnSx(isDark)}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={reject}
            disabled={Boolean(processing)}
            startIcon={processing?.action === 'reject' ? <CircularProgress size={16} sx={{ color: 'inherit' }} /> : undefined}
          >
            {processing?.action === 'reject' ? 'Rejecting…' : 'Reject Trip'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminTripApprovals;
