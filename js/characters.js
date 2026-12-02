// ===================================================================
// CHARACTERS: Playable & Companion Couple (Leo & Mia),
// First-Person Viewmodel Arms/Props Rig & Diegetic 3D Speech Bubbles
// ===================================================================

class CoupleCharacter {
  constructor(type, name = "Partner", isBoy = true) {
    this.type = type;
    this.name = name;
    this.isBoy = isBoy;
    this.group = new THREE.Group();

    this.position = this.group.position;
    this.rotation = this.group.rotation;

    this.isMoving = false;
    this.isJumping = false;
    this.jumpVelocity = 0;
    this.baseY = 1.4;
    this.isHoldingHands = false;
    this.isDancing = false;
    this.isSitting = false;
    this.isPetting = false;
    this.isFallen = false;
    this.isAttacking = false;
    this.isFirstPersonHidden = false;
    this.mood = 'normal'; // 'normal' | 'happy' | 'excited'

    this.marshmallowStick = null;
    this.mallowMesh = null;
    this.handLantern = null;
    this.walkCycle = 0;
    this.currentTerrain = 'grass';
    this.stepped = false;

    this.buildModel();
    this.buildProps();

    // Cute miniature explorer scale (~0.56x) so arches, tents, mushrooms & sunflowers tower magically!
    this.group.scale.set(0.56, 0.56, 0.56);
  }

