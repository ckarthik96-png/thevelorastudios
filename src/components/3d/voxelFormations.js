import * as THREE from 'three';

export function createVoxelFormations() {
  const group = new THREE.Group();
  group.name = 'voxel-formations-group';

  // 1. Primary Obsidian Voxels - Count and instancing configuration
  const count = 420;
  const geometry = new THREE.BoxGeometry(0.85, 0.85, 0.85);

  // Obsidian black reflective material with high specular definition and metallic sheen
  const material = new THREE.MeshStandardMaterial({
    color: 0x080306,
    roughness: 0.10,
    metalness: 0.96,
    envMapIntensity: 2.2
  });

  const instancedMesh = new THREE.InstancedMesh(geometry, material, count);
  instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  // 2. Accent glowing cubes in crimson red and radiant fiery orange
  const accentCount = 90;
  const accentGeom = new THREE.BoxGeometry(0.55, 0.55, 0.55);
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0xFF1744,
    emissive: 0xFF5722,
    emissiveIntensity: 3.8,
    roughness: 0.05,
    metalness: 0.95
  });
  const accentMesh = new THREE.InstancedMesh(accentGeom, accentMaterial, accentCount);
  accentMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  // 3. Quai Network-Style Wireframe Geometric Data Shards
  const wireCount = 45;
  const wireGeom = new THREE.OctahedronGeometry(0.9, 0);
  const wireMaterial = new THREE.MeshBasicMaterial({
    color: 0xFFA726,
    wireframe: true,
    transparent: true,
    opacity: 0.85
  });
  const wireMesh = new THREE.InstancedMesh(wireGeom, wireMaterial, wireCount);
  wireMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const dummy = new THREE.Object3D();
  const instancesData = [];

  // Spatial distribution centered around topology section (-14, 8, 20)
  const center = new THREE.Vector3(-14, 8, 20);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 8;
    const radius = 5 + Math.random() * 17;
    const height = (Math.random() - 0.5) * 19;

    const posX = center.x + Math.cos(angle) * radius + (Math.random() - 0.5) * 6;
    const posY = center.y + height;
    const posZ = center.z + Math.sin(angle) * radius + (Math.random() - 0.5) * 6;

    const scale = 0.38 + Math.random() * 0.92;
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
    const radius = 3 + Math.random() * 13;
    const height = (Math.random() - 0.5) * 15;

    const posX = center.x + Math.cos(angle) * radius;
    const posY = center.y + height;
    const posZ = center.z + Math.sin(angle) * radius;

    const scale = 0.45 + Math.random() * 0.65;
    const speed = 0.8 + Math.random() * 1.2;
    const phase = Math.random() * Math.PI * 2;

    accentData.push({ posX, posY, posZ, scale, speed, phase });

    dummy.position.set(posX, posY, posZ);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    accentMesh.setMatrixAt(i, dummy.matrix);
  }

  // Wireframe shard instances
  const wireData = [];
  for (let i = 0; i < wireCount; i++) {
    const angle = (i / wireCount) * Math.PI * 2;
    const radius = 6 + Math.random() * 12;
    const height = (Math.random() - 0.5) * 16;

    const posX = center.x + Math.cos(angle) * radius;
    const posY = center.y + height;
    const posZ = center.z + Math.sin(angle) * radius;

    const scale = 0.6 + Math.random() * 0.5;
    const speed = 0.5 + Math.random() * 0.7;
    const phase = Math.random() * Math.PI * 2;

    wireData.push({ posX, posY, posZ, scale, speed, phase });

    dummy.position.set(posX, posY, posZ);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    wireMesh.setMatrixAt(i, dummy.matrix);
  }

  instancedMesh.instanceMatrix.needsUpdate = true;
  accentMesh.instanceMatrix.needsUpdate = true;
  wireMesh.instanceMatrix.needsUpdate = true;

  group.add(instancedMesh);
  group.add(accentMesh);
  group.add(wireMesh);

  return {
    group,

    update(elapsed, reducedMotion = false) {
      if (reducedMotion) return;

      // Animate subtle floating and gentle rotation of the entire voxel constellation
      group.rotation.y = elapsed * 0.045;

      // Animate individual instances smoothly
      for (let i = 0; i < count; i++) {
        const item = instancesData[i];
        const yOffset = Math.sin(elapsed * item.speed + item.phase) * 0.45;

        dummy.position.set(item.posX, item.posY + yOffset, item.posZ);
        dummy.rotation.x = elapsed * 0.16 + item.phase;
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
        dummy.rotation.y = elapsed * 0.32 + item.phase;
        dummy.rotation.z = elapsed * 0.22;
        dummy.scale.setScalar(item.scale * (1 + Math.sin(elapsed * 2.2 + item.phase) * 0.15));
        dummy.updateMatrix();

        accentMesh.setMatrixAt(i, dummy.matrix);
      }
      accentMesh.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < wireCount; i++) {
        const item = wireData[i];
        const yOffset = Math.sin(elapsed * item.speed * 0.8 + item.phase) * 0.5;

        dummy.position.set(item.posX, item.posY + yOffset, item.posZ);
        dummy.rotation.x = elapsed * 0.25 + item.phase;
        dummy.rotation.y = elapsed * 0.35;
        dummy.scale.setScalar(item.scale * (1 + Math.cos(elapsed * 1.5 + item.phase) * 0.12));
        dummy.updateMatrix();

        wireMesh.setMatrixAt(i, dummy.matrix);
      }
      wireMesh.instanceMatrix.needsUpdate = true;
    },

    dispose() {
      geometry.dispose();
      material.dispose();
      accentGeom.dispose();
      accentMaterial.dispose();
      wireGeom.dispose();
      wireMaterial.dispose();
      group.clear();
    }
  };
}
