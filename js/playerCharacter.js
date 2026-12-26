
import * as THREE from 'three';

export function createPlayerCharacter() {
  const player = new THREE.Group();
  player.name = 'PlayerCharacter';

  const skin = new THREE.MeshStandardMaterial({
    color: 0xd9a078,
    roughness: 0.85
  });

  const shirt = new THREE.MeshStandardMaterial({
    color: 0x2563a6,
    roughness: 0.8
  });

  const pants = new THREE.MeshStandardMaterial({
    color: 0x303747,
    roughness: 0.9
  });

  const shoes = new THREE.MeshStandardMaterial({
    color: 0x252525,
    roughness: 0.8
  });

  const hair = new THREE.MeshStandardMaterial({
    color: 0x30251f,
    roughness: 0.9
  });

  function addPart(parent, geometry, material, position) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Body
  addPart(
    player,
    new THREE.BoxGeometry(0.48, 0.62, 0.27),
    shirt,
    [0, 1.05, 0]
  );

  // Neck
  addPart(
    player,
    new THREE.CylinderGeometry(0.09, 0.1, 0.12, 8),
    skin,
    [0, 1.42, 0]
  );

  // Head
  addPart(
    player,
    new THREE.SphereGeometry(0.19, 8, 6),
    skin,
    [0, 1.65, 0]
  );

  // Hair
  addPart(
    player,
    new THREE.SphereGeometry(0.195, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.48),
    hair,
    [0, 1.69, 0]
  );

  // Eyes
  const eyes = new THREE.MeshStandardMaterial({ color: 0x222222 });

  addPart(player, new THREE.SphereGeometry(0.018, 6, 5), eyes, [-0.065, 1.67, -0.177]);
  addPart(player, new THREE.SphereGeometry(0.018, 6, 5), eyes, [0.065, 1.67, -0.177]);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.29, 1.30, 0);
  player.add(leftArm);

  addPart(
    leftArm,
    new THREE.CylinderGeometry(0.075, 0.065, 0.42, 7),
    shirt,
    [0, -0.21, 0]
  );

  addPart(
    leftArm,
    new THREE.SphereGeometry(0.075, 7, 5),
    skin,
    [0, -0.45, 0]
  );

  const rightArm = new THREE.Group();
  rightArm.position.set(0.29, 1.30, 0);
  player.add(rightArm);

  addPart(
    rightArm,
    new THREE.CylinderGeometry(0.075, 0.065, 0.42, 7),
    shirt,
    [0, -0.21, 0]
  );

  addPart(
    rightArm,
    new THREE.SphereGeometry(0.075, 7, 5),
    skin,
    [0, -0.45, 0]
  );

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.13, 0.75, 0);
  player.add(leftLeg);

  addPart(
    leftLeg,
    new THREE.CylinderGeometry(0.105, 0.075, 0.55, 7),
    pants,
    [0, -0.275, 0]
  );

  addPart(
    leftLeg,
    new THREE.BoxGeometry(0.16, 0.12, 0.28),
    shoes,
    [0, -0.58, -0.055]
  );

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.13, 0.75, 0);
  player.add(rightLeg);

  addPart(
    rightLeg,
    new THREE.CylinderGeometry(0.105, 0.075, 0.55, 7),
    pants,
    [0, -0.275, 0]
  );

  addPart(
    rightLeg,
    new THREE.BoxGeometry(0.16, 0.12, 0.28),
    shoes,
    [0, -0.58, -0.055]
  );

  // Animation
  let walkTime = 0;

  function updateAnimation(delta, moving) {
    if (moving) {
      walkTime += delta * 9;

      const swing = Math.sin(walkTime) * 0.55;

      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;

      leftArm.rotation.x = -swing * 0.65;
      rightArm.rotation.x = swing * 0.65;

      player.position.y = Math.abs(Math.sin(walkTime * 2)) * 0.035;
    } else {
      leftLeg.rotation.x = THREE.MathUtils.damp(leftLeg.rotation.x, 0, 8, delta);
      rightLeg.rotation.x = THREE.MathUtils.damp(rightLeg.rotation.x, 0, 8, delta);

      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, 0, 8, delta);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, 0, 8, delta);

      player.position.y = THREE.MathUtils.damp(player.position.y, 0, 8, delta);
    }
  }

  return {
    group: player,
    updateAnimation
  };
}
