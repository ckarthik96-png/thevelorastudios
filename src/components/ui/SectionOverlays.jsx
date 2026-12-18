import React from 'react';
import { RotateCcw } from 'lucide-react';
import { EXPERIENCE_SECTIONS } from '../../data/experienceData';

export default function SectionOverlays({ currentSectionIndex, onOpenModal, onNavigateToSection }) {
  const handleReplay = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <div className="section-overlays-wrapper">
      {EXPERIENCE_SECTIONS.map((sec, idx) => {
        const isActive = currentSectionIndex === idx;
        const alignClass = `align-${sec.align || 'left'}`;

        return (
          <section
            key={sec.id}
            id={`section-${sec.id}`}
            className={`experience-section-item ${alignClass} ${isActive ? 'is-active' : ''}`}
            aria-hidden={!isActive}
          >
            <div className="experience-section-container">
              <div className="experience-glass-card">
                {/* Quai Network-Style HUD Corner Brackets */}
                <span className="card-bracket card-bracket-tl" aria-hidden="true" />
                <span className="card-bracket card-bracket-br" aria-hidden="true" />

                {/* Ambient Watermark Section Numeral */}
                <div className="sec-watermark-num font-display" aria-hidden="true">
                  {sec.number}
                </div>

                {/* Monospace Section Tag */}
                <div className="sec-telemetry-badge font-mono">
                  <span className="sec-tag-dot" />
                  <span>{sec.telemetry}</span>
                </div>

                {/* Video-Style Stacked Bold Display Headline */}
                <h2 className="sec-headline font-display">
                  <span className="sec-headline-line1">{sec.headlineLine1}</span>
                  <span className="sec-headline-line2">
                    {sec.headlineAccent ? (
                      <>
                        {sec.headlineLine2.replace(sec.headlineAccent, '')}
                        <span className="sec-headline-accent">{sec.headlineAccent}</span>
                      </>
                    ) : (
                      <span className="sec-headline-accent">{sec.headlineLine2}</span>
                    )}
                  </span>
                </h2>

                {/* Descriptive Copy */}
                <p className="sec-description">
                  {sec.description}
                </p>

                {/* 2-Column Telemetry Metric Chips */}
                {sec.metrics && (
                  <div className="sec-metrics-grid font-mono">
                    {sec.metrics.map((m, mIdx) => (
                      <div key={mIdx} className="sec-metric-chip">
                        <span className="metric-label">{m.label}</span>
                        <span className="metric-value">{m.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Action Buttons Row */}
                <div className="sec-actions-row">
                  {sec.primaryAction && (
                    <button
                      type="button"
                      className="btn btn-primary experience-btn-capsule"
                      onClick={() => {
                        if (sec.primaryAction.modal) {
                          onOpenModal();
                        } else if (sec.primaryAction.target) {
                          const targetIdx = EXPERIENCE_SECTIONS.findIndex(s => s.id === sec.primaryAction.target);
                          if (targetIdx !== -1 && onNavigateToSection) {
                            onNavigateToSection(targetIdx);
                          }
                        }
                      }}
                    >
                      <span>{sec.primaryAction.label}</span>
                    </button>
                  )}

                  {sec.secondaryAction && (
                    <button
                      type="button"
                      className="btn btn-secondary experience-btn-glass-capsule"
                      onClick={() => {
                        if (sec.secondaryAction.replay) {
                          handleReplay();
                        } else {
                          onOpenModal();
                        }
                      }}
                    >
                      {sec.secondaryAction.replay && <RotateCcw size={14} className="mr-1" />}
                      <span>{sec.secondaryAction.label}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
