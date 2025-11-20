import React from 'react';

export function StudentCardIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <circle cx="8" cy="10" r="2" />
      <line x1="12" y1="10" x2="18" y2="10" />
      <line x1="12" y1="14" x2="18" y2="14" />
      <line x1="8" y1="14" x2="8" y2="14" />
    </svg>
  );
}
