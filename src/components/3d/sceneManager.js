import * as THREE from 'three';
import { createCameraRig } from './cameraRig';
import { createComposerPipeline } from './composerPipeline';
import { createVoxelFormations } from './voxelFormations';
import { createCircuitRibbons } from './circuitRibbons';
import { createPortalMonoliths } from './portalMonoliths';
import { createEnergyGrid } from './energyGrid';
import { createParticleNebula } from './particleNebula';

function getAdaptiveFov(aspect) {
  if (aspect < 0.6) {
    return 64; // Portrait mobile (e.g. 390x844 aspect ~0.46) keeps wide 3D scenes in view
  } else if (aspect < 0.8) {
    return 58; // Portrait tablet / large phone
  } else if (aspect < 1.0) {
    return 52;
  }
  return 48; // Cinematic desktop FOV
}

export function createSceneManager(container, onReady) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  const aspect = width / height;

  // 1. Scene & Atmospheric Fog - Deep Crimson & Ember Cinematic Environment
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060204);
  scene.fog = new THREE.FogExp2(0x0A0306, 0.016);

  // 2. Camera Setup (Responsive FOV: 48 desktop, 64 mobile portrait)
  const camera = new THREE.PerspectiveCamera(getAdaptiveFov(aspect), aspect, 0.1, 350);

  // 3. High-Fidelity WebGL Renderer with Hardware Antialiasing
  const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
  const renderer = new THREE.WebGLRenderer({
    powerPreference: 'high-performance',
    antialias: true,
    stencil: false,
    depth: true,
    alpha: false
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // Append canvas to container
  const canvas = renderer.domElement;
  canvas.className = 'experience-webgl-canvas';
  container.appendChild(canvas);

  // 4. Lighting Rig - High-Drama Crimson & Ember Illumination
  // Ambient fill with subtle dark burgundy undertone
  const ambientLight = new THREE.AmbientLight(0x180509, 1.2);
  scene.add(ambientLight);

  // Fiery orange directional key sun from top-right
  const keyLight = new THREE.DirectionalLight(0xFF6D00, 3.2);
  keyLight.position.set(25, 42, 22);
  scene.add(keyLight);

  // Rich crimson directional fill light from opposing angle
  const fillLight = new THREE.DirectionalLight(0xA8071A, 1.6);
  fillLight.position.set(-28, -12, -32);
  scene.add(fillLight);

  // Dynamic camera headlight: intense fiery ember point light
  const cameraPointLight = new THREE.PointLight(0xFF3D00, 3.6, 55, 1.3);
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
      const newAspect = newWidth / newHeight;
      camera.aspect = newAspect;
      camera.fov = getAdaptiveFov(newAspect);
      camera.updateProjectionMatrix();
      const currentDpr = Math.min(window.devicePixelRatio || 1, 2.0);
      renderer.setSize(newWidth, newHeight);
      renderer.setPixelRatio(currentDpr);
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
