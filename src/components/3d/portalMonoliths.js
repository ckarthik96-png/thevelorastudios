import * as THREE from 'three';

/**
 * Creates the cinematic Portal Arches, Monoliths, Center Vanishing Core,
 * Sky Wireframe Crystals, and Glowing Floor Cubes matching the master mockup.
 */
export function createPortalMonoliths() {
  const group = new THREE.Group();
  group.name = 'portal-monoliths-group';

  const geometries = [];
  const materials = [];

  // 1. Materials with calibrated emissives for crisp 3D definition
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x080406,
    roughness: 0.18,
    metalness: 0.94
  });
  materials.push(obsidianMat);

  const emberNeonMat = new THREE.MeshStandardMaterial({
    color: 0xFF5722,
    emissive: 0xFF3D00,
    emissiveIntensity: 1.85,
    roughness: 0.08,
    metalness: 0.92
  });
  materials.push(emberNeonMat);

  const crimsonNeonMat = new THREE.MeshStandardMaterial({
    color: 0xFF1744,
    emissive: 0xFF1744,
    emissiveIntensity: 1.65,
    roughness: 0.10,
    metalness: 0.90
  });
  materials.push(crimsonNeonMat);

  const wireframeOrangeMat = new THREE.MeshBasicMaterial({
    color: 0xFF6D00,
    wireframe: true,
    transparent: true,
    opacity: 0.85
  });
  materials.push(wireframeOrangeMat);

  const wireframeGoldMat = new THREE.MeshBasicMaterial({
    color: 0xFFA726,
    wireframe: true,
    transparent: true,
    opacity: 0.9
  });
  materials.push(wireframeGoldMat);

  const glowingCubeMat = new THREE.MeshStandardMaterial({
    color: 0xE50926,
    emissive: 0xFF5722,
    emissiveIntensity: 2.2,
    roughness: 0.14,
    metalness: 0.85
  });
  materials.push(glowingCubeMat);

  // 2. Receding Tunnel of Concentric Portal Arches (centered at y = 3.6 so they ground into the floor)
  const portalArchesConfig = [
    { z: -44, radius: 10.2, tube: 0.22, emissiveMat: emberNeonMat },
    { z: -54, radius: 8.6, tube: 0.20, emissiveMat: crimsonNeonMat },
    { z: -64, radius: 7.0, tube: 0.18, emissiveMat: emberNeonMat },
    { z: -74, radius: 5.4, tube: 0.15, emissiveMat: crimsonNeonMat },
    { z: -84, radius: 4.0, tube: 0.13, emissiveMat: emberNeonMat }
  ];

  const rotatingRings = [];

  portalArchesConfig.forEach((cfg, idx) => {
    // Outer dark obsidian support ring
    const outerGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube * 1.4, 16, 64);
    geometries.push(outerGeo);
    const outerMesh = new THREE.Mesh(outerGeo, obsidianMat);
    outerMesh.position.set(0, 3.6, cfg.z);
    group.add(outerMesh);

    // Glowing neon ring arching overhead
    const innerGeo = new THREE.TorusGeometry(cfg.radius * 0.96, cfg.tube, 16, 64);
    geometries.push(innerGeo);
    const innerMesh = new THREE.Mesh(innerGeo, cfg.emissiveMat);
    innerMesh.position.set(0, 3.6, cfg.z);
    group.add(innerMesh);

    rotatingRings.push({
      outer: outerMesh,
      inner: innerMesh,
      speed: (idx % 2 === 0 ? 1 : -1) * (0.08 + idx * 0.03)
    });
  });

  // 3. Central Horizon Vanishing Core (at z = -88, y = 3.6)
  const coreGemGeo = new THREE.OctahedronGeometry(1.6, 0);
  geometries.push(coreGemGeo);
  const coreGemMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    emissive: 0xFF5722,
    emissiveIntensity: 3.2,
    roughness: 0.05,
    metalness: 0.98
  });
  materials.push(coreGemMat);
  const coreGem = new THREE.Mesh(coreGemGeo, coreGemMat);
  coreGem.position.set(0, 3.6, -88);
  group.add(coreGem);

  // Wireframe cage surrounding the vanishing core
  const coreCageGeo = new THREE.IcosahedronGeometry(2.8, 1);
  geometries.push(coreCageGeo);
  const coreCage = new THREE.Mesh(coreCageGeo, wireframeOrangeMat);
  coreCage.position.set(0, 3.6, -88);
  group.add(coreCage);

  // 4. Sky Geometric Wireframe Crystals (upper right sky matching mockup)
  const skyCrystalGeo = new THREE.IcosahedronGeometry(2.2, 0);
  geometries.push(skyCrystalGeo);
  const skyCrystal = new THREE.Mesh(skyCrystalGeo, wireframeGoldMat);
  skyCrystal.position.set(13.5, 9.8, -55);
  skyCrystal.rotation.set(0.4, 0.6, 0.2);
  group.add(skyCrystal);

  const skyCrystal2Geo = new THREE.IcosahedronGeometry(1.5, 0);
  geometries.push(skyCrystal2Geo);
  const skyCrystal2 = new THREE.Mesh(skyCrystal2Geo, wireframeOrangeMat);
  skyCrystal2.position.set(-14.5, 9.0, -48);
  skyCrystal2.rotation.set(-0.3, 0.4, 0.5);
  group.add(skyCrystal2);

  // 5. Colonnade of Obsidian Monoliths along the corridor (centered y = 4.0, height 16)
  const monolithCount = 10;
  const monolithGeo = new THREE.BoxGeometry(1.5, 16, 1.5);
  geometries.push(monolithGeo);

  const neonStripGeo = new THREE.BoxGeometry(0.18, 15, 0.18);
  geometries.push(neonStripGeo);

  const monoliths = [];

  for (let i = 0; i < monolithCount; i++) {
    const side = (i % 2 === 0) ? -1 : 1;
    const pairIndex = Math.floor(i / 2);
    const zPos = -32 - pairIndex * 12;
    const xPos = side * (9.6 + pairIndex * 1.1);
    const yPos = 4.0;

    const column = new THREE.Mesh(monolithGeo, obsidianMat);
    column.position.set(xPos, yPos, zPos);
    column.rotation.y = side * 0.10;
    group.add(column);

    // Vertical glowing neon strip facing inward toward the corridor
    const strip = new THREE.Mesh(neonStripGeo, emberNeonMat);
    strip.position.set(xPos - side * 0.76, yPos, zPos);
    group.add(strip);

    monoliths.push({ column, strip, initialY: yPos, phase: i * 0.65 });
  }

  // 6. Glowing Red Cubes (resting on the floor and slightly tilted around the corridor)
  const cubeConfigs = [
    { pos: [8.2, -3.2, -44], rot: [0.35, 0.55, 0.2], size: 1.5 },
    { pos: [6.8, -2.4, -60], rot: [-0.25, 0.45, -0.35], size: 1.3 },
    { pos: [-6.5, -2.6, -52], rot: [0.4, -0.3, 0.5], size: 1.35 },
    { pos: [-3.6, -3.0, -70], rot: [0.2, 0.7, -0.15], size: 1.1 },
    { pos: [4.4, -2.8, -76], rot: [-0.35, 0.25, 0.55], size: 1.0 }
  ];

  const glowingCubes = [];

  cubeConfigs.forEach(cfg => {
    const geo = new THREE.BoxGeometry(cfg.size, cfg.size, cfg.size);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, glowingCubeMat);
    mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    mesh.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    group.add(mesh);
    glowingCubes.push({ mesh, initialY: cfg.pos[1], initialRot: cfg.rot });
  });

  return {
    group,

    update(elapsed, reducedMotion = false) {
      if (reducedMotion) return;

      // Rotate concentric portal arches gently
      rotatingRings.forEach(ring => {
        ring.inner.rotation.z = elapsed * ring.speed;
        ring.outer.rotation.z = -elapsed * (ring.speed * 0.5);
      });

      // Pulse and spin core crystal and wireframe cages
      coreGem.rotation.y = elapsed * 0.8;
      coreGem.rotation.x = elapsed * 0.5;
      const coreScale = 1 + Math.sin(elapsed * 2.2) * 0.1;
      coreGem.scale.set(coreScale, coreScale, coreScale);

      coreCage.rotation.y = -elapsed * 0.35;
      coreCage.rotation.x = elapsed * 0.2;

      // Rotate sky wireframe crystals
      skyCrystal.rotation.x = elapsed * 0.25;
      skyCrystal.rotation.y = elapsed * 0.4;
      skyCrystal2.rotation.x = -elapsed * 0.2;
      skyCrystal2.rotation.y = elapsed * 0.3;

      // Subtle breathing motion for monoliths
      monoliths.forEach(m => {
        m.column.position.y = m.initialY + Math.sin(elapsed * 0.8 + m.phase) * 0.2;
        m.strip.position.y = m.column.position.y;
      });

      // Subtle pulse and tilt for glowing cubes
      glowingCubes.forEach((c, idx) => {
        c.mesh.position.y = c.initialY + Math.sin(elapsed * 1.0 + idx) * 0.1;
        c.mesh.rotation.y = c.initialRot[1] + Math.sin(elapsed * 0.5 + idx) * 0.06;
      });
    },

    dispose() {
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      group.clear();
    }
  };
}
