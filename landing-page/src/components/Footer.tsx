import TrackMargLogo from './brand/TrackMargLogo';
import { Box, Container, Typography, Link, Divider, useTheme } from '@mui/material';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        backgroundColor: isDark ? '#0B1324' : '#F1F5F9',
        borderTop: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Container maxWidth="sm">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1, mb: 1.25 }}>
          <TrackMargLogo size={24} textSize={16} tone={isDark ? 'light' : 'dark'} />
        </Box>
        <Divider sx={{ width: '40%', mx: 'auto', mb: 1.5, borderColor: 'divider' }} />
        <Typography variant="body2" color="text.secondary" align="center" sx={{ fontWeight: 500 }}>
          {'© '}
          <Link color="inherit" href="#" sx={{ fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
            TrackMarg
          </Link>{' '}
          {currentYear}
          {' — '}
          <span style={{ fontWeight: 600 }}>Excavator &amp; Fleet Operations</span>
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;
