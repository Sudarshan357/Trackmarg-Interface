import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Mail,
  Send,
  Truck,
  X,
} from 'lucide-react';
import { BlurReveal } from '../MotionPrimitives';
import type { LandingTokens } from './landingTheme';

interface FinalCtaSectionProps {
  tokens: LandingTokens;
  onGetStarted: () => void;
  onJumpToShowcase: () => void;
}

/**
 * Final Call-to-Action section above the footer, plus an interactive Request Demo / Contact
 * modal wired to mailto + live showcase navigation (no backend dependency required).
 */
export default function FinalCtaSection({
  tokens,
  onGetStarted,
  onJumpToShowcase,
}: FinalCtaSectionProps) {
  const [demoOpen, setDemoOpen] = useState(false);
  const [contactName, setContactName] = useState('');
  const [fleetSize, setFleetSize] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleCloseDemo = () => {
    setDemoOpen(false);
  };

  const handleOpenDemo = () => {
    setSubmitted(false);
    setDemoOpen(true);
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(`TrackMarg Demo Request — ${contactName || 'Fleet Owner'}`);
    const body = encodeURIComponent(
      [
        `Name / Business: ${contactName || 'Not specified'}`,
        `Fleet & Machinery Size: ${fleetSize || 'Not specified'}`,
        `Phone / Email: ${phoneOrEmail || 'Not specified'}`,
        '',
        'Requested via TrackMarg Landing Preview.',
      ].join('\n'),
    );
    return `mailto:trackmarg@gmail.com?subject=${subject}&body=${body}`;
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      bgcolor: tokens.elevatedSurface,
      color: tokens.textPrimary,
      borderRadius: 2.5,
      '& fieldset': { borderColor: tokens.border },
      '&:hover fieldset': { borderColor: tokens.accentBorder },
      '&.Mui-focused fieldset': { borderColor: tokens.accent },
    },
    '& .MuiInputLabel-root': { color: tokens.textSecondary },
    '& .MuiInputLabel-root.Mui-focused': { color: tokens.accentText },
  };

  return (
    <>
      <Box component="section" sx={{ py: { xs: 7, md: 10 } }}>
        <Paper
          elevation={0}
          sx={{
            position: 'relative',
            overflow: 'hidden',
            p: { xs: 3.5, sm: 5, md: 7 },
            borderRadius: 5,
            bgcolor: tokens.surface,
            border: `1px solid ${tokens.accentBorder}`,
            boxShadow: tokens.stageShadow,
            textAlign: 'center',
          }}
        >
          {/* Ambient radial accent behind CTA */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background: tokens.isDark
                ? 'radial-gradient(circle at 50% 0%, rgba(249, 115, 22, 0.16) 0%, transparent 65%)'
                : 'radial-gradient(circle at 50% 0%, rgba(249, 115, 22, 0.12) 0%, transparent 65%)',
              pointerEvents: 'none',
            }}
          />

          <Stack
            spacing={2.5}
            alignItems="center"
            sx={{ position: 'relative', zIndex: 1, maxWidth: 740, mx: 'auto' }}
          >
            <Chip
              size="small"
              label="Get Started Today"
              sx={{
                bgcolor: tokens.accentSoft,
                color: tokens.accentText,
                border: `1px solid ${tokens.accentBorder}`,
                fontWeight: 800,
                letterSpacing: '0.04em',
                px: 1,
              }}
            />

            <BlurReveal>
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 900,
                  fontSize: { xs: '1.75rem', sm: '2.35rem', md: '2.85rem' },
                  lineHeight: 1.12,
                  letterSpacing: '-0.025em',
                  color: tokens.textPrimary,
                }}
              >
                Ready to bring clarity to every kilometer and working hour?
              </Typography>
            </BlurReveal>

            <BlurReveal delay={0.1}>
              <Typography
                sx={{
                  color: tokens.textSecondary,
                  fontSize: { xs: '0.96rem', sm: '1.1rem' },
                  lineHeight: 1.6,
                  maxWidth: 600,
                }}
              >
                Manage your trucks, excavators, drivers, and party billing from one place.
              </Typography>
            </BlurReveal>

            <BlurReveal delay={0.18}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{ pt: 1, width: { xs: '100%', sm: 'auto' } }}
              >
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowRight size={18} />}
                  onClick={onGetStarted}
                  sx={{
                    px: 3.5,
                    py: 1.4,
                    bgcolor: tokens.accent,
                    color: tokens.accentContrast,
                    fontWeight: 800,
                    '&:hover': {
                      bgcolor: tokens.accentHover,
                      boxShadow: '0 8px 24px rgba(249, 115, 22, 0.34)',
                    },
                  }}
                >
                  Get Started Free
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<Calendar size={18} />}
                  onClick={handleOpenDemo}
                  sx={{
                    px: 3.25,
                    py: 1.4,
                    borderColor: tokens.border,
                    color: tokens.textPrimary,
                    bgcolor: tokens.elevatedSurface,
                    fontWeight: 700,
                    '&:hover': {
                      borderColor: tokens.accent,
                      bgcolor: tokens.elevatedSurface,
                    },
                  }}
                >
                  Request Demo
                </Button>
              </Stack>
            </BlurReveal>
          </Stack>
        </Paper>
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          borderTop: `1px solid ${tokens.border}`,
          py: 4,
          mt: 2,
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
        >
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                bgcolor: tokens.accent,
                color: tokens.accentContrast,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Truck size={17} strokeWidth={2.3} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '0.92rem', color: tokens.textPrimary }}>
                TrackMarg · Transport Manager
              </Typography>
              <Typography variant="caption" sx={{ color: tokens.textSecondary }}>
                Fleet trips, excavator hours, and party billing in one place.
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              onClick={onGetStarted}
              sx={{ color: tokens.textSecondary, px: 1, '&:hover': { color: tokens.accentText } }}
            >
              Sign Up
            </Button>
            <Button
              size="small"
              onClick={handleOpenDemo}
              sx={{ color: tokens.textSecondary, px: 1, '&:hover': { color: tokens.accentText } }}
            >
              Request Demo
            </Button>
            <Typography variant="caption" sx={{ color: tokens.textSecondary }}>
              Flag: <code style={{ color: tokens.accentText }}>src/config/features.ts</code>
            </Typography>
          </Stack>
        </Stack>
      </Box>

      {/* Request Demo / Contact Flow Dialog */}
      <Dialog
        open={demoOpen}
        onClose={handleCloseDemo}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: tokens.surface,
            color: tokens.textPrimary,
            border: `1px solid ${tokens.border}`,
            borderRadius: 4,
            backgroundImage: 'none',
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pb: 1,
            fontWeight: 800,
          }}
        >
          <span>Request a Guided Demo</span>
          <IconButton
            size="small"
            onClick={handleCloseDemo}
            aria-label="close demo dialog"
            sx={{ color: tokens.textSecondary }}
          >
            <X size={18} />
          </IconButton>
        </DialogTitle>

        <form onSubmit={handleDemoSubmit}>
          <DialogContent sx={{ pt: 1 }}>
            {submitted ? (
              <Stack spacing={2}>
                <Alert
                  severity="success"
                  icon={<CheckCircle2 size={18} />}
                  sx={{
                    bgcolor: tokens.successSoft,
                    color: tokens.success,
                    border: `1px solid ${tokens.success}`,
                    borderRadius: 2.5,
                  }}
                >
                  Demo brief prepared for {contactName || 'your fleet'}. Send it directly via email
                  or jump back to explore the live tabs now.
                </Alert>
                <Button
                  component="a"
                  href={buildMailtoHref()}
                  variant="contained"
                  startIcon={<Mail size={16} />}
                  sx={{
                    bgcolor: tokens.accent,
                    color: tokens.accentContrast,
                    '&:hover': { bgcolor: tokens.accentHover },
                  }}
                >
                  Email Request to trackmarg@gmail.com
                </Button>
              </Stack>
            ) : (
              <Stack spacing={2}>
                <Typography variant="body2" sx={{ color: tokens.textSecondary }}>
                  Share your fleet details for a walkthrough, or explore the interactive dashboard
                  tabs immediately.
                </Typography>
                <TextField
                  label="Your Name / Company"
                  size="small"
                  fullWidth
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  sx={inputSx}
                />
                <TextField
                  label="Trucks & Excavators (e.g. 12 Trucks, 3 JCBs)"
                  size="small"
                  fullWidth
                  value={fleetSize}
                  onChange={(e) => setFleetSize(e.target.value)}
                  sx={inputSx}
                />
                <TextField
                  label="Phone or Email"
                  size="small"
                  fullWidth
                  required
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  sx={inputSx}
                />
              </Stack>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2.5, pt: 1, justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
            <Button
              type="button"
              size="small"
              onClick={() => {
                handleCloseDemo();
                onJumpToShowcase();
              }}
              sx={{ color: tokens.accentText, fontWeight: 700, px: 1 }}
            >
              Explore Live Tabs
            </Button>

            {!submitted ? (
              <Button
                type="submit"
                variant="contained"
                size="small"
                endIcon={<Send size={14} />}
                sx={{
                  bgcolor: tokens.accent,
                  color: tokens.accentContrast,
                  '&:hover': { bgcolor: tokens.accentHover },
                }}
              >
                Continue
              </Button>
            ) : (
              <Button
                type="button"
                size="small"
                onClick={handleCloseDemo}
                sx={{ color: tokens.textSecondary }}
              >
                Done
              </Button>
            )}
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
