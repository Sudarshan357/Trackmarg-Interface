import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { AppProvider } from './context/AppContext';
import { useAppContext } from './context/AppContext';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import PageTransition from './components/PageTransition';
import { ToastProvider } from './components/ToastProvider';
import Dashboard from './components/Dashboard';
import CustomerList from './components/CustomerList';
import CustomerDetails from './pages/CustomerDetails';
import AuthPage from './pages/AuthPage';
import AdminTripApprovals from './pages/AdminTripApprovals';
import DriverSubmitTrip from './pages/DriverSubmitTrip';
import DriverTrips from './pages/DriverTrips';
import BrandingSettings from './pages/BrandingSettings';
import DriverList from './pages/DriverList';
import DriverDetails from './pages/DriverDetails';
import AllTrips from './pages/AllTrips';
import AddTrip from './pages/AddTrip';
import MyBills from './pages/MyBills';
import DocumentReminders from './pages/DocumentReminders';
import VehicleList from './pages/VehicleList';
import VehicleDetails from './pages/VehicleDetails';
import SupportConsole from './pages/SupportConsole';
import MotionPreview from './pages/MotionPreview';
import StudioApp from './studio-ui/StudioApp';
import { FEATURES } from './config/features';
import { useEffect, useMemo } from 'react';
import { EDITORIAL_TOKENS, FONT_HEADLINE, FONT_UI } from './theme/editorialTheme';
import type {} from '@mui/x-date-pickers/AdapterDayjs';

// Shared easing curves — a soft, slightly-decelerated curve for most transitions, and a gentle
// overshoot for things that should feel like they have a little physical weight (card lifts,
// icon state changes). Kept as plain constants rather than theme.transitions.easing entries
// since MUI's default type only names four slots and augmenting it repo-wide isn't worth it for
// two extra curves used in a handful of styleOverrides.
const EASE_SOFT = 'cubic-bezier(0.4, 0, 0.2, 1)';
const EASE_SPRING = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

