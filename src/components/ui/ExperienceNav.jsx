import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Menu, X, Compass } from 'lucide-react';
import BrandLogo from '../BrandLogo';
import { EXPERIENCE_SECTIONS } from '../../data/experienceData';

export default function ExperienceNav({ currentSectionIndex, onNavigateToSection, onOpenModal }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentSec = EXPERIENCE_SECTIONS[currentSectionIndex] || EXPERIENCE_SECTIONS[0];

  return (
    <header className="experience-nav-header" role="banner">
      <div className="experience-nav-inner">
        {/* Brand Logo */}
        <div className="experience-nav-left">
          <Link to="/" className="experience-nav-logo" title="Return to Velora Studios Home">
            <BrandLogo theme="light" size="default" />
          </Link>
          <div className="experience-nav-tracker font-mono">
            <span className="tracker-dot" />
            <span className="tracker-text">SEC {currentSec.number} // {currentSec.id.toUpperCase()}</span>
          </div>
        </div>

        {/* Center Desktop Section Links */}
        <nav className="experience-nav-center" aria-label="Experience Sections">
          {EXPERIENCE_SECTIONS.map((sec, idx) => (
            <button
              key={sec.id}
              type="button"
              className={`experience-nav-tab font-mono ${currentSectionIndex === idx ? 'is-active' : ''}`}
              onClick={() => onNavigateToSection(idx)}
            >
              <span>{sec.number}</span>
              <span className="tab-title">{sec.id}</span>
            </button>
          ))}
        </nav>

        {/* Right CTA Actions */}
        <div className="experience-nav-right">
          <Link to="/" className="experience-nav-classic-link font-mono" title="Switch to Classic Website">
            <Compass size={14} />
            <span>Classic Site</span>
          </Link>

          <button
            type="button"
            className="btn btn-primary experience-nav-cta"
            onClick={onOpenModal}
          >
            <Sparkles size={14} />
            <span>Start a Project</span>
          </button>

          {/* Mobile Drawer Toggle */}
          <button
            type="button"
            className="experience-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="experience-mobile-drawer" role="dialog" aria-modal="true">
          <div className="experience-mobile-drawer-inner">
            <div className="experience-mobile-header">
              <span className="font-mono exp-accent-text">3D SPATIAL NAVIGATION</span>
              <button
                type="button"
                className="close-btn"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="experience-mobile-links">
              {EXPERIENCE_SECTIONS.map((sec, idx) => (
                <button
                  key={sec.id}
                  type="button"
                  className={`experience-mobile-link font-serif ${currentSectionIndex === idx ? 'is-active' : ''}`}
                  onClick={() => {
                    onNavigateToSection(idx);
                    setMobileMenuOpen(false);
                  }}
                >
                  <span className="sec-num font-mono">{sec.number}</span>
                  <span className="sec-name">{sec.headline}</span>
                </button>
              ))}
            </nav>

            <div className="experience-mobile-footer">
              <button
                type="button"
                className="btn btn-primary w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenModal();
                }}
              >
                <Sparkles size={16} />
                <span>Start a Project</span>
              </button>
              <Link
                to="/"
                className="btn btn-secondary w-full"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Compass size={16} />
                <span>Return to Classic Website</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
