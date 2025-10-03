import React from 'react';

interface CelebrationIconProps {
  className?: string;
  size?: number;
  color?: string;
}

export function CelebrationIcon({ 
  className = '', 
  size = 28, 
  color = '#FF6B35' 
}: CelebrationIconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ color }}
    >
      <path
        d="M2 22L6.5 17.5L4.5 15.5L0 20L2 22ZM9.5 12.5L10.91 11.09L7.75 7.93L6.34 9.34L9.5 12.5ZM13.5 8.5L14.91 7.09L11.75 3.93L10.34 5.34L13.5 8.5ZM12.91 13.09L14 12L10.5 8.5L9.41 9.59L12.91 13.09ZM22 2L20 0L15.5 4.5L17.5 6.5L22 2ZM5.91 11.91L7 13L8.09 11.91L7 10.82L5.91 11.91ZM10 6.82L11.09 5.73L10 4.64L8.91 5.73L10 6.82ZM16 18.5C16 15.74 14.71 13.56 13 12.5C14.55 13.23 16 15.5 16 18.5ZM18 16.5C18 13.46 16.5 11 15 9.77C16.61 10.77 18 13.27 18 16.5ZM18.97 11.41C18.61 10.76 18.08 10.23 17.44 9.86C18.71 11.13 19.5 13.33 19.5 16.5C19.5 17.09 19.47 17.66 19.41 18.22C20.77 17 21.5 14.94 21.5 13C21.5 12.32 21.31 11.73 18.97 11.41Z"
        fill="currentColor"
      />
    </svg>
  );
}
