import React, { useEffect, useState, useCallback } from 'react';
import { FastForward, Volume2, VolumeX, Sparkles } from 'lucide-react';
import BrandLogo from '../BrandLogo';

export default function Preloader({ isSceneReady, onLoaded }) {
  const [percent, setPercent] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // Instant skip callback for cinematic qu.ai experience
  const handleSkip = useCallback(() => {
    setPercent(100);
    setTimeout(() => {
      setIsDone(true);
      if (onLoaded) onLoaded();
    }, 280);
  }, [onLoaded]);

  // Keyboard shortcut listener (Space, Enter, Escape to skip animation)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSkip]);

  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      // Smooth accelerating progress curve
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
        }, 420);
      }
    }, 24);

    return () => clearInterval(interval);
  }, [isSceneReady, onLoaded]);

  if (isDone) return null;

  // Technical telemetry progression matching Quai Network style
  let statusText = '// 01.04 // INITIALIZING SPATIAL NEURAL CORE';
  if (percent >= 30 && percent < 65) {
    statusText = '// 02.04 // CALIBRATING PROCEDURAL VOXELS';
  } else if (percent >= 65 && percent < 90) {
    statusText = '// 03.04 // SYNCHRONIZING CAMERA SPLINE TRAJECTORY';
  } else if (percent >= 90 && percent < 100) {
    statusText = '// 04.04 // COMPILING HIGH-FIDELITY SHADERS';
  } else if (percent >= 100) {
    statusText = '// SYSTEM READY // ENTERING VELORA DIMENSION';
  }

  return (
    <aside
      className={`preloader-overlay ${percent >= 100 ? 'preloader-fade-out' : ''}`}
      aria-label="Scene loading progress"
      aria-live="polite"
    >
      {/* Top telemetry bar */}
      <div className="preloader-top-bar font-mono">
        <div className="preloader-telemetry-tag">
          <span className="telemetry-live-dot" />
          <span>VELORA ENGINE // BUILD v2.6.4</span>
        </div>
        <button
          type="button"
          className="preloader-sound-toggle"
          onClick={() => setIsMuted(!isMuted)}
          aria-label={isMuted ? 'Unmute ambient audio' : 'Mute ambient audio'}
          title="Ambient Soundscape"
        >
          {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          <span>{isMuted ? 'AUDIO // OFF' : 'AUDIO // ON'}</span>
        </button>
      </div>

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

        {/* Sleek Progress Track with dynamic gradient */}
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

        {/* Quai Network-Style Skip Animation / Enter Experience Action */}
        <div className="preloader-action-row">
          <button
            type="button"
            className="preloader-skip-btn font-mono"
            onClick={handleSkip}
            title="Skip intro animation and enter 3D experience immediately"
          >
            <span>{percent >= 90 ? 'ENTER EXPERIENCE ✦' : 'SKIP ANIMATION'}</span>
            <FastForward size={13} className="skip-btn-icon" />
          </button>
          <div className="preloader-hint font-mono">
            <span>PRESS [SPACE] OR CLICK TO ENTER</span>
          </div>
        </div>
      </div>

      {/* Bottom technical specifications bar */}
      <div className="preloader-bottom-bar font-mono">
        <span>RESOLUTION: 4X MSAA + FXAA</span>
        <span className="separator">/</span>
        <span>PALETTE: CRIMSON & EMBER</span>
        <span className="separator">/</span>
        <span>TARGET: 60 FPS</span>
      </div>
    </aside>
  );
}
