import React, { useState } from 'react';
import {
  Box, Typography, Card, CardContent,
  IconButton, TextField, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, Chip, Avatar, List, Paper, InputAdornment, useTheme
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Person, Search, Add, Phone, AccountBalanceWallet, ArrowForward, Clear, Delete, WhatsApp, PersonSearch
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import type { Trip } from '../types';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import { openWhatsApp } from '../utils/whatsapp';
import EmptyState from './EmptyState';
import { ListRowsSkeleton } from './Skeletons';
import LoadingOverlay from './LoadingOverlay';
import { useToast } from './ToastProvider';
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

interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
}

interface CustomerStat extends Customer {
  totalTrips: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
}

interface NewCustomerForm {
  name: string;
  phone: string;
  address: string;
  email: string;
  gstNumber: string;
}

interface FormErrors {
  name: string;
  phone: string;
}

const CustomerList: React.FC = () => {
  const { customers, addCustomerWithCallback, getCustomerTrips, deleteCustomer, branding, isLoading } = useAppContext();
  const showSkeleton = isLoading && customers.length === 0;
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const toast = useToast();
  const [savingCustomer, setSavingCustomer] = useState(false);

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterDate, setFilterDate] = useState<Dayjs | null>(null);
  const [filterPending, setFilterPending] = useState<boolean>(false);
  const [openAddDialog, setOpenAddDialog] = useState<boolean>(false);
  const [newCustomer, setNewCustomer] = useState<NewCustomerForm>({ name: '', phone: '', address: '', email: '', gstNumber: '' });
  const [errors, setErrors] = useState<FormErrors>({ name: '', phone: '' });

  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [deleteTarget, setDeleteTarget] = useState<CustomerStat | null>(null);

  const getTripAmount = (trip: Trip) => Number(trip.amount || 0);

  const customerStats: CustomerStat[] = customers.map((customer: Customer) => {
    const trips = getCustomerTrips(customer.id);
    const totalTrips = trips.length;
    const totalAmount = trips.reduce((s: number, trip: Trip) => s + getTripAmount(trip), 0);
    const paidAmount = trips.filter((trip: Trip) => trip.isPaid).reduce((s: number, trip: Trip) => s + getTripAmount(trip), 0);
    const pendingAmount = totalAmount - paidAmount;

    return { ...customer, totalTrips, totalAmount, paidAmount, pendingAmount };
  });

  const filteredBySearch = customerStats.filter((c: CustomerStat) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  const filteredByDate = filterDate
    ? filteredBySearch.filter((c: CustomerStat) =>
        getCustomerTrips(c.id).some((trip: Trip) =>
          dayjs(trip.date).isSame(dayjs(filterDate), 'day')
        )
      )
    : filteredBySearch;

  const visibleStats = filterPending
    ? filteredByDate.filter((c: CustomerStat) => c.pendingAmount > 0)
    : filteredByDate;

  const totalCustomers = customers.length;
  const customersWithDues = customerStats.filter((c: CustomerStat) => c.pendingAmount > 0).length;
  const totalRevenue = customerStats.reduce((s: number, c: CustomerStat) => s + c.totalAmount, 0);
  const pendingRevenue = customerStats.reduce((s: number, c: CustomerStat) => s + c.pendingAmount, 0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setNewCustomer(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = { name: '', phone: '' };
    let valid = true;

    if (!newCustomer.name.trim()) {
      newErrors.name = 'Name is required';
      valid = false;
    }

    if (!newCustomer.phone.trim()) {
      newErrors.phone = 'Phone number is required';
      valid = false;
    } else if (!/^\d{10}$/.test(newCustomer.phone.trim())) {
      newErrors.phone = 'Phone number must be 10 digits';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleAddCustomer = () => {
    if (!validateForm()) return;

    setSavingCustomer(true);
    addCustomerWithCallback({
      name: newCustomer.name.trim(),
      phone: newCustomer.phone.trim(),
      address: newCustomer.address.trim(),
      email: newCustomer.email.trim(),
      gstNumber: newCustomer.gstNumber.trim(),
    }, (newId: string) => {
      setSavingCustomer(false);
      setNewCustomer({ name: '', phone: '', address: '', email: '', gstNumber: '' });
      setOpenAddDialog(false);
      navigate(`/customer/${newId}`);
    }, (error) => {
      setSavingCustomer(false);
      toast.error(error instanceof Error ? error.message : 'Could not add customer. Please try again.');
    });
  };

  const handleRemind = (customer: CustomerStat, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const company = branding?.companyName || 'Transport Manager';
    const message = `Hi ${customer.name}, this is a reminder from ${company} — you have a pending balance of Rs.${customer.pendingAmount.toFixed(2)}. Please arrange payment at your earliest convenience. Thank you!`;
    openWhatsApp(customer.phone, message);
  };

  const handleDeleteClick = (customer: CustomerStat, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setDeleteTarget(customer);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteTarget && deleteTarget.id) {
      deleteCustomer(deleteTarget.id);
      setConfirmOpen(false);
      setDeleteTarget(null);
    }
  };

  const handleCancelDelete = () => {
    setConfirmOpen(false);
    setDeleteTarget(null);
  };

  const handleCustomerClick = (id: string) => navigate(`/customer/${id}`);

  const handleDateChange = (value: unknown) => { setFilterDate(value as Dayjs | null); };

  const clearDateFilter = () => {
    setFilterDate(null);
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setFilterDate(null);
    setFilterPending(false);
  };

  const isFiltered = searchTerm || filterDate || filterPending;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog open={confirmOpen} onClose={handleCancelDelete} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600 }}>Confirm Deletion</DialogTitle>
        <DialogContent>
          Are you sure you want to delete customer "{deleteTarget?.name}"?
          {deleteTarget && deleteTarget.totalTrips > 0 && (
            <Typography variant="body2" color="warning.main" sx={{ mt: 1 }}>
              Warning: This customer has {deleteTarget.totalTrips} trip(s) recorded.
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={handleCancelDelete} sx={secondaryNavyOutlineBtnSx(isDark)}>Cancel</Button>
          <Button color="error" onClick={handleConfirmDelete} variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Page Header Row */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography
              component="h1"
              sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.5rem', sm: '1.75rem' }, letterSpacing: '-0.3px', color: 'text.primary' }}
            >
              Client Directory &amp; Ledgers
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
              Track party accounts, pending receivables, GST billing profiles, and WhatsApp reminders.
            </Typography>
            {isFiltered && (
              <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                {searchTerm && (
                  <Chip
                    label={`Search: "${searchTerm}"`}
                    size="small"
                    onDelete={() => setSearchTerm('')}
                    sx={editorialBadgeSx('orange', isDark)}
                  />
                )}
                {filterDate && (
                  <Chip
                    label={`Date: ${dayjs(filterDate).format('MMM DD, YYYY')}`}
                    size="small"
                    onDelete={clearDateFilter}
                    sx={{ ...editorialBadgeSx('emerald', isDark), ...tabularNumsSx }}
                  />
                )}
                <Button size="small" onClick={clearAllFilters} sx={{ minWidth: 'auto', p: 0.5, color: 'text.secondary' }}>
                  Clear All
                </Button>
              </Box>
            )}
          </Box>

          <Button
            variant="contained"
            color="primary"
            startIcon={<Add />}
            onClick={() => setOpenAddDialog(true)}
            sx={primaryOrangeBtnSx}
          >
            Add Customer
          </Button>
        </Box>

        {/* Summary KPI Cards */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: { xs: 1.5, sm: 2.25 },
          }}
        >
          <EditorialHoverCard>
            <Card
              onClick={() => { setFilterPending(false); setSearchTerm(''); setFilterDate(null); }}
              sx={{
                height: '100%',
                ...editorialCardSx(isDark),
                borderColor: !filterPending && !searchTerm && !filterDate
                  ? (isDark ? EDITORIAL_TOKENS.orange : EDITORIAL_TOKENS.navy)
                  : theme.palette.divider,
                cursor: 'pointer',
              }}
            >
              <CardContent sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.25 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 0.5 }}>
                  <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>Total Customers</Typography>
                  <Avatar variant="rounded" sx={{ bgcolor: EDITORIAL_TOKENS.orangeTint, color: EDITORIAL_TOKENS.orangeHover, width: 34, height: 34, borderRadius: '8px' }}>
                    <Person fontSize="small" />
                  </Avatar>
                </Box>
                <Box>
                  <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.4rem', sm: '1.85rem' }, color: 'text.primary', lineHeight: 1.1, ...tabularNumsSx }}>
                    {isFiltered ? visibleStats.length : totalCustomers}
                  </Typography>
                  {isFiltered && (
                    <Typography variant="caption" sx={{ color: 'text.secondary', ...tabularNumsSx }}>
                      of {totalCustomers} total
                    </Typography>
                  )}
                </Box>
              </CardContent>
            </Card>
          </EditorialHoverCard>

          <EditorialHoverCard>
            <Card
              onClick={() => setFilterPending(prev => !prev)}
              sx={{
                height: '100%',
                ...editorialCardSx(isDark),
                bgcolor: filterPending
                  ? alpha(EDITORIAL_TOKENS.error, isDark ? 0.18 : 0.06)
                  : (isDark ? '#111C33' : EDITORIAL_TOKENS.surface),
                borderColor: filterPending ? EDITORIAL_TOKENS.error : theme.palette.divider,
                cursor: 'pointer',
              }}
            >
              <CardContent sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.25 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 0.5 }}>
                  <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>With Pending Dues</Typography>
                  <Avatar variant="rounded" sx={{ bgcolor: EDITORIAL_TOKENS.errorTint, color: EDITORIAL_TOKENS.onErrorTint, width: 34, height: 34, borderRadius: '8px' }}>
                    <Person fontSize="small" />
                  </Avatar>
                </Box>
                <Box>
                  <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.4rem', sm: '1.85rem' }, color: EDITORIAL_TOKENS.error, lineHeight: 1.1, ...tabularNumsSx }}>
                    {isFiltered ? visibleStats.filter((c: CustomerStat) => c.pendingAmount > 0).length : customersWithDues}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', ...tabularNumsSx }}>
                    of {totalCustomers} accounts
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </EditorialHoverCard>

          <EditorialHoverCard>
            <Card sx={{ height: '100%', ...editorialCardSx(isDark) }}>
              <CardContent sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.25, minWidth: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 0.5 }}>
                  <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>Total Revenue</Typography>
                  <Avatar variant="rounded" sx={{ bgcolor: EDITORIAL_TOKENS.emeraldTint, color: EDITORIAL_TOKENS.onEmeraldTint, width: 34, height: 34, borderRadius: '8px' }}>
                    <AccountBalanceWallet fontSize="small" />
                  </Avatar>
                </Box>
                <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.2rem', sm: '1.65rem' }, color: 'text.primary', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...tabularNumsSx }}>
                  ₹{(isFiltered ? visibleStats.reduce((s: number, c: CustomerStat) => s + c.totalAmount, 0) : totalRevenue).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Typography>
              </CardContent>
            </Card>
          </EditorialHoverCard>

          <EditorialHoverCard>
            <Card sx={{ height: '100%', ...editorialCardSx(isDark) }}>
              <CardContent sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 1.25, minWidth: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 0.5 }}>
                  <Typography sx={{ fontWeight: 500, color: 'text.secondary', fontSize: '0.84rem' }}>Pending Receivables</Typography>
                  <Avatar variant="rounded" sx={{ bgcolor: EDITORIAL_TOKENS.orangeTint, color: EDITORIAL_TOKENS.onOrangeTint, width: 34, height: 34, borderRadius: '8px' }}>
                    <AccountBalanceWallet fontSize="small" />
                  </Avatar>
                </Box>
                <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: { xs: '1.2rem', sm: '1.65rem' }, color: 'text.primary', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', ...tabularNumsSx }}>
                  ₹{(isFiltered ? visibleStats.reduce((s: number, c: CustomerStat) => s + c.pendingAmount, 0) : pendingRevenue).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Typography>
              </CardContent>
            </Card>
          </EditorialHoverCard>
        </Box>

        {/* Compact Single-Row Filter Bar */}
        <Paper
          elevation={0}
          sx={{
            p: 1.5,
            ...editorialCardSx(isDark),
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
            <TextField
              placeholder="Search customer or phone..."
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{ width: { xs: '100%', sm: '280px' } }}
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

            <DatePicker
              label="Filter by Trip Date"
              value={filterDate}
              onChange={handleDateChange}
              slotProps={{
                textField: {
                  size: 'small',
                  sx: { width: { xs: '100%', sm: 200 } },
                },
              }}
            />
          </Box>

          <Button
            size="small"
            variant={filterPending ? 'contained' : 'outlined'}
            onClick={() => setFilterPending(prev => !prev)}
            sx={filterPending ? primaryOrangeBtnSx : secondaryNavyOutlineBtnSx(isDark)}
          >
            {filterPending ? 'Showing Pending Dues' : 'Filter: Pending Dues'}
          </Button>
        </Paper>

        {/* Add Customer Dialog */}
        <Dialog
          open={openAddDialog}
          onClose={() => !savingCustomer && setOpenAddDialog(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{ sx: { position: 'relative', overflow: 'hidden' } }}
        >
          <LoadingOverlay open={savingCustomer} absolute label="Adding customer…" />
          <DialogTitle sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600 }}>Add New Customer</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 1 }}>
              <TextField
                autoFocus
                name="name"
                label="Customer Name"
                fullWidth
                variant="outlined"
                value={newCustomer.name}
                onChange={handleInputChange}
                error={!!errors.name}
                helperText={errors.name}
                sx={{ mb: 2 }}
              />
              <TextField
                name="phone"
                label="Phone Number"
                fullWidth
                variant="outlined"
                value={newCustomer.phone}
                onChange={handleInputChange}
                error={!!errors.phone}
                helperText={errors.phone}
                sx={{ mb: 2 }}
              />
              <TextField
                name="address"
                label="Address (Optional)"
                fullWidth
                variant="outlined"
                value={newCustomer.address}
                onChange={handleInputChange}
                multiline
                rows={2}
                sx={{ mb: 2 }}
              />
              <TextField
                name="email"
                label="Email (Optional — for emailing bills)"
                fullWidth
                variant="outlined"
                value={newCustomer.email}
                onChange={handleInputChange}
                sx={{ mb: 2 }}
              />
              <TextField
                name="gstNumber"
                label="GST Number (Optional)"
                fullWidth
                variant="outlined"
                value={newCustomer.gstNumber}
                onChange={handleInputChange}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setOpenAddDialog(false)} disabled={savingCustomer} sx={secondaryNavyOutlineBtnSx(isDark)}>Cancel</Button>
            <Button onClick={handleAddCustomer} variant="contained" color="primary" disabled={savingCustomer} sx={primaryOrangeBtnSx}>Add Customer</Button>
          </DialogActions>
        </Dialog>

        {/* Customer List */}
        <Paper elevation={0} sx={{ p: { xs: 2, sm: 3 }, ...editorialCardSx(isDark) }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography sx={{ fontFamily: FONT_HEADLINE, fontWeight: 600, fontSize: '1.1rem', color: 'text.primary' }}>
              {isFiltered ? 'Filtered Customers' : 'All Customers'}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', ...tabularNumsSx }}>
              {visibleStats.length} {visibleStats.length === 1 ? 'account' : 'accounts'}
            </Typography>
          </Box>

          {showSkeleton ? (
            <ListRowsSkeleton />
          ) : visibleStats.length === 0 ? (
            isFiltered ? (
              <EmptyState
                icon={<PersonSearch />}
                title="No customers match your filters"
                description="Try adjusting your search term or date filter."
                action={{ label: 'Clear all filters', onClick: clearAllFilters }}
              />
            ) : (
              <EmptyState
                icon={<Person />}
                title="No customers added yet"
                description="Add your first customer to start tracking their trips and payments."
                action={{ label: 'Add Customer', onClick: () => setOpenAddDialog(true), icon: <Add /> }}
              />
            )
          ) : (
            <List sx={{ p: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
              {visibleStats.map((customer: CustomerStat) => (
                <EditorialHoverCard key={customer.id} fullHeight={false}>
                  <Box
                    onClick={() => handleCustomerClick(customer.id)}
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
                      {customer.name.slice(0, 2).toUpperCase()}
                    </Avatar>

                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.96rem' }}>
                        {customer.name}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, mt: 0.4, flexWrap: 'wrap', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Phone sx={{ fontSize: 13, mr: 0.5, color: 'text.secondary' }} />
                          <Typography variant="body2" sx={{ color: 'text.secondary', fontFamily: FONT_MONO, fontSize: '0.78rem', ...tabularNumsSx }}>
                            {customer.phone}
                          </Typography>
                        </Box>
                        <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.82rem', ...tabularNumsSx }}>
                          {customer.totalTrips} trips · ₹{customer.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} billed
                        </Typography>
                      </Box>
                    </Box>

                    {customer.pendingAmount > 0 ? (
                      <Chip
                        size="small"
                        label={`₹${customer.pendingAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} due`}
                        sx={{ ...editorialBadgeSx('error', isDark), ...tabularNumsSx }}
                      />
                    ) : (
                      <Chip
                        size="small"
                        label="Settled"
                        sx={{ ...editorialBadgeSx('emerald', isDark) }}
                      />
                    )}

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, ml: { xs: 0, sm: 'auto' } }}>
                      {customer.pendingAmount > 0 && customer.phone && (
                        <IconButton
                          aria-label="remind via whatsapp"
                          onClick={(e) => handleRemind(customer, e)}
                          size="small"
                          sx={{ color: '#16A34A', '&:hover': { bgcolor: EDITORIAL_TOKENS.emeraldTint } }}
                        >
                          <WhatsApp fontSize="small" />
                        </IconButton>
                      )}
                      <IconButton
                        aria-label="delete"
                        onClick={(e) => handleDeleteClick(customer, e)}
                        size="small"
                        sx={{ color: 'text.secondary', '&:hover': { color: EDITORIAL_TOKENS.error } }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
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
    </LocalizationProvider>
  );
};

export default CustomerList;
