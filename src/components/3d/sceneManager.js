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

/**
 * Generates a procedural high-dynamic studio reflection environment
 * mimicking Quai Network's rich obsidian specular sheen without external asset latency.
 */
function createProceduralStudioEnvironment(renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // 1. Deep obsidian base
  ctx.fillStyle = '#060204';
  ctx.fillRect(0, 0, 512, 256);

  // 2. Studio horizon gradient band with burgundy undertones
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#0D0306');
  grad.addColorStop(0.35, '#1A0409');
  grad.addColorStop(0.5, '#350610');
  grad.addColorStop(0.65, '#1A0409');
  grad.addColorStop(1, '#060204');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // 3. Studio Softbox 1: Fiery Amber Key Light (Top Right quadrant)
  const radKey = ctx.createRadialGradient(380, 75, 0, 380, 75, 120);
  radKey.addColorStop(0, 'rgba(255, 109, 0, 0.85)');
  radKey.addColorStop(0.35, 'rgba(255, 87, 34, 0.45)');
  radKey.addColorStop(0.7, 'rgba(229, 9, 38, 0.15)');
  radKey.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radKey;
  ctx.fillRect(240, 0, 272, 180);

  // 4. Studio Softbox 2: Radiant Crimson Rim Light (Left Horizon)
  const radRim = ctx.createRadialGradient(110, 130, 0, 110, 130, 95);
  radRim.addColorStop(0, 'rgba(255, 23, 68, 0.75)');
  radRim.addColorStop(0.4, 'rgba(183, 28, 28, 0.35)');
  radRim.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radRim;
  ctx.fillRect(0, 40, 220, 180);

  // 5. Overhead Soft Strip (Center ceiling)
  const radTop = ctx.createLinearGradient(200, 0, 312, 0);
  radTop.addColorStop(0, 'rgba(0, 0, 0, 0)');
  radTop.addColorStop(0.5, 'rgba(255, 167, 38, 0.6)');
  radTop.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radTop;
  ctx.fillRect(180, 0, 150, 40);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const envRenderTarget = pmremGenerator.fromEquirectangular(texture);

  texture.dispose();
  pmremGenerator.dispose();

  return envRenderTarget;
}

export function createSceneManager(container, onReady) {
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;
  const aspect = width / height;

  // 1. Scene & Atmospheric Fog - Deep Crimson & Ember Cinematic Environment
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060204);
  scene.fog = new THREE.FogExp2(0x090306, 0.015);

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
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // 4. Procedural Studio Environment for specular sheen & metallic realism
  const envRenderTarget = createProceduralStudioEnvironment(renderer);
  scene.environment = envRenderTarget.texture;

  // Append canvas to container
  const canvas = renderer.domElement;
  canvas.className = 'experience-webgl-canvas';
  container.appendChild(canvas);

  // 5. Lighting Rig - High-Drama Crimson & Ember Illumination
  // Ambient fill with subtle dark burgundy undertone
  const ambientLight = new THREE.AmbientLight(0x180509, 1.4);
  scene.add(ambientLight);

  // Fiery orange directional key sun from top-right
  const keyLight = new THREE.DirectionalLight(0xFF6D00, 3.6);
  keyLight.position.set(25, 42, 22);
  scene.add(keyLight);

  // Rich crimson directional fill light from opposing angle
  const fillLight = new THREE.DirectionalLight(0xA8071A, 2.0);
  fillLight.position.set(-28, -12, -32);
  scene.add(fillLight);

  // Warm ground bounce light
  const bounceLight = new THREE.DirectionalLight(0x7F1D1D, 1.2);
  bounceLight.position.set(0, -18, 0);
  scene.add(bounceLight);

  // Dynamic camera headlight: intense fiery ember point light
  const cameraPointLight = new THREE.PointLight(0xFF3D00, 4.0, 58, 1.2);
  scene.add(cameraPointLight);

  // 6. Procedural Geometry Modules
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

  // 7. Camera Rig & Post-Processing Pipeline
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
    nebula.update(elapsed, prefersReducedMotion, scrollProgress);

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

      // Dispose environment
      if (envRenderTarget) {
        envRenderTarget.dispose();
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
      scene.remove(bounceLight);
      bounceLight.dispose();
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
