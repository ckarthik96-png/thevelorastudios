import React, { useEffect, useState } from 'react';
import BrandLogo from '../BrandLogo';

export default function Preloader({ isSceneReady, onLoaded }) {
  const [percent, setPercent] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      // Smooth progress curve accelerating as scene loads
      const step = isSceneReady ? 4 : (current < 70 ? 2 : 1);
      const targetMax = isSceneReady ? 100 : 90;

      if (current < targetMax) {
        current = Math.min(targetMax, current + step);
        setPercent(current);
      }

      if (current >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setIsDone(true);
          if (onLoaded) onLoaded();
        }, 450);
      }
    }, 28);

    return () => clearInterval(interval);
  }, [isSceneReady, onLoaded]);

  if (isDone) return null;

  // Dynamic status text matching video preloader
  const statusText = percent < 45
    ? 'INITIALIZING SPATIAL ENGINE'
    : percent < 90
      ? 'SYNCHRONIZING CAMERA SPLINE'
      : 'SYSTEM INITIALIZED';

  return (
    <aside
      className={`preloader-overlay ${percent >= 100 ? 'preloader-fade-out' : ''}`}
      aria-label="Scene loading progress"
      aria-live="polite"
    >
      <div className="preloader-container">
        {/* Brand Emblem */}
        <div className="preloader-logo-wrap">
          <BrandLogo theme="dark" size="default" />
        </div>

        {/* Large Numeric Percentage Counter */}
        <div className="preloader-big-counter font-mono">
          <span className="counter-digits">{percent.toString().padStart(3, '0')}</span>
          <span className="counter-pct">%</span>
        </div>

        {/* Sleek Progress Track */}
        <div className="preloader-progress-track">
          <div
            className="preloader-progress-fill"
            style={{ width: `${percent}%` }}
          />
        </div>

        {/* Monospace Subtitle Status */}
        <div className="preloader-status-text font-mono">
          <span>{statusText}</span>
        </div>
      </div>
    </aside>
  );
}
