import React, { useState, useCallback } from 'react';
import SEO from '../components/SEO';
import ThreeScene from '../components/3d/ThreeScene';
import Preloader from '../components/ui/Preloader';
import ExperienceNav from '../components/ui/ExperienceNav';
import ScrollHUD from '../components/ui/ScrollHUD';
import SectionOverlays from '../components/ui/SectionOverlays';
import ActionModal from '../components/ui/ActionModal';
import { EXPERIENCE_SECTIONS } from '../data/experienceData';
import '../styles/experience.css';

export default function HomePage3D() {
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Callbacks from ThreeScene
  const handleSceneReady = useCallback(() => {
    setIsSceneReady(true);
  }, []);

  const handleScrollProgress = useCallback((progress) => {
    setScrollProgress(progress);
  }, []);

  const handleSectionChange = useCallback((index) => {
    setCurrentSectionIndex(index);
  }, []);

  // Programmatic scroll to section
  const handleNavigateToSection = useCallback((index) => {
    setCurrentSectionIndex(index);
    const targetProgress = index / (EXPERIENCE_SECTIONS.length - 1);
    setScrollProgress(targetProgress);

    if (typeof window !== 'undefined' && window.__sceneManager) {
      window.__sceneManager.setScrollProgress(targetProgress);
    }

    const track = document.getElementById('experience-scroll-track');
    if (track) {
      const trackHeight = track.scrollHeight - window.innerHeight;
      const targetScrollY = targetProgress * trackHeight;
      if (typeof window !== 'undefined' && window.__lenis) {
        window.__lenis.scrollTo(targetScrollY, { immediate: false, duration: 1.2 });
      } else {
        window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
      }
    }
  }, []);

  return (
    <div className="experience-page-shell">
      <SEO
        customTitle="The Velora Studios | Interactive 3D Spatial Experience"
        customDescription="Step into The Velora Studios' scroll-driven interactive 3D dimension. Explore our cinematic storytelling, procedural VFX, and AI video pipelines."
      />

      {/* Preloader Counter (0% -> 100%) */}
      <Preloader isSceneReady={isSceneReady} />

      {/* Fixed 3D WebGL Canvas Layer */}
      <ThreeScene
        onSceneReady={handleSceneReady}
        onScrollProgress={handleScrollProgress}
        onSectionChange={handleSectionChange}
      />

      {/* Top Glassmorphism Navigation */}
      <ExperienceNav
        currentSectionIndex={currentSectionIndex}
        onNavigateToSection={handleNavigateToSection}
        onOpenModal={() => setIsModalOpen(true)}
      />

      {/* Synchronized HTML Overlay Text & Cards */}
      <SectionOverlays
        currentSectionIndex={currentSectionIndex}
        onOpenModal={() => setIsModalOpen(true)}
        onNavigateToSection={handleNavigateToSection}
      />

      {/* HUD: Indicators, Pips & Progress */}
      <ScrollHUD
        currentSectionIndex={currentSectionIndex}
        scrollProgress={scrollProgress}
        onNavigateToSection={handleNavigateToSection}
      />

      {/* Action / Booking Modal */}
      <ActionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      {/* Invisible Virtual Scroll Track for GSAP & Lenis (5 sections = 500vh) */}
      <div id="experience-scroll-track" className="experience-scroll-track" />
    </div>
  );
}