  buildModel() {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2b59b, roughness: 0.65, metalness: 0.05 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
    this.blushMat = new THREE.MeshBasicMaterial({ color: 0xff80ab, transparent: true, opacity: 0.5 });

    let jacketMat, hatMat, pantsMat, bootMat;
    if (this.isBoy) {
      jacketMat = new THREE.MeshStandardMaterial({ color: 0x5a6d38, roughness: 0.7 });
      hatMat = new THREE.MeshStandardMaterial({ color: 0x616670, roughness: 0.85 });
      pantsMat = new THREE.MeshStandardMaterial({ color: 0x3e3f42, roughness: 0.8 });
      bootMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.7 });
    } else {
      jacketMat = new THREE.MeshStandardMaterial({ color: 0xe0567a, roughness: 0.5 });
      hatMat = new THREE.MeshStandardMaterial({ color: 0xb35a75, roughness: 0.85 });
      pantsMat = new THREE.MeshStandardMaterial({ color: 0x24202b, roughness: 0.7 });
      bootMat = new THREE.MeshStandardMaterial({ color: 0x7a4352, roughness: 0.6 });
    }
    this.jacketMat = jacketMat;
    this.skinMat = skinMat;

    // 1. Torso
    this.torso = new THREE.Group();
    this.torso.position.y = 0.95;

    let bodyGeo;
    if (this.isBoy) {
      bodyGeo = new THREE.CylinderGeometry(0.27, 0.24, 0.60, 14);
    } else {
      bodyGeo = new THREE.SphereGeometry(0.29, 14, 12);
      bodyGeo.scale(1.0, 1.12, 0.9);
    }
    const bodyMesh = new THREE.Mesh(bodyGeo, jacketMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    this.torso.add(bodyMesh);

    const collarGeo = new THREE.TorusGeometry(0.18, 0.05, 8, 16);
    collarGeo.rotateX(Math.PI / 2);
    const collarMesh = new THREE.Mesh(collarGeo, hatMat);
    collarMesh.position.y = 0.31;
    this.torso.add(collarMesh);

    if (this.isBoy) {
      const packGeo = new THREE.BoxGeometry(0.30, 0.36, 0.17);
      const packMat = new THREE.MeshStandardMaterial({ color: 0x3d3d42, roughness: 0.9 });
      const packMesh = new THREE.Mesh(packGeo, packMat);
      packMesh.position.set(0, 0.02, -0.21);
      packMesh.castShadow = true;
      this.torso.add(packMesh);
    } else {
      const heartGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.02, 12);
      const heartMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.6, roughness: 0.3 });
      const heartMesh = new THREE.Mesh(heartGeo, heartMat);
      heartMesh.position.set(0, 0.12, 0.27);
      heartMesh.rotation.x = Math.PI / 2;
      this.torso.add(heartMesh);
    }

    // 2. Head (rotatable independently for companion head-look!)
    this.head = new THREE.Group();
    this.head.position.y = 0.51;

    const headGeo = new THREE.SphereGeometry(0.25, 16, 14);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headMesh.castShadow = true;
    this.head.add(headMesh);

    const hatGeo = new THREE.SphereGeometry(0.27, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const hatMesh = new THREE.Mesh(hatGeo, hatMat);
    hatMesh.position.y = 0.05;
    hatMesh.castShadow = true;
    this.head.add(hatMesh);

    const pomGeo = new THREE.SphereGeometry(0.068, 10, 10);
    const pomMesh = new THREE.Mesh(pomGeo, hatMat);
    pomMesh.position.y = 0.32;
    this.head.add(pomMesh);

    if (this.isBoy) {
      const leafGeo = new THREE.ConeGeometry(0.048, 0.11, 5);
      const leafMat = new THREE.MeshStandardMaterial({ color: 0xd97724 });
      const leafMesh = new THREE.Mesh(leafGeo, leafMat);
      leafMesh.position.set(0.17, 0.17, 0.13);
      leafMesh.rotation.z = -0.6;
      this.head.add(leafMesh);
    }

    const eyeGeo = new THREE.SphereGeometry(0.036, 10, 10);
    this.leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    this.leftEye.position.set(-0.088, 0.02, 0.22);
    this.rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    this.rightEye.position.set(0.088, 0.02, 0.22);
    this.head.add(this.leftEye);
    this.head.add(this.rightEye);

    // Crisp White Eye Glints (like original Blender characters)
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const glintGeo = new THREE.SphereGeometry(0.013, 6, 6);
    const leftGlint = new THREE.Mesh(glintGeo, glintMat);
    leftGlint.position.set(-0.078, 0.032, 0.25);
    const rightGlint = new THREE.Mesh(glintGeo, glintMat);
    rightGlint.position.set(0.098, 0.032, 0.25);
    this.head.add(leftGlint, rightGlint);

    // Jacket front zipper/trim for clearer depth
    const trimGeo = new THREE.BoxGeometry(0.04, 0.48, 0.03);
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x221d26, roughness: 0.7 });
    const trimMesh = new THREE.Mesh(trimGeo, trimMat);
    trimMesh.position.set(0, 0, 0.25);
    this.torso.add(trimMesh);

    // Soft Ground Contact Shadow Ring beneath feet
    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.36, 16),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.02;
    this.group.add(shadowDisc);

    const blushGeo = new THREE.CircleGeometry(0.045, 10);
    const leftBlush = new THREE.Mesh(blushGeo, this.blushMat);
    leftBlush.position.set(-0.135, -0.045, 0.215);
    leftBlush.rotation.y = -0.3;
    const rightBlush = new THREE.Mesh(blushGeo, this.blushMat);
    rightBlush.position.set(0.135, -0.045, 0.215);
    rightBlush.rotation.y = 0.3;
    this.head.add(leftBlush);
    this.head.add(rightBlush);

    this.torso.add(this.head);

    // 3. Arms
    const armGeo = new THREE.CylinderGeometry(0.062, 0.052, 0.36, 10);
    armGeo.translate(0, -0.15, 0);

    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.32, 0.21, 0);
    const leftArmMesh = new THREE.Mesh(armGeo, jacketMat);
    leftArmMesh.castShadow = true;
    this.leftArm.add(leftArmMesh);
    this.leftHandMesh = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), skinMat);
    this.leftHandMesh.position.y = -0.34;
    this.leftArm.add(this.leftHandMesh);
    this.torso.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.32, 0.21, 0);
    const rightArmMesh = new THREE.Mesh(armGeo, jacketMat);
    rightArmMesh.castShadow = true;
    this.rightArm.add(rightArmMesh);
    this.rightHandMesh = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), skinMat);
    this.rightHandMesh.position.y = -0.34;
    this.rightArm.add(this.rightHandMesh);
    this.torso.add(this.rightArm);

    this.group.add(this.torso);

    // 4. Legs
    const legGeo = new THREE.CylinderGeometry(0.072, 0.062, 0.45, 10);
    legGeo.translate(0, -0.21, 0);

    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.13, 0.66, 0);
    const leftLegMesh = new THREE.Mesh(legGeo, pantsMat);
    leftLegMesh.castShadow = true;
    this.leftLeg.add(leftLegMesh);
    const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.19), bootMat);
    leftBoot.position.set(0, -0.43, 0.04);
    leftBoot.castShadow = true;
    this.leftLeg.add(leftBoot);
    this.group.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.13, 0.66, 0);
    const rightLegMesh = new THREE.Mesh(legGeo, pantsMat);
    rightLegMesh.castShadow = true;
    this.rightLeg.add(rightLegMesh);
    const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.19), bootMat);
    rightBoot.position.set(0, -0.43, 0.04);
    rightBoot.castShadow = true;
    this.rightLeg.add(rightBoot);
    this.group.add(this.rightLeg);
  }

  buildProps() {
    // Marshmallow skewer
    const stickGroup = new THREE.Group();
    const stickGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.55, 6);
    stickGeo.translate(0, 0.25, 0);
    stickGeo.rotateX(Math.PI / 2.8);
    const stickMesh = new THREE.Mesh(stickGeo, new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.9 }));
    stickGroup.add(stickMesh);

    const mallowGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.08, 10);
    mallowGeo.rotateX(Math.PI / 2.8);
    this.mallowMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.8, emissive: 0xffecb3, emissiveIntensity: 0.15 });
    this.mallowMesh = new THREE.Mesh(mallowGeo, this.mallowMat);
    this.mallowMesh.position.set(0, 0.28, 0.44);
    stickGroup.add(this.mallowMesh);

    stickGroup.visible = false;
    this.rightArm.add(stickGroup);
    this.marshmallowStick = stickGroup;

    // Hand wishing lantern
    const lanternGroup = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.08, 0.18, 8),
      new THREE.MeshStandardMaterial({ color: 0xffb74d, emissive: 0xff9100, emissiveIntensity: 1.3 })
    );
    body.position.set(0, -0.44, 0.12);
    lanternGroup.add(body);
    lanternGroup.visible = false;
    this.rightArm.add(lanternGroup);
    this.handLantern = lanternGroup;
  }

  setMarshmallowStick(show, toastPct = 0) {
    if (!this.marshmallowStick) return;
    this.marshmallowStick.visible = show;
    if (show) {
      this.rightArm.rotation.x = -0.6;
      this.rightArm.rotation.z = -0.15;
      if (this.mallowMat) {
        if (toastPct < 0.65) {
          this.mallowMat.color.setHex(0xfff8e7).lerp(new THREE.Color(0xffcc80), toastPct / 0.65);
        } else if (toastPct <= 0.88) {
          this.mallowMat.color.setHex(0xd48836);
        } else {
          this.mallowMat.color.setHex(0x2a1d17);
        }
      }
    }
  }

  setLantern(show) {
    if (this.handLantern) {
      this.handLantern.visible = show;
      if (show) {
        this.rightArm.rotation.x = -0.7;
      }
    }
  }

  setSitting(sitting) {
    this.isSitting = sitting;
    if (sitting) {
      this.leftLeg.rotation.x = Math.PI / 2.2;
      this.rightLeg.rotation.x = Math.PI / 2.2;
      this.torso.position.y = 0.58;
    } else {
      this.leftLeg.rotation.x = 0;
      this.rightLeg.rotation.x = 0;
      this.torso.position.y = 0.95;
    }
  }

  setPetting(petting) {
    this.isPetting = petting;
    if (petting) {
      this.leftLeg.rotation.x = Math.PI / 2.4;
      this.rightLeg.rotation.x = Math.PI / 2.4;
      this.torso.position.y = 0.62;
    } else {
      this.leftLeg.rotation.x = 0;
      this.rightLeg.rotation.x = 0;
      this.torso.position.y = 0.95;
    }
  }

  setFallen(fallen) {
    this.isFallen = fallen;
    if (fallen) {
      this.group.rotation.x = -0.78; // Tumbled back playfully on the ground
      this.torso.position.y = 0.55;
      this.leftArm.rotation.z = 0.8;
      this.rightArm.rotation.z = -0.8;
      this.setMood('normal');
    } else {
      this.group.rotation.x = 0;
      this.torso.position.y = 0.95;
      this.leftArm.rotation.z = 0;
      this.rightArm.rotation.z = 0;
      this.setMood('happy');
    }
  }

  heroAttack() {
    this.isAttacking = true;
    this.rightArm.rotation.x = -1.6;
    this.jump(5.5);
    setTimeout(() => {
      this.isAttacking = false;
      this.rightArm.rotation.x = 0;
    }, 380);
  }

  setMood(mood) {
    this.mood = mood;
    if (mood === 'happy' || mood === 'excited') {
      this.blushMat.opacity = 0.88;
      this.leftEye.scale.set(1.2, 0.55, 1.0); // cute happy squint
      this.rightEye.scale.set(1.2, 0.55, 1.0);
    } else {
      this.blushMat.opacity = 0.5;
      this.leftEye.scale.set(1, 1, 1);
      this.rightEye.scale.set(1, 1, 1);
    }
  }

  setFirstPersonHidden(hidden) {
    this.isFirstPersonHidden = hidden;
    this.group.visible = !hidden;
  }

  // Smoothly turn companion's head toward a world target (e.g. player or landmark)
  setHeadLook(targetWorldPos, delta) {
    if (!targetWorldPos || this.isFirstPersonHidden) {
      this.head.rotation.y = THREE.MathUtils.lerp(this.head.rotation.y, 0, Math.min(1, delta * 5));
      this.head.rotation.x = THREE.MathUtils.lerp(this.head.rotation.x, 0, Math.min(1, delta * 5));
      return;
    }
    const dx = targetWorldPos.x - this.position.x;
    const dz = targetWorldPos.z - this.position.z;
    const worldYaw = Math.atan2(dx, dz);
    let relYaw = worldYaw - this.rotation.y;
    while (relYaw > Math.PI) relYaw -= Math.PI * 2;
    while (relYaw < -Math.PI) relYaw += Math.PI * 2;
    const clampedYaw = THREE.MathUtils.clamp(relYaw, -0.85, 0.85);
    this.head.rotation.y = THREE.MathUtils.lerp(this.head.rotation.y, clampedYaw, Math.min(1, delta * 6));
  }

  getHandWorldPos(side = 'right') {
    const mesh = side === 'left' ? this.leftHandMesh : this.rightHandMesh;
    const v = new THREE.Vector3();
    mesh.getWorldPosition(v);
    return v;
  }

  animate(delta, isMoving, speed, partnerPos, playFootstepSound = false) {
    this.isMoving = isMoving;

    if (this.isJumping) {
      this.position.y += this.jumpVelocity * delta;
      this.jumpVelocity -= 22.0 * delta;
      if (this.position.y <= this.baseY) {
        this.position.y = this.baseY;
        this.isJumping = false;
        this.jumpVelocity = 0;
      }
    } else {
      // Gently follow terrain height
      this.position.y = THREE.MathUtils.lerp(this.position.y, this.baseY, Math.min(1, delta * 14));
    }

    if (this.isFallen) {
      const t = Date.now() * 0.005;
      this.head.rotation.z = Math.sin(t) * 0.12;
      this.leftArm.rotation.x = Math.sin(t * 1.4) * 0.15;
      this.rightArm.rotation.x = -Math.sin(t * 1.4) * 0.15;
      return;
    }
    this.head.rotation.z = 0;

    if (this.isSitting) {
      const t = Date.now() * 0.003;
      this.torso.position.y = 0.58 + Math.sin(t) * 0.015;
      this.head.rotation.x = Math.sin(t * 0.8) * 0.03;
      if (this.marshmallowStick && this.marshmallowStick.visible) {
        this.rightArm.rotation.x = -0.6 + Math.sin(t * 2.0) * 0.05;
      }
      return;
    }

    if (this.isPetting) {
      const t = Date.now() * 0.004;
      this.torso.position.y = 0.62 + Math.sin(t) * 0.01;
      this.rightArm.rotation.x = -0.65 + Math.sin(t * 2.5) * 0.08;
      return;
    }

    if (this.isDancing) {
      const t = Date.now() * 0.006;
      this.torso.rotation.y = Math.sin(t) * 0.8;
      this.torso.position.y = 0.95 + Math.abs(Math.sin(t * 2)) * 0.2;
      this.leftArm.rotation.z = Math.PI * 0.6 + Math.sin(t * 3) * 0.4;
      this.rightArm.rotation.z = -Math.PI * 0.6 - Math.sin(t * 3) * 0.4;
      return;
    }

    this.torso.rotation.y = THREE.MathUtils.lerp(this.torso.rotation.y, 0, Math.min(1, delta * 10));

    if (this.isMoving) {
      this.walkCycle += delta * speed * 2.6;
      const legAngle = Math.sin(this.walkCycle) * 0.62;
      this.leftLeg.rotation.x = legAngle;
      this.rightLeg.rotation.x = -legAngle;

      if (!this.isHoldingHands) {
        this.leftArm.rotation.x = -legAngle * 0.7;
        this.rightArm.rotation.x = legAngle * 0.7;
        this.leftArm.rotation.z = THREE.MathUtils.lerp(this.leftArm.rotation.z, 0, 0.15);
        this.rightArm.rotation.z = THREE.MathUtils.lerp(this.rightArm.rotation.z, 0, 0.15);
      }

      this.torso.position.y = 0.95 + Math.abs(Math.sin(this.walkCycle)) * 0.055;

      if (playFootstepSound && Math.abs(Math.sin(this.walkCycle)) > 0.94) {
        if (!this.stepped) {
          if (window.soundEngine) window.soundEngine.playTerrainFootstep(this.currentTerrain);
          this.stepped = true;
        }
      } else {
        this.stepped = false;
      }
    } else {
      const t = Date.now() * 0.0025;
      this.torso.position.y = 0.95 + Math.sin(t) * 0.02;
      this.leftLeg.rotation.x = THREE.MathUtils.lerp(this.leftLeg.rotation.x, 0, 0.18);
      this.rightLeg.rotation.x = THREE.MathUtils.lerp(this.rightLeg.rotation.x, 0, 0.18);

      if (!this.isHoldingHands) {
        this.leftArm.rotation.x = THREE.MathUtils.lerp(this.leftArm.rotation.x, 0, 0.15);
        this.rightArm.rotation.x = THREE.MathUtils.lerp(this.rightArm.rotation.x, 0, 0.15);
        this.leftArm.rotation.z = THREE.MathUtils.lerp(this.leftArm.rotation.z, 0, 0.15);
        this.rightArm.rotation.z = THREE.MathUtils.lerp(this.rightArm.rotation.z, 0, 0.15);
      }
    }

    // Holding hands inner arm reach toward partner in 3D space
    if (this.isHoldingHands && partnerPos) {
      if (this.isBoy) {
        this.rightArm.rotation.x = -0.35;
        this.rightArm.rotation.z = -0.62;
      } else {
        this.leftArm.rotation.x = -0.35;
        this.leftArm.rotation.z = 0.62;
      }
    }
  }

  jump(strength = 7.2) {
    if (!this.isJumping) {
      this.isJumping = true;
      this.jumpVelocity = strength;
    }
  }

  setHoldingHands(active) {
    this.isHoldingHands = active;
    this.setMood(active ? 'happy' : 'normal');
  }

  dance() {
    this.triggerEmote('dance');
  }

  triggerEmote(type) {
    if (type === 'dance') {
      this.isDancing = true;
      setTimeout(() => { this.isDancing = false; }, 2800);
    }
  }
}

