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
      <rect x="5" y="5" width="14" height="14" rx="2" ry="2"></rect>
      <line x1="9" y1="10" x2="15" y2="10"></line>
      <line x1="9" y1="13" x2="15" y2="13"></line>
      <line x1="9" y1="16" x2="13" y2="16"></line>
    </svg>
  );
}
