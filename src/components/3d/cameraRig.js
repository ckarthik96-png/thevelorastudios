import * as THREE from 'three';
import { CAMERA_SPLINE_CONFIG } from '../../data/experienceData';

export function createCameraRig(camera) {
  // Convert position points to Vector3 instances
  const posVectors = CAMERA_SPLINE_CONFIG.positions.map(p => new THREE.Vector3(...p));
  const lookAtVectors = CAMERA_SPLINE_CONFIG.lookAts.map(p => new THREE.Vector3(...p));

  // Construct dual continuous Catmull-Rom curves
  const positionCurve = new THREE.CatmullRomCurve3(posVectors, false, 'catmullrom', 0.45);
  const lookAtCurve = new THREE.CatmullRomCurve3(lookAtVectors, false, 'catmullrom', 0.45);

  // Smooth interpolated targets
  const currentPos = new THREE.Vector3().copy(posVectors[0]);
  const currentLookAt = new THREE.Vector3().copy(lookAtVectors[0]);
  const targetPos = new THREE.Vector3();
  const targetLookAt = new THREE.Vector3();
  const tangent = new THREE.Vector3();

  // Internal damped scroll progress and cinematic roll
  let dampedProgress = 0;
  let currentRoll = 0;

  return {
    positionCurve,
    lookAtCurve,

    update(scrollProgress, mouseParallax = { x: 0, y: 0 }, delta = 0.016, reducedMotion = false) {
      // Smooth damp the scroll progress
      const smoothFactor = reducedMotion ? 12 : 5;
      dampedProgress = THREE.MathUtils.damp(dampedProgress, scrollProgress, smoothFactor, delta);
      const clampedT = THREE.MathUtils.clamp(dampedProgress, 0, 0.9999);

      // Sample position, lookAt, and spline tangent on the curves
      positionCurve.getPointAt(clampedT, targetPos);
      lookAtCurve.getPointAt(clampedT, targetLookAt);
      positionCurve.getTangentAt(clampedT, tangent);

      // Apply subtle mouse parallax if motion is permitted
      if (!reducedMotion) {
        targetPos.x += mouseParallax.x * 2.2;
        targetPos.y += mouseParallax.y * 1.5;
        targetLookAt.x += mouseParallax.x * 1.4;
        targetLookAt.y += mouseParallax.y * 0.9;
      }

      // Smooth damp the camera position & lookAt vectors toward target
      const dampSpeed = reducedMotion ? 15 : 6;
      currentPos.x = THREE.MathUtils.damp(currentPos.x, targetPos.x, dampSpeed, delta);
      currentPos.y = THREE.MathUtils.damp(currentPos.y, targetPos.y, dampSpeed, delta);
      currentPos.z = THREE.MathUtils.damp(currentPos.z, targetPos.z, dampSpeed, delta);

      currentLookAt.x = THREE.MathUtils.damp(currentLookAt.x, targetLookAt.x, dampSpeed, delta);
      currentLookAt.y = THREE.MathUtils.damp(currentLookAt.y, targetLookAt.y, dampSpeed, delta);
      currentLookAt.z = THREE.MathUtils.damp(currentLookAt.z, targetLookAt.z, dampSpeed, delta);

      camera.position.copy(currentPos);
      camera.lookAt(currentLookAt);

      // Quai Network-Style Cinematic Banking & Camera Roll
      // Subtle horizon tilt based on curve lateral curvature (-1.5 to 2.5 deg)
      if (!reducedMotion) {
        const targetRoll = -tangent.x * 0.045;
        currentRoll = THREE.MathUtils.damp(currentRoll, targetRoll, 4.0, delta);
        camera.rotation.z += currentRoll + (mouseParallax.x * -0.015);
      }
    },

    getCurrentPosition() {
      return currentPos;
    },

    getCurrentLookAt() {
      return currentLookAt;
    },

    dispose() {
      posVectors.length = 0;
      lookAtVectors.length = 0;
    }
  };
}