// TrackMarg — Light Editorial SaaS Theme (with optional Deep Navy dark mode fallback)
const getDashboardTheme = (mode: 'light' | 'dark') => {
  const isLight = mode === 'light';
  const canvasBg = isLight ? EDITORIAL_TOKENS.canvas : '#0B1324';
  const surfaceBg = isLight ? EDITORIAL_TOKENS.surface : '#111C33';
  const borderCol = isLight ? EDITORIAL_TOKENS.border : '#1E293B';
  const primaryText = isLight ? EDITORIAL_TOKENS.navy : '#F8FAFC';
  const mutedText = isLight ? EDITORIAL_TOKENS.mutedSlate : '#94A3B8';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: EDITORIAL_TOKENS.orange,
        dark: EDITORIAL_TOKENS.orangeHover,
        contrastText: EDITORIAL_TOKENS.orangeInk,
      },
      secondary: {
        main: EDITORIAL_TOKENS.navy,
        contrastText: EDITORIAL_TOKENS.onNavy,
      },
      background: {
        default: canvasBg,
        paper: surfaceBg,
      },
      text: {
        primary: primaryText,
        secondary: mutedText,
      },
      error: {
        main: EDITORIAL_TOKENS.error,
        contrastText: '#FFFFFF',
      },
      warning: {
        main: EDITORIAL_TOKENS.orange,
        contrastText: EDITORIAL_TOKENS.orangeInk,
      },
      info: {
        main: EDITORIAL_TOKENS.navy,
      },
      success: {
        main: EDITORIAL_TOKENS.emerald,
        contrastText: '#002113',
      },
      divider: borderCol,
    },
    typography: {
      fontFamily: FONT_UI,
      h1: { fontFamily: FONT_HEADLINE, fontWeight: 600, letterSpacing: '-0.4px' },
      h2: { fontFamily: FONT_HEADLINE, fontWeight: 600, letterSpacing: '-0.3px' },
      h3: { fontFamily: FONT_HEADLINE, fontWeight: 600, letterSpacing: '-0.25px' },
      h4: { fontFamily: FONT_HEADLINE, fontWeight: 600, letterSpacing: '-0.2px' },
      h5: { fontFamily: FONT_HEADLINE, fontWeight: 600, letterSpacing: '-0.15px' },
      h6: { fontFamily: FONT_HEADLINE, fontWeight: 600, letterSpacing: '-0.1px' },
      subtitle1: { fontFamily: FONT_UI, fontWeight: 600 },
      subtitle2: { fontFamily: FONT_UI, fontWeight: 600 },
      button: { fontFamily: FONT_UI, fontWeight: 600, textTransform: 'none', letterSpacing: 0 },
      body1: { fontFamily: FONT_UI, fontWeight: 400 },
      body2: { fontFamily: FONT_UI, fontWeight: 400 },
    },
    shape: {
      borderRadius: 8,
    },
    transitions: {
      duration: { shortest: 120, shorter: 150, short: 200, standard: 220, complex: 260 },
    },
    components: {
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: surfaceBg,
            color: primaryText,
            borderBottom: `1px solid ${borderCol}`,
            boxShadow: 'none',
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: surfaceBg,
            boxShadow: isLight ? EDITORIAL_TOKENS.cardShadow : 'none',
            border: `1px solid ${borderCol}`,
            transition: `transform 150ms ${EASE_SOFT}, box-shadow 150ms ${EASE_SOFT}, border-color 150ms ${EASE_SOFT}`,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: surfaceBg,
            boxShadow: isLight ? EDITORIAL_TOKENS.cardShadow : 'none',
            border: `1px solid ${borderCol}`,
          },
          elevation1: { boxShadow: isLight ? '0 2px 8px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)' : '0 2px 8px rgba(0,0,0,0.35), 0 1px 2px rgba(0,0,0,0.3)' },
          elevation2: { boxShadow: isLight ? '0 4px 16px rgba(15,23,42,0.08), 0 2px 4px rgba(15,23,42,0.04)' : '0 4px 16px rgba(0,0,0,0.4), 0 2px 4px rgba(0,0,0,0.3)' },
          elevation8: { boxShadow: isLight ? '0 12px 32px rgba(15,23,42,0.12), 0 4px 8px rgba(15,23,42,0.06)' : '0 12px 32px rgba(0,0,0,0.45), 0 4px 8px rgba(0,0,0,0.3)' },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontFamily: FONT_UI,
            fontWeight: 600,
            padding: '8px 18px',
            boxShadow: 'none',
            transition: `transform 120ms ${EASE_SOFT}, background-color 150ms ${EASE_SOFT}, box-shadow 150ms ${EASE_SOFT}, border-color 150ms ${EASE_SOFT}, opacity 150ms ${EASE_SOFT}`,
            '&:hover': {
              boxShadow: 'none',
            },
            '&:active': {
              transform: 'scale(0.97)',
            },
            '&.Mui-disabled': {
              opacity: 0.5,
            },
            '&.Mui-focusVisible': {
              outline: `2px solid ${EDITORIAL_TOKENS.orange}`,
              outlineOffset: 2,
            },
          },
          containedPrimary: {
            backgroundColor: EDITORIAL_TOKENS.orange,
            color: EDITORIAL_TOKENS.orangeInk,
            fontWeight: 700,
            boxShadow: EDITORIAL_TOKENS.cardShadow,
            '&:hover': {
              backgroundColor: EDITORIAL_TOKENS.orangeHover,
              color: EDITORIAL_TOKENS.orangeInk,
              boxShadow: '0 4px 14px rgba(249,115,22,0.28)',
            },
          },
          outlined: {
            borderColor: borderCol,
            color: primaryText,
            '&:hover': {
              borderColor: isLight ? EDITORIAL_TOKENS.navy : '#64748B',
              backgroundColor: isLight ? EDITORIAL_TOKENS.surfaceSubtle : 'rgba(255,255,255,0.05)',
            },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            transition: `transform 120ms ${EASE_SOFT}, background-color 150ms ${EASE_SOFT}, color 150ms ${EASE_SOFT}`,
            '&:active': { transform: 'scale(0.94)' },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontFamily: FONT_UI,
            fontWeight: 600,
            borderRadius: 9999,
            transition: `transform 120ms ${EASE_SOFT}, background-color 150ms ${EASE_SOFT}`,
          },
          clickable: {
            '&:active': { transform: 'scale(0.95)' },
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: borderCol,
          },
        },
      },
      MuiInputBase: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            backgroundColor: isLight ? EDITORIAL_TOKENS.surface : '#0F172A',
            fontFamily: FONT_UI,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: borderCol,
              transition: `border-color 150ms ${EASE_SOFT}`,
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: isLight ? EDITORIAL_TOKENS.borderStrong : '#475569',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: EDITORIAL_TOKENS.navy,
              borderWidth: 2,
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            fontVariantNumeric: 'tabular-nums',
            borderColor: borderCol,
          },
          head: {
            fontFamily: FONT_UI,
            fontWeight: 600,
            fontSize: '0.72rem',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: isLight ? EDITORIAL_TOKENS.onSurfaceSubtle : '#CBD5E1',
            backgroundColor: isLight ? EDITORIAL_TOKENS.surfaceSubtle : '#0F172A',
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 12,
            border: `1px solid ${borderCol}`,
          },
        },
      },
      MuiCheckbox: {
        styleOverrides: {
          root: {
            transition: `transform 120ms ${EASE_SPRING}, color 150ms ${EASE_SOFT}`,
            '&:active': { transform: 'scale(0.9)' },
          },
        },
      },
      MuiRadio: {
        styleOverrides: {
          root: {
            transition: `transform 120ms ${EASE_SPRING}, color 150ms ${EASE_SOFT}`,
            '&:active': { transform: 'scale(0.9)' },
          },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          root: {
            '& .MuiSwitch-thumb': {
              transition: `transform 200ms ${EASE_SPRING}`,
            },
            '& .MuiSwitch-track': {
              transition: `background-color 200ms ${EASE_SOFT}, opacity 200ms ${EASE_SOFT}`,
            },
          },
        },
      },
      MuiTooltip: {
        defaultProps: {
          enterDelay: 300,
          leaveDelay: 0,
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
        },
      },
      MuiSkeleton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            backgroundColor: isLight ? EDITORIAL_TOKENS.surfaceSubtle : 'rgba(255,255,255,0.08)',
          },
        },
      },
    },
  });
};

