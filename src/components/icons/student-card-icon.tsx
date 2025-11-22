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
        <rect width="18" height="14" x="3" y="5" rx="2" />
        <path d="M12 9h5" />
        <path d="M12 12h5" />
        <path d="M12 15h3" />
        <path d="M7 14.5a2.5 2.5 0 1 0-4 0" />
        <circle cx="7" cy="9.5" r="1.5" />
        <rect width="4" height="4" x="5" y="8" rx=".5" />

    </svg>
  );
}
