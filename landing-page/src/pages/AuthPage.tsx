import TrackMargLogo from '../components/brand/TrackMargLogo';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Alert, Box, Button, Checkbox, FormControl, FormControlLabel,
  IconButton, InputAdornment, InputLabel, Link, MenuItem, Paper, Select, Stack, TextField, Tooltip, Typography,
  Chip,
} from '@mui/material';
import {
  Lock, ContentCopy, Check,
  LocalShipping, BarChart, Shield, AccessTime,
  Visibility, VisibilityOff, ArrowForward, ArrowBack, Mail, Speed, ReceiptLong,
} from '@mui/icons-material';
import { useAppContext } from '../context/AppContext';
import type { LoginAccountChoice, SignupInput } from '../context/AppContext';
import type { UserRole } from '../types';
import ForgotPasswordDialog from '../components/ForgotPasswordDialog';
import {
  EDITORIAL_TOKENS,
  FONT_HEADLINE,
  FONT_MONO,
  FONT_UI,
  primaryOrangeBtnSx,
  secondaryNavyOutlineBtnSx,
  tabularNumsSx,
} from '../theme/editorialTheme';

const AuthPage = () => {
  const { login, signup, serverUrl, saveServerUrl } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(() => {
    const queryMode = new URLSearchParams(window.location.search).get('mode');
    const hashQuery = window.location.hash.split('?')[1] || '';
    const hashMode = new URLSearchParams(hashQuery).get('mode');
    return (
      queryMode === 'signup' ||
      hashMode === 'signup' ||
      location.pathname.startsWith('/signup') ||
      location.pathname.startsWith('/register') ||
      window.location.hash.startsWith('#/signup') ||
      window.location.hash.startsWith('#/register')
    );
  });

  useEffect(() => {
    const queryMode =
      new URLSearchParams(location.search).get('mode') ||
      new URLSearchParams(window.location.search).get('mode');
    const routeSignup =
      location.pathname.startsWith('/signup') ||
      location.pathname.startsWith('/register') ||
      queryMode === 'signup';
    if (location.pathname.startsWith('/login')) {
      setIsSignup(false);
    } else if (routeSignup) {
      setIsSignup(true);
    }
  }, [location.pathname, location.search]);

  const [role, setRole] = useState<UserRole>('admin');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [groupCode, setGroupCode] = useState('');
  const [groupName, setGroupName] = useState('');
  const [serverAddress, setServerAddress] = useState(serverUrl);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [newGroupCode, setNewGroupCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showServerAddress, setShowServerAddress] = useState(false);
  const [accountChoices, setAccountChoices] = useState<LoginAccountChoice[] | null>(null);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (serverAddress.trim() !== serverUrl) saveServerUrl(serverAddress.trim());
      if (isSignup) {
        const input: SignupInput = { name, phone, password, role, groupCode, groupName, email };
        const result = await signup(input);
        if (result.groupCode) setNewGroupCode(result.groupCode);
      } else {
        const result = await login({ phone, password });
        if (result.requiresGroupSelection && result.accounts) {
          setAccountChoices(result.accounts);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChooseAccount = async (choice: LoginAccountChoice) => {
    setError('');
    setLoading(true);
    try {
      await login({ phone, password, groupCode: choice.groupCode });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (newGroupCode) {
      navigator.clipboard.writeText(newGroupCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const authInputSx = (compactHeight = false) => ({
    borderRadius: '10px',
    bgcolor: EDITORIAL_TOKENS.canvas,
    height: compactHeight ? 42 : 46,
    fontSize: compactHeight ? '0.86rem' : '0.9rem',
    fontFamily: FONT_UI,
    color: EDITORIAL_TOKENS.navy,
    border: `1px solid ${EDITORIAL_TOKENS.border}`,
    transition: 'border-color 150ms ease, box-shadow 150ms ease',
    '& fieldset': { border: 'none' },
    '&:hover': {
      borderColor: EDITORIAL_TOKENS.borderStrong,
    },
    '&.Mui-focused': {
      bgcolor: EDITORIAL_TOKENS.surface,
      borderColor: EDITORIAL_TOKENS.navy,
      boxShadow: '0 0 0 3px rgba(15, 33, 62, 0.08)',
    },
    '& input': {
      color: EDITORIAL_TOKENS.navy,
      fontWeight: 500,
      '&::placeholder': { color: EDITORIAL_TOKENS.mutedSlate, opacity: 1 },
    },
  });

  // Group code confirmation screen after admin signup
  if (newGroupCode) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          width: '100%',
          bgcolor: EDITORIAL_TOKENS.canvas,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2.5,
          fontFamily: FONT_UI,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            maxWidth: 480,
            width: '100%',
            bgcolor: EDITORIAL_TOKENS.surface,
            border: `1px solid ${EDITORIAL_TOKENS.border}`,
            borderTop: `3px solid ${EDITORIAL_TOKENS.orange}`,
            borderRadius: '16px',
            boxShadow: '0 16px 40px -12px rgba(15, 33, 62, 0.12)',
          }}
        >
          <Stack spacing={3}>
            <Box>
              <Box
                sx={{
                  display: 'inline-flex',
                  bgcolor: '#0F1319',
                  px: 1.25,
                  py: 0.65,
                  borderRadius: '8px',
                  border: '1px solid rgba(245, 166, 35, 0.35)',
                  mb: 2.5,
                }}
              >
                <TrackMargLogo size={26} textSize={17} />
              </Box>
              <Box sx={{ mb: 1.25 }}>
                <Chip
                  label="Account Created!"
                  size="small"
                  sx={{
                    bgcolor: EDITORIAL_TOKENS.emeraldTint,
                    color: EDITORIAL_TOKENS.onEmeraldTint,
                    fontWeight: 700,
                    borderRadius: '9999px',
                  }}
                />
              </Box>
              <Typography
                variant="h5"
                sx={{ color: EDITORIAL_TOKENS.navy, fontFamily: FONT_HEADLINE, fontWeight: 600 }}
              >
                Share this Group Code with your Drivers
              </Typography>
              <Typography sx={{ color: EDITORIAL_TOKENS.mutedSlate, mt: 0.5, fontSize: '0.9rem' }}>
                Drivers must enter this code when signing up to join your transport fleet.
              </Typography>
            </Box>

            <Box
              sx={{
                p: 3,
                bgcolor: EDITORIAL_TOKENS.orangeTint,
                border: `1.5px solid rgba(249, 115, 22, 0.38)`,
                borderRadius: '12px',
                textAlign: 'center',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: EDITORIAL_TOKENS.onOrangeTint,
                  display: 'block',
                  mb: 1,
                  letterSpacing: 2,
                  fontWeight: 700,
                }}
              >
                YOUR FLEET CODE
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                <Typography
                  variant="h3"
                  sx={{
                    color: EDITORIAL_TOKENS.navy,
                    fontWeight: 700,
                    letterSpacing: 5,
                    fontFamily: FONT_MONO,
                    ...tabularNumsSx,
                  }}
                >
                  {newGroupCode}
                </Typography>
                <Tooltip title={copied ? 'Copied!' : 'Copy code'}>
                  <IconButton
                    onClick={handleCopy}
                    sx={{ color: copied ? EDITORIAL_TOKENS.emerald : EDITORIAL_TOKENS.orangeHover }}
                  >
                    {copied ? <Check /> : <ContentCopy />}
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>

            <Alert
              severity="info"
              sx={{
                bgcolor: EDITORIAL_TOKENS.surfaceSubtle,
                color: EDITORIAL_TOKENS.navy,
                border: `1px solid ${EDITORIAL_TOKENS.border}`,
                borderRadius: '10px',
              }}
            >
              Save this code! Drivers need it to register, and it stays pinned in the top bar after login.
            </Alert>

            <Button
              variant="contained"
              size="large"
              onClick={() => setNewGroupCode(null)}
              sx={{ ...primaryOrangeBtnSx, py: 1.5, fontSize: '0.95rem' }}
            >
              Continue to Dashboard
            </Button>
          </Stack>
        </Paper>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        position: 'relative',
        bgcolor: EDITORIAL_TOKENS.canvas,
        color: EDITORIAL_TOKENS.navy,
        backgroundImage:
          'radial-gradient(circle at 12% 18%, rgba(249, 115, 22, 0.08) 0%, transparent 40%), radial-gradient(circle at 86% 24%, rgba(15, 33, 62, 0.06) 0%, transparent 42%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflowX: 'clip',
        fontFamily: FONT_UI,
      }}
    >
      {/* ── 1. TOP HEADER BAR ── */}
      <Box
        component="header"
        sx={{
          bgcolor: EDITORIAL_TOKENS.surface,
          borderBottom: `1px solid ${EDITORIAL_TOKENS.border}`,
          px: { xs: 2, sm: 4, md: 7 },
          py: 1.75,
          width: '100%',
          zIndex: 10,
        }}
      >
        <Box
          sx={{
            maxWidth: 1320,
            mx: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          {/* Left TrackMarg Official Logo Badge + Subtitle */}
          <Box
            onClick={() => navigate('/')}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer', minWidth: 0 }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: EDITORIAL_TOKENS.navy,
                px: 1.35,
                py: 0.7,
                borderRadius: '10px',
                border: '1px solid rgba(245, 166, 35, 0.35)',
                boxShadow: '0 4px 12px rgba(9, 11, 15, 0.16)',
                flexShrink: 0,
              }}
            >
              <TrackMargLogo size={26} textSize={17} />
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography
                sx={{
                  fontFamily: FONT_HEADLINE,
                  fontWeight: 600,
                  color: EDITORIAL_TOKENS.navy,
                  lineHeight: 1.15,
                  fontSize: '1.05rem',
                  letterSpacing: '-0.2px',
                }}
              >
                Transport Management
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: EDITORIAL_TOKENS.mutedSlate,
                  fontWeight: 600,
                  letterSpacing: '1.6px',
                  fontSize: '0.62rem',
                  display: 'block',
                  textTransform: 'uppercase',
                  fontFamily: FONT_MONO,
                }}
              >
                MOVE · MANAGE · MONITOR
              </Typography>
            </Box>
          </Box>

          {/* Right Action Controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<ArrowBack sx={{ fontSize: 15 }} />}
              onClick={() => navigate('/')}
              sx={{
                ...secondaryNavyOutlineBtnSx(false),
                display: { xs: 'none', sm: 'inline-flex' },
                height: 36,
                px: 1.75,
              }}
            >
              Overview
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={() => {
                setIsSignup(prev => !prev);
                setError('');
              }}
              sx={{
                ...primaryOrangeBtnSx,
                height: 36,
                px: 2,
                fontSize: '0.8rem',
              }}
            >
              {isSignup ? 'Log In' : 'Get Started'}
            </Button>
          </Box>
        </Box>
      </Box>

      {/* ── 2. MAIN CENTER EDITORIAL HERO + WHITE AUTH CARD ── */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2, sm: 4, md: 7 },
          py: { xs: 3, md: 4 },
          zIndex: 10,
          width: '100%',
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 1320,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: 'center',
            justifyContent: { xs: 'center', md: 'space-between' },
            gap: { xs: 3, md: 5 },
          }}
        >
          {/* LEFT EDITORIAL COLUMN */}
          <Box sx={{ flex: 1, maxWidth: { md: 560, lg: 600 }, display: { xs: 'none', md: 'block' } }}>
            <Chip
              label="TRACKMARG FLEET OS · TRANSPORT & EARTHMOVERS"
              size="small"
              sx={{
                bgcolor: EDITORIAL_TOKENS.orangeTint,
                color: EDITORIAL_TOKENS.onOrangeTint,
                fontFamily: FONT_MONO,
                fontWeight: 600,
                fontSize: '0.7rem',
                letterSpacing: '0.06em',
                borderRadius: '9999px',
                mb: 2,
              }}
            />

            <Typography
              component="h1"
              sx={{
                fontFamily: FONT_HEADLINE,
                fontWeight: 700,
                color: EDITORIAL_TOKENS.navy,
                fontSize: { md: '3rem', lg: '3.6rem' },
                lineHeight: 0.98,
                letterSpacing: '-0.8px',
                mb: 2,
              }}
            >
              EVERY LEG
              <br />
              OF THE
              <br />
              <Box component="span" sx={{ color: EDITORIAL_TOKENS.orange }}>
                ROUTE.
              </Box>
            </Typography>

            <Typography
              variant="body1"
              sx={{
                color: EDITORIAL_TOKENS.mutedSlate,
                fontSize: '1rem',
                fontWeight: 400,
                lineHeight: 1.55,
                maxWidth: 480,
                mb: 3,
              }}
            >
              Manage commercial trucks, driver trip approvals, customer credit ledgers, and custom GST invoices from one calm operational workspace.
            </Typography>

            {/* 4 Clean Bordered Capability Cards */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 1.5,
                maxWidth: 540,
              }}
            >
              {[
                { icon: <LocalShipping sx={{ fontSize: 20, color: EDITORIAL_TOKENS.orange }} />, l1: 'Fleet', l2: 'Tracking' },
                { icon: <BarChart sx={{ fontSize: 20, color: EDITORIAL_TOKENS.navy }} />, l1: '1-Tap', l2: 'Approvals' },
                { icon: <ReceiptLong sx={{ fontSize: 20, color: EDITORIAL_TOKENS.emerald }} />, l1: 'GST', l2: 'Invoicing' },
                { icon: <Shield sx={{ fontSize: 20, color: EDITORIAL_TOKENS.navy }} />, l1: 'Offline', l2: 'Driver Sync' },
              ].map(feat => (
                <Paper
                  key={feat.l1 + feat.l2}
                  elevation={0}
                  sx={{
                    p: 1.5,
                    borderRadius: '12px',
                    bgcolor: EDITORIAL_TOKENS.surface,
                    border: `1px solid ${EDITORIAL_TOKENS.border}`,
                    boxShadow: EDITORIAL_TOKENS.cardShadow,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 0.75,
                  }}
                >
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: '8px',
                      bgcolor: EDITORIAL_TOKENS.surfaceSubtle,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {feat.icon}
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 600,
                      color: EDITORIAL_TOKENS.navy,
                      fontSize: '0.75rem',
                      lineHeight: 1.25,
                    }}
                  >
                    {feat.l1}
                    <br />
                    {feat.l2}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </Box>

          {/* RIGHT PURE WHITE EDITORIAL AUTH CARD */}
          <Box sx={{ width: '100%', maxWidth: 430 }}>
            <Paper
              elevation={0}
              sx={{
                p: isSignup ? { xs: 2.5, sm: 3 } : { xs: 2.75, sm: 3.75 },
                borderRadius: '16px',
                bgcolor: EDITORIAL_TOKENS.surface,
                border: `1px solid ${EDITORIAL_TOKENS.border}`,
                borderTop: `3px solid ${EDITORIAL_TOKENS.orange}`,
                boxShadow: '0 16px 36px -12px rgba(15, 33, 62, 0.1)',
              }}
            >
              {accountChoices ? (
                <Stack spacing={1.8}>
                  <Box>
                    <Typography
                      variant="h4"
                      sx={{
                        fontFamily: FONT_HEADLINE,
                        fontWeight: 600,
                        color: EDITORIAL_TOKENS.navy,
                        fontSize: '1.6rem',
                        letterSpacing: '-0.3px',
                      }}
                    >
                      Choose your business
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: EDITORIAL_TOKENS.mutedSlate, mt: 0.4, fontSize: '0.84rem' }}
                    >
                      This phone number and password belong to more than one fleet account.
                    </Typography>
                  </Box>

                  {error && (
                    <Alert severity="error" sx={{ borderRadius: '10px', fontSize: '0.82rem', py: 0.5 }}>
                      {error}
                    </Alert>
                  )}

                  {accountChoices.map(choice => (
                    <Button
                      key={choice.groupCode}
                      onClick={() => handleChooseAccount(choice)}
                      disabled={loading}
                      fullWidth
                      variant="outlined"
                      sx={{
                        ...secondaryNavyOutlineBtnSx(false),
                        justifyContent: 'space-between',
                        height: 50,
                        px: 2,
                        fontSize: '0.9rem',
                      }}
                      endIcon={<ArrowForward sx={{ fontSize: 18, color: EDITORIAL_TOKENS.orange }} />}
                    >
                      {choice.groupName}
                    </Button>
                  ))}

                  <Box sx={{ textAlign: 'center', pt: 0.5 }}>
                    <Link
                      component="button"
                      type="button"
                      onClick={() => {
                        setAccountChoices(null);
                        setError('');
                      }}
                      underline="hover"
                      sx={{ color: EDITORIAL_TOKENS.orangeHover, fontWeight: 700, fontSize: '0.84rem' }}
                    >
                      Back to login
                    </Link>
                  </Box>
                </Stack>
              ) : (
                <form onSubmit={handleSubmit}>
                  <Stack spacing={isSignup ? 1.5 : 2}>
                    <Box>
                      <Typography
                        variant="h4"
                        sx={{
                          fontFamily: FONT_HEADLINE,
                          fontWeight: 600,
                          color: EDITORIAL_TOKENS.navy,
                          fontSize: isSignup ? '1.45rem' : '1.7rem',
                          letterSpacing: '-0.35px',
                        }}
                      >
                        {isSignup ? 'Create Fleet Account' : 'Welcome Back'}
                      </Typography>
                      {!isSignup && (
                        <Typography
                          variant="body2"
                          sx={{ color: EDITORIAL_TOKENS.mutedSlate, mt: 0.35, fontSize: '0.86rem' }}
                        >
                          Sign in to your TrackMarg operations workspace
                        </Typography>
                      )}
                    </Box>

                    {error && (
                      <Alert severity="error" sx={{ borderRadius: '10px', fontSize: '0.82rem', py: 0.5 }}>
                        {error}
                      </Alert>
                    )}

                    {isSignup && (
                      <TextField
                        placeholder="Full Name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        fullWidth
                        InputProps={{ sx: authInputSx(true) }}
                      />
                    )}

                    {isSignup && (
                      <FormControl fullWidth size="small">
                        <InputLabel sx={{ color: EDITORIAL_TOKENS.mutedSlate, fontWeight: 600 }}>Account Type</InputLabel>
                        <Select
                          label="Account Type"
                          value={role}
                          onChange={e => setRole(e.target.value as UserRole)}
                          sx={{
                            borderRadius: '10px',
                            bgcolor: EDITORIAL_TOKENS.canvas,
                            height: 42,
                            color: EDITORIAL_TOKENS.navy,
                            fontWeight: 600,
                          }}
                        >
                          <MenuItem value="admin">Admin / Fleet Owner</MenuItem>
                          <MenuItem value="driver">Driver / Operator</MenuItem>
                        </Select>
                      </FormControl>
                    )}

                    {isSignup && role === 'admin' && (
                      <TextField
                        placeholder="Transport Group Name"
                        value={groupName}
                        onChange={e => setGroupName(e.target.value)}
                        fullWidth
                        required
                        InputProps={{ sx: authInputSx(true) }}
                      />
                    )}

                    {isSignup && (
                      <TextField
                        placeholder={role === 'driver' ? 'Fleet Code (required from Admin)' : 'Fleet Code (optional)'}
                        value={groupCode}
                        onChange={e => setGroupCode(e.target.value.toUpperCase())}
                        fullWidth
                        required={role === 'driver'}
                        InputProps={{
                          sx: {
                            ...authInputSx(true),
                            fontFamily: FONT_MONO,
                          },
                        }}
                      />
                    )}

                    <TextField
                      placeholder="Email or phone number"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      fullWidth
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Mail sx={{ color: EDITORIAL_TOKENS.mutedSlate, fontSize: 18 }} />
                          </InputAdornment>
                        ),
                        sx: authInputSx(isSignup),
                      }}
                    />

                    <TextField
                      placeholder="Password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      fullWidth
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Lock sx={{ color: EDITORIAL_TOKENS.mutedSlate, fontSize: 18 }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                              {showPassword
                                ? <VisibilityOff sx={{ fontSize: 18, color: EDITORIAL_TOKENS.navy }} />
                                : <Visibility sx={{ fontSize: 18, color: EDITORIAL_TOKENS.mutedSlate }} />}
                            </IconButton>
                          </InputAdornment>
                        ),
                        sx: authInputSx(isSignup),
                      }}
                    />

                    {isSignup && role === 'admin' && (
                      <TextField
                        placeholder="Recovery Email (optional)"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        fullWidth
                        InputProps={{ sx: authInputSx(true) }}
                      />
                    )}

                    {isSignup && !showServerAddress && (
                      <Link
                        component="button"
                        type="button"
                        onClick={() => setShowServerAddress(true)}
                        underline="hover"
                        sx={{ color: EDITORIAL_TOKENS.mutedSlate, fontWeight: 600, fontSize: '0.76rem', textAlign: 'left' }}
                      >
                        Joining over a LAN/tunnel link? Set a custom server address
                      </Link>
                    )}

                    {isSignup && showServerAddress && (
                      <TextField
                        placeholder="Server Address e.g. https://api.yourdomain.com"
                        value={serverAddress}
                        onChange={e => setServerAddress(e.target.value)}
                        fullWidth
                        size="small"
                        autoFocus
                        InputProps={{ sx: authInputSx(true) }}
                      />
                    )}

                    {!isSignup && (
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={rememberMe}
                              onChange={e => setRememberMe(e.target.checked)}
                              size="small"
                              sx={{ color: EDITORIAL_TOKENS.mutedSlate, '&.Mui-checked': { color: EDITORIAL_TOKENS.navy }, p: 0.5 }}
                            />
                          }
                          label={
                            <Typography variant="body2" sx={{ color: EDITORIAL_TOKENS.onSurfaceSubtle, fontWeight: 600, fontSize: '0.82rem' }}>
                              Remember me
                            </Typography>
                          }
                        />
                        <Link
                          component="button"
                          type="button"
                          onClick={() => setForgotPasswordOpen(true)}
                          underline="hover"
                          sx={{ color: EDITORIAL_TOKENS.orangeHover, fontWeight: 700, fontSize: '0.82rem' }}
                        >
                          Forgot password?
                        </Link>
                      </Box>
                    )}

                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={loading}
                      endIcon={!loading ? <ArrowForward sx={{ fontSize: 18 }} /> : undefined}
                      sx={{
                        ...primaryOrangeBtnSx,
                        height: isSignup ? 42 : 46,
                        fontSize: isSignup ? '0.9rem' : '0.96rem',
                        borderRadius: '10px',
                      }}
                    >
                      {loading ? 'Please wait...' : isSignup ? 'Create Account' : 'Log In'}
                    </Button>

                    {!isSignup && (
                      <>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Box sx={{ flex: 1, height: '1px', bgcolor: EDITORIAL_TOKENS.border }} />
                          <Typography variant="caption" sx={{ px: 1.5, color: EDITORIAL_TOKENS.mutedSlate, fontWeight: 600, fontSize: '0.7rem' }}>
                            OR
                          </Typography>
                          <Box sx={{ flex: 1, height: '1px', bgcolor: EDITORIAL_TOKENS.border }} />
                        </Box>

                        <Button
                          variant="outlined"
                          fullWidth
                          onClick={handleSubmit}
                          sx={{
                            ...secondaryNavyOutlineBtnSx(false),
                            height: 44,
                            borderRadius: '10px',
                            fontSize: '0.88rem',
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                            <svg width="17" height="17" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
                              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.259h2.908c1.702-1.567 2.684-3.874 2.684-6.617z" fill="#4285F4"/>
                              <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
                              <path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                              <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
                            </svg>
                            <span>Continue with Google</span>
                          </Box>
                        </Button>
                      </>
                    )}

                    <Box sx={{ textAlign: 'center', pt: 0.5 }}>
                      <Typography variant="body2" sx={{ color: EDITORIAL_TOKENS.mutedSlate, fontWeight: 500, fontSize: '0.84rem' }}>
                        {isSignup ? 'Already have an account? ' : 'New to TrackMarg? '}
                        <Link
                          component="button"
                          type="button"
                          onClick={() => {
                            setIsSignup(!isSignup);
                            setError('');
                          }}
                          underline="hover"
                          sx={{ color: EDITORIAL_TOKENS.navy, fontWeight: 700, '&:hover': { color: EDITORIAL_TOKENS.orangeHover } }}
                        >
                          {isSignup ? 'Log in' : 'Create an account'}
                        </Link>
                      </Typography>
                    </Box>
                  </Stack>
                </form>
              )}
            </Paper>
          </Box>
        </Box>
      </Box>

      {/* ── 3. BOTTOM DEEP NAVY EDITORIAL BAND ── */}
      <Box
        component="footer"
        sx={{
          width: '100%',
          bgcolor: EDITORIAL_TOKENS.navy,
          borderTop: `3px solid ${EDITORIAL_TOKENS.orange}`,
          px: { xs: 3, sm: 5, md: 7 },
          py: 1.75,
          zIndex: 10,
          display: { xs: 'none', md: 'block' },
        }}
      >
        <Box
          sx={{
            maxWidth: 1320,
            mx: 'auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { md: 3, lg: 4.5 }, flexWrap: 'wrap' }}>
            {[
              { icon: <LocalShipping sx={{ color: EDITORIAL_TOKENS.orange, fontSize: 18 }} />, val: '2,500+', lbl: 'Monthly Trips' },
              { icon: <Speed sx={{ color: EDITORIAL_TOKENS.orange, fontSize: 18 }} />, val: '98.2%', lbl: 'On-Time Rate' },
              { icon: <AccessTime sx={{ color: EDITORIAL_TOKENS.orange, fontSize: 18 }} />, val: '68.5 hrs', lbl: 'Weekly Machine Logs' },
              { icon: <Shield sx={{ color: EDITORIAL_TOKENS.emerald, fontSize: 18 }} />, val: '24/7', lbl: 'Offline Sync Ready' },
            ].map((stat, idx, arr) => (
              <Box key={stat.lbl} sx={{ display: 'flex', alignItems: 'center', gap: { md: 3, lg: 4.5 } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {stat.icon}
                  <Box>
                    <Typography
                      sx={{
                        fontFamily: FONT_HEADLINE,
                        fontWeight: 600,
                        color: '#FFFFFF',
                        lineHeight: 1.05,
                        fontSize: '0.96rem',
                        ...tabularNumsSx,
                      }}
                    >
                      {stat.val}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.68)', fontSize: '0.68rem', display: 'block' }}>
                      {stat.lbl}
                    </Typography>
                  </Box>
                </Box>
                {idx < arr.length - 1 && (
                  <Box sx={{ width: '1px', height: 22, bgcolor: 'rgba(255,255,255,0.16)' }} />
                )}
              </Box>
            ))}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 24, height: 2, bgcolor: EDITORIAL_TOKENS.orange, borderRadius: 1 }} />
            <Typography
              variant="caption"
              sx={{
                fontFamily: FONT_MONO,
                fontWeight: 600,
                color: '#FDBA74',
                letterSpacing: '0.12em',
                fontSize: '0.68rem',
                textTransform: 'uppercase',
              }}
            >
              EVERY KM &amp; ENGINE HOUR ACCOUNTED
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Forgot Password Dialog */}
      <ForgotPasswordDialog
        open={forgotPasswordOpen}
        onClose={() => setForgotPasswordOpen(false)}
        initialGroupCode={groupCode}
      />
    </Box>
  );
};

export default AuthPage;
