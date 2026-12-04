import React from 'react';

interface CoHubXpIconProps {
  size?: number;
  className?: string;
}

/**
 * Branded Co Hub hexagonal crest icon for Experience Points (XP).
 */
export default function CoHubXpIcon({ size = 18, className = '' }: CoHubXpIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer Co Hub Hexagonal Shield */}
      <path
        d="M12 2L20.5 6.8V17.2L12 22L3.5 17.2V6.8L12 2Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      {/* Inner Faceted Crest Accent */}
      <path
        d="M12 4.9L18 8.3V15.7L12 19.1L6 15.7V8.3L12 4.9Z"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Crisp Geometric XP Monogram */}
      <path
        d="M7.6 9.5L11.2 14.5M11.2 9.5L7.6 14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M13.3 14.5V9.5H15.2C16.15 9.5 16.75 10.05 16.75 10.95C16.75 11.85 16.15 12.4 15.2 12.4H13.3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