// ===================================================================
// FIRST-PERSON VIEWMODEL ARMS & PROPS RIG (Attached to Camera)
// Renders visible 1st-person arms when holding partner's hand or props!
// ===================================================================
class FirstPersonRig {
  constructor(camera) {
    this.camera = camera;
    this.group = new THREE.Group();
    this.camera.add(this.group);

    this.skinMat = new THREE.MeshStandardMaterial({ color: 0xf2b59b, roughness: 0.65 });
    this.sleeveMat = new THREE.MeshStandardMaterial({ color: 0x5a6d38, roughness: 0.7 });

    // Left / Partner-side hand reaching out when holding hands
    this.reachArm = new THREE.Group();
    const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.045, 0.32, 10), this.sleeveMat);
    armMesh.rotation.x = Math.PI / 2;
    armMesh.position.z = -0.16;
    const handMesh = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), this.skinMat);
    handMesh.position.z = -0.33;
    this.reachArm.add(armMesh, handMesh);
    this.reachArm.position.set(0.24, -0.24, -0.12);
    this.reachArm.rotation.set(0.15, -0.22, 0.1);
    this.reachArm.visible = false;
    this.group.add(this.reachArm);

    // Marshmallow Stick Prop (Right Hand)
    this.toastRig = new THREE.Group();
    const fpSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.28, 10), this.sleeveMat);
    fpSleeve.rotation.x = Math.PI / 2;
    fpSleeve.position.set(0, 0, -0.14);
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.011, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.85 })
    );
    stick.rotation.x = Math.PI / 2;
    stick.position.set(0, 0.02, -0.45);
    this.fpMallowMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.75, emissive: 0xffecb3, emissiveIntensity: 0.15 });
    const mallow = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.06, 10), this.fpMallowMat);
    mallow.rotation.x = Math.PI / 2;
    mallow.position.set(0, 0.02, -0.72);
    this.toastRig.add(fpSleeve, stick, mallow);
    this.toastRig.position.set(0.22, -0.22, -0.1);
    this.toastRig.visible = false;
    this.group.add(this.toastRig);

    // Twilight Wishing Lantern Prop (Right Hand)
    this.lanternRig = new THREE.Group();
    const lanSleeve = fpSleeve.clone();
    const lanBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.065, 0.16, 8),
      new THREE.MeshStandardMaterial({ color: 0xffb74d, emissive: 0xff9100, emissiveIntensity: 1.4 })
    );
    lanBody.position.set(0, -0.05, -0.36);
    const lanLight = new THREE.PointLight(0xffb74d, 0.9, 4.5);
    lanLight.position.set(0, -0.05, -0.36);
    this.lanternRig.add(lanSleeve, lanBody, lanLight);
    this.lanternRig.position.set(0.24, -0.20, -0.12);
    this.lanternRig.visible = false;
    this.group.add(this.lanternRig);
  }

  setCharacterStyle(isBoy) {
    this.sleeveMat.color.setHex(isBoy ? 0x5a6d38 : 0xe0567a);
    this.reachArm.position.x = isBoy ? 0.25 : -0.25;
    this.reachArm.rotation.y = isBoy ? -0.24 : 0.24;
  }

  update(enabled, isHoldingHands, activeProp, toastPct, walkCycle, isMoving, time) {
    this.group.visible = enabled;
    if (!enabled) return;

    this.reachArm.visible = isHoldingHands && !activeProp;
    this.toastRig.visible = activeProp === 'marshmallow';
    this.lanternRig.visible = activeProp === 'lantern';

    if (this.toastRig.visible && this.fpMallowMat) {
      if (toastPct < 0.65) {
        this.fpMallowMat.color.setHex(0xfff8e7).lerp(new THREE.Color(0xffcc80), toastPct / 0.65);
      } else if (toastPct <= 0.88) {
        this.fpMallowMat.color.setHex(0xd48836);
      } else {
        this.fpMallowMat.color.setHex(0x2a1d17);
      }
    }

    const bobY = isMoving ? Math.sin(walkCycle * 2) * 0.012 : Math.sin(time * 2.2) * 0.004;
    const bobX = isMoving ? Math.cos(walkCycle) * 0.01 : 0;
    this.group.position.set(bobX, bobY, 0);
  }
}

