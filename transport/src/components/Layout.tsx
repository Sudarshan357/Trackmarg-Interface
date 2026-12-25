import { Alert, Box, Button, Container, Typography } from '@mui/material';
import { AcUnit, CloudOff, EventNote } from '@mui/icons-material';
import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header';
import { useAppContext } from '../context/AppContext';
import Sidebar from './Sidebar';
import { useTheme } from '@mui/material/styles';
import {
  EDITORIAL_TOKENS,
  SIDEBAR_COLLAPSED_WIDTH,
  SIDEBAR_EXPANDED_WIDTH,
} from '../theme/editorialTheme';

interface LayoutProps {
  children: ReactNode;
}

const SIDEBAR_COLLAPSED_KEY = 'tm_sidebar_collapsed';

const Layout = ({ children }: LayoutProps) => {
  const { pendingSyncCount, isSyncingOffline, flushPendingTrips, user, group, activeDocumentReminders } = useAppContext();
  const isFrozen = Boolean(group?.frozen);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1';
  });
  const [reminderDismissed, setReminderDismissed] = useState(false);
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const navigate = useNavigate();

  const handleDrawerToggle = () => {
    setMobileOpen((prev) => !prev);
  };

  const handleToggleCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? '1' : '0');
      return next;
    });
  };

  useEffect(() => {
    document.body.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const { expiredCount, dueSoonCount } = useMemo(() => {
    let expired = 0;
    let dueSoon = 0;
    for (const reminder of activeDocumentReminders) {
      if (reminder.status.state === 'expired') expired += 1;
      else dueSoon += 1;
    }
    return { expiredCount: expired, dueSoonCount: dueSoon };
  }, [activeDocumentReminders]);

  const showReminderBanner = user?.role === 'admin' && !reminderDismissed && (expiredCount > 0 || dueSoonCount > 0);
  const desktopSidebarWidth = sidebarCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_EXPANDED_WIDTH;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', position: 'relative', bgcolor: 'background.default' }}>
      {/* Greyed out and inert (but still mounted) while frozen — the overlay below is the only
          thing left interactive, so support's freeze can't be worked around by dismissing it. */}
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          filter: isFrozen ? 'grayscale(1)' : 'none',
          pointerEvents: isFrozen ? 'none' : 'auto',
          userSelect: isFrozen ? 'none' : 'auto',
        }}
        aria-hidden={isFrozen}
      >
        <Sidebar
          mobileOpen={mobileOpen}
          handleDrawerToggle={handleDrawerToggle}
          collapsed={sidebarCollapsed}
          onToggleCollapse={handleToggleCollapse}
        />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            width: '100%',
            transition: 'width 200ms cubic-bezier(0.2, 0, 0, 1)',
            '@media (min-width:1024px)': { width: `calc(100% - ${desktopSidebarWidth}px)` },
            overflowX: 'hidden',
            backgroundColor: 'background.default',
          }}
        >
          <Header handleDrawerToggle={handleDrawerToggle} />
          {pendingSyncCount > 0 && (
            <Alert
              severity="warning"
              icon={<CloudOff />}
              sx={{
                borderRadius: 0,
                bgcolor: isDark ? 'rgba(249,115,22,0.16)' : EDITORIAL_TOKENS.orangeTint,
                color: isDark ? '#FB923C' : EDITORIAL_TOKENS.onOrangeTint,
                borderBottom: `1px solid ${theme.palette.divider}`,
              }}
              action={
                <Button
                  size="small"
                  onClick={() => flushPendingTrips()}
                  disabled={isSyncingOffline}
                  sx={{ color: isDark ? '#FB923C' : EDITORIAL_TOKENS.orangeHover, fontWeight: 700 }}
                >
                  {isSyncingOffline ? 'Syncing...' : 'Retry now'}
                </Button>
              }
            >
              {pendingSyncCount} trip{pendingSyncCount > 1 ? 's' : ''} saved on this phone, waiting for a connection to sync.
            </Alert>
          )}
          {showReminderBanner && (
            <Alert
              severity={expiredCount > 0 ? 'error' : 'warning'}
              icon={<EventNote />}
              onClose={() => setReminderDismissed(true)}
              sx={{
                borderRadius: 0,
                borderBottom: `1px solid ${theme.palette.divider}`,
                bgcolor: expiredCount > 0
                  ? (isDark ? 'rgba(185,26,36,0.2)' : EDITORIAL_TOKENS.errorTint)
                  : (isDark ? 'rgba(249,115,22,0.16)' : EDITORIAL_TOKENS.orangeTint),
                color: expiredCount > 0
                  ? (isDark ? '#FCA5A5' : EDITORIAL_TOKENS.onErrorTint)
                  : (isDark ? '#FB923C' : EDITORIAL_TOKENS.onOrangeTint),
              }}
              action={
                <Button
                  size="small"
                  color="inherit"
                  onClick={() => {
                    setReminderDismissed(true);
                    navigate('/document-reminders');
                  }}
                  sx={{ fontWeight: 700 }}
                >
                  View
                </Button>
              }
            >
              {[
                expiredCount > 0 ? `${expiredCount} document${expiredCount > 1 ? 's' : ''} expired` : null,
                dueSoonCount > 0 ? `${dueSoonCount} due soon` : null,
              ].filter(Boolean).join(' · ')} — check Document Reminders.
            </Alert>
          )}
          <Container
            component="main"
            maxWidth={false}
            sx={{
              flexGrow: 1,
              maxWidth: '1440px',
              mx: 'auto',
              py: { xs: 2, sm: 3 },
              px: { xs: 2, sm: 3 },
              pb: { xs: 'calc(16px + env(safe-area-inset-bottom))', sm: 'calc(28px + env(safe-area-inset-bottom))' },
            }}
          >
            {children}
          </Container>
        </Box>
      </Box>

      {isFrozen && (
        <Box
          sx={{
            position: 'fixed',
            inset: 0,
            zIndex: theme.zIndex.modal + 100,
            bgcolor: 'rgba(15,33,62,0.94)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            gap: 2,
            px: 3,
            pt: 'calc(24px + env(safe-area-inset-top))',
            pb: 'calc(24px + env(safe-area-inset-bottom))',
          }}
        >
          <AcUnit sx={{ fontSize: 64, color: EDITORIAL_TOKENS.orange }} />
          <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700, maxWidth: 480 }}>
            Your account has been frozen by our support console
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.85)', maxWidth: 440 }}>
            Your data is safe with us. Contact our support team immediately for recovery.
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default Layout;
