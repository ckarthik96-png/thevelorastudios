import * as THREE from 'three';
import { createCameraRig } from './cameraRig';
import { createComposerPipeline } from './composerPipeline';
import { createVoxelFormations } from './voxelFormations';
import { createCircuitRibbons } from './circuitRibbons';
import { createPortalMonoliths } from './portalMonoliths';
import { createEnergyGrid } from './energyGrid';
import { createParticleNebula } from './particleNebula';

export function createSceneManager(container, onReady) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  // 1. Scene & Atmospheric Fog - OpenJarvis Architectural Daylight
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xF3F6FB);
  scene.fog = new THREE.FogExp2(0xF3F6FB, 0.013);

  // 2. Camera Setup (FOV 48 for cinematic wide perspective)
  const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 350);

  // 3. WebGL Renderer
  const renderer = new THREE.WebGLRenderer({
    powerPreference: 'high-performance',
    antialias: false,
    stencil: false,
    depth: true
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // Append canvas to container
  const canvas = renderer.domElement;
  canvas.className = 'experience-webgl-canvas';
  container.appendChild(canvas);

  // 4. Lighting Rig - OpenJarvis Architectural Illumination
  // Bright clean ambient daylight
  const ambientLight = new THREE.AmbientLight(0xE8EEF7, 1.8);
  scene.add(ambientLight);

  // Pure white directional key sun light
  const keyLight = new THREE.DirectionalLight(0xFFFFFF, 2.2);
  keyLight.position.set(25, 45, 25);
  scene.add(keyLight);

  // Holographic steel-blue directional fill light
  const fillLight = new THREE.DirectionalLight(0x345C7A, 1.1);
  fillLight.position.set(-25, -10, -30);
  scene.add(fillLight);

  // Camera-following dynamic OpenJarvis blue headlight
  const cameraPointLight = new THREE.PointLight(0x315F9D, 1.8, 55, 1.2);
  scene.add(cameraPointLight);

  // 5. Procedural Geometry Modules
  const voxels = createVoxelFormations();
  scene.add(voxels.group);

  const ribbons = createCircuitRibbons();
  scene.add(ribbons.group);

  const monoliths = createPortalMonoliths();
  scene.add(monoliths.group);

  const grid = createEnergyGrid();
  scene.add(grid.group);

  const nebula = createParticleNebula();
  scene.add(nebula.group);

  // 6. Camera Rig & Post-Processing Pipeline
  const cameraRig = createCameraRig(camera);
  const composerPipeline = createComposerPipeline(renderer, scene, camera, width, height);

  // Performance & Animation Loop state
  let animationFrameId = null;
  let isDisposed = false;
  const startTime = performance.now();
  let lastTime = startTime;
  let scrollProgress = 0;
  let mouseParallax = { x: 0, y: 0 };
  let prefersReducedMotion = false;

  // Check system prefers-reduced-motion
  if (typeof window !== 'undefined' && window.matchMedia) {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    prefersReducedMotion = motionQuery.matches;
    motionQuery.addEventListener('change', (e) => {
      prefersReducedMotion = e.matches;
    });
  }

  // Pre-warm WebGL shader compilation
  renderer.compile(scene, camera);
  if (onReady) onReady();

  // Animation Loop
  function tick() {
    if (isDisposed) return;

    const now = performance.now();
    const delta = Math.min((now - lastTime) / 1000, 0.1);
    const elapsed = (now - startTime) / 1000;
    lastTime = now;

    // Update Camera Spline & Point Light
    cameraRig.update(scrollProgress, mouseParallax, delta, prefersReducedMotion);
    cameraPointLight.position.copy(camera.position);

    // Update Procedural Geometry
    voxels.update(elapsed, prefersReducedMotion);
    ribbons.update(elapsed);
    monoliths.update(elapsed, prefersReducedMotion);
    grid.update(elapsed);
    nebula.update(elapsed, prefersReducedMotion);

    // Update Post-processing & Render
    composerPipeline.update(elapsed);
    composerPipeline.render();

    animationFrameId = requestAnimationFrame(tick);
  }

  // Start Loop
  animationFrameId = requestAnimationFrame(tick);

  return {
    setScrollProgress(progress) {
      scrollProgress = progress;
    },

    setMouseParallax(x, y) {
      mouseParallax.x = x;
      mouseParallax.y = y;
    },

    resize(newWidth, newHeight) {
      if (isDisposed) return;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      composerPipeline.setSize(newWidth, newHeight);
    },

    dispose() {
      isDisposed = true;
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }

      // Dispose procedural builders
      voxels.dispose();
      ribbons.dispose();
      monoliths.dispose();
      grid.dispose();
      nebula.dispose();
      cameraRig.dispose();
      composerPipeline.dispose();

      // Clean lights
      scene.remove(ambientLight);
      ambientLight.dispose();
      scene.remove(keyLight);
      keyLight.dispose();
      scene.remove(fillLight);
      fillLight.dispose();
      scene.remove(cameraPointLight);
      cameraPointLight.dispose();

      // Recursive scene disposal
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach(m => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      scene.clear();

      // Dispose WebGLRenderer and remove canvas
      renderer.dispose();
      renderer.forceContextLoss();
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    }
  };
}
