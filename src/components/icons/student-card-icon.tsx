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
      <rect x="3" y="5" width="18" height="14" rx="2" ry="2"></rect>
      <circle cx="8" cy="10" r="2"></circle>
      <path d="M13 15h6"></path>
      <path d="M13 12h6"></path>
      <path d="M13 9h6"></path>
      <path d="M6 15a4 4 0 0 0 4-4H4a4 4 0 0 0 4 4z"></path>
    </svg>
  );
}
