// ===================================================================
// WORLD ECOSYSTEM: Connecting Bridges, Reactive Grass & Wildlife,
// 6 Searchable Hidden Love Hearts & Simple Fun Couple Activities
// ===================================================================

class WorldEcosystem {
  constructor(scene, game) {
    this.scene = scene;
    this.game = game;

    this.bridgeMeshes = [];
    this.swayingFlora = [];
    this.wildlife = [];
    this.blossomPetals = [];
    this.wishingLanterns = [];
    this.hiddenHearts = [];
    this.discoveredHearts = new Set();
    this.s7Celebrated = false;

    this.buildConnectingBridges();
    this.buildReactiveFlora();
    this.buildWildlife();
    this.buildHiddenHearts();
    this.buildSimpleProps();
  }

  // 1. Connecting Bridges between all 7 Stages so couple can walk straight across
  buildConnectingBridges() {
    const plankMat = new THREE.MeshStandardMaterial({ color: 0x704526, roughness: 0.85 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x4f301b, roughness: 0.88 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0xffca28, emissive: 0xffa000, emissiveIntensity: 1.4 });

    const connectors = [
      { x: -37.5, z: 2.0,  y: 1.42, width: 2.8, depth: 2.4 },
      { x: -22.5, z: -1.8, y: 1.54, width: 2.8, depth: 2.4 },
      { x: -7.5,  z: 1.0,  y: 1.42, width: 2.8, depth: 2.5 },
      { x: 7.5,   z: 1.2,  y: 1.42, width: 2.8, depth: 2.5 },
      { x: 22.5,  z: 1.4,  y: 1.42, width: 2.8, depth: 2.5 },
      { x: 37.5,  z: 1.0,  y: 1.42, width: 2.8, depth: 2.5 }
    ];

    connectors.forEach(c => {
      const grp = new THREE.Group();
      const numPlanks = 6;
      for (let i = 0; i < numPlanks; i++) {
        const px = c.x - c.width / 2 + (i + 0.5) * (c.width / numPlanks);
        const plank = new THREE.Mesh(
          new THREE.BoxGeometry(c.width / numPlanks - 0.05, 0.14, c.depth),
          plankMat
        );
        plank.position.set(px, c.y - 0.04, c.z);
        plank.receiveShadow = true;
        plank.userData = { isBridge: true, terrain: 'wood' };
        grp.add(plank);
        this.bridgeMeshes.push(plank);
      }

      [-c.width / 2 + 0.2, c.width / 2 - 0.2].forEach(ox => {
        [-c.depth / 2 + 0.12, c.depth / 2 - 0.12].forEach(oz => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.72, 6), postMat);
          post.position.set(c.x + ox, c.y + 0.34, c.z + oz);
          grp.add(post);

          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), glowMat);
          orb.position.set(c.x + ox, c.y + 0.74, c.z + oz);
          grp.add(orb);
        });
      });

      this.scene.add(grp);
    });
  }

  // 2. Reactive Grass & Wildflowers
  buildReactiveFlora() {
    const bladeGeo = new THREE.ConeGeometry(0.06, 0.34, 4);
    bladeGeo.translate(0, 0.17, 0);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x62ab37, roughness: 0.75 });
    const flowerColors = [0xff80ab, 0xffd54f, 0x80d8ff, 0xffffff];

    [-45, -15, 0, 15, 30, 45].forEach((cx, sIdx) => {
      for (let i = 0; i < 24; i++) {
        const angle = (i / 24) * Math.PI * 2 + sIdx;
        const dist = 1.6 + (i % 5) * 0.9;
        const tuft = new THREE.Group();
        tuft.position.set(cx + Math.cos(angle) * dist, 1.38, Math.sin(angle) * (dist * 0.65));

        const b1 = new THREE.Mesh(bladeGeo, grassMat);
        tuft.add(b1);

        if (i % 3 === 0) {
          const fMat = new THREE.MeshStandardMaterial({
            color: flowerColors[(i + sIdx) % flowerColors.length],
            emissive: flowerColors[(i + sIdx) % flowerColors.length],
            emissiveIntensity: 0.2
          });
          const bud = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), fMat);
          bud.position.y = 0.32;
          tuft.add(bud);
        }

        this.scene.add(tuft);
        this.swayingFlora.push({ group: tuft, phase: i * 0.7 + sIdx });
      }
    });
  }

  // 3. Butterflies & Fireflies
  buildWildlife() {
    const wingGeo = new THREE.PlaneGeometry(0.14, 0.1);
    const colors = [0xff80ab, 0x80d8ff, 0xffd54f, 0xb9f6ca];

    for (let i = 0; i < 35; i++) {
      const cx = -45 + (i % 7) * 15 + (Math.random() - 0.5) * 8;
      const cz = (Math.random() - 0.5) * 6;
      const cy = 2.0 + Math.random() * 1.2;

      const grp = new THREE.Group();
      grp.position.set(cx, cy, cz);

      const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
      const leftWing = new THREE.Mesh(wingGeo, mat);
      leftWing.position.x = -0.06;
      const rightWing = new THREE.Mesh(wingGeo, mat);
      rightWing.position.x = 0.06;
      grp.add(leftWing, rightWing);

      this.scene.add(grp);
      this.wildlife.push({
        group: grp,
        leftWing,
        rightWing,
        home: new THREE.Vector3(cx, cy, cz),
        phase: Math.random() * 10
      });
    }
  }

  // 4. 6 Hidden Searchable Love Hearts tucked around landmarks (S1..S6)
  // Easy to spot once you explore around the landmark, with gentle sparkles & proximity magnet
  buildHiddenHearts() {
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.25);
    heartShape.bezierCurveTo(0, 0.45, -0.35, 0.6, -0.35, 0.3);
    heartShape.bezierCurveTo(-0.35, 0.1, 0, -0.2, 0, -0.35);
    heartShape.bezierCurveTo(0, -0.2, 0.35, 0.1, 0.35, 0.3);
    heartShape.bezierCurveTo(0.35, 0.6, 0, 0.45, 0, 0.25);

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.12, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.05, bevelThickness: 0.05 });
    heartGeo.center();

    // Tucked naturally into scenic hiding spots across Stages 1 to 6
    const spots = [
      { id: 1, pos: new THREE.Vector3(-45.5, 2.05, -2.2), label: "Archway Camp Plateau" },    // Behind S1 Archway
      { id: 2, pos: new THREE.Vector3(-26.1, 2.05, -2.5), label: "Waterfall Cliff Campfire" }, // Far side of S2 bridge
      { id: 3, pos: new THREE.Vector3(-17.8, 2.15, -1.6), label: "Cozy Tent Terrace" },        // Beside S3 Tent
      { id: 4, pos: new THREE.Vector3(2.8,   2.05, -1.5), label: "Glowing Mushroom Grove" },   // Among S4 Mushrooms
      { id: 5, pos: new THREE.Vector3(15.0,  2.15, -2.2), label: "Sunflower Heart Arch" },     // Inside S5 Flower Arch
      { id: 6, pos: new THREE.Vector3(26.2,  2.10, 0.5),  label: "Twilight Fox Hollow" }       // Near S6 Fox & Lanterns
    ];

    spots.forEach(s => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xff3377,
        emissive: 0xff1744,
        emissiveIntensity: 0.95,
        roughness: 0.25
      });
      const mesh = new THREE.Mesh(heartGeo, mat);
      mesh.position.copy(s.pos);
      mesh.scale.set(0.55, 0.55, 0.55);

      const light = new THREE.PointLight(0xff4081, 0.9, 3.8);
      mesh.add(light);

      this.scene.add(mesh);
      this.hiddenHearts.push({
        id: s.id,
        label: s.label,
        mesh,
        light,
        baseY: s.pos.y,
        collected: false
      });
    });
  }

  buildSimpleProps() {
    // Stage 1 Falling Petals
    const petalGeo = new THREE.CircleGeometry(0.065, 5);
    const petalMat = new THREE.MeshBasicMaterial({ color: 0xffb3d9, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 20; i++) {
      const p = new THREE.Mesh(petalGeo, petalMat);
      p.position.set(-45 + (Math.random() - 0.5) * 3.4, 1.8 + Math.random() * 2.8, 0.95 + (Math.random() - 0.5) * 1.6);
      this.scene.add(p);
      this.blossomPetals.push({ mesh: p, speed: 0.4 + Math.random() * 0.4, phase: Math.random() * 6 });
    }
  }

  // Simple 1-tap land activity when near campfire / fox / mushrooms / archway
  getNearbyActivity(pos) {
    if (!pos) return null;
    if (Math.hypot(pos.x - (-14.55), pos.z - 0.05) < 2.6) {
      return { id: 'camp', icon: '🔥', label: 'Sit & Toast Marshmallows' };
    }
    if (Math.hypot(pos.x - 26.2, pos.z - 0.5) < 2.6) {
      return { id: 'lantern', icon: '🏮', label: 'Release Wishing Lantern' };
    }
    if (Math.hypot(pos.x - (-45.0), pos.z - 0.95) < 2.2) {
      return { id: 'dance', icon: '🌸', label: 'Dance Under Petals' };
    }
    if (Math.hypot(pos.x - 45.0, pos.z - 0.0) < 4.5) {
      return { id: 'candy', icon: '🍭', label: 'Aurora Celebration' };
    }
    return null;
  }

  runSimpleActivity(act, activeChar, partnerChar) {
    if (!act) return;
    if (act.id === 'camp') {
      partnerChar.setSitting(true);
      partnerChar.setMarshmallowStick(true, 0.75);
      this.game.speech.say(partnerChar, "Toasting marshmallows by the warm fire with you!", 3800);
      setTimeout(() => {
        partnerChar.setSitting(false);
        partnerChar.setMarshmallowStick(false);
      }, 3600);
    } else if (act.id === 'lantern') {
      const grp = new THREE.Group();
      grp.position.set(26.5, 2.2, 0.5);
      grp.add(new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.18, 0.42, 10),
        new THREE.MeshStandardMaterial({ color: 0xffb74d, emissive: 0xff9100, emissiveIntensity: 1.8 })
      ));
      grp.add(new THREE.PointLight(0xffb74d, 1.8, 12));
      this.scene.add(grp);
      this.wishingLanterns.push({ group: grp, age: 0 });
      this.game.speech.say(partnerChar, "Make a wish as our lantern floats up!", 3800);
    } else {
      partnerChar.dance();
      this.game.triggerHeartCelebration(16);
      if (window.soundEngine) window.soundEngine.playFanfare();
      this.game.speech.say(partnerChar, "Every land is magical with you!", 3500);
    }
  }

  update(time, delta, boyPos, girlPos, isSprinting, isHoldingHands) {
    const coupleCenter = new THREE.Vector3().addVectors(boyPos, girlPos).multiplyScalar(0.5);

    // Swaying Grass
    for (let i = 0; i < this.swayingFlora.length; i++) {
      const f = this.swayingFlora[i];
      if (Math.abs(f.group.position.x - coupleCenter.x) > 15) continue;
      let bendX = Math.sin(time * 1.8 + f.phase) * 0.06;
      let bendZ = Math.cos(time * 1.4 + f.phase) * 0.06;
      [boyPos, girlPos].forEach(p => {
        const dx = f.group.position.x - p.x;
        const dz = f.group.position.z - p.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.85 && dist > 0.01) {
          const push = (1 - dist / 0.85) * 0.7;
          bendZ -= (dx / dist) * push;
          bendX += (dz / dist) * push;
        }
      });
      f.group.rotation.x = THREE.MathUtils.lerp(f.group.rotation.x, bendX, Math.min(1, delta * 12));
      f.group.rotation.z = THREE.MathUtils.lerp(f.group.rotation.z, bendZ, Math.min(1, delta * 12));
    }

    // Butterflies & Fireflies
    this.wildlife.forEach(w => {
      const flap = Math.sin(time * 18 + w.phase) * 0.85;
      w.leftWing.rotation.y = flap;
      w.rightWing.rotation.y = -flap;
      const d = w.group.position.distanceTo(coupleCenter);
      if (d < 5.0 && isHoldingHands && !isSprinting) {
        const ang = time * 1.3 + w.phase;
        w.group.position.lerp(new THREE.Vector3(
          coupleCenter.x + Math.cos(ang) * 1.7,
          coupleCenter.y + 1.5 + Math.sin(time * 2 + w.phase) * 0.25,
          coupleCenter.z + Math.sin(ang) * 1.7
        ), delta * 2.2);
      } else {
        w.group.position.lerp(new THREE.Vector3(
          w.home.x + Math.sin(time * 0.8 + w.phase) * 1.4,
          w.home.y + Math.sin(time * 1.6 + w.phase) * 0.35,
          w.home.z + Math.cos(time * 0.7 + w.phase) * 1.2
        ), delta * 2.0);
      }
    });

    // Falling Petals
    this.blossomPetals.forEach(p => {
      p.mesh.position.y -= p.speed * delta;
      if (p.mesh.position.y < 1.35) p.mesh.position.y = 4.3;
    });

    // Wishing Lanterns
    this.wishingLanterns.forEach(l => {
      l.age += delta;
      l.group.position.y += delta * 1.2;
      if (l.age > 14) l.group.visible = false;
    });

    // Hidden Searchable Love Hearts (Magnetic glow & auto-collect when searched!)
    this.hiddenHearts.forEach(h => {
      if (h.collected) return;
      h.mesh.rotation.y = time * 2.5;
      h.mesh.position.y = h.baseY + Math.sin(time * 3.0 + h.id) * 0.12;

      const d = coupleCenter.distanceTo(h.mesh.position);
      // Softly brighter when searching nearby!
      h.light.intensity = d < 6.0 ? 1.5 : 0.45;

      if (d < 2.1) {
        h.mesh.position.lerp(coupleCenter.clone().setY(coupleCenter.y + 1.1), delta * 6.5);
        if (d < 0.75) {
          h.collected = true;
          h.mesh.visible = false;
          this.discoveredHearts.add(h.id);
          this.game.onHeartDiscovered(h.id, h.label);
        }
      }
    });

    // Grand Finale when reaching Stage 7 with all 6 Hearts
    if (!this.s7Celebrated && coupleCenter.x > 41.0 && this.discoveredHearts.size >= 6) {
      this.s7Celebrated = true;
      this.game.onAllStagesGrandFinale();
    }
  }
}

window.WorldEcosystem = WorldEcosystem;