// Everything that depends on being logged into a specific business — the normal loading/auth
// gate, then the role-based app routes. Split out from AppWithTheme so /support (below) can
// bypass all of it: that page works with no business session at all, using its own separate
// support-token flow instead.
const ClientApp = () => {
  const { user, authLoading } = useAppContext();
  const location = useLocation();

  if (authLoading) {
    return (
      <Box
        sx={{
          minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', gap: 2, bgcolor: 'background.default', color: 'text.primary',
          animation: 'fade-scale-in 300ms cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <CircularProgress sx={{ color: EDITORIAL_TOKENS.orange }} />
        <Box sx={{ color: 'text.secondary', fontWeight: 600 }}>Loading Transport Manager...</Box>
      </Box>
    );
  }

  if (!user) {
    const forceAuth =
      location.pathname.startsWith('/login') ||
      location.pathname.startsWith('/signup') ||
      location.pathname.startsWith('/register') ||
      new URLSearchParams(window.location.search).get('mode') === 'signup';
    return FEATURES.enableMotionLanding && !forceAuth ? <MotionPreview /> : <AuthPage />;
  }

  return (
    <ToastProvider>
      <ScrollToTop />
      <Layout>
        <PageTransition>
          <Routes>
            {user.role === 'admin' ? (
              <>
                <Route path="/" element={<Dashboard />} />
                <Route path="/customers" element={<CustomerList />} />
                <Route path="/approvals" element={<AdminTripApprovals />} />
                <Route path="/customer/:id" element={<CustomerDetails />} />
                <Route path="/drivers" element={<DriverList />} />
                <Route path="/driver/:id" element={<DriverDetails />} />
                <Route path="/vehicles" element={<VehicleList />} />
                <Route path="/vehicle/:id" element={<VehicleDetails />} />
                <Route path="/trips" element={<AllTrips />} />
                <Route path="/add-trip" element={<AddTrip />} />
                <Route path="/my-bills" element={<MyBills />} />
                <Route path="/document-reminders" element={<DocumentReminders />} />
                <Route path="/settings" element={<BrandingSettings />} />
                {/* Unmatched paths (stale bookmark, driver-only route, typo) fall back home
                    instead of rendering a blank page. */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </>
            ) : (
              <>
                <Route path="/" element={<DriverTrips />} />
                <Route path="/submit" element={<DriverSubmitTrip />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </>
            )}
          </Routes>
        </PageTransition>
      </Layout>
    </ToastProvider>
  );
};

const EDITORIAL_THEME_MIGRATED_KEY = 'tm_editorial_light_v1';

const AppWithTheme = () => {
  const { themeMode, toggleThemeMode } = useAppContext();
  const isMigrated = typeof window !== 'undefined' && window.localStorage.getItem(EDITORIAL_THEME_MIGRATED_KEY) === '1';

  // Default all logged-in screens directly to Light Editorial SaaS (#F8FAFC / #FFFFFF)
  // on first visit while still keeping the theme toggle functional if explicitly switched.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.localStorage.getItem(EDITORIAL_THEME_MIGRATED_KEY) !== '1') {
      window.localStorage.setItem(EDITORIAL_THEME_MIGRATED_KEY, '1');
      if (themeMode === 'dark') {
        toggleThemeMode();
      }
    }
  }, [themeMode, toggleThemeMode]);

  const activeMode = !isMigrated ? 'light' : (themeMode === 'light' ? 'light' : 'dark');
  const theme = useMemo(() => getDashboardTheme(activeMode), [activeMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ color: 'text.primary', minHeight: '100vh', background: theme.palette.background.default }}>
        <Router>
          {/* /support is a separate, internal-only tool (see SupportConsole) that must work with
              no business session at all — everything else keeps needing a logged-in user. */}
          <Routes>
            <Route path="/support" element={<SupportConsole />} />
            <Route path="/preview" element={<MotionPreview />} />
            <Route path="/studio" element={<StudioApp />} />
            <Route path="/*" element={<ClientApp />} />
          </Routes>
        </Router>
      </Box>
    </ThemeProvider>
  );
};

function App() {
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <AppProvider>
        <AppWithTheme />
      </AppProvider>
    </LocalizationProvider>
  );
}

export default App;
