/**
 * Loading skeleton for contributor cards
 * Improves perceived performance during data fetching
 */

import { Box, Card, CardContent, Stack } from '@mui/material';

export function ContributorCardSkeleton() {
  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        border: '2px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 3,
        overflow: 'hidden',
      }}
    >
      <CardContent sx={{ p: 3 }}>
        {/* Rank Badge Skeleton */}
        <Box display="flex" justifyContent="flex-start" alignItems="center" mb={2}>
          <Box
            sx={{
              width: 80,
              height: 24,
              borderRadius: 2,
              background: 'linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.1) 100%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.5s infinite',
              '@keyframes shimmer': {
                '0%': { backgroundPosition: '200% 0' },
                '100%': { backgroundPosition: '-200% 0' },
              },
            }}
          />
        </Box>

        {/* Avatar and Name Skeleton */}
        <Stack alignItems="center" spacing={1.5} mb={3}>
          <Box
            sx={{
              width: 90,
              height: 90,
              borderRadius: '50%',
              background: 'linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.1) 100%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.5s infinite',
            }}
          />
          <Box
            sx={{
              width: 120,
              height: 20,
              borderRadius: 1,
              background: 'linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.1) 100%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.5s infinite',
            }}
          />
          <Box
            sx={{
              width: 80,
              height: 16,
              borderRadius: 1,
              background: 'linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.1) 100%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.5s infinite',
            }}
          />
        </Stack>

        {/* Stats Skeleton */}
        <Stack spacing={2.5} mb={3}>
          {[1, 2].map((i) => (
            <Box
              key={i}
              sx={{
                p: 2,
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.05)',
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                <Box
                  sx={{
                    width: 100,
                    height: 16,
                    borderRadius: 1,
                    background: 'linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.1) 100%)',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 1.5s infinite',
                  }}
                />
                <Box
                  sx={{
                    width: 50,
                    height: 24,
                    borderRadius: 2,
                    background: 'linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.1) 100%)',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 1.5s infinite',
                  }}
                />
              </Stack>
              <Box
                sx={{
                  height: 10,
                  borderRadius: 5,
                  background: 'linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.1) 100%)',
                  backgroundSize: '200% 100%',
                  animation: 'shimmer 1.5s infinite',
                }}
              />
            </Box>
          ))}
        </Stack>

        {/* GitHub Link Skeleton */}
        <Box
          sx={{
            mt: 2,
            pt: 2.5,
            borderTop: '2px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <Stack direction="row" spacing={1.5} justifyContent="center">
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'linear-gradient(90deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.1) 100%)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s infinite',
              }}
            />
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}

/**
 * Grid of contributor card skeletons
 */
export function ContributorGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <Box display="flex" flexWrap="wrap" gap={3} justifyContent="center">
      {Array.from({ length: count }).map((_, i) => (
        <Box key={i} flex="1" minWidth="280px" maxWidth="380px">
          <ContributorCardSkeleton />
        </Box>
      ))}
    </Box>
  );
}
