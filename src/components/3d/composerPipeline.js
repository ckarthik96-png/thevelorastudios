import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

// Ultra-fine micro-grain & cinematic vignette shader
// Kept at micro-subtle level (0.005) so dark obsidian surfaces stay glossy, sharp and noise-free
const CinematicPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uGrainIntensity: { value: 0.005 },
    uVignetteDarkness: { value: 1.05 },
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

      // Micro-subtle film grain to avoid color banding without obscuring sharp geometry
      float noise = (random(vUv + fract(uTime * 0.08)) - 0.5) * uGrainIntensity;
      baseColor.rgb += noise;

      // Soft cinematic circular vignette
      vec2 centerCoord = (vUv - 0.5) * vec2(uVignetteOffset, 1.0);
      float dist = length(centerCoord);
      float vignette = smoothstep(0.85, 0.25, dist * (uVignetteDarkness * 0.85));
      baseColor.rgb *= vignette;

      gl_FragColor = baseColor;
    }
  `
};

export function createComposerPipeline(renderer, scene, camera, width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.0);

  // High-Fidelity WebGL2 Multisampling Render Target (4x MSAA for razor-sharp 3D geometry edges)
  const renderTarget = new THREE.WebGLRenderTarget(
    Math.round(width * dpr),
    Math.round(height * dpr),
    {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      samples: 4
    }
  );

  // Setup primary composer with high-res target and explicit pixel ratio
  const composer = new EffectComposer(renderer, renderTarget);
  composer.setPixelRatio(dpr);
  composer.setSize(width, height);

  // 1. Base Render Pass
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  // 2. High-Precision Unreal Bloom Pass (calibrated threshold so only bright neon strips glow while dark geometry stays crisp)
  const bloomResolution = new THREE.Vector2(Math.round(width * dpr), Math.round(height * dpr));
  const bloomPass = new UnrealBloomPass(
    bloomResolution,
    0.46,  // strength - restrained glow preserving sharp geometric edges
    0.26,  // radius
    0.82   // threshold (prevents wash-out; only emissive conduits & portal rings glow)
  );
  composer.addPass(bloomPass);

  // 3. Sub-pixel FXAA Antialiasing Pass for smooth edges across all display resolutions
  const fxaaPass = new ShaderPass(FXAAShader);
  fxaaPass.material.uniforms['resolution'].value.set(1 / (width * dpr), 1 / (height * dpr));
  composer.addPass(fxaaPass);

  // 4. Custom Cinematic Micro-Grain & Vignette Pass
  const cinematicPass = new ShaderPass(CinematicPostShader);
  composer.addPass(cinematicPass);

  // 5. Output Pass with ACESFilmic tonemapping conversion
  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  return {
    composer,
    bloomPass,
    fxaaPass,
    cinematicPass,

    setSize(newWidth, newHeight) {
      const currentDpr = Math.min(window.devicePixelRatio || 1, 2.0);
      composer.setPixelRatio(currentDpr);
      composer.setSize(newWidth, newHeight);
      bloomPass.resolution.set(Math.round(newWidth * currentDpr), Math.round(newHeight * currentDpr));
      fxaaPass.material.uniforms['resolution'].value.set(
        1 / (newWidth * currentDpr),
        1 / (newHeight * currentDpr)
      );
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
      renderTarget.dispose();
    }
  };
}
