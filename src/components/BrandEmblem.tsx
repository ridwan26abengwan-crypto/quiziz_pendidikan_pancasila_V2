import React from 'react';

export const PancasilaCrestIcon: React.FC<{ className?: string }> = ({
  className = 'w-10 h-10',
}) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M32 4L56 13V30C56 44.5 45.8 55.9 32 60C18.2 55.9 8 44.5 8 30V13L32 4Z"
      fill="#F5B700"
      stroke="#FFFFFF"
      strokeWidth="2.5"
    />
    <path
      d="M32 10L50 17V30C50 41.2 42.3 50 32 53.5C21.7 50 14 41.2 14 30V17L32 10Z"
      fill="#E52424"
    />
    <path d="M14 30H50C50 41.2 42.3 50 32 53.5C21.7 50 14 41.2 14 30Z" fill="#FFFFFF" />
    <path
      d="M32 18L34.9 25.1L42.5 25.7L36.7 30.7L38.5 38.2L32 34.2L25.5 38.2L27.3 30.7L21.5 25.7L29.1 25.1L32 18Z"
      fill="#F5B700"
      stroke="#063B8F"
      strokeWidth="1.5"
    />
  </svg>
);

export const IndonesiaFlagMark: React.FC<{ className?: string }> = ({
  className = 'w-7 h-5',
}) => (
  <svg
    viewBox="0 0 28 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="28" height="20" rx="4" fill="#FFFFFF" />
    <path d="M0 4C0 1.79086 1.79086 0 4 0H24C26.2091 0 28 1.79086 28 4V10H0V4Z" fill="#E52424" />
    <rect x="0.5" y="0.5" width="27" height="19" rx="3.5" stroke="#14213D" strokeOpacity="0.12" />
  </svg>
);
