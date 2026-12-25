import TrackMargLogo from './brand/TrackMargLogo';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Tooltip,
  IconButton,
  useTheme,
} from '@mui/material';
import {
  Dashboard,
  People,
  AssignmentTurnedIn,
  Send,
  Settings,
  LocalShipping,
  AddCircle,
  ReceiptLong,
  EventNote,
  Garage,
} from '@mui/icons-material';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import {
  EDITORIAL_TOKENS,
  FONT_HEADLINE,
  FONT_MONO,
  FONT_UI,
  SIDEBAR_COLLAPSED_WIDTH,
  SIDEBAR_EXPANDED_WIDTH,
} from '../theme/editorialTheme';

interface SidebarProps {
  mobileOpen: boolean;
  handleDrawerToggle: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const getInitials = (name?: string) => {
  if (!name) return 'TM';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
};

const Sidebar = ({
  mobileOpen,
  handleDrawerToggle,
  collapsed = false,
  onToggleCollapse,
}: SidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { user, pendingTrips, group, activeDocumentReminders } = useAppContext();

  const expiringDocsCount = activeDocumentReminders.length;
  const desktopWidth = collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_EXPANDED_WIDTH;

  const navItems =
    user?.role === 'admin'
      ? [
          { text: 'Dashboard', icon: <Dashboard fontSize="small" />, path: '/' },
          { text: 'Approvals', badge: pendingTrips.length, icon: <AssignmentTurnedIn fontSize="small" />, path: '/approvals' },
          { text: 'Vehicles', icon: <Garage fontSize="small" />, path: '/vehicles' },
          { text: 'Customers', icon: <People fontSize="small" />, path: '/customers' },
          { text: 'Bills & Invoicing', icon: <ReceiptLong fontSize="small" />, path: '/my-bills' },
          { text: 'Drivers', icon: <LocalShipping fontSize="small" />, path: '/drivers' },
          { text: 'Add Trip', icon: <AddCircle fontSize="small" />, path: '/add-trip' },
          { text: 'Doc Reminders', badge: expiringDocsCount, icon: <EventNote fontSize="small" />, path: '/document-reminders' },
          { text: 'Branding & Settings', icon: <Settings fontSize="small" />, path: '/settings' },
        ]
      : [
          { text: 'My Trips', icon: <Dashboard fontSize="small" />, path: '/' },
          { text: 'Submit Trip', icon: <Send fontSize="small" />, path: '/submit' },
        ];

  const handleNavigation = (path: string) => {
    navigate(path);
    if (mobileOpen) handleDrawerToggle();
  };

  const renderDrawerContent = (isCollapsedDesktop: boolean) => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: isDark ? '#0F172A' : EDITORIAL_TOKENS.surface,
        color: isDark ? '#F8FAFC' : EDITORIAL_TOKENS.navy,
      }}
    >
      {/* Top Brand Bar + Collapse Toggle */}
      <Box
        sx={{
          minHeight: 68,
          px: isCollapsedDesktop ? 1.25 : 2.5,
          py: 2,
          pt: isCollapsedDesktop ? 'calc(14px + env(safe-area-inset-top))' : 'calc(16px + env(safe-area-inset-top))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsedDesktop ? 'center' : 'space-between',
          gap: 1,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        {!isCollapsedDesktop ? (
          <Box
            onClick={() => handleNavigation('/')}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: '#0F1319',
              px: 1,
              py: 0.65,
              borderRadius: '10px',
              border: '1px solid rgba(245, 166, 35, 0.3)',
              boxShadow: '0 4px 12px rgba(9, 11, 15, 0.16)',
              cursor: 'pointer',
              minWidth: 0,
              flexShrink: 1,
              transition: 'border-color 150ms ease, transform 150ms ease',
              '&:hover': {
                borderColor: '#F5A623',
                transform: 'translateY(-1px)',
              },
            }}
          >
            <TrackMargLogo size={26} textSize={17} />
          </Box>
        ) : (
          <Tooltip title="Expand sidebar" placement="right">
            <Box
              onClick={onToggleCollapse}
              sx={{
                width: 36,
                height: 36,
                borderRadius: '8px',
                bgcolor: EDITORIAL_TOKENS.navy,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontFamily: FONT_HEADLINE,
                fontWeight: 700,
                fontSize: '0.9rem',
                letterSpacing: '-0.02em',
                border: `2px solid ${EDITORIAL_TOKENS.orange}`,
              }}
            >
              TM
            </Box>
          </Tooltip>
        )}

        {onToggleCollapse && !isCollapsedDesktop && (
          <Tooltip title="Collapse sidebar">
            <IconButton
              size="small"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              sx={{
                display: { xs: 'none', lg: 'inline-flex' },
                color: 'text.secondary',
                border: `1px solid ${theme.palette.divider}`,
                width: 28,
                height: 28,
                flexShrink: 0,
                borderRadius: '6px',
                '&:hover': {
                  bgcolor: isDark ? 'rgba(255,255,255,0.06)' : EDITORIAL_TOKENS.surfaceSubtle,
                  color: 'text.primary',
                },
              }}
            >
              <PanelLeftClose size={15} />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {isCollapsedDesktop && onToggleCollapse && (
        <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1.25 }}>
          <Tooltip title="Expand sidebar" placement="right">
            <IconButton
              size="small"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              sx={{
                color: 'text.secondary',
                width: 32,
                height: 28,
                borderRadius: '6px',
                '&:hover': {
                  bgcolor: isDark ? 'rgba(255,255,255,0.06)' : EDITORIAL_TOKENS.surfaceSubtle,
                  color: 'text.primary',
                },
              }}
            >
              <PanelLeftOpen size={15} />
            </IconButton>
          </Tooltip>
        </Box>
      )}

      {/* Navigation Links */}
      <Box sx={{ px: isCollapsedDesktop ? 1 : 1.5, pt: 2, flexGrow: 1, overflowY: 'auto' }}>
        {!isCollapsedDesktop && (
          <Typography
            sx={{
              px: 1.25,
              pb: 1,
              fontFamily: FONT_UI,
              fontSize: '0.6875rem',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'text.secondary',
            }}
          >
            {user?.role === 'admin' ? 'Fleet Operations' : 'Driver Portal'}
          </Typography>
        )}

        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {navItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path)) ||
              (item.path === '/vehicles' && location.pathname.startsWith('/vehicle/')) ||
              (item.path === '/customers' && location.pathname.startsWith('/customer/')) ||
              (item.path === '/drivers' && location.pathname.startsWith('/driver/'));

            const activeBg = isDark ? EDITORIAL_TOKENS.orange : EDITORIAL_TOKENS.navy;
            const activeFg = isDark ? EDITORIAL_TOKENS.navy : '#FFFFFF';

            const btn = (
              <ListItemButton
                onClick={() => handleNavigation(item.path)}
                sx={{
                  minHeight: 40,
                  borderRadius: '8px',
                  px: isCollapsedDesktop ? 0 : 1.5,
                  justifyContent: isCollapsedDesktop ? 'center' : 'flex-start',
                  backgroundColor: isActive ? activeBg : 'transparent',
                  color: isActive ? activeFg : isDark ? '#94A3B8' : EDITORIAL_TOKENS.mutedSlate,
                  transition: 'background-color 120ms ease-out, color 120ms ease-out',
                  '&:hover': {
                    backgroundColor: isActive
                      ? activeBg
                      : isDark
                        ? 'rgba(255,255,255,0.06)'
                        : EDITORIAL_TOKENS.surfaceSubtle,
                    color: isActive ? activeFg : isDark ? '#F8FAFC' : EDITORIAL_TOKENS.navy,
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: 'inherit',
                    minWidth: isCollapsedDesktop ? 'auto' : 32,
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {!isCollapsedDesktop && (
                  <>
                    <ListItemText
                      primary={item.text}
                      primaryTypographyProps={{
                        fontFamily: FONT_UI,
                        fontSize: '0.84rem',
                        fontWeight: isActive ? 600 : 500,
                        noWrap: true,
                      }}
                    />
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <Box
                        component="span"
                        sx={{
                          ml: 1,
                          px: 0.9,
                          py: 0.15,
                          borderRadius: '9999px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          fontVariantNumeric: 'tabular-nums',
                          bgcolor: isActive ? EDITORIAL_TOKENS.orange : EDITORIAL_TOKENS.orangeTint,
                          color: isActive ? EDITORIAL_TOKENS.navy : EDITORIAL_TOKENS.onOrangeTint,
                        }}
                      >
                        {item.badge}
                      </Box>
                    )}
                  </>
                )}
              </ListItemButton>
            );

            return (
              <ListItem key={item.text} disablePadding>
                {isCollapsedDesktop ? (
                  <Tooltip title={item.badge ? `${item.text} (${item.badge})` : item.text} placement="right">
                    {btn}
                  </Tooltip>
                ) : (
                  btn
                )}
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Bottom Profile & Group Code Card */}
      <Divider sx={{ borderColor: 'divider' }} />
      <Box
        sx={{
          p: isCollapsedDesktop ? 1.25 : 2,
          pb: isCollapsedDesktop ? 'calc(12px + env(safe-area-inset-bottom))' : 'calc(16px + env(safe-area-inset-bottom))',
        }}
      >
        {isCollapsedDesktop ? (
          <Tooltip title={`${user?.name || 'Fleet Lead'} · Code: ${group?.code || user?.groupCode || 'LOGIN'}`} placement="right">
            <Box
              sx={{
                width: 38,
                height: 38,
                mx: 'auto',
                borderRadius: '9999px',
                bgcolor: isDark ? EDITORIAL_TOKENS.orange : EDITORIAL_TOKENS.navy,
                color: isDark ? EDITORIAL_TOKENS.navy : '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_UI,
                fontWeight: 700,
                fontSize: '0.75rem',
              }}
            >
              {getInitials(user?.name)}
            </Box>
          </Tooltip>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '9999px',
                bgcolor: isDark ? EDITORIAL_TOKENS.orange : EDITORIAL_TOKENS.navy,
                color: isDark ? EDITORIAL_TOKENS.navy : '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontFamily: FONT_UI,
                fontWeight: 700,
                fontSize: '0.75rem',
              }}
            >
              {getInitials(user?.name)}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                noWrap
                sx={{
                  fontFamily: FONT_UI,
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: 'text.primary',
                  lineHeight: 1.25,
                }}
              >
                {user?.name || 'Operations Lead'}
              </Typography>
              <Typography
                noWrap
                sx={{
                  fontFamily: FONT_MONO,
                  fontSize: '0.7rem',
                  color: 'text.secondary',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {group?.code || user?.groupCode || 'TRACKMARG'} · {user?.role === 'admin' ? 'Admin' : 'Driver'}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );

  const DESKTOP_QUERY = '@media (min-width:1024px)';

  return (
    <Box
      component="nav"
      sx={{
        width: 0,
        flexShrink: 0,
        transition: 'width 200ms cubic-bezier(0.2, 0, 0, 1)',
        [DESKTOP_QUERY]: { width: desktopWidth, flexShrink: 0 },
      }}
      aria-label="Primary navigation"
    >
      {/* Mobile / Tablet Slide-out Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: 'block',
          [DESKTOP_QUERY]: { display: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: SIDEBAR_EXPANDED_WIDTH,
            borderRadius: 0,
            backgroundColor: isDark ? '#0F172A' : EDITORIAL_TOKENS.surface,
            borderRight: `1px solid ${theme.palette.divider}`,
          },
        }}
      >
        {renderDrawerContent(false)}
      </Drawer>

      {/* Desktop Collapsible Sidebar */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: 'none',
          [DESKTOP_QUERY]: { display: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: desktopWidth,
            borderRadius: 0,
            overflowX: 'hidden',
            transition: 'width 200ms cubic-bezier(0.2, 0, 0, 1)',
            backgroundColor: isDark ? '#0F172A' : EDITORIAL_TOKENS.surface,
            borderRight: `1px solid ${theme.palette.divider}`,
          },
        }}
      >
        {renderDrawerContent(collapsed)}
      </Drawer>
    </Box>
  );
};

export default Sidebar;
