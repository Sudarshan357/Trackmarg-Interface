import { Box, Typography, Button, useTheme } from '@mui/material';
import type { ReactNode } from 'react';
import { EDITORIAL_TOKENS, FONT_HEADLINE } from '../theme/editorialTheme';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void; icon?: ReactNode };
  size?: 'default' | 'compact';
}

const EmptyState = ({ icon, title, description, action, size = 'default' }: EmptyStateProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        textAlign: 'center',
        py: size === 'compact' ? 4 : 7,
        px: 2,
        animation: 'fade-scale-in 260ms cubic-bezier(0.2, 0, 0, 1)',
      }}
    >
      <Box
        sx={{
          width: size === 'compact' ? 54 : 68,
          height: size === 'compact' ? 54 : 68,
          borderRadius: '14px',
          bgcolor: isDark ? 'rgba(249,115,22,0.14)' : EDITORIAL_TOKENS.orangeTint,
          color: isDark ? '#FB923C' : EDITORIAL_TOKENS.orangeHover,
          border: `1px solid ${isDark ? 'rgba(249,115,22,0.3)' : 'rgba(249,115,22,0.22)'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mx: 'auto',
          mb: 2,
          '& svg': { fontSize: size === 'compact' ? 26 : 30 },
        }}
      >
        {icon}
      </Box>
      <Typography
        sx={{
          fontFamily: FONT_HEADLINE,
          fontWeight: 600,
          color: 'text.primary',
          fontSize: size === 'compact' ? 16 : 18,
          mb: description ? 0.5 : 0,
        }}
      >
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 380, mx: 'auto' }}>
          {description}
        </Typography>
      )}
      {action && (
        <Button
          variant="contained"
          color="primary"
          onClick={action.onClick}
          startIcon={action.icon}
          sx={{ mt: 2.5 }}
        >
          {action.label}
        </Button>
      )}
    </Box>
  );
};

export default EmptyState;
