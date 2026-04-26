import React from "react";

export const Logo: React.FC<{ size?: number; className?: string }> = ({ size = 24, className = "" }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Head/Face */}
      <circle cx="12" cy="14" r="7" />
      
      {/* Two hairs on top */}
      <path d="M10 7 C 9 4, 8 5, 7 3" />
      <path d="M14 7 C 15 4, 16 5, 17 3" />
      
      {/* Simple Eyes for personality */}
      <circle cx="10" cy="13" r="0.5" fill="currentColor" />
      <circle cx="14" cy="13" r="0.5" fill="currentColor" />
    </svg>
  );
};
