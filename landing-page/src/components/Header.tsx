import {
  AppBar,
  Toolbar,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
  Chip,
  Button,
  Skeleton,
  useTheme,
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import MenuIcon from '@mui/icons-material/Menu';
import BackupIcon from '@mui/icons-material/Backup';
import RestoreIcon from '@mui/icons-material/Restore';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DataBackupRestore from './DataBackupRestore';
import LogoutIcon from '@mui/icons-material/Logout';
import HomeIcon from '@mui/icons-material/Home';
import { useAppContext } from '../context/AppContext';
import NotificationCenter from './NotificationCenter';
import { useToast } from './ToastProvider';
import {
  EDITORIAL_TOKENS,
  FONT_HEADLINE,
  FONT_MONO,
  FONT_UI,
  editorialBadgeSx,
} from '../theme/editorialTheme';

interface HeaderProps {
  handleDrawerToggle?: () => void;
}

const TRACKMARG_HUB_URL = import.meta.env.VITE_TRACKMARG_URL || 'https://trackmarg.in';
const HEADER_CACHE_PREFIX = 'tm_header_counts_';

const getPageTitle = (pathname: string, role?: string) => {
  if (role !== 'admin') {
    return pathname.startsWith('/submit') ? 'Submit Trip' : 'My Trips';
  }
  if (pathname === '/') return 'Dashboard Overview';
  if (pathname.startsWith('/approvals')) return 'Approvals Queue';
  if (pathname.startsWith('/vehicles') || pathname.startsWith('/vehicle/')) return 'Vehicles & Fleet';
  if (pathname.startsWith('/customers') || pathname.startsWith('/customer/')) return 'Customers & Ledgers';
  if (pathname.startsWith('/my-bills')) return 'Bills & Invoicing';
  if (pathname.startsWith('/drivers') || pathname.startsWith('/driver/')) return 'Drivers & Crew';
  if (pathname.startsWith('/add-trip')) return 'Log Trip';
  if (pathname.startsWith('/trips')) return 'All Trips';
  if (pathname.startsWith('/document-reminders')) return 'Document Reminders';
  if (pathname.startsWith('/settings')) return 'Bill Branding & Settings';
  return 'TrackMarg';
};

const getFiscalYearLabel = () => {
  const now = new Date();
  const y = now.getFullYear();
  const startYear = now.getMonth() >= 3 ? y : y - 1;
  return `FY ${startYear}–${String((startYear + 1) % 100).padStart(2, '0')}`;
};

const Header = ({ handleDrawerToggle }: HeaderProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [backupDialogOpen, setBackupDialogOpen] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const { user, group, logout, themeMode, toggleThemeMode, vehicles, pendingTrips, isLoading } = useAppContext();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const fleetCode = group?.code || user?.groupCode || '';
  const cacheKey = fleetCode ? `${HEADER_CACHE_PREFIX}${fleetCode}` : '';

  const [cachedSnapshot, setCachedSnapshot] = useState<{ vehicles: number; pending: number } | null>(() => {
    if (typeof window === 'undefined' || !cacheKey) return null;
    try {
      const raw = window.sessionStorage.getItem(cacheKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  // Sync cached snapshot once global AppContext finishes loading data so reloading on
  // secondary routes never flashes "0 Vehicles Active" before /api/vehicles settles.
  useEffect(() => {
    if (!cacheKey || isLoading) return;
    const snap = { vehicles: vehicles.length, pending: pendingTrips.length };
    setCachedSnapshot(snap);
    try {
      window.sessionStorage.setItem(cacheKey, JSON.stringify(snap));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [cacheKey, isLoading, vehicles.length, pendingTrips.length]);

  const showInitialPulseSkeleton = isLoading && vehicles.length === 0 && !cachedSnapshot;
  const activeVehiclesCount = vehicles.length > 0 || !isLoading ? vehicles.length : (cachedSnapshot?.vehicles ?? 0);
  const pendingApprovalsCount = pendingTrips.length > 0 || !isLoading ? pendingTrips.length : (cachedSnapshot?.pending ?? 0);

  const handleCopyFleetCode = async () => {
    if (!fleetCode) return;
    try {
      await navigator.clipboard.writeText(fleetCode);
      setCopiedCode(true);
      toast.success(`Fleet code ${fleetCode} copied to clipboard`);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      toast.error('Could not copy fleet code');
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleBackup = () => {
    handleMenuClose();
    setBackupDialogOpen(true);
  };

  const handleRestore = () => {
    handleMenuClose();
    setRestoreDialogOpen(true);
  };

  const pageTitle = getPageTitle(location.pathname, user?.role);

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        borderRadius: 0,
        borderBottom: `1px solid ${theme.palette.divider}`,
        backgroundColor: isDark ? '#0F172A' : EDITORIAL_TOKENS.surface,
        color: 'text.primary',
        pt: 'env(safe-area-inset-top)',
      }}
    >
      <Toolbar
        sx={{
          minHeight: '72px !important',
          height: 72,
          px: { xs: 1.5, sm: 3 },
          maxWidth: '1440px',
          width: '100%',
          mx: 'auto',
          gap: { xs: 1, sm: 1.25 },
        }}
      >
        {handleDrawerToggle && (
          <IconButton
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{
              mr: 0.5,
              display: 'inline-flex',
              '@media (min-width:1024px)': { display: 'none' },
              color: isDark ? '#F8FAFC' : EDITORIAL_TOKENS.navy,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: '8px',
            }}
          >
            <MenuIcon fontSize="small" />
          </IconButton>
        )}

        {/* Editorial Top-bar Title & Consistent Global State Pills */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, mr: 'auto', flexWrap: 'nowrap' }}>
          <Typography
            noWrap
            sx={{
              fontFamily: FONT_HEADLINE,
              fontSize: { xs: '1.02rem', sm: '1.15rem' },
              fontWeight: 600,
              letterSpacing: '-0.2px',
              color: 'text.primary',
            }}
          >
            {pageTitle}
          </Typography>

          <Chip
            label={getFiscalYearLabel()}
            size="small"
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              height: 24,
              fontFamily: FONT_UI,
              fontSize: '0.7rem',
              fontVariantNumeric: 'tabular-nums',
              ...editorialBadgeSx('subtle', isDark),
            }}
          />

          {user?.role === 'admin' && (
            showInitialPulseSkeleton ? (
              <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
                <Skeleton animation="wave" variant="rounded" width={118} height={24} sx={{ borderRadius: '9999px' }} />
                <Skeleton animation="wave" variant="rounded" width={88} height={24} sx={{ borderRadius: '9999px' }} />
              </Box>
            ) : (
              <Box sx={{ display: { xs: 'none', md: 'inline-flex' }, alignItems: 'center', gap: 1 }}>
                <Tooltip title="View fleet vehicles">
                  <Box
                    onClick={() => navigate('/vehicles')}
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.75,
                      px: 1.25,
                      py: 0.4,
                      cursor: 'pointer',
                      ...editorialBadgeSx('emerald', isDark),
                      transition: 'opacity 150ms ease',
                      '&:hover': { opacity: 0.88 },
                    }}
                  >
                    <Box
                      component="span"
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        bgcolor: EDITORIAL_TOKENS.emerald,
                        animation: 'tm-pulse-dot 2s ease-in-out infinite',
                      }}
                    />
                    <Typography
                      sx={{
                        fontFamily: FONT_UI,
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        fontVariantNumeric: 'tabular-nums',
                        color: 'inherit',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {activeVehiclesCount} {activeVehiclesCount === 1 ? 'Vehicle' : 'Vehicles'} Active
                    </Typography>
                  </Box>
                </Tooltip>

                <Tooltip title="Open Approvals Queue">
                  <Box
                    onClick={() => navigate('/approvals')}
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.75,
                      px: 1.25,
                      py: 0.4,
                      cursor: 'pointer',
                      ...(pendingApprovalsCount > 0
                        ? editorialBadgeSx('orange', isDark)
                        : editorialBadgeSx('subtle', isDark)),
                      transition: 'opacity 150ms ease',
                      '&:hover': { opacity: 0.88 },
                    }}
                  >
                    {pendingApprovalsCount > 0 && (
                      <Box
                        component="span"
                        sx={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          bgcolor: EDITORIAL_TOKENS.orange,
                          animation: 'tm-pulse-dot 2s ease-in-out infinite',
                        }}
                      />
                    )}
                    <Typography
                      sx={{
                        fontFamily: FONT_UI,
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        fontVariantNumeric: 'tabular-nums',
                        color: 'inherit',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {pendingApprovalsCount} Pending
                    </Typography>
                  </Box>
                </Tooltip>
              </Box>
            )
          )}
        </Box>

        {/* Fleet Code Pill with 1-Click Copy + Toast */}
        {fleetCode && (
          <Tooltip title="Click to copy fleet code for drivers">
            <Chip
              clickable
              onClick={handleCopyFleetCode}
              icon={copiedCode ? <CheckIcon sx={{ fontSize: 13 }} /> : <ContentCopyIcon sx={{ fontSize: 13 }} />}
              label={`Code: ${fleetCode}`}
              size="small"
              sx={{
                display: { xs: 'none', lg: 'inline-flex' },
                height: 26,
                px: 0.4,
                fontFamily: FONT_MONO,
                fontSize: '0.72rem',
                fontVariantNumeric: 'tabular-nums',
                ...(copiedCode ? editorialBadgeSx('emerald', isDark) : editorialBadgeSx('subtle', isDark)),
                '& .MuiChip-icon': { color: 'inherit', ml: 0.75 },
                '&:hover': {
                  borderColor: EDITORIAL_TOKENS.orange,
                },
              }}
            />
          </Tooltip>
        )}

        {/* Document-reminder notification center — admin only */}
        {user?.role === 'admin' && <NotificationCenter />}

        {/* Optional Light/Dark theme toggle */}
        <Tooltip title={themeMode === 'dark' ? 'Switch to Light Editorial theme' : 'Switch to Dark mode'}>
          <IconButton
            onClick={toggleThemeMode}
            aria-label="toggle color theme"
            size="small"
            sx={{
              width: 34,
              height: 34,
              borderRadius: '8px',
              border: `1px solid ${theme.palette.divider}`,
              color: 'text.secondary',
              '&:hover': {
                color: 'text.primary',
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : EDITORIAL_TOKENS.surfaceSubtle,
              },
            }}
          >
            {themeMode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
          </IconButton>
        </Tooltip>

        {/* Data Management Menu */}
        <Tooltip title="Backup & Restore">
          <IconButton
            onClick={handleMenuOpen}
            aria-label="data management"
            aria-controls="data-menu"
            aria-haspopup="true"
            size="small"
            sx={{
              width: 34,
              height: 34,
              borderRadius: '8px',
              border: `1px solid ${theme.palette.divider}`,
              color: 'text.secondary',
              '&:hover': {
                color: 'text.primary',
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : EDITORIAL_TOKENS.surfaceSubtle,
              },
            }}
          >
            <SettingsIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        {/* Exit to TrackMarg */}
        <Tooltip title="Exit to TrackMarg">
          <IconButton
            onClick={() => {
              window.location.href = TRACKMARG_HUB_URL;
            }}
            aria-label="exit to trackmarg"
            size="small"
            sx={{
              display: { xs: 'inline-flex', md: 'none' },
              width: 34,
              height: 34,
              borderRadius: '8px',
              border: `1px solid ${theme.palette.divider}`,
              color: 'text.secondary',
              '&:hover': { color: EDITORIAL_TOKENS.orange, bgcolor: EDITORIAL_TOKENS.surfaceSubtle },
            }}
          >
            <HomeIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <Button
          onClick={() => {
            window.location.href = TRACKMARG_HUB_URL;
          }}
          variant="outlined"
          size="small"
          startIcon={<HomeIcon fontSize="small" />}
          sx={{
            display: { xs: 'none', md: 'inline-flex' },
            height: 34,
            px: 1.5,
            fontSize: '0.78rem',
            fontWeight: 600,
            borderRadius: '8px',
            borderColor: theme.palette.divider,
            color: 'text.secondary',
            '&:hover': {
              color: 'text.primary',
              borderColor: EDITORIAL_TOKENS.borderStrong,
              bgcolor: isDark ? 'rgba(255,255,255,0.06)' : EDITORIAL_TOKENS.surfaceSubtle,
            },
          }}
        >
          Hub
        </Button>

        {/* Logout */}
        <Tooltip title="Logout">
          <IconButton
            onClick={logout}
            aria-label="logout"
            size="small"
            sx={{
              display: { xs: 'inline-flex', sm: 'none' },
              width: 34,
              height: 34,
              borderRadius: '8px',
              border: `1px solid ${theme.palette.divider}`,
              color: 'text.secondary',
              '&:hover': { color: EDITORIAL_TOKENS.error, bgcolor: EDITORIAL_TOKENS.errorTint },
            }}
          >
            <LogoutIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <Button
          onClick={logout}
          variant="outlined"
          size="small"
          startIcon={<LogoutIcon fontSize="small" />}
          sx={{
            display: { xs: 'none', sm: 'inline-flex' },
            height: 34,
            px: 1.5,
            fontSize: '0.78rem',
            fontWeight: 600,
            borderRadius: '8px',
            borderColor: theme.palette.divider,
            color: 'text.secondary',
            '&:hover': {
              color: EDITORIAL_TOKENS.error,
              borderColor: EDITORIAL_TOKENS.error,
              bgcolor: isDark ? 'rgba(185,26,36,0.16)' : EDITORIAL_TOKENS.errorTint,
            },
          }}
        >
          Logout
        </Button>

        <Menu
          id="data-menu"
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          sx={{
            '& .MuiPaper-root': {
              backgroundColor: 'background.paper',
              border: `1px solid ${theme.palette.divider}`,
              boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
              color: 'text.primary',
              borderRadius: '10px',
            },
          }}
        >
          <MenuItem onClick={handleBackup} sx={{ py: 1.1, fontWeight: 600 }}>
            <BackupIcon fontSize="small" sx={{ mr: 1.5, color: EDITORIAL_TOKENS.orange }} />
            Backup Data
          </MenuItem>
          <MenuItem onClick={handleRestore} sx={{ py: 1.1, fontWeight: 600 }}>
            <RestoreIcon fontSize="small" sx={{ mr: 1.5, color: EDITORIAL_TOKENS.emerald }} />
            Restore Data
          </MenuItem>
        </Menu>

        <DataBackupRestore
          open={backupDialogOpen}
          onClose={() => setBackupDialogOpen(false)}
          mode="backup"
        />
        <DataBackupRestore
          open={restoreDialogOpen}
          onClose={() => setRestoreDialogOpen(false)}
          mode="restore"
        />
      </Toolbar>
    </AppBar>
  );
};

export default Header;
