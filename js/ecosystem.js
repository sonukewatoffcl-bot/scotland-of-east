// ===================================================================
// WORLD ECOSYSTEM: Inter-Stage Bridges, Reactive Flora & Wildlife,
// and 6 Discovery-Based Interactive Couple Heart Challenges (0/6)
// ===================================================================

class WorldEcosystem {
  constructor(scene, game) {
    this.scene = scene;
    this.game = game;

    this.bridgeMeshes = [];
    this.swayingFlora = [];
    this.reactiveMushrooms = [];
    this.wildlife = [];
    this.blossomPetals = [];
    this.koiFish = [];
    this.wishingLanterns = [];
    this.floatingHearts = [];

    // 6 Discovery Heart Challenges state (one per stage S1..S6)
    this.discoveredHearts = new Set();

    // Challenge progress states
    this.s1ArchTimer = 0;
    this.s2FishTimer = 0;
    this.s2FishActive = false;

    this.s3Toasting = false;
    this.s3ToastProgress = 0;

    this.s4MushroomsLit = new Set();
    this.s5SunflowersTurned = new Set();
    this.s6LanternReleased = false;
    this.s7Celebrated = false;

    this.buildConnectingBridges();
    this.buildReactiveFlora();
    this.buildWildlife();
    this.buildChallengeProps();
  }

  // -----------------------------------------------------------------
  // 1. Physical Connecting Bridges between Stages (Seamless Walk!)
  // -----------------------------------------------------------------
  buildConnectingBridges() {
    const plankMat = new THREE.MeshStandardMaterial({ color: 0x704526, roughness: 0.85 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x4f301b, roughness: 0.88 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0xffca28, emissive: 0xffa000, emissiveIntensity: 1.5 });

    // Bridge X junctions connecting adjacent islands cleanly at valid Z heights
    const connectors = [
      { x: -37.5, z: 2.0,  y: 1.42, width: 2.6, depth: 2.2 }, // S1 -> S2 FG cliff
      { x: -22.5, z: -1.8, y: 1.54, width: 2.6, depth: 2.2 }, // S2 Far cliff -> S3
      { x: -7.5,  z: 1.0,  y: 1.42, width: 2.6, depth: 2.4 }, // S3 -> S4
      { x: 7.5,   z: 1.2,  y: 1.42, width: 2.6, depth: 2.4 }, // S4 -> S5
      { x: 22.5,  z: 1.4,  y: 1.42, width: 2.6, depth: 2.4 }, // S5 -> S6
      { x: 37.5,  z: 1.0,  y: 1.42, width: 2.6, depth: 2.4 }  // S6 -> S7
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
        plank.castShadow = true;
        plank.userData = { isBridge: true, terrain: 'wood' };
        grp.add(plank);
        this.bridgeMeshes.push(plank);
      }

      // Corner guide lantern posts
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

  // -----------------------------------------------------------------
  // 2. Reactive Grass, Wildflowers & Stage 4 Glowing Mushrooms
  // -----------------------------------------------------------------
  buildReactiveFlora() {
    const bladeGeo = new THREE.ConeGeometry(0.06, 0.36, 4);
    bladeGeo.translate(0, 0.18, 0);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x62ab37, roughness: 0.75 });
    const flowerColors = [0xff80ab, 0xffd54f, 0x80d8ff, 0xffffff];

