import * as THREE from 'three';

export function createPortalMonoliths() {
  const group = new THREE.Group();
  group.name = 'portal-monoliths-group';

  const geometries = [];
  const materials = [];

  // 1. Grand Nexus Portal Ring (at z = -75, y = 8, x = 0)
  const portalCenter = new THREE.Vector3(0, 8, -75);

  // Outer segmented torus
  const outerTorusGeo = new THREE.TorusGeometry(8.5, 0.45, 16, 64);
  geometries.push(outerTorusGeo);
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x090406,
    roughness: 0.18,
    metalness: 0.94
  });
  materials.push(obsidianMat);
  const outerTorus = new THREE.Mesh(outerTorusGeo, obsidianMat);
  outerTorus.position.copy(portalCenter);
  group.add(outerTorus);

  // Inner glowing crimson/orange energy ring
  const innerRingGeo = new THREE.TorusGeometry(7.2, 0.22, 16, 64);
  geometries.push(innerRingGeo);
  const crimsonGlowMat = new THREE.MeshStandardMaterial({
    color: 0xFF163D,
    emissive: 0xFF3D00,
    emissiveIntensity: 2.8,
    roughness: 0.08,
    metalness: 0.95
  });
  materials.push(crimsonGlowMat);
  const innerRing = new THREE.Mesh(innerRingGeo, crimsonGlowMat);
  innerRing.position.copy(portalCenter);
  group.add(innerRing);

  // Secondary segmented orbiting rings
  const orbitRingGeo1 = new THREE.TorusGeometry(9.8, 0.12, 12, 48);
  geometries.push(orbitRingGeo1);
  const orbitRingMat = new THREE.MeshStandardMaterial({
    color: 0xFF5722,
    emissive: 0xFF5722,
    emissiveIntensity: 2.5,
    roughness: 0.1,
    metalness: 0.95
  });
  materials.push(orbitRingMat);
  const orbitRing1 = new THREE.Mesh(orbitRingGeo1, orbitRingMat);
  orbitRing1.position.copy(portalCenter);
  group.add(orbitRing1);

  // Floating Core Gem inside Portal Center (Fiery incandescent plasma)
  const coreGeo = new THREE.OctahedronGeometry(1.6, 0);
  geometries.push(coreGeo);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xFFFFFF,
    emissive: 0xFF2200,
    emissiveIntensity: 3.8,
    roughness: 0.05,
    metalness: 0.98
  });
  materials.push(coreMat);
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.position.copy(portalCenter);
  group.add(coreMesh);

  // 2. Colonnade of Monolith Columns leading up to the portal
  const monolithCount = 10;
  const monolithGeo = new THREE.BoxGeometry(1.4, 22, 1.4);
  geometries.push(monolithGeo);

  const neonStripGeo = new THREE.BoxGeometry(0.18, 20, 0.18);
  geometries.push(neonStripGeo);

  const monoliths = [];

  for (let i = 0; i < monolithCount; i++) {
    const side = (i % 2 === 0) ? -1 : 1;
    const pairIndex = Math.floor(i / 2);
    const zPos = -25 - pairIndex * 11;
    const xPos = side * (12 + pairIndex * 1.5);
    const yPos = 7;

    const column = new THREE.Mesh(monolithGeo, obsidianMat);
    column.position.set(xPos, yPos, zPos);
    column.rotation.y = side * 0.15;
    group.add(column);

    // Inner glowing vertical strip facing the center aisle (crimson/orange neon)
    const strip = new THREE.Mesh(neonStripGeo, crimsonGlowMat);
    strip.position.set(xPos - side * 0.72, yPos, zPos);
    group.add(strip);

    monoliths.push({ column, strip, initialY: yPos, phase: i * 0.6 });
  }

  return {
    group,

    update(elapsed, reducedMotion = false) {
      if (reducedMotion) return;

      // Rotate portal rings
      innerRing.rotation.z = elapsed * 0.35;
      outerTorus.rotation.z = -elapsed * 0.15;
      orbitRing1.rotation.x = elapsed * 0.25;
      orbitRing1.rotation.y = elapsed * 0.4;

      // Pulse and spin the core crystal
      coreMesh.rotation.y = elapsed * 0.8;
      coreMesh.rotation.x = elapsed * 0.5;
      const coreScale = 1 + Math.sin(elapsed * 2.5) * 0.12;
      coreMesh.scale.set(coreScale, coreScale, coreScale);

      // Subtle breathing motion for monoliths
      monoliths.forEach(m => {
        m.column.position.y = m.initialY + Math.sin(elapsed * 0.8 + m.phase) * 0.3;
        m.strip.position.y = m.column.position.y;
      });
    },

    dispose() {
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      group.clear();
    }
  };
}
