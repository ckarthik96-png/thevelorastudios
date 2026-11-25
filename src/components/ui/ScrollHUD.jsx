import React from 'react';
import { ChevronDown } from 'lucide-react';
import { EXPERIENCE_SECTIONS } from '../../data/experienceData';

export default function ScrollHUD({ currentSectionIndex, scrollProgress, onNavigateToSection }) {
  const currentSec = EXPERIENCE_SECTIONS[currentSectionIndex] || EXPERIENCE_SECTIONS[0];
  const totalCount = EXPERIENCE_SECTIONS.length.toString().padStart(2, '0');
  const currentNum = (currentSectionIndex + 1).toString().padStart(2, '0');
  const progressPercent = Math.round(scrollProgress * 100);

  const telemetryParts = currentSec.telemetry ? currentSec.telemetry.split('//').map(s => s.trim()).filter(Boolean) : [];
  const telemetryTitle = telemetryParts[telemetryParts.length - 1] || currentSec.telemetry || '';

  return (
    <div className="scroll-hud-container" aria-hidden="true">
      {/* Bottom-Left Section Telemetry & Progress */}
      <div className="hud-bottom-left glass-hud-panel">
        <div className="hud-indicator font-mono">
          <span className="hud-num-current">{currentNum}</span>
          <span className="hud-divider">/</span>
          <span className="hud-num-total">{totalCount}</span>
        </div>
        <div className="hud-bar-track">
          <div
            className="hud-bar-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="hud-status font-mono">
          <span className="hud-status-dot" />
          <span className="hud-status-text">{telemetryTitle}</span>
        </div>
      </div>

      {/* Right-Edge Vertical Pips Navigation */}
      <nav className="hud-right-pips" aria-label="3D Section navigation">
        {EXPERIENCE_SECTIONS.map((sec, idx) => (
          <button
            key={sec.id}
            type="button"
            className={`hud-pip-item ${currentSectionIndex === idx ? 'active' : ''}`}
            onClick={() => onNavigateToSection && onNavigateToSection(idx)}
            aria-label={`Jump to section ${sec.number}: ${sec.headline}`}
            title={`Section ${sec.number}: ${sec.telemetry}`}
          >
            <span className="hud-pip-line" />
            <span className="hud-pip-label font-mono">{sec.number}</span>
          </button>
        ))}
      </nav>

      {/* Center "SCROLL TO TRAVERSE" cue that fades out once scrolling begins */}
      <div className={`hud-scroll-cue ${scrollProgress > 0.04 ? 'hud-cue-hidden' : ''}`}>
        <span className="font-mono hud-cue-text">SCROLL TO TRAVERSE DIMENSION</span>
        <ChevronDown size={18} className="hud-cue-arrow" />
      </div>
    </div>
  );
}
