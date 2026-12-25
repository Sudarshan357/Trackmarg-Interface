import TrackMargLogo from '../brand/TrackMargLogo';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import { ArrowRight, Check, Truck, Wrench, X } from 'lucide-react';

interface PortalChooserModalProps {
  open: boolean;
  onClose: () => void;
  isSignedIn: boolean;
  onSelectTransport: (mode: 'login' | 'signup' | 'dashboard') => void;
  onSelectExcavator: (mode: 'login' | 'signup' | 'vehicles') => void;
}

const EXCAVATOR_PORTAL_URL = import.meta.env.VITE_EXCAVATOR_URL?.trim();

/**
 * Dual-Portal Chooser modal allowing visitors to enter either TrackMarg Transport Fleet
 * (per-km trucks, trip approvals, GST billing) or Excavator Manager (engine hours, diesel burn).
 */
export default function PortalChooserModal({
  open,
  onClose,
  isSignedIn,
  onSelectTransport,
  onSelectExcavator,
}: PortalChooserModalProps) {
  const handleExcavatorPrimary = () => {
    if (EXCAVATOR_PORTAL_URL) {
      window.open(EXCAVATOR_PORTAL_URL, '_blank', 'noopener,noreferrer');
      onClose();
      return;
    }
    onSelectExcavator(isSignedIn ? 'vehicles' : 'login');
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          bgcolor: '#ffffff',
          color: '#111111',
          borderRadius: '16px',
          border: '1px solid #d9dbe0',
          boxShadow: '0 28px 70px rgba(15, 33, 62, 0.25)',
          backgroundImage: 'none',
          overflow: 'hidden',
        },
      }}
    >
      <DialogTitle
        sx={{
          bgcolor: '#090B0F',
          color: '#ffffff',
          px: { xs: 2.5, sm: 3.5 },
          py: 2.25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          borderBottom: '3px solid #F5A623',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0, flexWrap: 'wrap' }}>
          <TrackMargLogo size={28} textSize={18} style={{ flexShrink: 0 }} />
          <Box
            sx={{
              height: 20,
              width: '1px',
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              display: { xs: 'none', sm: 'block' },
            }}
          />
          <Typography
            sx={{
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              fontSize: '0.72rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#FCD34D',
            }}
          >
            SELECT WORKSPACE PORTAL
          </Typography>
        </Box>

        <IconButton
          size="small"
          onClick={onClose}
          aria-label="close portal chooser"
          sx={{
            color: '#f8fafc',
            bgcolor: 'rgba(255, 255, 255, 0.08)',
            '&:hover': { bgcolor: 'rgba(245, 166, 35, 0.22)' },
          }}
        >
          <X size={18} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: { xs: 2.5, sm: 3.5 }, bgcolor: '#f8fafc' }}>
        <Typography
          sx={{
            fontFamily: "'Archivo', system-ui, sans-serif",
            color: '#475569',
            fontSize: '0.94rem',
            mb: 2.5,
          }}
        >
          Choose the TrackMarg workspace you want to manage. Existing Transport Manager logins and
          team registrations stay directly connected.
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
            gap: 2.5,
          }}
        >
          {/* Portal 1: Transport Fleet */}
          <Box
            sx={{
              bgcolor: '#ffffff',
              borderRadius: '14px',
              border: '1px solid #cbd5e1',
              p: 2.5,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 2.5,
              transition: 'border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
              '&:hover': {
                borderColor: '#F97316',
                transform: 'translateY(-2px)',
                boxShadow: '0 16px 36px rgba(15, 33, 62, 0.1)',
              },
            }}
          >
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  mb: 2,
                }}
              >
                <Box
                  sx={{
                    bgcolor: '#0F213E',
                    px: 1.25,
                    py: 0.65,
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  <TrackMargLogo size={20} textSize={13} />
                </Box>

                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '10px',
                    bgcolor: 'rgba(249, 115, 22, 0.12)',
                    border: '1px solid rgba(249, 115, 22, 0.35)',
                    color: '#EA580C',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Truck size={18} />
                </Box>
              </Box>

              <Typography
                sx={{
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  letterSpacing: '0.09em',
                  color: '#EA580C',
                  textTransform: 'uppercase',
                  mb: 0.5,
                }}
              >
                PORTAL 01 // HIGHWAY & DISPATCH
              </Typography>
              <Typography
                component="h3"
                sx={{
                  fontFamily: "'Anton', Impact, sans-serif",
                  fontSize: '1.6rem',
                  fontWeight: 400,
                  letterSpacing: '0.015em',
                  textTransform: 'uppercase',
                  color: '#0F213E',
                  lineHeight: 1.04,
                  mb: 1.25,
                }}
              >
                TRANSPORT FLEET
              </Typography>

              <Stack spacing={0.75}>
                {[
                  'Trucks, tippers & per-km routes',
                  'Driver QR trip logs & admin approval',
                  'Branded GST invoices & UPI QR bills',
                ].map((line) => (
                  <Box
                    key={line}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#334155', fontSize: '0.86rem' }}
                  >
                    <Check size={14} color="#F97316" strokeWidth={2.5} />
                    <span>{line}</span>
                  </Box>
                ))}
              </Stack>
            </Box>

            <Stack spacing={1}>
              <Button
                fullWidth
                variant="contained"
                endIcon={<ArrowRight size={15} />}
                onClick={() => onSelectTransport(isSignedIn ? 'dashboard' : 'login')}
                sx={{
                  bgcolor: '#0F213E',
                  color: '#ffffff',
                  fontWeight: 700,
                  py: 1.15,
                  borderRadius: '10px',
                  '&:hover': { bgcolor: '#F97316', color: '#ffffff' },
                }}
              >
                {isSignedIn ? 'Open Transport Dashboard' : 'Sign In to Transport Fleet'}
              </Button>
              {!isSignedIn && (
                <Button
                  fullWidth
                  size="small"
                  variant="text"
                  onClick={() => onSelectTransport('signup')}
                  sx={{ color: '#475569', fontWeight: 600, '&:hover': { color: '#0F213E' } }}
                >
                  New business? Create Transport Account
                </Button>
              )}
            </Stack>
          </Box>

          {/* Portal 2: Excavator Manager */}
          <Box
            sx={{
              bgcolor: '#ffffff',
              borderRadius: '14px',
              border: '1px solid #cbd5e1',
              p: 2.5,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 2.5,
              transition: 'border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease',
              '&:hover': {
                borderColor: '#2f63ff',
                transform: 'translateY(-2px)',
                boxShadow: '0 16px 36px rgba(47, 99, 255, 0.12)',
              },
            }}
          >
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  mb: 2,
                }}
              >
                <Box
                  sx={{
                    bgcolor: '#0F213E',
                    px: 1.25,
                    py: 0.65,
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  <TrackMargLogo size={20} textSize={13} />
                </Box>

                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '10px',
                    bgcolor: 'rgba(47, 99, 255, 0.12)',
                    border: '1px solid rgba(47, 99, 255, 0.35)',
                    color: '#2f63ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Wrench size={18} />
                </Box>
              </Box>

              <Typography
                sx={{
                  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  letterSpacing: '0.09em',
                  color: '#2f63ff',
                  textTransform: 'uppercase',
                  mb: 0.5,
                }}
              >
                PORTAL 02 // EARTHMOVERS & SITES
              </Typography>
              <Typography
                component="h3"
                sx={{
                  fontFamily: "'Anton', Impact, sans-serif",
                  fontSize: '1.6rem',
                  fontWeight: 400,
                  letterSpacing: '0.015em',
                  textTransform: 'uppercase',
                  color: '#0F213E',
                  lineHeight: 1.04,
                  mb: 1.25,
                }}
              >
                EXCAVATOR MANAGER
              </Typography>

              <Stack spacing={0.75}>
                {[
                  'CAT 320D, JCB 3DX & breaker hours',
                  'Diesel burn, idle time & operator logs',
                  'Site-wise unbilled & machinery tracking',
                ].map((line) => (
                  <Box
                    key={line}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#334155', fontSize: '0.86rem' }}
                  >
                    <Check size={14} color="#2f63ff" strokeWidth={2.5} />
                    <span>{line}</span>
                  </Box>
                ))}
              </Stack>
            </Box>

            <Stack spacing={1}>
              <Button
                fullWidth
                variant="contained"
                endIcon={<ArrowRight size={15} />}
                onClick={handleExcavatorPrimary}
                sx={{
                  bgcolor: '#2f63ff',
                  color: '#ffffff',
                  fontWeight: 700,
                  py: 1.15,
                  borderRadius: '10px',
                  '&:hover': { bgcolor: '#1f4fe0' },
                }}
              >
                {isSignedIn ? 'Open Excavator & Fleet' : 'Sign In to Excavator Manager'}
              </Button>
              {!isSignedIn && !EXCAVATOR_PORTAL_URL && (
                <Button
                  fullWidth
                  size="small"
                  variant="text"
                  onClick={() => onSelectExcavator('signup')}
                  sx={{ color: '#475569', fontWeight: 600, '&:hover': { color: '#2f63ff' } }}
                >
                  New earthmover fleet? Create Account
                </Button>
              )}
            </Stack>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
