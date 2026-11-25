import React, { useEffect, useState } from 'react';
import BrandLogo from '../BrandLogo';

export default function Preloader({ isSceneReady, onLoaded }) {
  const [percent, setPercent] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      // Accelerate toward 100% when isSceneReady is true
      const step = isSceneReady ? 4 : 2;
      const targetMax = isSceneReady ? 100 : 85;

      if (current < targetMax) {
        current = Math.min(targetMax, current + step);
        setPercent(current);
      }

      if (current >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setIsDone(true);
          if (onLoaded) onLoaded();
        }, 400);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [isSceneReady, onLoaded]);

  if (isDone) return null;

  return (
    <aside
      className={`preloader-overlay ${percent >= 100 ? 'preloader-fade-out' : ''}`}
      aria-label="Scene loading progress"
      aria-live="polite"
    >
      <div className="preloader-glass-card">
        <div className="preloader-logo-wrap">
          <BrandLogo theme="light" size="default" />
        </div>

        <div className="preloader-telemetry font-mono">
          <span>INITIALIZING 3D SPATIAL DIMENSION</span>
          <span className="preloader-dots">···</span>
        </div>

        <div className="preloader-progress-track">
          <div
            className="preloader-progress-fill"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="preloader-footer font-mono">
          <span className="preloader-counter">{percent.toString().padStart(3, '0')}%</span>
          <span className="preloader-subtext">GPU SHADERS &amp; SPLINES COMPILED</span>
        </div>
      </div>
    </aside>
  );
}
