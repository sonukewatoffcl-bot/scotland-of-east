// ===================================================================
// CHARACTERS: 3D Procedural Stylized Explorer Couple (Leo & Mia)
// Complete with Beanie Hats, Jackets, Backpacks, Limb Rigging & Animations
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
    this.baseY = 0;
    this.isHoldingHands = false;
    this.isDancing = false;
    this.isSitting = false;
    this.isPetting = false;
    this.marshmallowStick = null;
    this.walkCycle = 0;

    this.buildModel();
    this.buildMarshmallowStick();
  }

  buildMarshmallowStick() {
    const stickGroup = new THREE.Group();
    // Wooden skewer
    const stickGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.55, 6);
    stickGeo.translate(0, 0.25, 0);
    stickGeo.rotateX(Math.PI / 2.8);
    const stickMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.9 });
    const stickMesh = new THREE.Mesh(stickGeo, stickMat);
    stickGroup.add(stickMesh);

    // Fluffy toasted marshmallow
    const mallowGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.08, 10);
    mallowGeo.rotateX(Math.PI / 2.8);
    const mallowMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e7,
      roughness: 0.8,
      emissive: 0xffecb3,
      emissiveIntensity: 0.2
    });
    const mallowMesh = new THREE.Mesh(mallowGeo, mallowMat);
    mallowMesh.position.set(0, 0.28, 0.44);
    stickGroup.add(mallowMesh);

    stickGroup.visible = false;
    this.rightArm.add(stickGroup);
    this.marshmallowStick = stickGroup;
  }

  setMarshmallowStick(show) {
    if (this.marshmallowStick) {
      this.marshmallowStick.visible = show;
      if (show) {
        this.rightArm.rotation.x = -0.55;
        this.rightArm.rotation.z = -0.2;
      }
    }
  }

  setSitting(sitting) {
    this.isSitting = sitting;
    if (sitting) {
      this.leftLeg.rotation.x = Math.PI / 2.2;
      this.rightLeg.rotation.x = Math.PI / 2.2;
      this.torso.position.y = 0.58;
      this.leftArm.rotation.x = 0.2;
      this.rightArm.rotation.x = 0.2;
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
      this.rightArm.rotation.x = -0.65;
      this.rightArm.rotation.z = -0.15;
    } else {
      this.leftLeg.rotation.x = 0;
      this.rightLeg.rotation.x = 0;
      this.torso.position.y = 0.95;
    }
  }

  buildModel() {
    // Shared materials
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf2b59b,
      roughness: 0.65,
      metalness: 0.05
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x1f1b24,
      roughness: 0.8
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xff80ab, transparent: true, opacity: 0.55 });

    // Custom jacket & hat materials
    let jacketMat, hatMat, pantsMat, bootMat;

    if (this.isBoy) {
      // Leo: Olive utility jacket, grey beanie, autumn leaf
      jacketMat = new THREE.MeshStandardMaterial({ color: 0x5a6d38, roughness: 0.7 });
      hatMat = new THREE.MeshStandardMaterial({ color: 0x616670, roughness: 0.85 });
      pantsMat = new THREE.MeshStandardMaterial({ color: 0x3e3f42, roughness: 0.8 });
      bootMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.7 });
    } else {
      // Mia: Rose puffer jacket, mauve knit beanie
      jacketMat = new THREE.MeshStandardMaterial({ color: 0xe0567a, roughness: 0.5 });
      hatMat = new THREE.MeshStandardMaterial({ color: 0xb35a75, roughness: 0.85 });
      pantsMat = new THREE.MeshStandardMaterial({ color: 0x24202b, roughness: 0.7 });
      bootMat = new THREE.MeshStandardMaterial({ color: 0x7a4352, roughness: 0.6 });
    }

    // 1. Torso
    this.torso = new THREE.Group();
    this.torso.position.y = 0.95;

    let bodyGeo;
    if (this.isBoy) {
      bodyGeo = new THREE.CylinderGeometry(0.28, 0.25, 0.62, 14);
    } else {
      // Puffer segments
      bodyGeo = new THREE.SphereGeometry(0.30, 14, 12);
      bodyGeo.scale(1.0, 1.15, 0.9);
    }
    const bodyMesh = new THREE.Mesh(bodyGeo, jacketMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    this.torso.add(bodyMesh);

    // Collar
    const collarGeo = new THREE.TorusGeometry(0.18, 0.05, 8, 16);
    collarGeo.rotateX(Math.PI / 2);
    const collarMesh = new THREE.Mesh(collarGeo, hatMat);
    collarMesh.position.y = 0.32;
    this.torso.add(collarMesh);

    // Backpack (Boy) or Satchel (Girl)
    if (this.isBoy) {
      const packGeo = new THREE.BoxGeometry(0.32, 0.38, 0.18);
      const packMat = new THREE.MeshStandardMaterial({ color: 0x3d3d42, roughness: 0.9 });
      const packMesh = new THREE.Mesh(packGeo, packMat);
      packMesh.position.set(0, 0.02, -0.22);
      packMesh.castShadow = true;
      this.torso.add(packMesh);
    } else {
      // Cute heart pendant / satchel
      const heartGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12);
      const heartMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.6, roughness: 0.3 });
      const heartMesh = new THREE.Mesh(heartGeo, heartMat);
      heartMesh.position.set(0, 0.12, 0.28);
      heartMesh.rotation.x = Math.PI / 2;
      this.torso.add(heartMesh);
    }

    // 2. Head
    this.head = new THREE.Group();
    this.head.position.y = 0.52;

    const headGeo = new THREE.SphereGeometry(0.26, 16, 14);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headMesh.castShadow = true;
    this.head.add(headMesh);

    // Beanie Hat
    const hatGeo = new THREE.SphereGeometry(0.28, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const hatMesh = new THREE.Mesh(hatGeo, hatMat);
    hatMesh.position.y = 0.05;
    hatMesh.castShadow = true;
    this.head.add(hatMesh);

    // Beanie Pom-pom or brim
    const pomGeo = new THREE.SphereGeometry(0.07, 10, 10);
    const pomMesh = new THREE.Mesh(pomGeo, hatMat);
    pomMesh.position.y = 0.33;
    this.head.add(pomMesh);

    // Beanie Autumn leaf pin for boy
    if (this.isBoy) {
      const leafGeo = new THREE.ConeGeometry(0.05, 0.12, 5);
      const leafMat = new THREE.MeshStandardMaterial({ color: 0xd97724 });
      const leafMesh = new THREE.Mesh(leafGeo, leafMat);
      leafMesh.position.set(0.18, 0.18, 0.14);
      leafMesh.rotation.z = -0.6;
      this.head.add(leafMesh);
    }

    // Eyes
    const eyeGeo = new THREE.SphereGeometry(0.035, 8, 8);
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.09, 0.02, 0.23);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.09, 0.02, 0.23);
    this.head.add(leftEye);
    this.head.add(rightEye);

    // Blushing cheeks
    const blushGeo = new THREE.CircleGeometry(0.045, 10);
    const leftBlush = new THREE.Mesh(blushGeo, blushMat);
    leftBlush.position.set(-0.14, -0.05, 0.22);
    leftBlush.rotation.y = -0.3;
    const rightBlush = new THREE.Mesh(blushGeo, blushMat);
    rightBlush.position.set(0.14, -0.05, 0.22);
    rightBlush.rotation.y = 0.3;
    this.head.add(leftBlush);
    this.head.add(rightBlush);

    this.torso.add(this.head);

    // 3. Arms
    const armGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.38, 10);
    armGeo.translate(0, -0.16, 0);

    // Left Arm
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.33, 0.22, 0);
    const leftArmMesh = new THREE.Mesh(armGeo, jacketMat);
    leftArmMesh.castShadow = true;
    this.leftArm.add(leftArmMesh);
    const leftHandGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const leftHand = new THREE.Mesh(leftHandGeo, skinMat);
    leftHand.position.y = -0.36;
    this.leftArm.add(leftHand);
    this.torso.add(this.leftArm);

    // Right Arm
    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.33, 0.22, 0);
    const rightArmMesh = new THREE.Mesh(armGeo, jacketMat);
    rightArmMesh.castShadow = true;
    this.rightArm.add(rightArmMesh);
    const rightHandGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const rightHand = new THREE.Mesh(rightHandGeo, skinMat);
    rightHand.position.y = -0.36;
    this.rightArm.add(rightHand);
    this.torso.add(this.rightArm);

    this.group.add(this.torso);

    // 4. Legs
    const legGeo = new THREE.CylinderGeometry(0.075, 0.065, 0.46, 10);
    legGeo.translate(0, -0.22, 0);

    // Left Leg
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.14, 0.68, 0);
    const leftLegMesh = new THREE.Mesh(legGeo, pantsMat);
    leftLegMesh.castShadow = true;
    this.leftLeg.add(leftLegMesh);
    const leftBootGeo = new THREE.BoxGeometry(0.12, 0.12, 0.20);
    const leftBoot = new THREE.Mesh(leftBootGeo, bootMat);
    leftBoot.position.set(0, -0.45, 0.04);
    leftBoot.castShadow = true;
    this.leftLeg.add(leftBoot);
    this.group.add(this.leftLeg);

    // Right Leg
    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.14, 0.68, 0);
    const rightLegMesh = new THREE.Mesh(legGeo, pantsMat);
    rightLegMesh.castShadow = true;
    this.rightLeg.add(rightLegMesh);
    const rightBootGeo = new THREE.BoxGeometry(0.12, 0.12, 0.20);
    const rightBoot = new THREE.Mesh(rightBootGeo, bootMat);
    rightBoot.position.set(0, -0.45, 0.04);
    rightBoot.castShadow = true;
    this.rightLeg.add(rightBoot);
    this.group.add(this.rightLeg);
  }

  // Animation Update Loop
  animate(delta, isMoving, speed, partnerPos) {
    this.isMoving = isMoving;

    // Handle jump physics
    if (this.isJumping) {
      this.position.y += this.jumpVelocity * delta;
      this.jumpVelocity -= 22.0 * delta;
      if (this.position.y <= this.baseY) {
        this.position.y = this.baseY;
        this.isJumping = false;
        this.jumpVelocity = 0;
      }
    }

    if (this.isSitting) {
      const t = Date.now() * 0.003;
      this.torso.position.y = 0.58 + Math.sin(t) * 0.015;
      this.head.rotation.x = Math.sin(t * 0.8) * 0.03;
      if (this.marshmallowStick && this.marshmallowStick.visible) {
        this.rightArm.rotation.x = -0.55 + Math.sin(t * 1.5) * 0.04;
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

    if (this.isMoving) {
      this.walkCycle += delta * speed * 8.5;

      // Leg stride swing
      const legAngle = Math.sin(this.walkCycle) * 0.65;
      this.leftLeg.rotation.x = legAngle;
      this.rightLeg.rotation.x = -legAngle;

      // Arm swing (opposite to legs unless holding hands)
      if (!this.isHoldingHands) {
        this.leftArm.rotation.x = -legAngle * 0.75;
        this.rightArm.rotation.x = legAngle * 0.75;
      }

      // Torso bobbing
      this.torso.position.y = 0.95 + Math.abs(Math.sin(this.walkCycle)) * 0.06;
      this.head.rotation.y = Math.sin(this.walkCycle * 0.5) * 0.08;

      // Subtle footstep sound timing
      if (Math.abs(Math.sin(this.walkCycle)) > 0.95) {
        if (!this.stepped) {
          window.soundEngine.playFootstep();
          this.stepped = true;
        }
      } else {
        this.stepped = false;
      }
    } else {
      // Idle Breathing
      const t = Date.now() * 0.0025;
      this.torso.position.y = 0.95 + Math.sin(t) * 0.02;
      this.head.rotation.x = Math.sin(t * 0.8) * 0.04;
      this.leftLeg.rotation.x = THREE.MathUtils.lerp(this.leftLeg.rotation.x, 0, 0.15);
      this.rightLeg.rotation.x = THREE.MathUtils.lerp(this.rightLeg.rotation.x, 0, 0.15);

      if (!this.isHoldingHands) {
        this.leftArm.rotation.x = THREE.MathUtils.lerp(this.leftArm.rotation.x, 0, 0.15);
        this.rightArm.rotation.x = THREE.MathUtils.lerp(this.rightArm.rotation.x, 0, 0.15);
        this.leftArm.rotation.z = THREE.MathUtils.lerp(this.leftArm.rotation.z, 0, 0.15);
        this.rightArm.rotation.z = THREE.MathUtils.lerp(this.rightArm.rotation.z, 0, 0.15);
      }
    }

    // Holding hands pose adjustments
    if (this.isHoldingHands && partnerPos) {
      const dx = partnerPos.x - this.position.x;
      const dz = partnerPos.z - this.position.z;

      // Reach inner arm toward partner
      if (this.isBoy) {
        // Boy reaches right arm
        this.rightArm.rotation.x = 0.2;
        this.rightArm.rotation.z = -0.55;
      } else {
        // Girl reaches left arm
        this.leftArm.rotation.x = 0.2;
        this.leftArm.rotation.z = 0.55;
      }
    }
  }

  jump(strength = 7.5) {
    if (!this.isJumping) {
      this.isJumping = true;
      this.jumpVelocity = strength;
    }
  }

  setHoldingHands(active) {
    this.isHoldingHands = active;
  }

  dance() {
    this.triggerEmote('dance');
  }

  triggerEmote(type) {
    if (type === 'dance') {
      this.isDancing = true;
      setTimeout(() => { this.isDancing = false; }, 3200);
    }
  }
}

window.CoupleCharacter = CoupleCharacter;

