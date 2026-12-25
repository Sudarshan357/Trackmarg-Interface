import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { WifiOff } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ScreenshotImageProps {
  src: string;
  alt: string;
  label: string;
  icon: LucideIcon;
  phoneBezel?: boolean;
  compact?: boolean;
}

/**
 * Renders a `/screenshots/*.png` image with an automatic styled fallback placeholder
 * if the image fails to load, and optional mobile phone bezel framing for 375px captures.
 */
export default function ScreenshotImage({
  src,
  alt,
  label,
  icon: Icon,
  phoneBezel = false,
  compact = false,
}: ScreenshotImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          bgcolor: '#0b0e11',
          color: '#f8fafc',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: compact ? 1.25 : 2.5,
          textAlign: 'center',
          gap: 1,
          backgroundImage:
            'radial-gradient(circle at 50% 0%, rgba(47, 99, 255, 0.24), transparent 70%)',
        }}
      >
        <Box
          sx={{
            width: compact ? 28 : 42,
            height: compact ? 28 : 42,
            borderRadius: '10px',
            bgcolor: 'rgba(47, 99, 255, 0.2)',
            border: '1px solid rgba(47, 99, 255, 0.45)',
            color: '#9fb2ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon size={compact ? 14 : 20} />
        </Box>
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: compact ? '0.68rem' : '0.88rem',
            lineHeight: 1.25,
          }}
        >
          {label}
        </Typography>
        {!compact && (
          <Typography
            sx={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: '0.72rem',
              color: '#94a3b8',
            }}
          >
            {src}
          </Typography>
        )}
      </Box>
    );
  }

  if (phoneBezel) {
    return (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          bgcolor: '#0f172a',
          backgroundImage:
            'radial-gradient(circle at 50% 20%, rgba(47, 99, 255, 0.22), transparent 68%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: compact ? 0.75 : 2,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {!compact && (
          <Box
            sx={{
              position: 'absolute',
              top: 10,
              left: 12,
              px: 1,
              py: 0.4,
              borderRadius: 999,
              bgcolor: 'rgba(245, 158, 11, 0.16)',
              border: '1px solid rgba(245, 158, 11, 0.45)',
              color: '#fbbf24',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.6,
              fontSize: '0.68rem',
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 600,
              zIndex: 2,
            }}
          >
            <WifiOff size={11} />
            <span>OFFLINE SYNC READY</span>
          </Box>
        )}
        <Box
          sx={{
            height: '100%',
            aspectRatio: '9 / 16',
            maxWidth: compact ? '48%' : '44%',
            borderRadius: compact ? '8px' : '18px',
            border: compact ? '2px solid #334155' : '4px solid #334155',
            bgcolor: '#0b0e11',
            overflow: 'hidden',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.55)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              height: compact ? 4 : 10,
              bgcolor: '#1e293b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Box
              sx={{
                width: compact ? 12 : 28,
                height: compact ? 2 : 3,
                borderRadius: 999,
                bgcolor: '#475569',
              }}
            />
          </Box>
          <Box
            component="img"
            src={src}
            alt={alt}
            onError={() => setFailed(true)}
            sx={{
              width: '100%',
              flex: 1,
              minHeight: 0,
              objectFit: 'cover',
              objectPosition: 'top center',
              display: 'block',
            }}
          />
        </Box>
      </Box>
    );
  }

  return (
    <Box
      component="img"
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      sx={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: 'top center',
        display: 'block',
      }}
    />
  );
}