    const stageCenters = [-45, -15, 0, 15, 30, 45];
    stageCenters.forEach((cx, sIdx) => {
      for (let i = 0; i < 28; i++) {
        const angle = (i / 28) * Math.PI * 2 + sIdx;
        const dist = 1.6 + (i % 5) * 0.95;
        const fx = cx + Math.cos(angle) * dist;
        const fz = Math.sin(angle) * (dist * 0.68);
        const fy = 1.38;

        const tuft = new THREE.Group();
        tuft.position.set(fx, fy, fz);

        const b1 = new THREE.Mesh(bladeGeo, grassMat);
        b1.rotation.z = 0.12;
        tuft.add(b1);

        if (i % 3 === 0) {
          const fMat = new THREE.MeshStandardMaterial({
            color: flowerColors[(i + sIdx) % flowerColors.length],
            emissive: flowerColors[(i + sIdx) % flowerColors.length],
            emissiveIntensity: 0.18
          });
          const bud = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), fMat);
          bud.position.y = 0.34;
          tuft.add(bud);
        }

        this.scene.add(tuft);
        this.swayingFlora.push({
          group: tuft,
          baseRotX: 0,
          baseRotZ: 0,
          phase: i * 0.7 + sIdx
        });
      }
    });

    // Stage 4: 3 Musical Bioluminescent Mushrooms (Interactive Challenge #4)
    const musicalSpots = [
      { id: 'cyan',   x: -3.2, y: 1.42, z: -1.6, color: 0x00e5ff, freq: 523.25 },
      { id: 'amber',  x: -0.6, y: 1.42, z: 1.35, color: 0xffca28, freq: 659.25 },
      { id: 'violet', x: 3.1,  y: 1.42, z: -1.3, color: 0xe040fb, freq: 783.99 }
    ];

    musicalSpots.forEach(m => {
      const grp = new THREE.Group();
      grp.position.set(m.x, m.y, m.z);

      const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.22, 0.7, 10),
        new THREE.MeshStandardMaterial({ color: 0xd7cce0, roughness: 0.6 })
      );
      stalk.position.y = 0.35;
      grp.add(stalk);

      const capMat = new THREE.MeshStandardMaterial({
        color: m.color,
        emissive: m.color,
        emissiveIntensity: 0.55,
        roughness: 0.25
      });
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), capMat);
      cap.position.y = 0.66;
      grp.add(cap);

      const ringLight = new THREE.PointLight(m.color, 0.9, 4.5);
      ringLight.position.y = 0.9;
      grp.add(ringLight);

      this.scene.add(grp);
      this.reactiveMushrooms.push({
        id: m.id,
        group: grp,
        capMat,
        ringLight,
        freq: m.freq,
        lit: false,
        bounceTimer: 0
      });
    });
  }

  // -----------------------------------------------------------------
  // 3. Reactive Wildlife (Butterflies & Fireflies)
  // -----------------------------------------------------------------
  buildWildlife() {
    const wingGeo = new THREE.PlaneGeometry(0.14, 0.1);
    const colors = [0xff80ab, 0x80d8ff, 0xffd54f, 0xb9f6ca];

    for (let i = 0; i < 42; i++) {
      const cx = -45 + (i % 7) * 15 + (Math.random() - 0.5) * 9;
      const cz = (Math.random() - 0.5) * 6.5;
      const cy = 2.0 + Math.random() * 1.4;

      const grp = new THREE.Group();
      grp.position.set(cx, cy, cz);

      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
      });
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
        vel: new THREE.Vector3(),
        phase: Math.random() * 10,
        scatterCooldown: 0
      });
    }
  }

  // -----------------------------------------------------------------
  // 4. Interactive Challenge Props (S1 Petals, S2 Koi, S5 Sunflowers, S6 Lantern)
  // -----------------------------------------------------------------
  buildChallengeProps() {
    // Stage 1: Cherry Blossom Petals under Archway (-45, 4.2, 0.95)
    const petalGeo = new THREE.CircleGeometry(0.065, 5);
    const petalMat = new THREE.MeshBasicMaterial({ color: 0xffb3d9, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 24; i++) {
      const p = new THREE.Mesh(petalGeo, petalMat);
      p.position.set(-45 + (Math.random() - 0.5) * 3.4, 1.8 + Math.random() * 2.8, 0.95 + (Math.random() - 0.5) * 1.6);
      this.scene.add(p);
      this.blossomPetals.push({ mesh: p, speed: 0.4 + Math.random() * 0.4, phase: Math.random() * 6 });
    }

    // Stage 2: Glowing Koi Fish in Waterfall Pool (X=-30, Y=-0.1, Z=0.5)
    const koiMat = new THREE.MeshStandardMaterial({ color: 0xff9100, emissive: 0xff6d00, emissiveIntensity: 1.1 });
    for (let i = 0; i < 4; i++) {
      const koi = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 8), koiMat);
      koi.rotation.x = Math.PI / 2;
      koi.position.set(-30.5 + i * 0.8, 0.05, 0.4 + (i % 2) * 0.8);
      koi.visible = false;
      this.scene.add(koi);
      this.koiFish.push({ mesh: koi, phase: i * 1.4, basePos: koi.position.clone() });
    }

    // Stage 5: 3 Turnable Sunflowers around Heart Garden (X=15)
    this.turnableSunflowers = [];
    const sfSpots = [
      { id: 'sf1', x: 11.4, y: 1.42, z: 1.6 },
      { id: 'sf2', x: 15.0, y: 1.42, z: -2.1 },
      { id: 'sf3', x: 18.6, y: 1.42, z: 1.6 }
    ];
    sfSpots.forEach(s => {
      const grp = new THREE.Group();
      grp.position.set(s.x, s.y, s.z);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 1.35, 8),
        new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.8 })
      );
      stem.position.y = 0.67;
      grp.add(stem);

      const headGrp = new THREE.Group();
      headGrp.position.y = 1.38;
      // Drooping until turned!
      headGrp.rotation.x = 0.95;

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.1, 14),
        new THREE.MeshStandardMaterial({ color: 0x5d4037 })
      );
      disc.rotation.x = Math.PI / 2;
      headGrp.add(disc);

      const petalMatSF = new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffb300, emissiveIntensity: 0.25 });
      for (let p = 0; p < 12; p++) {
        const ang = (p / 12) * Math.PI * 2;
        const pet = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 5), petalMatSF);
        pet.position.set(Math.cos(ang) * 0.34, Math.sin(ang) * 0.34, 0);
        pet.rotation.z = ang - Math.PI / 2;
        headGrp.add(pet);
      }

      grp.add(headGrp);
      this.scene.add(grp);
      this.turnableSunflowers.push({ id: s.id, group: grp, headGrp, petalMat: petalMatSF, turned: false });
    });
  }

  // Spawn an emerging Heart collectible when a stage challenge completes!
  revealHeart(stageId, worldPos, label) {
    if (this.discoveredHearts.has(stageId)) return;
    this.discoveredHearts.add(stageId);

    // 3D Pop Heart animation rising from the landmark directly toward the couple
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.25);
    heartShape.bezierCurveTo(0, 0.45, -0.35, 0.6, -0.35, 0.3);
    heartShape.bezierCurveTo(-0.35, 0.1, 0, -0.2, 0, -0.35);
    heartShape.bezierCurveTo(0, -0.2, 0.35, 0.1, 0.35, 0.3);
    heartShape.bezierCurveTo(0.35, 0.6, 0, 0.45, 0, 0.25);

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.14, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.05, bevelThickness: 0.05 });
    heartGeo.center();
    const heartMat = new THREE.MeshStandardMaterial({
      color: 0xff3377,
      emissive: 0xff1744,
      emissiveIntensity: 1.1,
      roughness: 0.2
    });
    const mesh = new THREE.Mesh(heartGeo, heartMat);
    mesh.position.copy(worldPos);
    mesh.scale.set(0.7, 0.7, 0.7);
    this.scene.add(mesh);

    this.floatingHearts.push({ mesh, age: 0 });
    this.game.onHeartDiscovered(stageId, label);
  }

  releaseWishingLantern(startPos) {
    const grp = new THREE.Group();
    grp.position.copy(startPos);
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.42, 10),
      new THREE.MeshStandardMaterial({ color: 0xffb74d, emissive: 0xff9100, emissiveIntensity: 1.8 })
    );
    const light = new THREE.PointLight(0xffb74d, 1.8, 12);
    grp.add(body, light);
    this.scene.add(grp);
    this.wishingLanterns.push({ group: grp, age: 0, driftX: (Math.random() - 0.5) * 0.4 });
  }

  // Returns nearest contextual interaction prompt if couple is near a landmark/challenge
  getContextInteraction(playerPos) {
    if (!playerPos) return null;

    // S1 Archway
    if (!this.discoveredHearts.has(1) && Math.hypot(playerPos.x - (-45), playerPos.z - 0.95) < 2.5) {
      return { id: 's1_arch', icon: '🌸', label: 'Share Blossom Wish', pos: new THREE.Vector3(-45, 1.9, 0.95) };
    }
    // S2 Waterfall Bridge
    if (!this.discoveredHearts.has(2) && Math.hypot(playerPos.x - (-30), playerPos.z - 0.15) < 2.5) {
      return { id: 's2_bridge', icon: '🐟', label: 'Watch Glowing Fish', pos: new THREE.Vector3(-30, 1.9, 0.15) };
    }
    // S3 Campfire Marshmallow
    if (!this.discoveredHearts.has(3) && Math.hypot(playerPos.x - (-14.55), playerPos.z - 0.05) < 2.6) {
      return { id: 's3_campfire', icon: '🍡', label: 'Hold to Toast Marshmallow', holdAction: true, pos: new THREE.Vector3(-14.55, 1.9, 0.05) };
    }
    // S4 Musical Mushrooms
    if (!this.discoveredHearts.has(4)) {
      for (const m of this.reactiveMushrooms) {
        if (!m.lit && Math.hypot(playerPos.x - m.group.position.x, playerPos.z - m.group.position.z) < 2.1) {
          return { id: 's4_mushroom', target: m, icon: '🍄', label: 'Chime Musical Mushroom', pos: m.group.position.clone() };
        }
      }
    }
    // S5 Sunflowers
    if (!this.discoveredHearts.has(5)) {
      for (const sf of this.turnableSunflowers) {
        if (!sf.turned && Math.hypot(playerPos.x - sf.group.position.x, playerPos.z - sf.group.position.z) < 2.2) {
          return { id: 's5_sunflower', target: sf, icon: '🌻', label: 'Turn Sunflower to Sun', pos: sf.group.position.clone() };
        }
      }
    }
    // S6 Wishing Lantern (Fox / Ancient Hollow)
    if (!this.discoveredHearts.has(6) && Math.hypot(playerPos.x - 26.5, playerPos.z - 0.3) < 2.8) {
      return { id: 's6_lantern', icon: '🏮', label: 'Release Wishing Lantern', pos: new THREE.Vector3(26.5, 2.0, 0.3) };
    }

    return null;
  }

  triggerContextAction(ctx, activeChar, partnerChar, isHoldingHands) {
    if (!ctx) return;

    if (ctx.id === 's1_arch') {
      if (!isHoldingHands) {
        this.game.speech.say(partnerChar, "Hold my hand first beneath the archway! 🤝", 3200);
        return;
      }
      this.game.speech.say(partnerChar, "The falling petals feel magical with you!", 4000);
      this.revealHeart(1, ctx.pos, "Blossom Archway Wish");
    } else if (ctx.id === 's2_bridge') {
      this.s2FishActive = true;
      this.game.speech.say(partnerChar, "Look down at the glowing koi fish dancing!", 4000);
      setTimeout(() => {
        this.revealHeart(2, ctx.pos, "Waterfall Koi Overlook");
      }, 1400);
    } else if (ctx.id === 's4_mushroom') {
      const m = ctx.target;
      if (!m.lit) {
        m.lit = true;
        m.bounceTimer = 1.0;
        m.capMat.emissiveIntensity = 1.8;
        m.ringLight.intensity = 2.4;
        this.s4MushroomsLit.add(m.id);
        if (window.soundEngine) window.soundEngine.playMusicalNote(m.freq);

        if (this.s4MushroomsLit.size >= 3) {
          this.game.speech.say(partnerChar, "Listen! All three mushrooms are singing together!", 4200);
          setTimeout(() => this.revealHeart(4, new THREE.Vector3(0, 2.2, 0), "Musical Mushroom Harmony"), 600);
        } else {
          this.game.speech.say(partnerChar, `${this.s4MushroomsLit.size}/3 glowing mushrooms chimed!`, 2800);
        }
      }
    } else if (ctx.id === 's5_sunflower') {
      const sf = ctx.target;
      if (!sf.turned) {
        sf.turned = true;
        sf.petalMat.emissiveIntensity = 0.85;
        this.s5SunflowersTurned.add(sf.id);
        if (window.soundEngine) window.soundEngine.playChime(587 + this.s5SunflowersTurned.size * 80);

        if (this.s5SunflowersTurned.size >= 3) {
          this.game.speech.say(partnerChar, "The entire sunflower heart bloomed for us!", 4200);
          setTimeout(() => this.revealHeart(5, new THREE.Vector3(15, 2.2, 0), "Sunflower Heart Bloom"), 500);
        } else {
          this.game.speech.say(partnerChar, `That's ${this.s5SunflowersTurned.size}/3 sunflowers turned!`, 2800);
        }
      }
    } else if (ctx.id === 's6_lantern') {
      this.s6LanternReleased = true;
      this.releaseWishingLantern(new THREE.Vector3(26.5, 2.2, 0.3));
      this.game.speech.say(partnerChar, "Watch our wishing lantern rise into the twilight!", 4500);
      setTimeout(() => this.revealHeart(6, new THREE.Vector3(26.5, 2.4, 0.3), "Twilight Wishing Lantern"), 900);
    }
  }

  // Handle Marshmallow Toast Hold/Release
  updateToastMinigame(isHoldingToast, delta, activeChar, partnerChar) {
    const bar = document.getElementById('toast-minigame-bar');
    const needle = document.getElementById('toast-needle');
    const status = document.getElementById('toast-status');
    if (!bar || !needle || !status) return;

    if (isHoldingToast && !this.discoveredHearts.has(3)) {
      this.s3Toasting = true;
      bar.classList.remove('hidden');
      this.s3ToastProgress = Math.min(1.0, this.s3ToastProgress + delta * 0.36);

      needle.style.left = `${this.s3ToastProgress * 98}%`;
      if (this.s3ToastProgress < 0.65) {
        status.textContent = "Warming...";
      } else if (this.s3ToastProgress <= 0.88) {
        status.textContent = "GOLDEN! Release Now!";
      } else {
        status.textContent = "BURNT! Release to retry";
      }
      activeChar.setMarshmallowStick(true, this.s3ToastProgress);
      partnerChar.setSitting(true);
      partnerChar.setMarshmallowStick(true, this.s3ToastProgress);
    } else if (this.s3Toasting) {
      // Released!
      this.s3Toasting = false;
      bar.classList.add('hidden');
      activeChar.setMarshmallowStick(false);
      partnerChar.setSitting(false);
      partnerChar.setMarshmallowStick(false);

      if (this.s3ToastProgress >= 0.65 && this.s3ToastProgress <= 0.88) {
        this.game.speech.say(partnerChar, "Perfect golden marshmallow! So sweet!", 4200);
        this.revealHeart(3, new THREE.Vector3(-14.55, 2.2, 0.05), "Golden Campfire Marshmallow");
      } else if (this.s3ToastProgress > 0.88) {
        this.game.speech.say(partnerChar, "Haha it charred a little! Let's toast another!", 3200);
      } else {
        this.game.speech.say(partnerChar, "Still raw — hold until the golden zone!", 2800);
      }
      this.s3ToastProgress = 0;
    }
  }

  // -----------------------------------------------------------------
  // Per-Frame Ecosystem & Reactive Physics Update
  // -----------------------------------------------------------------
  update(time, delta, boyPos, girlPos, isSprinting, isHoldingHands) {
    const coupleCenter = new THREE.Vector3().addVectors(boyPos, girlPos).multiplyScalar(0.5);

    // 1. Grass & Wildflower Physical Sway when walked through
    for (let i = 0; i < this.swayingFlora.length; i++) {
      const f = this.swayingFlora[i];
      if (Math.abs(f.group.position.x - coupleCenter.x) > 16) continue;

      let bendX = Math.sin(time * 1.8 + f.phase) * 0.06;
      let bendZ = Math.cos(time * 1.4 + f.phase) * 0.06;

      [boyPos, girlPos].forEach(p => {
        const dx = f.group.position.x - p.x;
        const dz = f.group.position.z - p.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.85 && dist > 0.01) {
          const push = (1 - dist / 0.85) * 0.72;
          bendZ -= (dx / dist) * push;
          bendX += (dz / dist) * push;
        }
      });

      f.group.rotation.x = THREE.MathUtils.lerp(f.group.rotation.x, bendX, Math.min(1, delta * 12));
      f.group.rotation.z = THREE.MathUtils.lerp(f.group.rotation.z, bendZ, Math.min(1, delta * 12));
    }

    // 2. Reactive Stage 4 Mushrooms
    this.reactiveMushrooms.forEach(m => {
      if (m.bounceTimer > 0) {
        m.bounceTimer = Math.max(0, m.bounceTimer - delta * 2.5);
        const s = 1 + Math.sin(m.bounceTimer * Math.PI * 3) * 0.18;
        m.group.scale.set(s, 2 - s, s);
      } else {
        const d = coupleCenter.distanceTo(m.group.position);
        const pulse = d < 2.2 ? (1.0 + Math.sin(time * 6) * 0.25) : 0.55;
        if (!m.lit) m.capMat.emissiveIntensity = pulse;
      }
    });

    // 3. Stage 5 Turnable Sunflowers animation
    this.turnableSunflowers.forEach(sf => {
      const targetRotX = sf.turned ? 0.15 : 0.95;
      sf.headGrp.rotation.x = THREE.MathUtils.lerp(sf.headGrp.rotation.x, targetRotX, Math.min(1, delta * 4));
    });

    // 4. Wildlife (Scatter when sprinting, Orbit gently when walking slowly hand-in-hand)
    this.wildlife.forEach(w => {
      const flap = Math.sin(time * 18 + w.phase) * 0.85;
      w.leftWing.rotation.y = flap;
      w.rightWing.rotation.y = -flap;

      const d = w.group.position.distanceTo(coupleCenter);
      if (d < 4.5 && isSprinting) {
        // Scatter rapidly outward!
        const away = w.group.position.clone().sub(coupleCenter).normalize();
        away.y = 0.35;
        w.vel.lerp(away.multiplyScalar(5.5), delta * 6);
        w.scatterCooldown = 2.0;
      } else if (d < 6.0 && isHoldingHands && !isSprinting && w.scatterCooldown <= 0) {
        // Orbit gently around couple!
        const orbitAng = time * 1.4 + w.phase;
        const target = new THREE.Vector3(
          coupleCenter.x + Math.cos(orbitAng) * 1.8,
          coupleCenter.y + 1.5 + Math.sin(time * 2 + w.phase) * 0.3,
          coupleCenter.z + Math.sin(orbitAng) * 1.8
        );
        w.group.position.lerp(target, delta * 2.4);
        w.group.lookAt(target);
        return;
      } else {
        w.scatterCooldown = Math.max(0, w.scatterCooldown - delta);
        const hover = new THREE.Vector3(
          w.home.x + Math.sin(time * 0.8 + w.phase) * 1.4,
          w.home.y + Math.sin(time * 1.6 + w.phase) * 0.4,
          w.home.z + Math.cos(time * 0.7 + w.phase) * 1.2
        );
        w.vel.lerp(hover.sub(w.group.position).multiplyScalar(1.2), delta * 3);
      }
      w.group.position.addScaledVector(w.vel, delta);
    });

    // 5. Stage 1 Archway Falling Petals + Passive Hold-Hands Archway Discovery
    this.blossomPetals.forEach(p => {
      p.mesh.position.y -= p.speed * delta;
      p.mesh.position.x += Math.sin(time * 2 + p.phase) * 0.008;
      p.mesh.rotation.x += delta * 2;
      p.mesh.rotation.y += delta * 1.5;
      if (p.mesh.position.y < 1.35) {
        p.mesh.position.y = 4.3;
      }
    });

    if (!this.discoveredHearts.has(1) && isHoldingHands && Math.hypot(coupleCenter.x - (-45), coupleCenter.z - 0.95) < 2.0) {
      this.s1ArchTimer += delta;
      if (this.s1ArchTimer > 2.2) {
        this.revealHeart(1, new THREE.Vector3(-45, 2.0, 0.95), "Blossom Archway Wish");
      }
    }

    // 6. Stage 2 Glowing Koi Fish leaping
    if (this.s2FishActive) {
      this.s2FishTimer += delta;
      this.koiFish.forEach(k => {
        k.mesh.visible = true;
        const arc = Math.sin(time * 3.2 + k.phase);
        k.mesh.position.y = 0.05 + Math.max(0, arc) * 0.9;
        k.mesh.position.z = k.basePos.z + Math.cos(time * 1.6 + k.phase) * 0.8;
      });
    }

    // 7. Rising Wishing Lanterns (Stage 6)
    this.wishingLanterns.forEach(l => {
      l.age += delta;
      l.group.position.y += delta * 1.3;
      l.group.position.x += l.driftX * delta + Math.sin(time + l.age) * 0.004;
      if (l.age > 14) l.group.visible = false;
    });

    // 8. Emerging Heart Animation (rises & magnetizes into couple)
    this.floatingHearts = this.floatingHearts.filter(fh => {
      fh.age += delta;
      fh.mesh.rotation.y += delta * 4;
      fh.mesh.position.lerp(new THREE.Vector3(coupleCenter.x, coupleCenter.y + 1.2, coupleCenter.z), delta * 3.2);
      if (fh.age > 1.35) {
        fh.mesh.scale.multiplyScalar(0.86);
        if (fh.age > 1.75) {
          this.scene.remove(fh.mesh);
          return false;
        }
      }
      return true;
    });

    // 9. Stage 7 Candyland Grand Finale Celebration
    if (!this.s7Celebrated && coupleCenter.x > 41.5 && this.discoveredHearts.size >= 6) {
      this.s7Celebrated = true;
      this.game.onAllStagesGrandFinale();
    }
  }
}

window.WorldEcosystem = WorldEcosystem;
