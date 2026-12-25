import { useRef, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Avatar, List, Paper,
  TextField, InputAdornment, IconButton, Chip, Tooltip, Alert,
  Dialog, DialogTitle, DialogContent, DialogActions, Button,
  GridLegacy as Grid, useMediaQuery, useTheme,
} from '@mui/material';
import { ReceiptLong, Search, Clear, ArrowForward, AccountBalanceWallet, Delete, Close, Download, RequestQuote, Add, ArrowBack } from '@mui/icons-material';
import EmptyState from '../components/EmptyState';
import { ListRowsSkeleton } from '../components/Skeletons';
import LoadingOverlay from '../components/LoadingOverlay';
import { Capacitor } from '@capacitor/core';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { renderBillNodeToA4Pdf } from '../utils/billPdf';
import { shouldShowUpiQr } from '../utils/upiQrImage';
import { useFitPreviewToViewport } from '../hooks/useFitPreviewToViewport';
import type { SavedBill } from '../types';
import {
  EDITORIAL_TOKENS,
  EditorialHoverCard,
  FONT_HEADLINE,
  FONT_MONO,
  editorialBadgeSx,
  editorialCardSx,
  primaryOrangeBtnSx,
  tabularNumsSx,
} from '../theme/editorialTheme';

// Same figures the live bill preview computes, just read straight off the saved snapshot
// instead of recalculated from (possibly since-changed) live trip data.
const getSavedBillTotals = (bill: SavedBill) => ({
  subTotal: bill.subTotal,
  received: bill.received,
  discount: bill.discount,
  gstEnabled: bill.isGstBill,
  gstPct: bill.gstPercent,
  gstAmount: bill.gstAmount,
  grandTotal: bill.grandTotal,
  advanceApplied: bill.advanceApplied,
  netPayable: bill.netPayable,
  showBreakdown: bill.discount > 0 || bill.isGstBill || bill.received > 0 || bill.advanceApplied > 0,
});

