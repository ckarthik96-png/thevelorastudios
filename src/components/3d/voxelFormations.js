import * as THREE from 'three';

export function createVoxelFormations() {
  const group = new THREE.Group();
  group.name = 'voxel-formations-group';

  // Count and instancing configuration
  const count = 380;
  const geometry = new THREE.BoxGeometry(0.85, 0.85, 0.85);

  // Architectural deep navy reflective material with crisp specular depth
  const material = new THREE.MeshStandardMaterial({
    color: 0x1E2B38,
    roughness: 0.18,
    metalness: 0.65,
    envMapIntensity: 1.4
  });

  const instancedMesh = new THREE.InstancedMesh(geometry, material, count);
  instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  // Accent glowing cubes in OpenJarvis primary blue with radiant luminescence
  const accentCount = 75;
  const accentGeom = new THREE.BoxGeometry(0.55, 0.55, 0.55);
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0x315F9D,
    emissive: 0x224878,
    emissiveIntensity: 2.2,
    roughness: 0.12,
    metalness: 0.90
  });
  const accentMesh = new THREE.InstancedMesh(accentGeom, accentMaterial, accentCount);
  accentMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const dummy = new THREE.Object3D();
  const instancesData = [];

  // Generate spatial distribution centered around topology section (-18, 9, 24)
  const center = new THREE.Vector3(-14, 8, 20);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 8;
    const radius = 5 + Math.random() * 16;
    const height = (Math.random() - 0.5) * 18;

    const posX = center.x + Math.cos(angle) * radius + (Math.random() - 0.5) * 6;
    const posY = center.y + height;
    const posZ = center.z + Math.sin(angle) * radius + (Math.random() - 0.5) * 6;

    const scale = 0.4 + Math.random() * 0.9;
    const speed = 0.4 + Math.random() * 0.8;
    const phase = Math.random() * Math.PI * 2;

    instancesData.push({ posX, posY, posZ, scale, speed, phase, angle });

    dummy.position.set(posX, posY, posZ);
    dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();

    instancedMesh.setMatrixAt(i, dummy.matrix);
  }

  // Accent instances
  const accentData = [];
  for (let i = 0; i < accentCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 3 + Math.random() * 12;
    const height = (Math.random() - 0.5) * 14;

    const posX = center.x + Math.cos(angle) * radius;
    const posY = center.y + height;
    const posZ = center.z + Math.sin(angle) * radius;

    const scale = 0.5 + Math.random() * 0.6;
    const speed = 0.8 + Math.random() * 1.2;
    const phase = Math.random() * Math.PI * 2;

    accentData.push({ posX, posY, posZ, scale, speed, phase });

    dummy.position.set(posX, posY, posZ);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    accentMesh.setMatrixAt(i, dummy.matrix);
  }

  instancedMesh.instanceMatrix.needsUpdate = true;
  accentMesh.instanceMatrix.needsUpdate = true;

  group.add(instancedMesh);
  group.add(accentMesh);

  return {
    group,

    update(elapsed, reducedMotion = false) {
      if (reducedMotion) return;

      // Animate subtle floating and gentle rotation of the entire voxel constellation
      group.rotation.y = elapsed * 0.04;

      // Animate individual instances smoothly
      for (let i = 0; i < count; i++) {
        const item = instancesData[i];
        const yOffset = Math.sin(elapsed * item.speed + item.phase) * 0.45;

        dummy.position.set(item.posX, item.posY + yOffset, item.posZ);
        dummy.rotation.x = elapsed * 0.15 + item.phase;
        dummy.rotation.y = elapsed * 0.12;
        dummy.scale.setScalar(item.scale);
        dummy.updateMatrix();

        instancedMesh.setMatrixAt(i, dummy.matrix);
      }
      instancedMesh.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < accentCount; i++) {
        const item = accentData[i];
        const yOffset = Math.cos(elapsed * item.speed + item.phase) * 0.6;

        dummy.position.set(item.posX, item.posY + yOffset, item.posZ);
        dummy.rotation.y = elapsed * 0.3 + item.phase;
        dummy.rotation.z = elapsed * 0.2;
        dummy.scale.setScalar(item.scale * (1 + Math.sin(elapsed * 2 + item.phase) * 0.15));
        dummy.updateMatrix();

        accentMesh.setMatrixAt(i, dummy.matrix);
      }
      accentMesh.instanceMatrix.needsUpdate = true;
    },

    dispose() {
      geometry.dispose();
      material.dispose();
      accentGeom.dispose();
      accentMaterial.dispose();
      group.clear();
    }
  };
}
