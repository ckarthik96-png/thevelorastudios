import * as THREE from 'three';

// Custom GLSL Shader for pulsating energy ribbons along tubes
const RibbonShader = {
  uniforms: {
    uTime: { value: 0 },
    uColorBase: { value: new THREE.Color(0xD9E2EC) },
    uColorGlow: { value: new THREE.Color(0x315F9D) },
    uColorHighlight: { value: new THREE.Color(0x345C7A) },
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
      // Traveling pulse along the tube's length (vUv.x or vUv.y)
      float pulse = fract(vUv.x * uPulseFrequency - uTime * uPulseSpeed);
      float sharpPulse = pow(pulse, 12.0) * 2.2;
      float softGlow = sin(vUv.x * uPulseFrequency * 2.0 - uTime * uPulseSpeed * 0.8) * 0.5 + 0.5;

      // Fresnel rim lighting
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);
      float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);

      // Blend base obsidian with glowing gold pulses
      vec3 color = mix(uColorBase, uColorGlow, sharpPulse + softGlow * 0.35);
      color = mix(color, uColorHighlight, sharpPulse * 0.75);
      color += uColorGlow * (fresnel * 1.4);

      gl_FragColor = vec4(color, 1.0);
    }
  `
};

export function createCircuitRibbons() {
  const group = new THREE.Group();
  group.name = 'circuit-ribbons-group';

  const geometries = [];
  const materials = [];

  // Generate 4 intertwining spline curves for the conduit tubes
  const curves = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(25, -2, 20),
      new THREE.Vector3(18, 6, 8),
      new THREE.Vector3(12, 4, -8),
      new THREE.Vector3(5, 7, -24),
      new THREE.Vector3(-2, 3, -40)
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(28, 4, 18),
      new THREE.Vector3(15, 2, 6),
      new THREE.Vector3(14, 8, -6),
      new THREE.Vector3(3, 4, -22),
      new THREE.Vector3(1, 6, -38)
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(22, 10, 22),
      new THREE.Vector3(12, 7, 4),
      new THREE.Vector3(10, 2, -10),
      new THREE.Vector3(-4, 5, -26),
      new THREE.Vector3(-6, 2, -42)
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(20, -1, 15),
      new THREE.Vector3(16, 5, -2),
      new THREE.Vector3(8, 6, -14),
      new THREE.Vector3(0, 3, -30),
      new THREE.Vector3(-8, 5, -45)
    ])
  ];

  curves.forEach((curve, index) => {
    // Generate smooth tube geometry
    const tubeGeo = new THREE.TubeGeometry(curve, 160, 0.22 + (index % 2) * 0.1, 12, false);
    geometries.push(tubeGeo);

    // Create shader material clone with slightly distinct pulse speeds
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorBase: { value: new THREE.Color(0x0a0406) },
        uColorGlow: { value: new THREE.Color(index % 2 === 0 ? 0xFF163D : 0xFF5722) },
        uColorHighlight: { value: new THREE.Color(0xFFAB91) },
        uPulseSpeed: { value: 1.8 + index * 0.4 },
        uPulseFrequency: { value: 6.0 + index * 2.0 }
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
