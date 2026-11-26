import * as THREE from 'three';

const GridShader = {
  uniforms: {
    uTime: { value: 0 },
    uGridScale: { value: 2.4 },
    uLineWidth: { value: 0.04 },
    uColorGrid: { value: new THREE.Color(0xD50000) },
    uColorPulse: { value: new THREE.Color(0xFF6D00) },
    uColorBg: { value: new THREE.Color(0x060204) },
    uFadeDistance: { value: 95.0 }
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
      // Crisp world space coordinate grid lines
      vec2 coord = vWorldPosition.xz / uGridScale;
      vec2 grid = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
      float line = min(grid.x, grid.y);
      float gridVal = 1.0 - min(line, 1.0);

      // Moving wave pulses traveling forward
      float pulseWave = sin(vWorldPosition.z * 0.12 + uTime * 2.0) * 0.5 + 0.5;
      pulseWave = pow(pulseWave, 4.0);

      // Smooth depth falloff
      float dist = length(vWorldPosition.xz - vec2(0.0, -20.0));
      float alpha = clamp(1.0 - (dist / uFadeDistance), 0.0, 1.0);
      alpha = pow(alpha, 1.5);

      vec3 finalColor = mix(uColorBg, uColorGrid, gridVal * 0.7);
      finalColor = mix(finalColor, uColorPulse, pulseWave * 0.75);
      finalColor += uColorPulse * (gridVal * pulseWave * 1.8);

      gl_FragColor = vec4(finalColor, alpha * (gridVal * 0.95 + pulseWave * 0.4));
    }
  `
};

export function createEnergyGrid() {
  const group = new THREE.Group();
  group.name = 'energy-grid-group';

  const geometries = [];
  const materials = [];

  // 1. Glossy Obsidian Floor Surface (y = -4.02) to reflect lights, rings & monoliths
  const floorGeo = new THREE.PlaneGeometry(160, 260, 1, 1);
  floorGeo.rotateX(-Math.PI / 2);
  geometries.push(floorGeo);

  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x050204,
    roughness: 0.16,
    metalness: 0.92,
    envMapIntensity: 1.0
  });
  materials.push(floorMat);

  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.position.set(0, -4.02, -25);
  group.add(floorMesh);

  // 2. High-precision glowing grid plane (y = -3.99)
  const gridGeo = new THREE.PlaneGeometry(160, 260, 1, 1);
  gridGeo.rotateX(-Math.PI / 2);
  geometries.push(gridGeo);

  const gridMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uGridScale: { value: 2.4 },
      uLineWidth: { value: 0.04 },
      uColorGrid: { value: new THREE.Color(0xD50000) },
      uColorPulse: { value: new THREE.Color(0xFF6D00) },
      uColorBg: { value: new THREE.Color(0x060204) },
      uFadeDistance: { value: 95.0 }
    },
    vertexShader: GridShader.vertexShader,
    fragmentShader: GridShader.fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  materials.push(gridMat);

  const gridMesh = new THREE.Mesh(gridGeo, gridMat);
  gridMesh.position.set(0, -3.99, -25);
  group.add(gridMesh);

  // 3. Glowing Floor Runway Node Beacons matching the reference render
  // Golden/amber glowing dots resting at regular grid intersections along the corridor
  const beaconGeo = new THREE.SphereGeometry(0.12, 12, 12);
  geometries.push(beaconGeo);

  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0xFFA726
  });
  materials.push(beaconMat);

  const beaconGroup = new THREE.Group();
  const beaconX = [-9.6, -4.8, 0, 4.8, 9.6];
  const beaconZ = [-32, -40, -48, -56, -64, -72, -80, -88];

  beaconX.forEach(x => {
    beaconZ.forEach(z => {
      // Scatter gracefully along corridor
      if (Math.abs(x) < 0.1 && z < -50) return; // leave center lane open
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.set(x, -3.94, z);
      beaconGroup.add(beacon);
    });
  });
  group.add(beaconGroup);

  return {
    group,

    update(elapsed) {
      gridMat.uniforms.uTime.value = elapsed;
      // Gentle breathing pulse on beacons
      const beaconScale = 1.0 + Math.sin(elapsed * 2.5) * 0.15;
      beaconGroup.scale.set(beaconScale, beaconScale, beaconScale);
    },

    dispose() {
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      group.clear();
    }
  };
}
