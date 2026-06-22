import React, { useEffect, useState } from 'react';
import MatrikLogo from './MatrikLogo';
import './WelcomeSplash.css';

export default function WelcomeSplash({ onDone }) {
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Start fade-out animation slightly before we tell parent to unmount
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 3200);

    // Tell parent to unmount after fade completes
    const doneTimer = setTimeout(() => {
      if (onDone) onDone();
    }, 3600);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div className={`welcome-splash-overlay ${isFadingOut ? 'fade-out' : ''}`}>
      {/* Background radial highlight */}
      <div className="splash-ambient-glow animate-pulse-slow"></div>

      <div className="splash-perspective">
        {/* 3D Pop Out Logo */}
        <div className="splash-logo-container">
          <div className="logo-3d-wrapper">
            <MatrikLogo size={120} iconOnly={true} />
          </div>
        </div>

        {/* 3D Pop Out Text */}
        <div className="splash-text-container">
          <h1 className="splash-title">Matrik</h1>
          <p className="splash-subtitle">Your Personal Learning &amp; Build Space</p>
        </div>

        {/* Cinematic progress loading bar */}
        <div className="splash-loader-bar">
          <div className="splash-loader-fill"></div>
        </div>
      </div>
    </div>
  );
}
