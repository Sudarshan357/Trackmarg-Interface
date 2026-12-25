import { Box, Skeleton, Card, CardContent } from '@mui/material';

// Shown only during the initial load when cached data is empty yet.
// Follows TrackMarg Light Editorial card proportions (`borderRadius: 12`, subtle borders).

export const ListRowsSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
    {Array.from({ length: rows }).map((_, i) => (
      <Box
        key={i}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          p: 1.75,
          borderRadius: '10px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Skeleton animation="wave" variant="rounded" width={40} height={40} sx={{ borderRadius: '8px' }} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Skeleton animation="wave" variant="text" width={`${44 + (i % 3) * 12}%`} height={20} />
          <Skeleton animation="wave" variant="text" width={`${26 + (i % 4) * 8}%`} height={16} />
        </Box>
        <Skeleton animation="wave" variant="rounded" width={78} height={26} sx={{ borderRadius: '9999px' }} />
      </Box>
    ))}
  </Box>
);

export const StatCardsSkeleton = ({ count = 4 }: { count?: number }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: `repeat(${count}, 1fr)` }, gap: { xs: 1.5, sm: 2.5 } }}>
    {Array.from({ length: count }).map((_, i) => (
      <Card key={i} sx={{ borderRadius: '12px' }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.75 }}>
            <Skeleton animation="wave" variant="text" width="52%" height={18} />
            <Skeleton animation="wave" variant="rounded" width={36} height={36} sx={{ borderRadius: '8px' }} />
          </Box>
          <Skeleton animation="wave" variant="text" width="68%" height={36} />
          <Skeleton animation="wave" variant="rounded" width="44%" height={20} sx={{ mt: 0.75, borderRadius: '9999px' }} />
        </CardContent>
      </Card>
    ))}
  </Box>
);

export const PanelSkeleton = ({ height = 220 }: { height?: number }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
    <Skeleton animation="wave" variant="text" width="35%" height={22} />
    <Skeleton animation="wave" variant="text" width="55%" height={16} sx={{ mb: 1 }} />
    <Skeleton animation="wave" variant="rounded" width="100%" height={height} sx={{ borderRadius: '10px' }} />
  </Box>
);

export const DetailPageSkeleton = () => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
    <Card sx={{ p: 3, borderRadius: '12px' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Skeleton animation="wave" variant="rounded" width={56} height={56} sx={{ borderRadius: '12px' }} />
        <Box sx={{ flex: 1 }}>
          <Skeleton animation="wave" variant="text" width="35%" height={30} />
          <Skeleton animation="wave" variant="text" width="25%" height={18} />
        </Box>
      </Box>
    </Card>
    <ListRowsSkeleton rows={3} />
  </Box>
);
