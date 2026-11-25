import * as THREE from 'three';

const ParticleShader = {
  uniforms: {
    uTime: { value: 0 },
    uColor1: { value: new THREE.Color(0xD4AF37) }, // Gold
    uColor2: { value: new THREE.Color(0xFFF3C4) }, // Bright amber highlight
    uColor3: { value: new THREE.Color(0x38BDF8) }  // Subtle cybernetic cyan spark
  },
  vertexShader: `
    uniform float uTime;
    attribute float aScale;
    attribute float aSpeed;
    attribute float aPhase;
    attribute vec3 aVelocity;
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      vec3 pos = position;

      // GPU procedural float oscillation
      pos.x += sin(uTime * aSpeed + aPhase) * 1.5;
      pos.y += cos(uTime * (aSpeed * 0.8) + aPhase) * 1.2;
      pos.z += sin(uTime * (aSpeed * 0.5) + aPhase) * 1.8;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      // Size attenuation based on distance to camera
      gl_PointSize = aScale * (180.0 / -mvPosition.z);

      // Color variation based on phase
      float cMix = sin(aPhase + uTime * 0.2) * 0.5 + 0.5;
      vColor = mix(vec3(0.83, 0.69, 0.22), vec3(1.0, 0.95, 0.77), cMix);

      // Distance fade
      vAlpha = smoothstep(120.0, 20.0, -mvPosition.z) * smoothstep(2.0, 10.0, -mvPosition.z);
    }
  `,
  fragmentShader: `
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      // Soft circular particle point
      vec2 coord = gl_PointCoord - vec2(0.5);
      float dist = length(coord);
      if (dist > 0.5) discard;

      // Radiant radial core
      float intensity = pow(1.0 - (dist * 2.0), 2.0);
      gl_FragColor = vec4(vColor, intensity * vAlpha * 0.85);
    }
  `
};

export function createParticleNebula() {
  const group = new THREE.Group();
  group.name = 'particle-nebula-group';

  const particleCount = 1200;
  const geometry = new THREE.BufferGeometry();

  const positions = new Float32Array(particleCount * 3);
  const scales = new Float32Array(particleCount);
  const speeds = new Float32Array(particleCount);
  const phases = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;

    // Distribute along the flight path volume (x: -30 to 30, y: -5 to 30, z: -85 to 55)
    positions[i3] = (Math.random() - 0.5) * 65;
    positions[i3 + 1] = -2 + Math.random() * 32;
    positions[i3 + 2] = -85 + Math.random() * 145;

    scales[i3 / 3] = 0.8 + Math.random() * 2.2;
    speeds[i3 / 3] = 0.4 + Math.random() * 0.8;
    phases[i3 / 3] = Math.random() * Math.PI * 2;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor1: { value: new THREE.Color(0xD4AF37) },
      uColor2: { value: new THREE.Color(0xFFF3C4) },
      uColor3: { value: new THREE.Color(0x38BDF8) }
    },
    vertexShader: ParticleShader.vertexShader,
    fragmentShader: ParticleShader.fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geometry, material);
  group.add(points);

  return {
    group,

    update(elapsed, reducedMotion = false) {
      if (reducedMotion) return;
      material.uniforms.uTime.value = elapsed;
    },

    dispose() {
      geometry.dispose();
      material.dispose();
      group.clear();
    }
  };
}
