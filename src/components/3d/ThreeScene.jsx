import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createSceneManager } from './sceneManager';

gsap.registerPlugin(ScrollTrigger);

export default function ThreeScene({ onSceneReady, onScrollProgress, onSectionChange }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let sceneManager = null;
    let lenis = null;
    let lenisTicker = null;

    // 1. Initialize Lenis Smooth Scroll
    lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
      infinite: false
    });

    // Synchronize Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    lenisTicker = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(lenisTicker);
    gsap.ticker.lagSmoothing(0);

    // 2. Initialize Three.js Scene Manager
    sceneManager = createSceneManager(container, () => {
      if (onSceneReady) onSceneReady();
    });

    // Expose references globally for smooth coordination
    window.__lenis = lenis;
    window.__sceneManager = sceneManager;

    // Refresh Lenis & ScrollTrigger measurements after layout
    requestAnimationFrame(() => {
      lenis.resize();
      ScrollTrigger.refresh();
    });

    // Listen to native window scroll as fallback
    const handleNativeScroll = () => {
      ScrollTrigger.update();
    };
    window.addEventListener('scroll', handleNativeScroll, { passive: true });

    // 3. GSAP Context & ScrollTrigger Synchronization
    const ctx = gsap.context(() => {
      // Pin and track the full scroll container height
      ScrollTrigger.create({
        trigger: '#experience-scroll-track',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        onUpdate: (self) => {
          const progress = self.progress;
          sceneManager.setScrollProgress(progress);
          if (onScrollProgress) onScrollProgress(progress);

          // Calculate current section index (0 to 4)
          const sectionIndex = Math.min(4, Math.floor(progress * 5));
          if (onSectionChange) onSectionChange(sectionIndex);
        }
      });
    });

    // 4. Mouse / Pointer Parallax tracking
    const handlePointerMove = (e) => {
      const normalizedX = (e.clientX / window.innerWidth) * 2 - 1;
      const normalizedY = -(e.clientY / window.innerHeight) * 2 + 1;
      sceneManager.setMouseParallax(normalizedX * 0.45, normalizedY * 0.45);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // 5. Window Resize Handler
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      sceneManager.resize(w, h);
      lenis.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize, { passive: true });

    // Clean up on unmount (bulletproof React 19 StrictMode cleanup)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleNativeScroll);

      if (ctx) ctx.revert();

      if (lenisTicker) {
        gsap.ticker.remove(lenisTicker);
      }
      if (lenis) {
        lenis.destroy();
      }
      if (sceneManager) {
        sceneManager.dispose();
        sceneManager = null;
      }

      delete window.__lenis;
      delete window.__sceneManager;
    };
  }, [onSceneReady, onScrollProgress, onSectionChange]);

  return (
    <div
      ref={containerRef}
      id="three-canvas-container"
      className="three-canvas-container"
      aria-hidden="true"
    />
  );
}