const MyBills = () => {
  const { bills, group, branding, deleteBill, permanentlyDeleteBill, isLoading } = useAppContext();
  const showSkeleton = isLoading && bills.length === 0;
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const previewRef = useRef<HTMLDivElement>(null);
  const previewViewportRef = useRef<HTMLDivElement>(null);
  const previewSizerRef = useRef<HTMLDivElement>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBill, setSelectedBill] = useState<SavedBill | null>(null);
  const [deleteBillEntry, setDeleteBillEntry] = useState<SavedBill | null>(null);
  const [deletingBill, setDeletingBill] = useState(false);
  const [permanentDeleteBillEntry, setPermanentDeleteBillEntry] = useState<SavedBill | null>(null);
  const [permanentlyDeletingBill, setPermanentlyDeletingBill] = useState(false);
  // Only on the fullscreen mobile/native preview — on desktop the sheet already fits comfortably
  // at its natural 194mm width, so this stays a no-op there.
  useFitPreviewToViewport(
    previewViewportRef, previewSizerRef, previewRef,
    Boolean(selectedBill) && (Capacitor.isNativePlatform() || isSmallScreen),
  );

  // ── Quotation (not saved anywhere — filled in, previewed, downloaded as a PDF) ────────────
  const quotationPreviewRef = useRef<HTMLDivElement>(null);
  const quotationPreviewViewportRef = useRef<HTMLDivElement>(null);
  const quotationPreviewSizerRef = useRef<HTMLDivElement>(null);
  const [quotationDialogOpen, setQuotationDialogOpen] = useState(false);
  const [quotationStep, setQuotationStep] = useState<'form' | 'preview'>('form');
  const [quoteFor, setQuoteFor] = useState('');
  const [quotationDate, setQuotationDate] = useState('');
  const [quotationLines, setQuotationLines] = useState<{ id: string; pickupLocation: string; dropLocation: string; amount: string }[]>([]);
  const [quotationError, setQuotationError] = useState('');
  const [downloadingQuotationPdf, setDownloadingQuotationPdf] = useState(false);
  useFitPreviewToViewport(
    quotationPreviewViewportRef, quotationPreviewSizerRef, quotationPreviewRef,
    quotationDialogOpen && quotationStep === 'preview' && (Capacitor.isNativePlatform() || isSmallScreen),
  );

  const newQuotationLine = () => ({
    id: `qline-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    pickupLocation: '', dropLocation: '', amount: '',
  });

  const openQuotationDialog = () => {
    setQuoteFor('');
    setQuotationDate(new Date().toISOString().slice(0, 10));
    setQuotationLines([newQuotationLine()]);
    setQuotationError('');
    setQuotationStep('form');
    setQuotationDialogOpen(true);
  };

  const updateQuotationLine = (id: string, key: 'pickupLocation' | 'dropLocation' | 'amount', value: string) =>
    setQuotationLines(prev => prev.map(line => (line.id === id ? { ...line, [key]: value } : line)));

  const removeQuotationLine = (id: string) =>
    setQuotationLines(prev => (prev.length > 1 ? prev.filter(line => line.id !== id) : prev));

  const quotationLineTotals = quotationLines.map(line => Number(line.amount) || 0);
  const quotationTotal = quotationLineTotals.reduce((sum, amount) => sum + amount, 0);

  const handleProceedToQuotationPreview = () => {
    if (!quoteFor.trim()) return setQuotationError('Enter who this quotation is for');
    if (!quotationLines.some(line => line.pickupLocation.trim() && line.dropLocation.trim() && Number(line.amount) > 0)) {
      return setQuotationError('Add at least one location with a valid amount');
    }
    setQuotationError('');
    setQuotationStep('preview');
  };

  // Same device-independent capture-to-A4-PDF technique as the bill download below, just
  // pointed at the quotation's own preview node — nothing here is saved to the server.
  const handleDownloadQuotationPdf = async () => {
    const node = quotationPreviewRef.current;
    if (!node) return;
    setDownloadingQuotationPdf(true);
    try {
      const blob = await renderBillNodeToA4Pdf(node);
      const fileName = `Quotation-${quoteFor}-${quotationDate}.pdf`;
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 30000);
    } finally {
      setDownloadingQuotationPdf(false);
    }
  };

  // Search matches customer, bill number, net payable, or date.
  const matchesFilters = (bill: SavedBill) => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    const dateStr = new Date(bill.billDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' }).toLowerCase();
    return (
      bill.customerName.toLowerCase().includes(term) ||
      bill.billNo.toLowerCase().includes(term) ||
      String(bill.netPayable).includes(term) ||
      dateStr.includes(term)
    );
  };
  const isFiltered = Boolean(searchTerm);

  const activeBills = bills.filter(b => !b.deleted).filter(matchesFilters);
  const deletedBills = bills.filter(b => b.deleted).filter(matchesFilters);

  const totalNetPayable = activeBills.reduce((s, b) => s + Number(b.netPayable || 0), 0);
  const gstBillCount = activeBills.filter(b => b.isGstBill).length;

  const handleConfirmDeleteBill = async () => {
    if (!deleteBillEntry) return;
    setDeletingBill(true);
    try {
      await deleteBill(deleteBillEntry.id);
      setDeleteBillEntry(null);
    } finally {
      setDeletingBill(false);
    }
  };

  const handleConfirmPermanentDeleteBill = async () => {
    if (!permanentDeleteBillEntry) return;
    setPermanentlyDeletingBill(true);
    try {
      await permanentlyDeleteBill(permanentDeleteBillEntry.id);
      setPermanentDeleteBillEntry(null);
    } finally {
      setPermanentlyDeletingBill(false);
    }
  };

  // Rasterizes the on-screen bill preview and downloads it as a real PDF file — same technique
  // used for the WhatsApp share on the live Customer Details bill preview.
  const handleDownloadPdf = async () => {
    if (!selectedBill) return;
    const node = previewRef.current;
    if (!node) return;
    setDownloadingPdf(true);
    try {
      const blob = await renderBillNodeToA4Pdf(node);
      const fileName = `Invoice-${selectedBill.customerName}-${selectedBill.billNo || selectedBill.id}.pdf`;
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 30000);
    } finally {
      setDownloadingPdf(false);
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
            Bills &amp; Invoicing
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            Every saved invoice and GST statement for {group?.name || 'your business'}.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<RequestQuote fontSize="small" />}
          onClick={openQuotationDialog}
          sx={primaryOrangeBtnSx}
        >
          Create Quotation
        </Button>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: { xs: 1.5, sm: 2.25 } }}>
        <EditorialHoverCard>
          <Card sx={{ height: '100%', ...editorialCardSx(isDark) }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>Total Bills</Typography>
                <Avatar variant="rounded" sx={{ bgcolor: EDITORIAL_TOKENS.orangeTint, color: EDITORIAL_TOKENS.orangeHover, width: 36, height: 36, borderRadius: '8px' }}>
                  <ReceiptLong fontSize="small" />
                </Avatar>
              </Box>
              <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '2rem' }, color: 'text.primary', lineHeight: 1.1, ...tabularNumsSx }}>
                {bills.filter(b => !b.deleted).length}
              </Typography>
            </CardContent>
          </Card>
        </EditorialHoverCard>

        <EditorialHoverCard>
          <Card sx={{ height: '100%', ...editorialCardSx(isDark) }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>GST Bills</Typography>
                <Avatar variant="rounded" sx={{ bgcolor: isDark ? 'rgba(255,255,255,0.06)' : EDITORIAL_TOKENS.surfaceSubtle, color: isDark ? '#F8FAFC' : EDITORIAL_TOKENS.navy, width: 36, height: 36, borderRadius: '8px' }}>
                  <ReceiptLong fontSize="small" />
                </Avatar>
              </Box>
              <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '2rem' }, color: 'text.primary', lineHeight: 1.1, ...tabularNumsSx }}>
                {gstBillCount}
              </Typography>
            </CardContent>
          </Card>
        </EditorialHoverCard>

        <EditorialHoverCard>
          <Card sx={{ height: '100%', ...editorialCardSx(isDark), gridColumn: { xs: 'span 2', md: 'span 1' } }}>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.5, minWidth: 0 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>Total Net Payable</Typography>
                <Chip label="Saved Ledger" size="small" sx={{ height: 22, fontSize: '0.68rem', ...editorialBadgeSx('emerald', isDark) }} />
              </Box>
              <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.35rem', sm: '1.85rem' }, color: 'text.primary', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...tabularNumsSx }}>
                ₹{totalNetPayable.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
            </CardContent>
          </Card>
        </EditorialHoverCard>
      </Box>

      <Paper elevation={0} sx={{ p: 1.5, ...editorialCardSx(isDark), display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
        <TextField
          placeholder="Search by customer, bill number, amount, or date..."
          variant="outlined"
          size="small"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          sx={{ width: { xs: '100%', sm: '420px' } }}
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
          {activeBills.length} {activeBills.length === 1 ? 'bill' : 'bills'}
        </Typography>
      </Paper>

      <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark) }}>
        {showSkeleton ? (
          <ListRowsSkeleton />
        ) : activeBills.length === 0 ? (
          isFiltered ? (
            <EmptyState
              icon={<Search />}
              title="No bills match these filters"
              description="Try a different search or widen the filters."
              action={{ label: 'Clear search', onClick: () => setSearchTerm('') }}
            />
          ) : (
            <EmptyState
              icon={<ReceiptLong />}
              title="No bills saved yet"
              description='Open a customer, click "View & Print Bill", then "Save to My Bills".'
            />
          )
        ) : (
          <List sx={{ p: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {activeBills.map(bill => (
              <EditorialHoverCard key={bill.id} fullHeight={false}>
                <Box
                  onClick={() => setSelectedBill(bill)}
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
                    <ReceiptLong fontSize="small" />
                  </Avatar>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.96rem' }}>
                        {bill.customerName}
                      </Typography>
                      <Chip
                        size="small"
                        label={`#${bill.billNo || '—'}`}
                        sx={{ height: 22, fontFamily: FONT_MONO, fontSize: '0.72rem', ...editorialBadgeSx('orange', isDark) }}
                      />
                      {bill.isGstBill && (
                        <Chip
                          label={`GST ${bill.gstPercent}%`}
                          size="small"
                          sx={{ height: 22, fontSize: '0.7rem', ...editorialBadgeSx('subtle', isDark), ...tabularNumsSx }}
                        />
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, mt: 0.5, flexWrap: 'wrap' }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem', ...tabularNumsSx }}>
                        {new Date(bill.billDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' })}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem', ...tabularNumsSx }}>
                        {bill.trips.length} trip{bill.trips.length === 1 ? '' : 's'}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ textAlign: { xs: 'left', sm: 'right' }, mr: { xs: 0, sm: 1 } }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Net Payable</Typography>
                    <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: '1.05rem', color: EDITORIAL_TOKENS.emerald, ...tabularNumsSx }}>
                      ₹{bill.netPayable.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Tooltip title="Delete this bill">
                      <IconButton
                        aria-label="Delete this bill"
                        size="small"
                        onClick={e => { e.stopPropagation(); setDeleteBillEntry(bill); }}
                        sx={{ color: 'text.secondary', '&:hover': { color: EDITORIAL_TOKENS.error } }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <IconButton aria-label="details" size="small" sx={{ color: 'text.secondary' }}>
                      <ArrowForward fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </EditorialHoverCard>
            ))}
          </List>
        )}

        {deletedBills.length > 0 && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary', mb: 1 }}>
              Deleted Bills (kept for record only)
            </Typography>
            <List sx={{ p: 0 }}>
              {deletedBills.map(bill => (
                <Box
                  key={bill.id}
                  sx={{
                    mb: 1.5, p: 2, borderRadius: 2,
                    border: `1px dashed ${theme.palette.divider}`,
                    opacity: 0.65,
                    display: 'flex',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: { xs: 1, sm: 0 },
                  }}
                >
                  <Avatar sx={{ bgcolor: 'rgba(132,142,156,0.1)', color: 'text.secondary', mr: 2 }}>
                    <ReceiptLong />
                  </Avatar>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, textDecoration: 'line-through' }}>
                      {bill.customerName}
                      <Box component="span" sx={{ ml: 1, fontWeight: 700, fontSize: '0.8rem' }}>
                        Bill #{bill.billNo || '—'}
                      </Box>
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {new Date(bill.billDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' })}
                      {bill.deletedAt ? ` · Deleted ${new Date(bill.deletedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: '2-digit' })}` : ''}
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: { xs: 'left', sm: 'right' }, mr: { xs: 0, sm: 2 } }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>Net Payable</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, textDecoration: 'line-through', color: 'text.secondary' }}>
                      ₹{bill.netPayable.toFixed(2)}
                    </Typography>
                  </Box>
                  <Tooltip title="Permanently delete this bill">
                    <IconButton
                      aria-label="Permanently delete this bill"
                      onClick={() => setPermanentDeleteBillEntry(bill)}
                      sx={{ color: 'text.secondary', '&:hover': { color: '#F6465D' } }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              ))}
            </List>
          </Box>
        )}
      </Paper>

      {/* Bill preview — rendered in the same branded style as the live Customer Details bill,
          from the saved snapshot (trip lines + totals as they were when saved), with a one-click
          PDF download using the same html2canvas + jsPDF technique as the WhatsApp share there. */}
      <Dialog
        open={Boolean(selectedBill)}
        onClose={() => setSelectedBill(null)}
        maxWidth="md"
        fullWidth
        fullScreen={Capacitor.isNativePlatform() || isSmallScreen}
        PaperProps={{ sx: { bgcolor: '#ffffff', color: '#1a1a1a', p: { xs: 0, sm: 3 }, backgroundImage: 'none', position: 'relative', overflow: 'hidden' } }}
      >
        <LoadingOverlay open={downloadingPdf} absolute label="Preparing PDF…" />
        <DialogTitle sx={{ m: 0, p: 2, pt: 'calc(16px + env(safe-area-inset-top))', display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#f5f5f5', color: '#333', borderBottom: '1px solid #ddd' }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a1a1a' }}>Invoice Bill Preview</Typography>
          <IconButton aria-label="close" onClick={() => setSelectedBill(null)} sx={{ color: '#666' }}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: { xs: 1, sm: 3 }, bgcolor: '#fafafa' }}>
          {selectedBill && (() => {
            const totals = getSavedBillTotals(selectedBill);
            const bankName = selectedBill.bankName || '';
            const branch = selectedBill.bankBranch || '';
            const accountNumber = selectedBill.accountNumber || '';
            const ifscCode = selectedBill.ifscCode || '';
            return (
              <Box ref={previewViewportRef} sx={{ height: '100%' }}>
              <Box ref={previewSizerRef} sx={{ width: 'fit-content', maxWidth: '100%', margin: '0 auto', overflow: 'hidden' }}>
              <Box
                ref={previewRef}
                sx={{
                  maxWidth: '194mm',
                  margin: '0 auto',
                  p: { xs: 2, sm: 4 },
                  bgcolor: '#ffffff',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  borderRadius: '4px',
                  border: '1px solid #E2E8F0',
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: '200mm',
                  ...(branding?.logoDataUrl ? {
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      bottom: '25mm',
                      left: '10mm',
                      width: '85mm',
                      height: '52mm',
                      backgroundImage: `url("${branding.logoDataUrl}")`,
                      backgroundPosition: 'center',
                      backgroundSize: 'contain',
                      backgroundRepeat: 'no-repeat',
                      opacity: 0.05,
                      pointerEvents: 'none',
                      zIndex: 0,
                    },
                  } : {}),
                }}
              >
                <Box sx={{ height: '4px', bgcolor: branding?.accentColor || EDITORIAL_TOKENS.orange, mb: { xs: 1, sm: 2 }, zIndex: 1, position: 'relative' }} />

                <Box sx={{ borderBottom: '3px double #CBD5E1', pb: { xs: 1, sm: 2 }, mb: { xs: 1.5, sm: 2 }, zIndex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: { xs: 1, sm: 1.5 } }}>
                  {/* Fixed, identical size for both slots — whether one, both, or neither is set,
                      the company name in the middle stays centered instead of drifting toward the empty side. */}
                  <Box sx={{ flex: '0 0 30mm', width: '30mm', height: { xs: '15mm', sm: '22.5mm' }, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {branding?.headerLeftImageDataUrl && (
                      <Box component="img" src={branding.headerLeftImageDataUrl} alt="" sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    )}
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: branding?.primaryColor || '#0B2B5E', letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: { xs: '1.4rem', sm: '2.1rem' } }}>
                      {branding?.companyName || 'Transport Manager'}
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#8a8a8a', letterSpacing: '2px', textTransform: 'uppercase', mt: 0.5, fontSize: { xs: '0.7rem', sm: '0.9rem' } }}>
                      {branding?.tagline || 'Transport & Logistics Solutions'}
                    </Typography>
                    {(branding?.proprietorName || branding?.phone1 || branding?.phone2) && (
                      <Typography variant="body2" sx={{ mt: { xs: 0.5, sm: 1 }, color: '#555', fontSize: '9pt', fontWeight: 500 }}>
                        {[
                          branding?.proprietorName ? `Prop.: ${branding.proprietorName}` : '',
                          [branding?.phone1, branding?.phone2].filter(Boolean).join(' / ') ? `Mob.: ${[branding?.phone1, branding?.phone2].filter(Boolean).join(' / ')}` : '',
                        ].filter(Boolean).join('  |  ')}
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ flex: '0 0 30mm', width: '30mm', height: { xs: '15mm', sm: '22.5mm' }, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {branding?.headerRightImageDataUrl && (
                      <Box component="img" src={branding.headerRightImageDataUrl} alt="" sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    )}
                  </Box>
                </Box>

                <Grid container spacing={2} sx={{ mb: 3, fontSize: '9.5pt', color: '#333', zIndex: 1, position: 'relative' }}>
                  <Grid item xs={12} sm={6}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <tbody>
                        <tr>
                          <td style={{ padding: '2px 8px 2px 0', color: '#666', fontWeight: 600, width: '70px' }}>M/s.:</td>
                          <td style={{ padding: '2px 0', fontWeight: 700, color: branding?.primaryColor || '#0B2B5E' }}>{selectedBill.customerName}</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '2px 8px 2px 0', color: '#666', fontWeight: 600 }}>Address:</td>
                          <td style={{ padding: '2px 0' }}>{selectedBill.customerAddress || 'N/A'}</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '2px 8px 2px 0', color: '#666', fontWeight: 600 }}>Phone:</td>
                          <td style={{ padding: '2px 0' }}>{selectedBill.customerPhone || 'N/A'}</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '2px 8px 2px 0', color: '#666', fontWeight: 600 }}>GST No.:</td>
                          <td style={{ padding: '2px 0' }}>{selectedBill.customerGst || '—'}</td>
                        </tr>
                      </tbody>
                    </table>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <tbody>
                        <tr>
                          <td style={{ padding: '2px 8px 2px 0', color: '#666', fontWeight: 600, width: '70px' }}>Bill No.:</td>
                          <td style={{ padding: '2px 0', fontWeight: 700, color: branding?.primaryColor || '#0B2B5E' }}>{selectedBill.billNo || '01'}</td>
                        </tr>
                        <tr>
                          <td style={{ padding: '2px 8px 2px 0', color: '#666', fontWeight: 600 }}>Date:</td>
                          <td style={{ padding: '2px 0' }}>
                            {new Date(selectedBill.billDate).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </Grid>
                </Grid>

                <Box sx={{ width: '100%', overflowX: 'auto', mb: 3, zIndex: 1, position: 'relative' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9pt', color: '#1a1a1a', minWidth: '500px' }}>
                    <thead>
                      <tr style={{ backgroundColor: branding?.primaryColor || '#0B2B5E', color: '#ffffff' }}>
                        <th style={{ padding: '6px 8px', border: '1px solid #E2E8F0', textAlign: 'center', width: '15%' }}>Date</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #E2E8F0', textAlign: 'left', width: '25%' }}>Pickup</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #E2E8F0', textAlign: 'left', width: '25%' }}>Drop</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #E2E8F0', textAlign: 'right', width: '17%' }}>Paid</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #E2E8F0', textAlign: 'right', width: '18%' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedBill.trips.map((trip, idx) => (
                        <tr key={trip.tripId || idx} style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#F8FAFC' }}>
                          <td style={{ padding: '5px 8px', border: '1px solid #E2E8F0', textAlign: 'center' }}>
                            {new Date(trip.date).toLocaleDateString('en-IN')}
                          </td>
                          <td style={{ padding: '5px 8px', border: '1px solid #E2E8F0' }}>{trip.pickupLocation}</td>
                          <td style={{ padding: '5px 8px', border: '1px solid #E2E8F0' }}>{trip.dropLocation}</td>
                          <td style={{ padding: '5px 8px', border: '1px solid #E2E8F0', textAlign: 'right' }}>₹{(trip.paidAmount || 0).toFixed(2)}</td>
                          <td style={{ padding: '5px 8px', border: '1px solid #E2E8F0', textAlign: 'right' }}>₹{trip.amount.toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr>
                        <td colSpan={3} style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 700, textAlign: 'right', color: branding?.primaryColor || '#0B2B5E' }}>Sub Total</td>
                        <td style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 700, textAlign: 'right', color: branding?.primaryColor || '#0B2B5E' }}>
                          ₹{totals.received.toFixed(2)}
                        </td>
                        <td style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 700, textAlign: 'right', color: branding?.primaryColor || '#0B2B5E' }}>
                          ₹{totals.subTotal.toFixed(2)}
                        </td>
                      </tr>
                      {totals.discount > 0 && (
                        <tr>
                          <td colSpan={4} style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 700, textAlign: 'right', color: '#A61B1B' }}>Discount</td>
                          <td style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 800, textAlign: 'right', color: '#A61B1B' }}>
                            - ₹{totals.discount.toFixed(2)}
                          </td>
                        </tr>
                      )}
                      {totals.gstEnabled && (
                        <tr>
                          <td colSpan={4} style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 700, textAlign: 'right', color: '#0B4EA6' }}>GST ({totals.gstPct}%)</td>
                          <td style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 800, textAlign: 'right', color: '#0B4EA6' }}>
                            + ₹{totals.gstAmount.toFixed(2)}
                          </td>
                        </tr>
                      )}
                      {(totals.discount > 0 || totals.gstEnabled) && (
                        <tr style={{ backgroundColor: '#F1F1F1' }}>
                          <td colSpan={4} style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 800, textAlign: 'right', color: '#1a1a1a' }}>Grand Total</td>
                          <td style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 800, textAlign: 'right', color: '#1a1a1a' }}>
                            ₹{totals.grandTotal.toFixed(2)}
                          </td>
                        </tr>
                      )}
                      {totals.received > 0 && (
                        <tr>
                          <td colSpan={4} style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 700, textAlign: 'right', color: '#7A5A00' }}>Less: Amount Received</td>
                          <td style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 800, textAlign: 'right', color: '#7A5A00' }}>
                            - ₹{totals.received.toFixed(2)}
                          </td>
                        </tr>
                      )}
                      {totals.advanceApplied > 0 && (
                        <tr>
                          <td colSpan={4} style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 700, textAlign: 'right', color: '#7A5A00' }}>Less: Advance Balance Applied</td>
                          <td style={{ padding: '6px 8px', border: '1px solid #E2E8F0', fontWeight: 800, textAlign: 'right', color: '#7A5A00' }}>
                            - ₹{totals.advanceApplied.toFixed(2)}
                          </td>
                        </tr>
                      )}
                      {totals.showBreakdown && (
                        <tr style={{ backgroundColor: '#EBF5EC' }}>
                          <td colSpan={4} style={{ padding: '8px 8px', border: '1px solid #E2E8F0', fontWeight: 900, textAlign: 'right', color: '#0B5E1F', fontSize: '10pt' }}>NET PAYABLE</td>
                          <td style={{ padding: '8px 8px', border: '1px solid #E2E8F0', fontWeight: 900, textAlign: 'right', color: '#0B5E1F', fontSize: '10.5pt' }}>
                            ₹{totals.netPayable.toFixed(2)}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </Box>

                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', mb: 3, zIndex: 1, position: 'relative' }}>
                  <Box sx={{ flex: 1, minWidth: 0, p: 1, bgcolor: '#fcfcfc', border: '1px dashed #ddd', borderRadius: '4px', fontSize: '9pt', color: '#555' }}>
                    <strong>Amount in Words:</strong> &nbsp;
                    <span style={{ fontStyle: 'italic', textTransform: 'capitalize' }}>{selectedBill.amountInWords}</span>
                  </Box>
                  {shouldShowUpiQr(branding, selectedBill.isGstBill) && (
                    <Box sx={{ flex: '0 0 90px', width: 90, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Box component="img" src={branding?.upiQrImageDataUrl} alt="UPI QR" sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    </Box>
                  )}
                </Box>

                {/* Bank details + signature + closing note — kept as one unbreakable unit so a
                    PDF page boundary never lands mid-signature (see renderBillNodeToA4Pdf). */}
                <Box data-keep-together="true">
                <Box sx={{ borderTop: '2px double #CBD5E1', pt: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3, fontSize: '9pt', color: '#444', zIndex: 1, position: 'relative' }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: branding?.primaryColor || '#0B2B5E', mb: 0.5 }}>BANK DETAILS</Typography>
                    <table style={{ width: '100%', fontSize: '8.5pt' }}>
                      <tbody>
                        <tr>
                          <td style={{ color: '#666', fontWeight: 600, width: '100px' }}>Bank Name:</td>
                          <td style={{ fontWeight: 500 }}>{bankName || '—'}</td>
                        </tr>
                        <tr>
                          <td style={{ color: '#666', fontWeight: 600 }}>Branch:</td>
                          <td style={{ fontWeight: 500 }}>{branch || '—'}</td>
                        </tr>
                        <tr>
                          <td style={{ color: '#666', fontWeight: 600 }}>Account No:</td>
                          <td style={{ fontWeight: 700, color: '#111' }}>{accountNumber || '—'}</td>
                        </tr>
                        <tr>
                          <td style={{ color: '#666', fontWeight: 600 }}>IFSC Code:</td>
                          <td style={{ fontWeight: 700, color: '#111' }}>{ifscCode || '—'}</td>
                        </tr>
                      </tbody>
                    </table>
                  </Box>
                  <Box sx={{ textAlign: { xs: 'left', sm: 'right' }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'flex-end' }, minWidth: '150px' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#333', fontStyle: 'italic', mb: 1 }}>
                      For {branding?.companyName || 'Transport Manager'}
                    </Typography>
                    {branding?.signatureDataUrl ? (
                      <Box component="img" src={branding.signatureDataUrl} alt="Signature" sx={{ maxWidth: 140, maxHeight: 50, objectFit: 'contain', mb: 0.5 }} />
                    ) : (
                      <Box sx={{ height: 38 }} />
                    )}
                    <Typography variant="body2" sx={{ fontWeight: 700, borderTop: '1px solid #666', pt: 0.5, width: '140px', textAlign: 'center', fontSize: '8.5pt' }}>
                      Authorized Signatory
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ textAlign: 'center', mt: 2.5, zIndex: 1, position: 'relative' }}>
                  <Typography variant="body2" sx={{ color: '#888', fontStyle: 'italic', fontSize: '8.5pt' }}>
                    {branding?.footerNote || 'Thank you for your business!'}
                  </Typography>
                </Box>
                </Box>
              </Box>
              </Box>
              </Box>
            );
          })()}
          {selectedBill && (
            <Box sx={{ maxWidth: '194mm', margin: '8px auto 0', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
              <Typography
                variant="caption"
                sx={{ color: EDITORIAL_TOKENS.orangeHover, fontWeight: 700, cursor: 'pointer' }}
                onClick={() => navigate(`/customer/${selectedBill.customerId}`)}
              >
                Open {selectedBill.customerName}'s customer page →
              </Typography>
              <Typography variant="caption" sx={{ color: '#888', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <AccountBalanceWallet sx={{ fontSize: 12 }} />
                Saved {new Date(selectedBill.createdAt).toLocaleString('en-IN')}{selectedBill.createdBy ? ` by ${selectedBill.createdBy}` : ''}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions
          sx={{
            p: { xs: 1.5, sm: 2 },
            pb: { xs: 'calc(12px + env(safe-area-inset-bottom))', sm: 'calc(16px + env(safe-area-inset-bottom))' },
            bgcolor: '#f5f5f5',
            borderTop: '1px solid #ddd',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Button variant="outlined" onClick={() => setSelectedBill(null)} color="secondary" sx={{ fontWeight: 600 }}>
            Close
          </Button>
          <Button
            variant="contained"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            startIcon={<Download />}
            sx={{ fontWeight: 700, color: '#000' }}
          >
            {downloadingPdf ? 'Preparing PDF...' : 'Download PDF'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Quotation — never saved anywhere; filled in here, previewed in the same branded
          style as a bill (minus bank details, since a quotation isn't asking to be paid yet),
          then downloaded as a PDF via the same html2canvas + jsPDF technique. */}
      <Dialog
        open={quotationDialogOpen}
        onClose={() => setQuotationDialogOpen(false)}
        maxWidth="md"
        fullWidth
        fullScreen={Capacitor.isNativePlatform() || isSmallScreen}
        PaperProps={quotationStep === 'preview' ? { sx: { bgcolor: '#ffffff', color: '#1a1a1a', p: { xs: 0, sm: 3 }, backgroundImage: 'none', position: 'relative', overflow: 'hidden' } } : undefined}
      >
        {quotationStep === 'preview' && <LoadingOverlay open={downloadingQuotationPdf} absolute label="Preparing PDF…" />}
        {quotationStep === 'form' ? (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 'calc(16px + env(safe-area-inset-top))' }}>
              Create Quotation
              <IconButton aria-label="close" onClick={() => setQuotationDialogOpen(false)}>
                <Close />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {quotationError && <Alert severity="error">{quotationError}</Alert>}
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  A quick price estimate to share before a trip is confirmed — no bank details are
                  included, since this isn't asking to be paid yet.
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                  <TextField
                    label="Quote For (name / company)"
                    value={quoteFor}
                    onChange={e => setQuoteFor(e.target.value)}
                    fullWidth
                    autoFocus
                  />
                  <TextField
                    label="Quotation Date"
                    type="date"
                    value={quotationDate}
                    onChange={e => setQuotationDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    sx={{ minWidth: { sm: 200 } }}
                  />
                </Box>

                <Typography variant="subtitle2" sx={{ fontWeight: 700, mt: 1 }}>Trip Locations &amp; Amounts</Typography>
                {quotationLines.map(line => (
                  <Box key={line.id} sx={{ display: 'flex', gap: 1, alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' } }}>
                    <TextField
                      label="Pickup"
                      value={line.pickupLocation}
                      onChange={e => updateQuotationLine(line.id, 'pickupLocation', e.target.value)}
                      fullWidth
                      size="small"
                    />
                    <TextField
                      label="Drop"
                      value={line.dropLocation}
                      onChange={e => updateQuotationLine(line.id, 'dropLocation', e.target.value)}
                      fullWidth
                      size="small"
                    />
                    <TextField
                      label="Amount"
                      type="number"
                      value={line.amount}
                      onChange={e => updateQuotationLine(line.id, 'amount', e.target.value)}
                      sx={{ minWidth: { xs: '100%', sm: 140 } }}
                      size="small"
                    />
                    <IconButton
                      aria-label="Remove this location"
                      onClick={() => removeQuotationLine(line.id)}
                      disabled={quotationLines.length === 1}
                      sx={{ color: 'text.secondary', '&:hover': { color: '#F6465D' } }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  size="small"
                  startIcon={<Add />}
                  onClick={() => setQuotationLines(prev => [...prev, newQuotationLine()])}
                  sx={{ alignSelf: 'flex-start', color: EDITORIAL_TOKENS.orangeHover, fontWeight: 700 }}
                >
                  Add Location
                </Button>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                    Total: ₹{quotationTotal.toFixed(2)}
                  </Typography>
                </Box>
              </Box>
            </DialogContent>
            <DialogActions sx={{ pb: 'calc(8px + env(safe-area-inset-bottom))' }}>
              <Button onClick={() => setQuotationDialogOpen(false)}>Cancel</Button>
              <Button variant="contained" onClick={handleProceedToQuotationPreview} sx={{ fontWeight: 700 }}>
                Preview Quotation
              </Button>
            </DialogActions>
          </>
        ) : (
          <>
            <DialogTitle sx={{ m: 0, p: 2, pt: 'calc(16px + env(safe-area-inset-top))', display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#f5f5f5', color: '#333', borderBottom: '1px solid #ddd' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#1a1a1a' }}>Quotation Preview</Typography>
              <IconButton aria-label="close" onClick={() => setQuotationDialogOpen(false)} sx={{ color: '#666' }}>
                <Close />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ p: { xs: 1, sm: 3 }, bgcolor: '#fafafa' }}>
              <Box ref={quotationPreviewViewportRef} sx={{ height: '100%' }}>
              <Box ref={quotationPreviewSizerRef} sx={{ width: 'fit-content', maxWidth: '100%', margin: '0 auto', overflow: 'hidden' }}>
              <Box
                ref={quotationPreviewRef}
                sx={{
                  maxWidth: '194mm', margin: '0 auto', p: { xs: 2, sm: 4 }, bgcolor: '#ffffff',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: '4px', border: '1px solid #E2E8F0',
                  position: 'relative', overflow: 'hidden', minHeight: '160mm',
                }}
              >
                <Box sx={{ height: '4px', bgcolor: branding?.accentColor || EDITORIAL_TOKENS.orange, mb: { xs: 1, sm: 2 } }} />

                <Box sx={{ borderBottom: '3px double #CBD5E1', pb: { xs: 1, sm: 2 }, mb: { xs: 1.5, sm: 2 }, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: { xs: 1, sm: 1.5 } }}>
                  <Box sx={{ flex: '0 0 30mm', width: '30mm', height: { xs: '15mm', sm: '22.5mm' }, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {branding?.headerLeftImageDataUrl && (
                      <Box component="img" src={branding.headerLeftImageDataUrl} alt="" sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    )}
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: branding?.primaryColor || '#0B2B5E', letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: { xs: '1.4rem', sm: '2.1rem' } }}>
                      {branding?.companyName || 'Transport Manager'}
                    </Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#8a8a8a', letterSpacing: '2px', textTransform: 'uppercase', mt: 0.5, fontSize: { xs: '0.7rem', sm: '0.9rem' } }}>
                      {branding?.tagline || 'Transport & Logistics Solutions'}
                    </Typography>
                  </Box>
                  <Box sx={{ flex: '0 0 30mm', width: '30mm', height: { xs: '15mm', sm: '22.5mm' }, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {branding?.headerRightImageDataUrl && (
                      <Box component="img" src={branding.headerRightImageDataUrl} alt="" sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    )}
                  </Box>
                </Box>

                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="overline" sx={{ color: EDITORIAL_TOKENS.orangeHover, fontWeight: 800, letterSpacing: 1 }}>QUOTATION</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 700, color: branding?.primaryColor || '#0B2B5E' }}>
                      Quote For: {quoteFor}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                    <Typography variant="body2" sx={{ color: '#666', fontWeight: 600 }}>Date</Typography>
                    <Typography variant="body1">
                      {quotationDate ? new Date(quotationDate).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'}
                    </Typography>
                  </Grid>
                </Grid>

                <Box sx={{ width: '100%', overflowX: 'auto', mb: 2 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9pt', color: '#1a1a1a', minWidth: '400px' }}>
                    <thead>
                      <tr style={{ backgroundColor: branding?.primaryColor || '#0B2B5E', color: '#ffffff' }}>
                        <th style={{ padding: '6px 8px', border: '1px solid #E2E8F0', textAlign: 'left', width: '35%' }}>Pickup</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #E2E8F0', textAlign: 'left', width: '35%' }}>Drop</th>
                        <th style={{ padding: '6px 8px', border: '1px solid #E2E8F0', textAlign: 'right', width: '30%' }}>Estimated Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quotationLines
                        .filter(line => line.pickupLocation.trim() || line.dropLocation.trim() || Number(line.amount) > 0)
                        .map((line, idx) => (
                          <tr key={line.id} style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#F8FAFC' }}>
                            <td style={{ padding: '5px 8px', border: '1px solid #E2E8F0' }}>{line.pickupLocation || '—'}</td>
                            <td style={{ padding: '5px 8px', border: '1px solid #E2E8F0' }}>{line.dropLocation || '—'}</td>
                            <td style={{ padding: '5px 8px', border: '1px solid #E2E8F0', textAlign: 'right' }}>₹{(Number(line.amount) || 0).toFixed(2)}</td>
                          </tr>
                        ))}
                      <tr style={{ backgroundColor: '#F1F1F1' }}>
                        <td colSpan={2} style={{ padding: '8px 8px', border: '1px solid #E2E8F0', fontWeight: 800, textAlign: 'right', color: '#1a1a1a' }}>Total Estimated Amount</td>
                        <td style={{ padding: '8px 8px', border: '1px solid #E2E8F0', fontWeight: 800, textAlign: 'right', color: '#1a1a1a', fontSize: '10pt' }}>
                          ₹{quotationTotal.toFixed(2)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </Box>

                <Box sx={{ mb: 3, p: 1, bgcolor: '#fcfcfc', border: '1px dashed #ddd', borderRadius: '4px', fontSize: '8.5pt', color: '#888', fontStyle: 'italic' }}>
                  This is an estimated quotation, not a tax invoice. Final billing may vary based on actual trip details.
                </Box>

                {/* Signature + closing note — kept as one unbreakable unit so a PDF page
                    boundary never lands mid-signature (see renderBillNodeToA4Pdf). */}
                <Box data-keep-together="true">
                <Box sx={{ borderTop: '2px double #CBD5E1', pt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                  <Box sx={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', minWidth: '150px' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#333', fontStyle: 'italic', mb: 1 }}>
                      For {branding?.companyName || 'Transport Manager'}
                    </Typography>
                    {branding?.signatureDataUrl ? (
                      <Box component="img" src={branding.signatureDataUrl} alt="Signature" sx={{ maxWidth: 140, maxHeight: 50, objectFit: 'contain', mb: 0.5 }} />
                    ) : (
                      <Box sx={{ height: 38 }} />
                    )}
                    <Typography variant="body2" sx={{ fontWeight: 700, borderTop: '1px solid #666', pt: 0.5, width: '140px', textAlign: 'center', fontSize: '8.5pt' }}>
                      Authorized Signatory
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ textAlign: 'center', mt: 2.5 }}>
                  <Typography variant="body2" sx={{ color: '#888', fontStyle: 'italic', fontSize: '8.5pt' }}>
                    {branding?.footerNote || 'Thank you for your business!'}
                  </Typography>
                </Box>
                </Box>
              </Box>
              </Box>
              </Box>
            </DialogContent>
            <DialogActions
              sx={{
                p: { xs: 1.5, sm: 2 },
                pb: { xs: 'calc(12px + env(safe-area-inset-bottom))', sm: 'calc(16px + env(safe-area-inset-bottom))' },
                bgcolor: '#f5f5f5',
                borderTop: '1px solid #ddd',
                gap: 1,
                flexWrap: 'wrap',
              }}
            >
              <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => setQuotationStep('form')} color="secondary" sx={{ fontWeight: 600 }}>
                Back to Edit
              </Button>
              <Button
                variant="contained"
                onClick={handleDownloadQuotationPdf}
                disabled={downloadingQuotationPdf}
                startIcon={<Download />}
                sx={{ fontWeight: 700, color: '#000' }}
              >
                {downloadingQuotationPdf ? 'Preparing PDF...' : 'Download PDF'}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Delete-bill confirmation */}
      <Dialog open={Boolean(deleteBillEntry)} onClose={() => setDeleteBillEntry(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete This Bill?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Are you sure you want to delete Bill #{deleteBillEntry?.billNo || '—'} for {deleteBillEntry?.customerName}
            (₹{deleteBillEntry?.netPayable.toFixed(2)})? It will be kept in Deleted Bills as a record.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteBillEntry(null)}>Cancel</Button>
          <Button
            onClick={handleConfirmDeleteBill}
            variant="contained"
            color="error"
            disabled={deletingBill}
            sx={{ fontWeight: 700 }}
          >
            {deletingBill ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Permanent delete confirmation — irreversible, so it gets a stronger warning */}
      <Dialog open={Boolean(permanentDeleteBillEntry)} onClose={() => setPermanentDeleteBillEntry(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Permanently Delete This Bill?</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This will be permanently deleted and cannot be restored.
          </Alert>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Are you sure you want to permanently delete Bill #{permanentDeleteBillEntry?.billNo || '—'} for{' '}
            {permanentDeleteBillEntry?.customerName} (₹{permanentDeleteBillEntry?.netPayable.toFixed(2)})?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPermanentDeleteBillEntry(null)}>Cancel</Button>
          <Button
            onClick={handleConfirmPermanentDeleteBill}
            variant="contained"
            color="error"
            disabled={permanentlyDeletingBill}
            sx={{ fontWeight: 700 }}
          >
            {permanentlyDeletingBill ? 'Deleting...' : 'Yes, Delete Permanently'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyBills;
