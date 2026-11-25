import * as THREE from 'three';

const GridShader = {
  uniforms: {
    uTime: { value: 0 },
    uGridScale: { value: 2.2 },
    uLineWidth: { value: 0.05 },
    uColorGrid: { value: new THREE.Color(0xC62828) },
    uColorPulse: { value: new THREE.Color(0xFF6D00) },
    uColorBg: { value: new THREE.Color(0x060204) },
    uFadeDistance: { value: 85.0 }
  },
  vertexShader: `
    varying vec3 vWorldPosition;
    varying vec2 vUv;

    void main() {
      vUv = uv;
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      vWorldPosition = worldPos.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uGridScale;
    uniform float uLineWidth;
    uniform vec3 uColorGrid;
    uniform vec3 uColorPulse;
    uniform vec3 uColorBg;
    uniform float uFadeDistance;

    varying vec3 vWorldPosition;
    varying vec2 vUv;

    void main() {
      // World space coordinate grid
      vec2 coord = vWorldPosition.xz / uGridScale;
      vec2 grid = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
      float line = min(grid.x, grid.y);
      float gridVal = 1.0 - min(line, 1.0);

      // Moving wave pulses traveling forward
      float pulseWave = sin(vWorldPosition.z * 0.15 + uTime * 2.2) * 0.5 + 0.5;
      pulseWave = pow(pulseWave, 4.0);

      // Exponential depth falloff from camera focus
      float dist = length(vWorldPosition.xz - vec2(0.0, -10.0));
      float alpha = clamp(1.0 - (dist / uFadeDistance), 0.0, 1.0);
      alpha = pow(alpha, 1.8);

      vec3 finalColor = mix(uColorBg, uColorGrid, gridVal * 0.75);
      finalColor = mix(finalColor, uColorPulse, pulseWave * 0.85);
      finalColor += uColorPulse * (gridVal * pulseWave * 1.6);

      gl_FragColor = vec4(finalColor, alpha * (gridVal * 0.9 + pulseWave * 0.45));
    }
  `
};

export function createEnergyGrid() {
  const group = new THREE.Group();
  group.name = 'energy-grid-group';

  // Floor plane at y = -4
  const geometry = new THREE.PlaneGeometry(160, 240, 1, 1);
  geometry.rotateX(-Math.PI / 2);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uGridScale: { value: 2.2 },
      uLineWidth: { value: 0.05 },
      uColorGrid: { value: new THREE.Color(0xC62828) },
      uColorPulse: { value: new THREE.Color(0xFF6D00) },
      uColorBg: { value: new THREE.Color(0x060204) },
      uFadeDistance: { value: 85.0 }
    },
    vertexShader: GridShader.vertexShader,
    fragmentShader: GridShader.fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, -4, -20);
  group.add(mesh);

  return {
    group,

    update(elapsed) {
      material.uniforms.uTime.value = elapsed;
    },

    dispose() {
      geometry.dispose();
      material.dispose();
      group.clear();
    }
  };
}
