import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// Custom GLSL Shader for animated cinematic film grain & subtle vignette
const CinematicPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrainIntensity: { value: 0.035 },
    uVignetteDarkness: { value: 1.15 },
    uVignetteOffset: { value: 0.95 }
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uGrainIntensity;
    uniform float uVignetteDarkness;
    uniform float uVignetteOffset;
    varying vec2 vUv;

    // Fast pseudo-random generator
    float random(vec2 p) {
      vec2 k1 = vec2(
        23.14069263277926, // e^pi (Gelfond's constant)
        2.665144142690225  // 2^sqrt(2) (Gelfond–Schneider constant)
      );
      return fract(cos(dot(p, k1)) * 12345.6789);
    }

    void main() {
      vec4 baseColor = texture2D(tDiffuse, vUv);

      // Subtle animated film grain
      float noise = (random(vUv + fract(uTime * 0.12)) - 0.5) * uGrainIntensity;
      baseColor.rgb += noise;

      // Soft cinematic circular vignette
      vec2 centerCoord = (vUv - 0.5) * vec2(uVignetteOffset, 1.0);
      float dist = length(centerCoord);
      float vignette = smoothstep(0.85, 0.25, dist * (uVignetteDarkness * 0.9));
      baseColor.rgb *= vignette;

      gl_FragColor = baseColor;
    }
  `
};

export function createComposerPipeline(renderer, scene, camera, width, height) {
  // Setup primary composer
  const composer = new EffectComposer(renderer);

  // 1. Base Render Pass
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  // 2. Selective Unreal Bloom Pass (calibrated for Crimson & Ember emissives with reduced bloom for clear geometry)
  const bloomResolution = new THREE.Vector2(width, height);
  const bloomPass = new UnrealBloomPass(
    bloomResolution,
    0.65,  // strength - reduced bloom for clearer 3D geometry
    0.35,  // radius
    0.72   // threshold (preserves crisp geometry while conduits & portal glow)
  );
  composer.addPass(bloomPass);

  // 3. Custom Cinematic Grain & Vignette Pass
  const cinematicPass = new ShaderPass(CinematicPostShader);
  composer.addPass(cinematicPass);

  // 4. Output Pass with ACESFilmic tonemapping conversion
  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  return {
    composer,
    bloomPass,
    cinematicPass,

    setSize(newWidth, newHeight) {
      composer.setSize(newWidth, newHeight);
      bloomPass.resolution.set(newWidth, newHeight);
    },

    update(elapsed) {
      cinematicPass.uniforms.uTime.value = elapsed;
    },

    render() {
      composer.render();
    },

    dispose() {
      // Dispose passes and targets cleanly
      composer.passes.forEach(pass => {
        if (pass.dispose) pass.dispose();
      });
      if (composer.renderTarget1) composer.renderTarget1.dispose();
      if (composer.renderTarget2) composer.renderTarget2.dispose();
    }
  };
}
