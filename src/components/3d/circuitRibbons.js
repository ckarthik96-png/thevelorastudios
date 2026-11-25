import * as THREE from 'three';

// Custom GLSL Shader for pulsating energy ribbons and floor conduits
const RibbonShader = {
  uniforms: {
    uTime: { value: 0 },
    uColorBase: { value: new THREE.Color(0x18050A) },
    uColorGlow: { value: new THREE.Color(0xFF5722) },
    uColorHighlight: { value: new THREE.Color(0xFFE082) },
    uPulseSpeed: { value: 2.2 },
    uPulseFrequency: { value: 8.0 }
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform vec3 uColorBase;
    uniform vec3 uColorGlow;
    uniform vec3 uColorHighlight;
    uniform float uTime;
    uniform float uPulseSpeed;
    uniform float uPulseFrequency;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
      // Traveling pulse along the tube length
      float pulse = fract(vUv.x * uPulseFrequency - uTime * uPulseSpeed);
      float sharpPulse = pow(pulse, 12.0) * 2.0;
      float softGlow = sin(vUv.x * uPulseFrequency * 2.0 - uTime * uPulseSpeed * 0.8) * 0.5 + 0.5;

      // Fresnel rim lighting
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);
      float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);

      // Blend base obsidian with glowing crimson and ember pulses
      vec3 color = mix(uColorBase, uColorGlow, sharpPulse + softGlow * 0.35);
      color = mix(color, uColorHighlight, sharpPulse * 0.8);
      color += uColorGlow * (fresnel * 1.5);

      gl_FragColor = vec4(color, 1.0);
    }
  `
};

export function createCircuitRibbons() {
  const group = new THREE.Group();
  group.name = 'circuit-ribbons-group';

  const geometries = [];
  const materials = [];

  // 1. Aerial spline curves confined strictly to Section 3 (z = 25 to z = -14)
  // Keeps Section 4 and Section 5 camera view completely unobstructed
  const aerialCurves = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(24, -1, 22),
      new THREE.Vector3(18, 6, 8),
      new THREE.Vector3(14, 4, -4),
      new THREE.Vector3(8, 5, -14)
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(26, 4, 18),
      new THREE.Vector3(15, 2, 6),
      new THREE.Vector3(12, 7, -5),
      new THREE.Vector3(6, 3, -16)
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(20, 9, 20),
      new THREE.Vector3(13, 6, 4),
      new THREE.Vector3(10, 2, -7),
      new THREE.Vector3(4, 4, -15)
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(18, -1, 15),
      new THREE.Vector3(15, 5, -1),
      new THREE.Vector3(7, 5, -10),
      new THREE.Vector3(2, 2, -16)
    ])
  ];

  // 2. Floor Laser Traces (flat on the floor y = -3.95, razor thin radius 0.055)
  // Sweeping toward the portal horizon
  const floorCurves = [
    // Bright fiery orange conduit swooping from right foreground to center portal
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(12, -3.95, -34),
      new THREE.Vector3(7, -3.95, -48),
      new THREE.Vector3(3.5, -3.95, -62),
      new THREE.Vector3(1.2, -3.95, -76),
      new THREE.Vector3(0.2, -3.95, -88)
    ]),
    // Rich crimson conduit curving parallel alongside it
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(8, -3.95, -34),
      new THREE.Vector3(4.5, -3.95, -50),
      new THREE.Vector3(1.8, -3.95, -65),
      new THREE.Vector3(0.5, -3.95, -78),
      new THREE.Vector3(0.0, -3.95, -88)
    ]),
    // Secondary fiery orange conduit from left side
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-9, -3.95, -34),
      new THREE.Vector3(-5, -3.95, -50),
      new THREE.Vector3(-2, -3.95, -65),
      new THREE.Vector3(-0.6, -3.95, -78),
      new THREE.Vector3(-0.1, -3.95, -88)
    ])
  ];

  // Aerial meshes
  aerialCurves.forEach((curve, index) => {
    const tubeGeo = new THREE.TubeGeometry(curve, 100, 0.22 + (index % 2) * 0.08, 12, false);
    geometries.push(tubeGeo);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorBase: { value: new THREE.Color(0x18050A) },
        uColorGlow: { value: new THREE.Color(index % 2 === 0 ? 0xFF5722 : 0xFF1744) },
        uColorHighlight: { value: new THREE.Color(0xFFE082) },
        uPulseSpeed: { value: 1.8 + index * 0.3 },
        uPulseFrequency: { value: 6.0 + index * 1.5 }
      },
      vertexShader: RibbonShader.vertexShader,
      fragmentShader: RibbonShader.fragmentShader
    });
    materials.push(mat);

    const mesh = new THREE.Mesh(tubeGeo, mat);
    group.add(mesh);
  });

  // Floor laser meshes (razor thin so they don't block geometry)
  floorCurves.forEach((curve, index) => {
    const tubeGeo = new THREE.TubeGeometry(curve, 100, 0.065, 8, false);
    geometries.push(tubeGeo);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorBase: { value: new THREE.Color(0x20070C) },
        uColorGlow: { value: new THREE.Color(index % 2 === 0 ? 0xFF5722 : 0xFF1744) },
        uColorHighlight: { value: new THREE.Color(0xFFD54F) },
        uPulseSpeed: { value: 2.2 + index * 0.3 },
        uPulseFrequency: { value: 4.5 + index * 1.2 }
      },
      vertexShader: RibbonShader.vertexShader,
      fragmentShader: RibbonShader.fragmentShader
    });
    materials.push(mat);

    const mesh = new THREE.Mesh(tubeGeo, mat);
    group.add(mesh);
  });

  return {
    group,

    update(elapsed) {
      materials.forEach(mat => {
        mat.uniforms.uTime.value = elapsed;
      });
    },

    dispose() {
      geometries.forEach(geo => geo.dispose());
      materials.forEach(mat => mat.dispose());
      group.clear();
    }
  };
}
