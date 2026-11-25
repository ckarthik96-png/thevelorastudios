import React from 'react';
import { ArrowRight, Sparkles, Terminal } from 'lucide-react';
import { EXPERIENCE_SECTIONS } from '../../data/experienceData';

export default function SectionOverlays({ currentSectionIndex, onOpenModal, onNavigateToSection }) {
  return (
    <div className="section-overlays-wrapper">
      {EXPERIENCE_SECTIONS.map((sec, idx) => {
        const isActive = currentSectionIndex === idx;

        return (
          <section
            key={sec.id}
            id={`section-${sec.id}`}
            className={`experience-section-item ${isActive ? 'is-active' : ''}`}
            aria-hidden={!isActive}
          >
            <div className="container experience-section-container">
              <div className="experience-glass-card">
                {/* Monospace Telemetry Strip */}
                <div className="sec-telemetry-badge font-mono">
                  <span className="sec-badge-prompt">&gt;</span>
                  <span>{sec.telemetry}</span>
                </div>

                {/* Main Headline with Accent Highlighting */}
                <h2 className="sec-headline font-serif">
                  {(() => {
                    const headline = sec.headline;
                    const accentPhrases = [
                      'Ready to Film?',
                      'Meets Spatial Intelligence.',
                      'Engineered for Impact.',
                      'High-Speed Synthesis.',
                      'Campaign Distribution.'
                    ];
                    for (const phrase of accentPhrases) {
                      if (headline.includes(phrase)) {
                        const [before] = headline.split(phrase);
                        return (
                          <>
                            {before}
                            <span className="sec-headline-accent">{phrase}</span>
                          </>
                        );
                      }
                    }
                    return headline;
                  })()}
                </h2>

                {/* Descriptive Copy */}
                <p className="sec-description">
                  {sec.description}
                </p>

                {/* Real-time Telemetry Metrics Chips */}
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

                {/* Dual Action Buttons */}
                <div className="sec-actions-row">
                  {sec.primaryAction && (
                    <button
                      type="button"
                      className="btn btn-primary experience-btn-gold"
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
                      <Sparkles size={16} />
                      <span>{sec.primaryAction.label}</span>
                    </button>
                  )}

                  {sec.secondaryAction && (
                    <button
                      type="button"
                      className="btn btn-secondary experience-btn-glass"
                      onClick={() => onOpenModal()}
                    >
                      <span>{sec.secondaryAction.label}</span>
                      <ArrowRight size={15} />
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