// ===================================================================
// DIEGETIC FLOATING 3D SPEECH BUBBLES (Anchored Above Leo & Mia)
// ===================================================================
class SpeechBubbleManager {
  constructor() {
    this.layer = document.getElementById('speech-bubbles-layer');
    this.bubbles = []; // { el, char, expiresAt }
  }

  say(character, text, durationMs = 4200) {
    if (!this.layer || !character) return;

    // Remove existing bubble for this character so they don't stack
    this.bubbles = this.bubbles.filter(b => {
      if (b.char === character) {
        b.el.remove();
        return false;
      }
      return true;
    });

    const el = document.createElement('div');
    el.className = 'speech-bubble';
    el.innerHTML = `<strong>${character.name}</strong>${text}`;
    this.layer.appendChild(el);

    if (window.soundEngine) {
      window.soundEngine.playVoiceCue(character.isBoy);
    }

    this.bubbles.push({
      el,
      char: character,
      expiresAt: performance.now() + durationMs
    });
  }

  update(camera) {
    if (!this.layer) return;
    const now = performance.now();
    const w = window.innerWidth;
    const h = window.innerHeight;
    const v = new THREE.Vector3();

    this.bubbles = this.bubbles.filter(b => {
      if (now > b.expiresAt) {
        b.el.style.opacity = '0';
        setTimeout(() => b.el.remove(), 350);
        return false;
      }

      // If speaking character is hidden in 1st-person POV, pin near top-center/bottom-left neatly
      if (b.char.isFirstPersonHidden) {
        b.el.style.left = `${w * 0.5}px`;
        b.el.style.top = `${h * 0.78}px`;
        b.el.style.opacity = '1';
        return true;
      }

      v.copy(b.char.position);
      v.y += 1.25;
      v.project(camera);

      // Behind camera check
      if (v.z > 1) {
        b.el.style.opacity = '0';
        return true;
      }

      const sx = THREE.MathUtils.clamp((v.x * 0.5 + 0.5) * w, 105, w - 105);
      const sy = THREE.MathUtils.clamp((-v.y * 0.5 + 0.5) * h, 78, h - 110);

      b.el.style.left = `${sx}px`;
      b.el.style.top = `${sy}px`;
      b.el.style.opacity = '1';
      return true;
    });
  }
}

window.CoupleCharacter = CoupleCharacter;
window.FirstPersonRig = FirstPersonRig;
window.SpeechBubbleManager = SpeechBubbleManager;
