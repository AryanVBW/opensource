'use client';

interface PRRatingBadgeProps {
  avgRating: number | null;
  totalReviews: number;
  spamCount?: number;
  size?: 'small' | 'medium' | 'large';
}

export function PRRatingBadge({
  avgRating,
  totalReviews,
  spamCount = 0,
  size = 'medium',
}: PRRatingBadgeProps) {
  if (!avgRating && totalReviews === 0) {
    return null;
  }

  const getStarRating = (rating: number | null): string => {
    if (!rating) return '☆☆☆☆☆';
    const fullStars = Math.floor(rating / 2);
    const hasHalfStar = rating % 2 >= 1;
    let stars = '★'.repeat(fullStars);
    if (hasHalfStar) stars += '⯨';
    stars += '☆'.repeat(5 - fullStars - (hasHalfStar ? 1 : 0));
    return stars;
  };

  const getRatingColor = (rating: number | null): string => {
    if (!rating) return '#94a3b8';
    if (rating >= 7) return '#22c55e';
    if (rating >= 5) return '#f59e0b';
    return '#ef4444';
  };

  const sizes = {
    small: { rating: 12, stars: 11, padding: '4px 8px', gap: 4 },
    medium: { rating: 14, stars: 13, padding: '6px 10px', gap: 6 },
    large: { rating: 18, stars: 16, padding: '8px 12px', gap: 8 },
  };

  const config = sizes[size];

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: config.gap,
        padding: config.padding,
        borderRadius: 8,
        background: 'linear-gradient(135deg, rgba(15,23,42,0.8), rgba(30,41,59,0.9))',
        border: `1px solid ${getRatingColor(avgRating)}40`,
        fontSize: config.rating,
        fontWeight: 600,
      }}
      title={`${totalReviews} review${totalReviews !== 1 ? 's' : ''} from mentors${spamCount > 0 ? ` (${spamCount} spam flag${spamCount !== 1 ? 's' : ''})` : ''}`}
    >
      {avgRating ? (
        <>
          <span style={{ color: getRatingColor(avgRating) }}>
            {avgRating.toFixed(1)}/10
          </span>
          <span style={{ color: '#fbbf24', fontSize: config.stars }}>
            {getStarRating(avgRating)}
          </span>
          {spamCount > 0 && (
            <span style={{ color: '#ef4444', fontSize: config.stars }}>
              ⚠️
            </span>
          )}
        </>
      ) : (
        <span style={{ color: '#94a3b8', fontSize: config.stars }}>
          Pending review
        </span>
      )}
    </div>
  );
}

interface ContributorRatingSummaryProps {
  overallRating: number | null;
  totalReviewedPRs: number;
  totalReviews: number;
  spamFlags?: number;
}

export function ContributorRatingSummary({
  overallRating,
  totalReviewedPRs,
  totalReviews,
  spamFlags = 0,
}: ContributorRatingSummaryProps) {
  if (totalReviewedPRs === 0 && totalReviews === 0) {
    return null;
  }

  const getStarRating = (rating: number | null): string => {
    if (!rating) return '☆☆☆☆☆';
    const fullStars = Math.floor(rating / 2);
    const hasHalfStar = rating % 2 >= 1;
    let stars = '★'.repeat(fullStars);
    if (hasHalfStar) stars += '⯨';
    stars += '☆'.repeat(5 - fullStars - (hasHalfStar ? 1 : 0));
    return stars;
  };

  const getRatingColor = (rating: number | null): string => {
    if (!rating) return '#94a3b8';
    if (rating >= 7) return '#22c55e';
    if (rating >= 5) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div
      style={{
        padding: '16px 20px',
        borderRadius: 12,
        background: 'linear-gradient(135deg, rgba(251,191,36,0.15), rgba(15,23,42,0.95))',
        border: '1px solid rgba(251,191,36,0.3)',
        marginTop: 16,
      }}
    >
      <div
        style={{
          fontSize: 12,
          color: '#fbbf24',
          marginBottom: 12,
          textTransform: 'uppercase',
          letterSpacing: 1,
          fontWeight: 700,
        }}
      >
        🏆 Mentor Review Score
      </div>

      {overallRating ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 36, fontWeight: 700, color: getRatingColor(overallRating) }}>
              {overallRating.toFixed(1)}
            </div>
            <div>
              <div style={{ fontSize: 16, color: '#fbbf24' }}>
                {getStarRating(overallRating)}
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                out of 10
              </div>
            </div>
          </div>
          <div style={{ flex: 1, fontSize: 13, color: '#cbd5e1' }}>
            <div>
              <strong>{totalReviewedPRs}</strong> premium PR{totalReviewedPRs !== 1 ? 's' : ''} reviewed
            </div>
            <div>
              <strong>{totalReviews}</strong> total mentor review{totalReviews !== 1 ? 's' : ''}
            </div>
            {spamFlags > 0 && (
              <div style={{ color: '#ef4444', marginTop: 4 }}>
                ⚠️ {spamFlags} spam flag{spamFlags !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={{ fontSize: 14, color: '#94a3b8' }}>
          {totalReviewedPRs > 0
            ? `${totalReviewedPRs} PR${totalReviewedPRs !== 1 ? 's' : ''} under review by mentors`
            : 'No mentor reviews yet'}
        </div>
      )}
    </div>
  );
}
