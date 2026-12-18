import * as THREE from 'three';

/**
 * Creates the cinematic 3D scene modules matching Quai Network reference standards:
 * 1. Receding tunnel of concentric portal arches with metallic sheen
 * 2. Crystalline neural lattice network with dual orbital gimbal rings (Section 04)
 * 3. Colonnade of obsidian monoliths with vertical traveling neon light pulses
 * 4. Vanishing horizon event horizon core with pulsating gem & wireframe cage (Section 05)
 * 5. Sky geometric wireframe crystals
 * 6. Grounded & floating beveled glowing cubes
 */
export function createPortalMonoliths() {
  const group = new THREE.Group();
  group.name = 'portal-monoliths-group';

  const geometries = [];
  const materials = [];

  // 1. Calibrated materials for crisp geometry and rich embers
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x060204,
    roughness: 0.10,
    metalness: 0.96,
    envMapIntensity: 2.4
  });
  materials.push(obsidianMat);

  const emberNeonMat = new THREE.MeshStandardMaterial({
    color: 0xFF5722,
    emissive: 0xFF6D00,
    emissiveIntensity: 3.5,
    roughness: 0.04,
    metalness: 0.95
  });
  materials.push(emberNeonMat);

  const crimsonNeonMat = new THREE.MeshStandardMaterial({
    color: 0xFF1744,
    emissive: 0xFF1744,
    emissiveIntensity: 3.0,
    roughness: 0.05,
    metalness: 0.94
  });
  materials.push(crimsonNeonMat);

  const wireframeOrangeMat = new THREE.MeshBasicMaterial({
    color: 0xFF6D00,
    wireframe: true,
    transparent: true,
    opacity: 0.90
  });
  materials.push(wireframeOrangeMat);

  const wireframeGoldMat = new THREE.MeshBasicMaterial({
    color: 0xFFA726,
    wireframe: true,
    transparent: true,
    opacity: 0.92
  });
  materials.push(wireframeGoldMat);

  const glowingCubeMat = new THREE.MeshStandardMaterial({
    color: 0xD50000,
    emissive: 0xB71C1C,
    emissiveIntensity: 1.3,
    roughness: 0.10,
    metalness: 0.92
  });
  materials.push(glowingCubeMat);

  // 2. Receding Tunnel of Concentric Portal Arches (centered at y = 3.8)
  const portalArchesConfig = [
    { z: -44, radius: 10.4, tube: 0.24, emissiveMat: emberNeonMat },
    { z: -54, radius: 8.8, tube: 0.21, emissiveMat: crimsonNeonMat },
    { z: -64, radius: 7.2, tube: 0.18, emissiveMat: emberNeonMat },
    { z: -74, radius: 5.6, tube: 0.15, emissiveMat: crimsonNeonMat },
    { z: -84, radius: 4.2, tube: 0.13, emissiveMat: emberNeonMat },
    { z: -94, radius: 3.0, tube: 0.11, emissiveMat: emberNeonMat }
  ];

  const rotatingRings = [];

  portalArchesConfig.forEach((cfg, idx) => {
    // Outer dark obsidian support ring with high specular reflection
    const outerGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube * 1.45, 20, 80);
    geometries.push(outerGeo);
    const outerMesh = new THREE.Mesh(outerGeo, obsidianMat);
    outerMesh.position.set(0, 3.8, cfg.z);
    group.add(outerMesh);

    // Glowing neon ring arching overhead
    const innerGeo = new THREE.TorusGeometry(cfg.radius * 0.96, cfg.tube, 16, 80);
    geometries.push(innerGeo);
    const innerMesh = new THREE.Mesh(innerGeo, cfg.emissiveMat);
    innerMesh.position.set(0, 3.8, cfg.z);
    group.add(innerMesh);

    rotatingRings.push({
      outer: outerMesh,
      inner: innerMesh,
      speed: (idx % 2 === 0 ? 1 : -1) * (0.07 + idx * 0.025)
    });
  });

  // 3. Section 04: Crystalline Neural Network Lattice with Quai-Style Orbital Gyroscope Rings
  const latticeGroup = new THREE.Group();
  latticeGroup.position.set(-4, 7, -26);

  const latticeOuterGeo = new THREE.IcosahedronGeometry(3.6, 1);
  geometries.push(latticeOuterGeo);
  const latticeOuterMesh = new THREE.Mesh(latticeOuterGeo, wireframeOrangeMat);
  latticeGroup.add(latticeOuterMesh);

  const latticeInnerGeo = new THREE.DodecahedronGeometry(2.0, 0);
  geometries.push(latticeInnerGeo);
  const latticeInnerMat = new THREE.MeshStandardMaterial({
    color: 0xFFB300,
    emissive: 0xFF5722,
    emissiveIntensity: 3.0,
    roughness: 0.10,
    metalness: 0.94
  });
  materials.push(latticeInnerMat);
  const latticeInnerMesh = new THREE.Mesh(latticeInnerGeo, latticeInnerMat);
  latticeGroup.add(latticeInnerMesh);

  // Orbital Gimbal Gyroscope Ring 1 (Tilted 45 deg)
  const gimbal1Geo = new THREE.TorusGeometry(4.6, 0.045, 12, 64);
  geometries.push(gimbal1Geo);
  const gimbal1Mesh = new THREE.Mesh(gimbal1Geo, wireframeGoldMat);
  gimbal1Mesh.rotation.x = Math.PI * 0.25;
  latticeGroup.add(gimbal1Mesh);

  // Orbital Gimbal Gyroscope Ring 2 (Tilted -45 deg)
  const gimbal2Geo = new THREE.TorusGeometry(5.2, 0.045, 12, 64);
  geometries.push(gimbal2Geo);
  const gimbal2Mesh = new THREE.Mesh(gimbal2Geo, wireframeOrangeMat);
  gimbal2Mesh.rotation.y = Math.PI * 0.35;
  latticeGroup.add(gimbal2Mesh);

  // Pulsating vertex node points
  const nodeGeo = new THREE.SphereGeometry(0.14, 10, 10);
  geometries.push(nodeGeo);
  const nodeMat = new THREE.MeshBasicMaterial({ color: 0xFFE082 });
  materials.push(nodeMat);

  const posAttr = latticeOuterGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i += 3) {
    const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
    nodeMesh.position.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
    latticeGroup.add(nodeMesh);
  }

  group.add(latticeGroup);

  // 4. Central Horizon Vanishing Core (at z = -88, y = 3.6)
  const coreGemGeo = new THREE.OctahedronGeometry(1.6, 0);
  geometries.push(coreGemGeo);
  const coreGemMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    emissive: 0xFF5722,
    emissiveIntensity: 3.5,
    roughness: 0.04,
    metalness: 0.98
  });
  materials.push(coreGemMat);
  const coreGem = new THREE.Mesh(coreGemGeo, coreGemMat);
  coreGem.position.set(0, 3.6, -88);
  group.add(coreGem);

  const coreCageGeo = new THREE.IcosahedronGeometry(2.8, 1);
  geometries.push(coreCageGeo);
  const coreCage = new THREE.Mesh(coreCageGeo, wireframeOrangeMat);
  coreCage.position.set(0, 3.6, -88);
  group.add(coreCage);

  // 5. Sky Geometric Wireframe Crystals (upper right sky)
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

  // 6. Colonnade of Obsidian Monoliths along the corridor (centered y = 4.0, height 16)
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

    const strip = new THREE.Mesh(neonStripGeo, emberNeonMat);
    strip.position.set(xPos - side * 0.76, yPos, zPos);
    group.add(strip);

    monoliths.push({ column, strip, initialY: yPos, phase: i * 0.65 });
  }

  // 7. Glowing Red Cubes (resting on the floor and tilted around the corridor)
  const cubeConfigs = [
    { pos: [7.8, -3.1, -35], rot: [0.35, 0.55, 0.2], size: 1.8 },
    { pos: [6.8, -2.5, -54], rot: [-0.25, 0.45, -0.35], size: 1.4 },
    { pos: [-5.8, -2.8, -43], rot: [0.4, -0.3, 0.5], size: 1.5 },
    { pos: [-4.2, -3.0, -68], rot: [0.2, 0.7, -0.15], size: 1.2 },
    { pos: [4.8, -2.8, -76], rot: [-0.35, 0.25, 0.55], size: 1.1 }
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

      // Animate Section 04 Neural Network Lattice & Gimbal Rings
      latticeGroup.rotation.y = elapsed * 0.35;
      latticeGroup.rotation.x = elapsed * 0.2;
      latticeInnerMesh.rotation.y = -elapsed * 0.6;
      gimbal1Mesh.rotation.z = elapsed * 0.5;
      gimbal2Mesh.rotation.x = -elapsed * 0.4;

      const latticeScale = 1 + Math.sin(elapsed * 2.0) * 0.08;
      latticeInnerMesh.scale.set(latticeScale, latticeScale, latticeScale);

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
