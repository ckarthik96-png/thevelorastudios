import React, { useState, useEffect } from 'react';
import { X, CheckCircle, Sparkles } from 'lucide-react';
import { STUDIO_CONFIG } from '../../data/studioData';

export default function ActionModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    projectType: 'Commercial / Brand Film',
    timeline: 'Immediate (1-3 weeks)',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="action-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="action-modal-card">
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>

        {!submitted ? (
          <>
            <div className="modal-header">
              <span className="editorial-label">STUDIO RESERVATION // 2026</span>
              <h2 id="modal-title" className="modal-title font-serif">
                Initiate Production Brief
              </h2>
              <p className="modal-subtitle">
                Connect with our directorial team and AI creative engineers. Direct WhatsApp: <code>{STUDIO_CONFIG.displayPhone}</code>
              </p>
            </div>

            <form className="modal-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="modal-name">Your Name / Organization *</label>
                <input
                  id="modal-name"
                  type="text"
                  required
                  placeholder="e.g. Elena Vance / Apex Robotics"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="modal-email">Business Email *</label>
                <input
                  id="modal-email"
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="modal-type">Production Discipline</label>
                  <select
                    id="modal-type"
                    value={formData.projectType}
                    onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                  >
                    <option value="Commercial / Brand Film">Commercial / Brand Film</option>
                    <option value="3D CGI & Motion Graphics">3D CGI &amp; Motion Graphics</option>
                    <option value="AI-Powered Video Campaign">AI-Powered Video Campaign</option>
                    <option value="Product Launch Video">Product Launch Video</option>
                    <option value="Retainer Content Package">Retainer Content Package</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="modal-timeline">Target Timeline</label>
                  <select
                    id="modal-timeline"
                    value={formData.timeline}
                    onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                  >
                    <option value="Immediate (1-3 weeks)">Immediate (1-3 weeks)</option>
                    <option value="Quarter 1 (1-2 months)">Quarter 1 (1-2 months)</option>
                    <option value="Future Campaign Strategy">Future Campaign Strategy</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="modal-notes">Project Notes or References</label>
                <textarea
                  id="modal-notes"
                  rows={3}
                  placeholder="Describe your vision, target platform, or reference aesthetics..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary w-full modal-submit-btn">
                <Sparkles size={16} />
                <span>Submit Transmission to Studio Desk</span>
              </button>
            </form>
          </>
        ) : (
          <div className="modal-success-state text-center">
            <CheckCircle size={48} className="modal-success-icon" />
            <h2 className="modal-title font-serif">Transmission Received</h2>
            <p className="modal-subtitle">
              Thank you, <strong>{formData.name}</strong>. Our executive producer will review your brief and respond within 24 hours.
            </p>
            <div className="modal-direct-actions">
              <a
                href={STUDIO_CONFIG.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Instant WhatsApp Chat (+91 74834 04094)
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Return to 3D Dimension
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
