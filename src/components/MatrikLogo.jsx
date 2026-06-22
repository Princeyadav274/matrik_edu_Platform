import React from 'react';

export default function MatrikLogo({ size = 32, iconOnly = false, className = '' }) {
  // We use currentColor for the main text so it automatically adapts to light/dark themes
  // The primary accent color represents the Udemy purple (#5624d0)
  const accentColor = '#a435f0'; // Vibrant purple

  if (iconOnly) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`matrik-logo-icon ${className}`}
      >
        {/* Modern styled 'M' with a portal caret on top */}
        <path
          d="M20 80V45C20 33.95 28.95 25 40 25C51.05 25 60 33.95 60 45V80H48V45C48 40.58 44.42 37 40 37C35.58 37 32 40.58 32 45V80H20Z"
          fill={accentColor}
        />
        <path
          d="M40 80V45C40 33.95 48.95 25 60 25C71.05 25 80 33.95 80 45V80H68V45C68 40.58 64.42 37 60 37C55.58 37 52 40.58 52 45V80H40Z"
          fill="currentColor"
          opacity="0.9"
        />
        {/* Floating Caret (Portal) above */}
        <path
          d="M50 5L62 17H54V23H46V17H38L50 5Z"
          fill={accentColor}
        />
      </svg>
    );
  }

  // Full Wordmark: "matrik" with caret over the 'i'
  return (
    <div 
      className={`matrik-logo-wordmark ${className}`}
      style={{ 
        display: 'inline-flex', 
        alignItems: 'center', 
        gap: '8px', 
        height: `${size}px`,
        cursor: 'pointer'
      }}
    >
      {/* Small Icon Mark */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M20 80V45C20 33.95 28.95 25 40 25C51.05 25 60 33.95 60 45V80H48V45C48 40.58 44.42 37 40 37C35.58 37 32 40.58 32 45V80H20Z"
          fill={accentColor}
        />
        <path
          d="M40 80V45C40 33.95 48.95 25 60 25C71.05 25 80 33.95 80 45V80H68V45C68 40.58 64.42 37 60 37C55.58 37 52 40.58 52 45V80H40Z"
          fill="currentColor"
          opacity="0.95"
        />
        <path
          d="M50 5L62 17H54V23H46V17H38L50 5Z"
          fill={accentColor}
        />
      </svg>

      {/* Typography: "matrik" styled as a single custom SVG wordmark for perfect scaling and font independence */}
      <svg
        height={size * 0.9}
        viewBox="0 0 320 80"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: 'visible' }}
      >
        <g style={{ fontFamily: "'Outfit', 'Montserrat', 'Inter', sans-serif", fontWeight: 800, fontSize: '64px', letterSpacing: '-2px' }}>
          {/* matrik in lowercase */}
          <text x="0" y="60">matr</text>
          
          {/* 'i' character without the default dot */}
          <text x="145" y="60">ı</text>
          
          {/* Accent Caret over the 'i' */}
          <path
            d="M 152 4 L 160 -4 L 168 4 L 163 9 L 160 6 L 157 9 Z"
            fill={accentColor}
          />
          
          <text x="175" y="60">k</text>
        </g>
      </svg>
    </div>
  );
}
