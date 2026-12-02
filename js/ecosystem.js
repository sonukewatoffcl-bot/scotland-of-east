// ===================================================================
// WORLD ECOSYSTEM — Stage-by-Stage Centered Interactive Worlds
// Stage 1: Cherry Blossoms & Waterfall Cliff
// Stage 2: Flowing Cliff Waterfalls & Rope Bridge
// Stage 3: Woodcutter Chopping Pine, Grandma's Marshmallows & Campfire
// Stage 4: Glowing Mushroom Grove
// Stage 5: Turning Sunflowers
// Stage 6: Twilight Forest Shadow Monster Battle (2 HP) & Partner Rescue
// Stage 7: Candyland Melting Chocolate & Strawberry Icing Flow
// Plus Temple Run Light-Pink Heart Trail, CoC Plots & Hidden Hearts
// ===================================================================

class WorldEcosystem {
  constructor(scene, game) {
    this.scene = scene;
    this.game = game;

    this.stageGroup = new THREE.Group();
    this.scene.add(this.stageGroup);

    // Persistent progression across all stages
    this.discoveredHearts = new Set();
    this.builtStages = new Set();
    this.unlockedStages = new Set([1]);
    this.defeatedMonster = false;
    this.s7Celebrated = false;

    // Shared empty bridges array kept for compatibility
    this.bridgeMeshes = [];
    this.bridgeGates = {};

    // Per-stage dynamic collections (rebuilt cleanly on setupStage)
    this.activeStageId = 1;
    this.resetStageCollections();
  }

  resetStageCollections() {
    this.swayingFlora = [];
    this.builderPlots = [];
    this.trailHearts = [];
    this.snacks = [];
    this.hiddenHearts = [];
    this.blossomPetals = [];
    this.wishingLanterns = [];
    this.campfireEmbers = [];
    this.waterfallDrops = [];
    this.turningSunflowers = [];
    this.candyFlowDrops = [];
    this.woodchips = [];
    this.sparks = [];
    this.campfireSpots = [];
    this.woodcutter = null;
    this.marshmallowLady = null;
    this.twilightMonster = null;
  }

  clearStageGroup() {
    while (this.stageGroup.children.length > 0) {
      this.stageGroup.remove(this.stageGroup.children[0]);
    }
    this.resetStageCollections();
  }

  setupStage(stageId) {
    this.activeStageId = stageId;
    this.clearStageGroup();

    this.buildReactiveFlora(stageId);
    this.buildInteractiveEnvironment(stageId);
    this.buildLightPinkHeartTrail(stageId);
    this.buildCoCBuilderPlot(stageId);
    this.buildEnergySnacks(stageId);
    this.buildHiddenHeart(stageId);
  }

  // 1. Reactive Wildflowers & Swaying Grass centered around (0, 0, 0)
  buildReactiveFlora(stageId) {
    const bladeGeo = new THREE.ConeGeometry(0.06, 0.34, 4);
    bladeGeo.translate(0, 0.17, 0);
    const grassMat = new THREE.MeshStandardMaterial({
      color: stageId === 7 ? 0xf48fb1 : (stageId === 6 ? 0x3b6e5c : 0x62ab37),
      roughness: 0.75
    });
    const flowerColors = stageId === 7
      ? [0xff80ab, 0xffd54f, 0xffffff, 0xf8bbd0]
      : [0xff80ab, 0xffd54f, 0x80d8ff, 0xffffff];

    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2 + stageId;
      const dist = 1.9 + (i % 5) * 0.85;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * (dist * 0.65);

      const tuft = new THREE.Group();
      tuft.position.set(x, 1.38, z);

      tuft.add(new THREE.Mesh(bladeGeo, grassMat));
      if (i % 3 === 0) {
        const bud = new THREE.Mesh(
          new THREE.SphereGeometry(0.075, 6, 6),
          new THREE.MeshStandardMaterial({
            color: flowerColors[(i + stageId) % flowerColors.length],
            emissive: flowerColors[(i + stageId) % flowerColors.length],
            emissiveIntensity: 0.25
          })
        );
        bud.position.y = 0.32;
        tuft.add(bud);
      }

      this.stageGroup.add(tuft);
      this.swayingFlora.push({ group: tuft, phase: i * 0.7 + stageId });
    }
  }

  // 2. Stage-Specific Interactive Environment Elements (all centered in local stage coords)
  buildInteractiveEnvironment(stageId) {
    // Stage 1: Flowing Cliff Waterfall + Falling Archway Cherry Blossoms
    if (stageId === 1) {
      this.spawnWaterfallStream([{ x: 5.4, z: -1.5 }]);

      const petalGeo = new THREE.CircleGeometry(0.065, 5);
      const petalMat = new THREE.MeshBasicMaterial({
        color: 0xffb3d9,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
      });
      for (let i = 0; i < 24; i++) {
        const p = new THREE.Mesh(petalGeo, petalMat);
        p.position.set(0.55 + (Math.random() - 0.5) * 4.5, 1.8 + Math.random() * 2.8, -0.43 + (Math.random() - 0.5) * 2.5);
        this.stageGroup.add(p);
        this.blossomPetals.push({ mesh: p, speed: 0.4 + Math.random() * 0.45 });
      }
    }

    // Stage 2: Twin Flowing Waterfalls + Far Cliff Campfire Embers
    if (stageId === 2) {
      this.spawnWaterfallStream([{ x: -0.2, z: -1.8 }, { x: 0.5, z: -1.5 }]);
      const campPos = new THREE.Vector3(3.9, 1.60, -2.5);
      this.campfireSpots.push(campPos);
      this.spawnCampfireEmbers(new THREE.Vector3(3.9, 1.80, -2.5));
    }

    // Stage 3: Woodcutter NPC, Old Lady with Marshmallows, Main Campfire
    if (stageId === 3) {
      this.buildWoodcutterNPC(new THREE.Vector3(3.5, 1.48, -2.4));
      this.buildMarshmallowGrandma(new THREE.Vector3(-0.8, 1.54, 1.4));
      const campPos = new THREE.Vector3(0.44, 1.55, 0.57);
      this.campfireSpots.push(campPos);
      this.spawnCampfireEmbers(new THREE.Vector3(0.44, 1.82, 0.57));
    }

    // Stage 5: Turning Sunflowers Following Sun & Couple
    if (stageId === 5) {
      const sfCoords = [
        { x: -3.6, z: 1.9 }, { x: -2.4, z: -2.2 }, { x: 0.0, z: -2.6 },
        { x: 2.5, z: -2.2 }, { x: 3.6, z: 1.9 }, { x: -1.6, z: 2.6 }, { x: 1.6, z: 2.6 }
      ];
      sfCoords.forEach((c, idx) => {
        const grp = new THREE.Group();
        grp.position.set(c.x, 1.44, c.z);

        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.05, 0.07, 1.25, 8),
          new THREE.MeshStandardMaterial({ color: 0x4caf50 })
        );
        stem.position.y = 0.62;
        grp.add(stem);

        const head = new THREE.Group();
        head.position.y = 1.28;
        const center = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.28, 0.09, 12),
          new THREE.MeshStandardMaterial({ color: 0x4e342e })
        );
        center.rotation.x = Math.PI / 2;
        head.add(center);

        const petalMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffb300, emissiveIntensity: 0.35 });
        for (let p = 0; p < 12; p++) {
          const ang = (p / 12) * Math.PI * 2;
          const pet = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 5), petalMat);
          pet.position.set(Math.cos(ang) * 0.3, Math.sin(ang) * 0.3, 0);
          pet.rotation.z = ang - Math.PI / 2;
          head.add(pet);
        }

        grp.add(head);
        this.stageGroup.add(grp);
        this.turningSunflowers.push({ group: grp, head, phase: idx * 0.8 });
      });
    }

    // Stage 6: Twilight Shadow Monster (if not yet defeated!)
    if (stageId === 6 && !this.defeatedMonster) {
      this.buildTwilightMonster(new THREE.Vector3(1.5, 1.44, -0.4));
    }

    // Stage 7: Candyland Melting Chocolate River & Cascading Pink Icing
    if (stageId === 7) {
      const candyDropGeo = new THREE.SphereGeometry(0.18, 10, 8);
      const pinkIcingMat = new THREE.MeshStandardMaterial({
        color: 0xff80ab,
        emissive: 0xff4081,
        emissiveIntensity: 0.45,
        roughness: 0.18
      });
      const chocFlowMat = new THREE.MeshStandardMaterial({
        color: 0x5d2914,
        emissive: 0x3e1a0b,
        emissiveIntensity: 0.2,
        roughness: 0.15
      });

      for (let i = 0; i < 24; i++) {
        const isIcing = i < 12;
        const drop = new THREE.Mesh(candyDropGeo, isIcing ? pinkIcingMat : chocFlowMat);
        drop.scale.set(isIcing ? 0.8 : 1.3, isIcing ? 1.4 : 0.4, isIcing ? 0.8 : 1.3);
        this.stageGroup.add(drop);
        this.candyFlowDrops.push({
          mesh: drop,
          mode: isIcing ? 'cascade' : 'river',
          originX: isIcing ? (i < 6 ? -3.8 : 3.2) : 0.0,
          originZ: isIcing ? -1.8 : -4.2,
          phase: (i % 12) / 12
        });
      }
    }
  }

  spawnWaterfallStream(origins) {
    const waterDropGeo = new THREE.SphereGeometry(0.14, 8, 8);
    const waterDropMat = new THREE.MeshStandardMaterial({
      color: 0x4fc3f7,
      emissive: 0x00b0ff,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.85
    });
    origins.forEach(wf => {
      for (let i = 0; i < 16; i++) {
        const drop = new THREE.Mesh(waterDropGeo, waterDropMat);
        drop.position.set(
          wf.x + (Math.random() - 0.5) * 0.9,
          0.2 + (i / 16) * 2.8,
          wf.z + (Math.random() - 0.5) * 0.5
        );
        drop.scale.set(0.8, 1.8, 0.8);
        this.stageGroup.add(drop);
        this.waterfallDrops.push({ mesh: drop, baseX: wf.x, baseZ: wf.z, phase: i / 16, speed: 1.5 + Math.random() * 0.4 });
      }
    });
  }

  spawnCampfireEmbers(base) {
    const emberGeo = new THREE.SphereGeometry(0.045, 6, 6);
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xff9100 });
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(emberGeo, emberMat);
      m.position.copy(base);
      this.stageGroup.add(m);
      this.campfireEmbers.push({ mesh: m, base, age: Math.random() * 2.0, speed: 0.6 + Math.random() * 0.6 });
    }
  }

  buildWoodcutterNPC(pos) {
    const grp = new THREE.Group();
    grp.position.copy(pos);
    grp.scale.set(0.62, 0.62, 0.62);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.62, 12), new THREE.MeshStandardMaterial({ color: 0xc62828 }));
    torso.position.y = 0.9;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf0b296 }));
    head.position.y = 1.42;
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0x4e342e }));
    beard.rotation.x = Math.PI;
    beard.position.set(0, 1.28, 0.16);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.15, 10), new THREE.MeshStandardMaterial({ color: 0x2e7d32 }));
    cap.position.y = 1.62;

    const axeArm = new THREE.Group();
    axeArm.position.set(0.32, 1.12, 0);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 6), new THREE.MeshStandardMaterial({ color: 0x8d6e63 }));
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0, -0.1, 0.35);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.22), new THREE.MeshStandardMaterial({ color: 0xb0bec5, metalness: 0.7 }));
    blade.position.set(0, -0.05, 0.72);
    axeArm.add(handle, blade);

    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 0.5, 10), new THREE.MeshStandardMaterial({ color: 0x5d4037 }));
    stump.position.set(0, 0.25, 0.95);

    grp.add(torso, head, beard, cap, axeArm, stump);
    this.stageGroup.add(grp);

    const chipGeo = new THREE.BoxGeometry(0.07, 0.04, 0.04);
    const chipMat = new THREE.MeshBasicMaterial({ color: 0xd7ccc8 });
    for (let i = 0; i < 6; i++) {
      const ch = new THREE.Mesh(chipGeo, chipMat);
      ch.visible = false;
      this.stageGroup.add(ch);
      this.woodchips.push({ mesh: ch, vel: new THREE.Vector3(), age: 99 });
    }

    this.woodcutter = { group: grp, pos, axeArm, chopPhase: 0, lastHit: false, cooldown: 0 };
  }

  buildMarshmallowGrandma(pos) {
    const grp = new THREE.Group();
    grp.position.copy(pos);
    grp.scale.set(0.58, 0.58, 0.58);

    const dress = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.95, 12), new THREE.MeshStandardMaterial({ color: 0x7b1fa2 }));
    dress.position.y = 0.48;
    const shawl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.42, 12), new THREE.MeshStandardMaterial({ color: 0xff80ab }));
    shawl.position.y = 0.88;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf4c2a8 }));
    head.position.y = 1.3;
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe0e0e0 }));
    bun.position.set(0, 1.54, -0.1);

    const stirArm = new THREE.Group();
    stirArm.position.set(0.28, 0.95, 0);
    const spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 6), new THREE.MeshStandardMaterial({ color: 0x8d6e63 }));
    spoon.rotation.x = Math.PI / 3;
    spoon.position.set(0, -0.15, 0.3);
    stirArm.add(spoon);

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.35, 12), new THREE.MeshStandardMaterial({ color: 0x455a64, metalness: 0.6 }));
    pot.position.set(0, 0.25, 0.68);
    const mallowTop = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfff8e7, emissive: 0xffecb3, emissiveIntensity: 0.4 }));
    mallowTop.scale.y = 0.45;
    mallowTop.position.set(0, 0.42, 0.68);

    grp.add(dress, shawl, head, bun, stirArm, pot, mallowTop);
    this.stageGroup.add(grp);

    this.marshmallowLady = { group: grp, pos, stirArm, cooldown: 0 };
  }

  buildTwilightMonster(pos) {
    const grp = new THREE.Group();
    grp.position.copy(pos);

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2a103d, emissive: 0x4a148c, emissiveIntensity: 0.5, roughness: 0.5 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.65, 14, 12), bodyMat);
    body.scale.set(1.0, 1.25, 0.9);
    body.position.y = 0.85;

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1744 });
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), eyeMat);
    leftEye.position.set(-0.22, 1.05, 0.54);
    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), eyeMat);
    rightEye.position.set(0.22, 1.05, 0.54);

    const hornMat = new THREE.MeshStandardMaterial({ color: 0xffca28, emissive: 0xff6d00, emissiveIntensity: 0.6 });
    const lHorn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 6), hornMat);
    lHorn.position.set(-0.36, 1.55, 0.1);
    lHorn.rotation.z = 0.35;
    const rHorn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 6), hornMat);
    rHorn.position.set(0.36, 1.55, 0.1);
    rHorn.rotation.z = -0.35;

    const auraLight = new THREE.PointLight(0xff1744, 1.8, 6.5);
    auraLight.position.y = 1.0;

    grp.add(body, leftEye, rightEye, lHorn, rHorn, auraLight);
    this.stageGroup.add(grp);

    this.twilightMonster = {
      group: grp,
      home: pos.clone(),
      body,
      hp: 2,
      maxHp: 2,
      defeated: false,
      hitFlash: 0,
      knockCooldown: 0
    };
  }

  // 3. Temple Run-Style Light-Pink Heart Trail (12 glowing guides inside each isolated stage)
  buildLightPinkHeartTrail(stageId) {
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.2);
    heartShape.bezierCurveTo(0, 0.36, -0.28, 0.48, -0.28, 0.24);
    heartShape.bezierCurveTo(-0.28, 0.08, 0, -0.16, 0, -0.28);
    heartShape.bezierCurveTo(0, -0.16, 0.28, 0.08, 0.28, 0.24);
    heartShape.bezierCurveTo(0.28, 0.48, 0, 0.36, 0, 0.2);

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03
    });
    heartGeo.center();

    const lightPinkMat = new THREE.MeshStandardMaterial({
      color: 0xffb6d5,
      emissive: 0xff8ec4,
      emissiveIntensity: 0.95,
      roughness: 0.2
    });

    const stagePaths = {
      1: [
        new THREE.Vector3(-1.4, 1.82, 2.5), new THREE.Vector3(0.0, 1.84, 1.6),
        new THREE.Vector3(1.0, 1.86, 0.8),  new THREE.Vector3(0.55, 1.88, -0.5),
        new THREE.Vector3(-0.5, 1.88, -2.0), new THREE.Vector3(3.2, 1.86, -1.2)
      ],
      2: [
        new THREE.Vector3(-3.2, 1.84, 1.8), new THREE.Vector3(-1.8, 1.86, 1.0),
        new THREE.Vector3(-0.6, 1.90, 0.2), new THREE.Vector3(0.9, 1.90, -0.3),
        new THREE.Vector3(2.4, 1.92, -1.4), new THREE.Vector3(3.8, 1.94, -2.3)
      ],
      3: [
        new THREE.Vector3(-1.8, 1.86, 2.0), new THREE.Vector3(-0.8, 1.88, 1.4),
        new THREE.Vector3(0.45, 1.90, 1.5), new THREE.Vector3(1.9, 1.88, 0.2),
        new THREE.Vector3(3.1, 1.88, -1.9), new THREE.Vector3(-2.6, 1.95, -1.4)
      ],
      4: [
        new THREE.Vector3(-2.4, 1.84, 2.0), new THREE.Vector3(-0.8, 1.86, 1.2),
        new THREE.Vector3(1.2, 1.86, 0.4),  new THREE.Vector3(2.4, 1.86, -1.2),
        new THREE.Vector3(-1.4, 1.88, -1.8), new THREE.Vector3(-3.8, 1.94, -2.2)
      ],
      5: [
        new THREE.Vector3(-2.6, 1.84, 2.0), new THREE.Vector3(-1.2, 1.86, 1.5),
        new THREE.Vector3(0.0, 1.88, 1.2),  new THREE.Vector3(1.8, 1.86, 0.2),
        new THREE.Vector3(2.2, 1.86, -1.6), new THREE.Vector3(0.0, 1.92, -2.1)
      ],
      6: [
        new THREE.Vector3(-3.2, 1.84, 2.0), new THREE.Vector3(-1.8, 1.86, 0.6),
        new THREE.Vector3(-0.2, 1.88, 0.2), new THREE.Vector3(1.4, 1.88, -0.4),
        new THREE.Vector3(-2.8, 1.88, -1.0), new THREE.Vector3(-3.6, 1.90, 0.5)
      ],
      7: [
        new THREE.Vector3(-2.8, 1.84, 2.0), new THREE.Vector3(-1.4, 1.86, 1.4),
        new THREE.Vector3(0.0, 1.88, 0.8),  new THREE.Vector3(1.6, 1.86, 0.2),
        new THREE.Vector3(2.8, 1.88, -1.2), new THREE.Vector3(-2.4, 1.88, -1.2)
      ]
    };

    const curve = new THREE.CatmullRomCurve3(stagePaths[stageId] || stagePaths[1]);
    const total = 12;

    for (let i = 0; i < total; i++) {
      const pt = curve.getPoint(i / (total - 1));
      const arcBoost = (i % 4 === 1 || i % 4 === 2) ? 0.18 : 0;
      const mesh = new THREE.Mesh(heartGeo, lightPinkMat);
      mesh.position.set(pt.x, pt.y + arcBoost, pt.z);
      mesh.scale.set(0.68, 0.68, 0.68);
      this.stageGroup.add(mesh);

      this.trailHearts.push({
        mesh,
        basePos: mesh.position.clone(),
        phase: i * 0.55,
        collected: false,
        respawnTimer: 0
      });
    }
  }

  // 4. Centered CoC Builder Plot for this Stage
  buildCoCBuilderPlot(stageId) {
    const specs = {
      1: { pos: new THREE.Vector3(1.0,  1.44, 0.8), name: "Welcome Lanterns",       icon: "🏮", color: 0xff80ab },
      2: { pos: new THREE.Vector3(-1.8, 1.44, 1.0), name: "Bridge Fire Lamps",      icon: "🔥", color: 0x4fc3f7 },
      3: { pos: new THREE.Vector3(0.45, 1.56, 1.5), name: "Cozy Camp Log Seats",    icon: "🪑", color: 0xffa726 },
      4: { pos: new THREE.Vector3(-0.8, 1.44, 1.2), name: "Crystal Shroom Lamp",    icon: "🍄", color: 0x00e5ff },
      5: { pos: new THREE.Vector3(0.0,  1.45, 1.2), name: "Sunflower Garden Seat",  icon: "🌻", color: 0xffd54f },
      6: { pos: new THREE.Vector3(-1.8, 1.45, 0.6), name: "Wishing Lantern Shrine", icon: "🦊", color: 0xb388ff },
      7: { pos: new THREE.Vector3(0.0,  1.44, 0.8), name: "Aurora Heart Monument",  icon: "🍭", color: 0xff4081 }
    };
    const sp = specs[stageId];
    if (!sp) return;

    const alreadyBuilt = this.builtStages.has(stageId);
    const plotGroup = new THREE.Group();
    plotGroup.position.copy(sp.pos);

    const padRing = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1.05, 24),
      new THREE.MeshBasicMaterial({ color: sp.color, side: THREE.DoubleSide, transparent: true, opacity: alreadyBuilt ? 0.25 : 0.85 })
    );
    padRing.rotation.x = -Math.PI / 2;
    padRing.position.y = 0.04;

    const innerPad = new THREE.Mesh(
      new THREE.CircleGeometry(0.82, 24),
      new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: alreadyBuilt ? 0.05 : 0.16, side: THREE.DoubleSide })
    );
    innerPad.rotation.x = -Math.PI / 2;
    innerPad.position.y = 0.03;

    const floatGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({ color: 0xffca28, emissive: 0xffa000, emissiveIntensity: 1.2 })
    );
    floatGem.position.y = 0.85;
    floatGem.visible = !alreadyBuilt;

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.72, 2.8, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
    );
    beam.position.y = 1.4;
    beam.visible = !alreadyBuilt;

    const builtMesh = this.createBuiltStructure(stageId, sp.color);
    builtMesh.visible = alreadyBuilt;
    builtMesh.scale.setScalar(alreadyBuilt ? 1 : 0.01);

    plotGroup.add(padRing, innerPad, floatGem, beam, builtMesh);
    this.stageGroup.add(plotGroup);

    this.builderPlots.push({
      stageId,
      name: sp.name,
      icon: sp.icon,
      pos: sp.pos,
      plotGroup,
      padRing,
      innerPad,
      floatGem,
      beam,
      builtMesh,
      built: alreadyBuilt,
      popProgress: alreadyBuilt ? 1 : 0
    });
  }

  createBuiltStructure(stageId, colorHex) {
    const grp = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.8 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffa000, emissiveIntensity: 0.9 });
    const glowMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 1.1 });

    if (stageId === 1 || stageId === 2 || stageId === 6) {
      [-0.75, 0.75].forEach(ox => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.5, 8), woodMat);
        post.position.set(ox, 0.75, 0);
        const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 8), glowMat);
        lantern.position.set(ox, 1.6, 0);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 8), woodMat);
        cap.position.set(ox, 1.85, 0);
        grp.add(post, lantern, cap);
      });
      const light = new THREE.PointLight(colorHex, 1.8, 7.5);
      light.position.y = 1.6;
      grp.add(light);
    } else if (stageId === 3 || stageId === 5) {
      [-0.85, 0.85].forEach(ox => {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.1, 10), woodMat);
        log.rotation.x = Math.PI / 2;
        log.position.set(ox, 0.22, 0);
        grp.add(log);
      });
      const banner = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
      banner.position.set(0, 1.4, 0);
      grp.add(banner);
    } else if (stageId === 4) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.2, 10), new THREE.MeshStandardMaterial({ color: 0xeceff1 }));
      stalk.position.y = 0.6;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), glowMat);
      cap.position.y = 1.15;
      const light = new THREE.PointLight(colorHex, 2.2, 8.5);
      light.position.y = 1.4;
      grp.add(stalk, cap, light);
    } else {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.65, 12), goldMat);
      ped.position.y = 0.32;
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), glowMat);
      spire.position.y = 1.35;
      const light = new THREE.PointLight(colorHex, 2.6, 10.0);
      light.position.y = 1.6;
      grp.add(ped, spire, light);
    }
    return grp;
  }

  buildPlot(stageId, activeChar, partnerChar) {
    const plot = this.builderPlots.find(p => p.stageId === stageId);
    if (!plot || plot.built) return;

    plot.built = true;
    plot.builtMesh.visible = true;
    plot.floatGem.visible = false;
    if (plot.beam) plot.beam.visible = false;
    plot.padRing.material.opacity = 0.25;
    plot.innerPad.material.opacity = 0.05;
    this.builtStages.add(stageId);

    this.spawnCelebrationBurst(plot.pos.clone().setY(plot.pos.y + 0.8), 26);
    if (window.soundEngine) window.soundEngine.playBuildComplete();
    this.game.onStructureBuilt(plot);

    if (stageId === 6) {
      this.releaseWishingLantern(plot.pos.clone().setY(2.2));
    } else if (stageId === 3 && partnerChar) {
      partnerChar.setSitting(true);
      partnerChar.setMarshmallowStick(true, 0.8);
      setTimeout(() => {
        partnerChar.setSitting(false);
        partnerChar.setMarshmallowStick(false);
      }, 3200);
    }
    this.checkStageUnlock(stageId);
  }

  releaseWishingLantern(startPos) {
    const grp = new THREE.Group();
    grp.position.copy(startPos);
    grp.add(new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.18, 0.42, 10),
      new THREE.MeshStandardMaterial({ color: 0xffb74d, emissive: 0xff9100, emissiveIntensity: 1.8 })
    ));
    grp.add(new THREE.PointLight(0xffb74d, 1.8, 12));
    this.stageGroup.add(grp);
    this.wishingLanterns.push({ group: grp, age: 0 });
  }

  // 5. Energy Snacks centered in each stage
  buildEnergySnacks(stageId) {
    const byStage = {
      1: [
        { pos: new THREE.Vector3(-0.6, 1.85, 1.8), type: 'marshmallow', color: 0xfff8e7, label: 'Sweet Marshmallow', energy: 35 },
        { pos: new THREE.Vector3(2.8, 1.85, 1.2),  type: 'berry',       color: 0xff80ab, label: 'Cherry Berry',      energy: 30 }
      ],
      2: [
        { pos: new THREE.Vector3(-2.6, 1.85, 1.4), type: 'marshmallow', color: 0xffecb3, label: 'Cliff Marshmallow', energy: 40 },
        { pos: new THREE.Vector3(2.8, 1.92, -1.9), type: 'berry',       color: 0x4fc3f7, label: 'Stream Berry',      energy: 35 }
      ],
      3: [
        { pos: new THREE.Vector3(-1.4, 1.92, 1.2), type: 'marshmallow', color: 0xfff8e7, label: 'Camp Marshmallow',  energy: 40 },
        { pos: new THREE.Vector3(2.4, 1.88, -1.2), type: 'marshmallow', color: 0xffecb3, label: 'Pine Marshmallow',  energy: 40 }
      ],
      4: [
        { pos: new THREE.Vector3(1.5, 1.85, 1.4),  type: 'berry',       color: 0x00e5ff, label: 'Glowing Berry',     energy: 35 },
        { pos: new THREE.Vector3(-2.2, 1.85, -0.6),type: 'marshmallow', color: 0xfff8e7, label: 'Forest S\'more',    energy: 40 }
      ],
      5: [
        { pos: new THREE.Vector3(-1.8, 1.85, 1.4), type: 'berry',       color: 0xffca28, label: 'Sun Honey Berry',   energy: 35 },
        { pos: new THREE.Vector3(2.0, 1.85, 1.2),  type: 'marshmallow', color: 0xfff8e7, label: 'Sunny Marshmallow', energy: 40 }
      ],
      6: [
        { pos: new THREE.Vector3(-0.8, 1.85, 1.5), type: 'marshmallow', color: 0xfff8e7, label: 'Twilight S\'more',  energy: 45 },
        { pos: new THREE.Vector3(-2.4, 1.85, -1.0),type: 'berry',       color: 0xb388ff, label: 'Moon Berry',        energy: 35 }
      ],
      7: [
        { pos: new THREE.Vector3(-1.8, 1.85, 1.2), type: 'berry',       color: 0xff80ab, label: 'Candy Drop',        energy: 35 },
        { pos: new THREE.Vector3(2.0, 1.85, 0.8),  type: 'marshmallow', color: 0xfff8e7, label: 'Sugar Marshmallow', energy: 40 }
      ]
    };

    const spots = byStage[stageId] || [];
    spots.forEach((s, idx) => {
      const grp = new THREE.Group();
      grp.position.copy(s.pos);
      if (s.type === 'marshmallow') {
        const mallow = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.16, 0.24, 12),
          new THREE.MeshStandardMaterial({ color: s.color, emissive: 0xffe0b2, emissiveIntensity: 0.35 })
        );
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), new THREE.MeshStandardMaterial({ color: 0x8d6e63 }));
        stick.position.y = -0.2;
        grp.add(mallow, stick);
      } else {
        grp.add(new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 12, 10),
          new THREE.MeshStandardMaterial({ color: s.color, emissive: s.color, emissiveIntensity: 0.45 })
        ));
      }
      grp.add(new THREE.PointLight(s.color, 0.7, 3.0));
      this.stageGroup.add(grp);
      this.snacks.push({ grp, baseY: s.pos.y, phase: idx, data: s, collected: false, respawnTimer: 0 });
    });
  }

  // 6. Hidden Heart (Stages 1..6) centered inside each stage
  buildHiddenHeart(stageId) {
    if (stageId > 6 || this.discoveredHearts.has(stageId)) return;

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.25);
    heartShape.bezierCurveTo(0, 0.45, -0.35, 0.6, -0.35, 0.3);
    heartShape.bezierCurveTo(-0.35, 0.1, 0, -0.2, 0, -0.35);
    heartShape.bezierCurveTo(0, -0.2, 0.35, 0.1, 0.35, 0.3);
    heartShape.bezierCurveTo(0.35, 0.6, 0, 0.45, 0, 0.25);

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.05,
      bevelThickness: 0.05
    });
    heartGeo.center();

    const spots = {
      1: { pos: new THREE.Vector3(-0.5, 1.95, -2.2), label: "Archway Camp Plateau" },
      2: { pos: new THREE.Vector3(3.9,  1.95, -2.5), label: "Waterfall Cliff Campfire" },
      3: { pos: new THREE.Vector3(-3.2, 2.05, -1.6), label: "Cozy Tent Terrace" },
      4: { pos: new THREE.Vector3(-4.0, 2.05, -2.2), label: "Glowing Mushroom Grove" },
      5: { pos: new THREE.Vector3(0.0,  2.05, -2.2), label: "Sunflower Heart Arch" },
      6: { pos: new THREE.Vector3(-3.6, 2.00, 0.5),  label: "Twilight Fox Hollow" }
    };
    const s = spots[stageId];
    if (!s) return;

    const mat = new THREE.MeshStandardMaterial({ color: 0xff3377, emissive: 0xff1744, emissiveIntensity: 1.0, roughness: 0.22 });
    const mesh = new THREE.Mesh(heartGeo, mat);
    mesh.position.copy(s.pos);
    mesh.scale.set(0.55, 0.55, 0.55);
    const light = new THREE.PointLight(0xff4081, 1.0, 4.2);
    mesh.add(light);
    this.stageGroup.add(mesh);

    this.hiddenHearts.push({ id: stageId, label: s.label, mesh, light, baseY: s.pos.y, collected: false });
  }

  spawnCelebrationBurst(origin, count = 20) {
    const colors = [0xff4081, 0xffca28, 0x00e5ff, 0x69f0ae];
    const geo = new THREE.SphereGeometry(0.075, 6, 6);
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: colors[i % colors.length] }));
      mesh.position.copy(origin);
      this.stageGroup.add(mesh);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 2.8;
      this.sparks.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(ang) * spd, 2.5 + Math.random() * 3.0, Math.sin(ang) * spd),
        age: 0
      });
    }
  }

  getNextObjectivePos(stageId) {
    if (stageId === 6 && this.twilightMonster && !this.twilightMonster.defeated) {
      return this.twilightMonster.group.position;
    }
    const plot = this.builderPlots.find(p => p.stageId === stageId);
    if (plot && !plot.built) return plot.pos;
    const heart = this.hiddenHearts.find(h => h.id === stageId);
    if (heart && !heart.collected) return heart.mesh.position;
    return null;
  }

  checkStageUnlock(stageId) {
    // Completing EITHER the Build Task OR finding the Hidden Heart unlocks the next stage!
    if (stageId < 7 && (this.builtStages.has(stageId) || this.discoveredHearts.has(stageId))) {
      const nextId = stageId + 1;
      if (!this.unlockedStages.has(nextId)) {
        this.unlockedStages.add(nextId);
        this.game.onStageUnlocked(nextId);
      }
    }
    this.game.updateTaskChecklist();
  }

  // Contextual Nearby Interactions (Partner Rescue > Monster Fight > CoC Build > Grandma > Woodcutter > Campfire)
  getNearbyActivity(pos, partnerChar) {
    if (!pos) return null;

    if (partnerChar && partnerChar.isFallen && pos.distanceTo(partnerChar.position) < 2.4) {
      return { id: 'rescue', icon: '🤝', label: `Help ${partnerChar.name} Up! (+25⚡)` };
    }

    if (this.twilightMonster && !this.twilightMonster.defeated && pos.distanceTo(this.twilightMonster.group.position) < 3.4) {
      return { id: 'fight', icon: '⚔️', label: `Fight Shadow Monster! (${this.twilightMonster.hp}/2 HP)` };
    }

    for (const p of this.builderPlots) {
      if (!p.built && Math.hypot(pos.x - p.pos.x, pos.z - p.pos.z) < 3.0) {
        return { id: 'build', stageId: p.stageId, icon: '🔨', label: `Build ${p.name}` };
      }
    }

    if (this.marshmallowLady && pos.distanceTo(this.marshmallowLady.pos) < 2.4) {
      return { id: 'grandma', icon: '👵', label: 'Get Fresh Marshmallows (+2 🍡 +35⚡)' };
    }

    if (this.woodcutter && pos.distanceTo(this.woodcutter.pos) < 2.4) {
      return { id: 'woodcutter', icon: '🪓', label: 'Collect Pine Firewood (+25⚡)' };
    }

    for (const c of this.campfireSpots) {
      if (Math.hypot(pos.x - c.x, pos.z - c.z) < 2.8) {
        return { id: 'camp', icon: '🔥', label: 'Roast & Eat Marshmallow (+50⚡)' };
      }
    }

    return null;
  }

  runSimpleActivity(act, activeChar, partnerChar) {
    if (!act) return;

    if (act.id === 'rescue') {
      partnerChar.setFallen(false);
      partnerChar.jump(5.5);
      this.spawnCelebrationBurst(partnerChar.position.clone().setY(2.2), 18);
      if (window.soundEngine) window.soundEngine.playRescuePartner();
      this.game.grantEnergy(25, `🤝 Helped ${partnerChar.name} Up! +25⚡`);
      this.game.speech.say(partnerChar, "Thank you for catching me! You're the best! 💖", 3400);
    } else if (act.id === 'fight') {
      const m = this.twilightMonster;
      if (!m || m.defeated) return;
      activeChar.heroAttack();
      m.hp--;
      m.hitFlash = 0.25;
      this.spawnCelebrationBurst(m.group.position.clone().setY(2.2), 16);
      if (window.soundEngine) window.soundEngine.playMonsterHit();

      if (m.hp <= 0) {
        m.defeated = true;
        this.defeatedMonster = true;
        m.group.visible = false;
        this.spawnCelebrationBurst(m.group.position.clone().setY(2.4), 38);
        if (window.soundEngine) window.soundEngine.playMonsterDefeat();
        this.game.grantEnergy(60, "⚔️ Monster Defeated! +60⚡");
        this.game.speech.say(partnerChar, "Wow, my hero!! You chased the shadow monster away! 💖", 4200);
        this.checkStageUnlock(6);
      } else {
        this.game.spawnFloatingFX(`⚔️ Hit! ${m.hp} HP left`);
      }
    } else if (act.id === 'build') {
      this.buildPlot(act.stageId, activeChar, partnerChar);
    } else if (act.id === 'grandma') {
      if (this.marshmallowLady.cooldown > 0) {
        this.game.speech.say(partnerChar, "Grandma is stirring a new batch of marshmallows!", 2600);
        return;
      }
      this.marshmallowLady.cooldown = 8.0;
      this.game.snacksBag += 2;
      this.game.grantEnergy(35, "👵 Grandma gave +2 🍡 & +35⚡!");
      if (window.soundEngine) window.soundEngine.playEatCrunch();
      this.game.speech.say(partnerChar, "Thank you Grandma! Warm marshmallows smell amazing!", 3500);
    } else if (act.id === 'woodcutter') {
      if (this.woodcutter.cooldown > 0) {
        this.game.spawnFloatingFX("🪓 Chopping more pine wood...");
        return;
      }
      this.woodcutter.cooldown = 8.0;
      this.game.grantEnergy(25, "🪓 Fresh Pine Firewood! +25⚡");
      if (window.soundEngine) window.soundEngine.playChime(587);
      this.game.speech.say(partnerChar, "The woodcutter gave us dry pine wood for the campfire!", 3400);
    } else if (act.id === 'camp') {
      activeChar.setMarshmallowStick(true, 0.8);
      partnerChar.setSitting(true);
      partnerChar.setMarshmallowStick(true, 0.8);
      this.game.setFirstPersonProp('marshmallow');
      this.game.speech.say(partnerChar, "Toasting golden marshmallows by the campfire!", 2400);
      setTimeout(() => {
        activeChar.setMarshmallowStick(false);
        partnerChar.setSitting(false);
        partnerChar.setMarshmallowStick(false);
        this.game.setFirstPersonProp(null);
        this.game.grantEnergy(50, "🔥 Ate Roasted Marshmallow! +50⚡");
        if (window.soundEngine) window.soundEngine.playEatCrunch();
      }, 1200);
    }
  }

  update(time, delta, boyPos, girlPos, activeChar, partnerChar) {
    const coupleCenter = new THREE.Vector3().addVectors(boyPos, girlPos).multiplyScalar(0.5);

    // 1. Reactive Grass & Flowers
    for (let i = 0; i < this.swayingFlora.length; i++) {
      const f = this.swayingFlora[i];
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

    // 2. Flowing Waterfalls
    this.waterfallDrops.forEach(d => {
      d.phase += d.speed * delta * 0.45;
      if (d.phase > 1) d.phase -= 1;
      const y = 3.15 - d.phase * 2.95;
      d.mesh.position.set(
        d.baseX + Math.sin(time * 6 + d.phase * 10) * 0.14,
        y,
        d.baseZ + Math.cos(time * 5 + d.phase * 8) * 0.12
      );
    });

    // 3. Stage 7 Candyland Melting Chocolate & Strawberry Icing Flow
    this.candyFlowDrops.forEach(c => {
      c.phase += delta * (c.mode === 'cascade' ? 0.35 : 0.14);
      if (c.phase > 1) c.phase -= 1;
      if (c.mode === 'cascade') {
        c.mesh.position.set(c.originX + Math.sin(c.phase * 8) * 0.25, 3.2 - c.phase * 1.85, c.originZ);
      } else {
        c.mesh.position.set(c.originX + Math.sin(c.phase * 10) * 0.45, 1.48, -3.5 + c.phase * 7.0);
      }
    });

    // 4. Stage 5 Sunflowers Turning Around
    this.turningSunflowers.forEach(sf => {
      const dist = sf.group.position.distanceTo(coupleCenter);
      if (dist < 4.5) {
        const targetAngle = Math.atan2(coupleCenter.x - sf.group.position.x, coupleCenter.z - sf.group.position.z);
        sf.head.rotation.y = THREE.MathUtils.lerp(sf.head.rotation.y, targetAngle, Math.min(1, delta * 3));
      } else {
        sf.head.rotation.y = Math.sin(time * 0.7 + sf.phase) * 0.85;
      }
    });

    // 5. Stage 3 Woodcutter Chopping Pine Tree & Woodchips
    if (this.woodcutter) {
      this.woodcutter.cooldown = Math.max(0, this.woodcutter.cooldown - delta);
      this.woodcutter.chopPhase += delta * 4.2;
      const swing = Math.sin(this.woodcutter.chopPhase);
      this.woodcutter.axeArm.rotation.x = -0.5 + swing * 0.9;
      if (swing > 0.92 && !this.woodcutter.lastHit) {
        this.woodcutter.lastHit = true;
        if (coupleCenter.distanceTo(this.woodcutter.pos) < 8.5 && window.soundEngine) {
          window.soundEngine.playAxeChop();
        }
        this.woodchips.forEach(ch => {
          ch.mesh.visible = true;
          ch.mesh.position.set(this.woodcutter.pos.x, 1.85, this.woodcutter.pos.z + 0.55);
          ch.vel.set((Math.random() - 0.5) * 2.4, 1.8 + Math.random() * 1.2, (Math.random() - 0.5) * 2.4);
          ch.age = 0;
        });
      } else if (swing < 0.2) {
        this.woodcutter.lastHit = false;
      }
    }
    this.woodchips.forEach(ch => {
      if (ch.age < 0.9) {
        ch.age += delta;
        ch.vel.y -= 7.5 * delta;
        ch.mesh.position.addScaledVector(ch.vel, delta);
      } else {
        ch.mesh.visible = false;
      }
    });

    // 6. Stage 3 Old Lady Stirring Marshmallows
    if (this.marshmallowLady) {
      this.marshmallowLady.cooldown = Math.max(0, this.marshmallowLady.cooldown - delta);
      this.marshmallowLady.stirArm.rotation.z = Math.sin(time * 3.5) * 0.25;
      this.marshmallowLady.stirArm.rotation.x = Math.cos(time * 3.5) * 0.2;
    }

    // 7. Stage 6 Twilight Monster Patrol & Partner Knockdown
    if (this.twilightMonster && !this.twilightMonster.defeated) {
      const m = this.twilightMonster;
      m.knockCooldown = Math.max(0, m.knockCooldown - delta);
      if (m.hitFlash > 0) {
        m.hitFlash -= delta;
        m.body.material.emissive.setHex(0xffffff);
      } else {
        m.body.material.emissive.setHex(0x4a148c);
      }

      m.group.position.x = m.home.x + Math.sin(time * 1.1) * 1.6;
      m.group.position.z = m.home.z + Math.cos(time * 1.3) * 1.2;
      m.body.position.y = 0.85 + Math.sin(time * 3.2) * 0.14;

      if (partnerChar && !partnerChar.isFallen && m.knockCooldown <= 0 && partnerChar.position.distanceTo(m.group.position) < 1.35) {
        m.knockCooldown = 9.0;
        partnerChar.setFallen(true);
        this.game.speech.say(partnerChar, "Whoa!! Help me up & fight the monster! 🥺", 4000);
      }
    }

    // 8. CoC Builder Plots (with step-onto auto-build!)
    this.builderPlots.forEach(p => {
      if (!p.built) {
        p.floatGem.rotation.y = time * 2.4;
        p.floatGem.position.y = 0.85 + Math.sin(time * 3.0) * 0.1;
        if (activeChar && Math.hypot(activeChar.position.x - p.pos.x, activeChar.position.z - p.pos.z) < 1.15) {
          this.buildPlot(p.stageId, activeChar, partnerChar);
        }
      } else if (p.popProgress < 1) {
        p.popProgress = Math.min(1, p.popProgress + delta * 2.8);
        const t = p.popProgress;
        const s = t < 0.7 ? (t / 0.7) * 1.15 : 1.15 - ((t - 0.7) / 0.3) * 0.15;
        p.builtMesh.scale.set(s, s, s);
      }
    });

    // 9. Auto-Rescue Fallen Partner
    if (partnerChar && partnerChar.isFallen && activeChar && activeChar.position.distanceTo(partnerChar.position) < 1.25) {
      this.runSimpleActivity({ id: 'rescue' }, activeChar, partnerChar);
    }

    // 10. Light-Pink Temple-Run Heart Trail
    this.trailHearts.forEach(th => {
      if (th.collected) {
        th.respawnTimer -= delta;
        if (th.respawnTimer <= 0) {
          th.collected = false;
          th.mesh.visible = true;
          th.mesh.position.copy(th.basePos);
        }
        return;
      }
      th.mesh.rotation.y = time * 2.8 + th.phase;
      th.mesh.position.y = th.basePos.y + Math.sin(time * 3.2 + th.phase) * 0.08;

      const d = coupleCenter.distanceTo(th.mesh.position);
      if (d < 2.6) {
        th.mesh.position.lerp(coupleCenter.clone().setY(coupleCenter.y + 0.75), delta * 10.5);
        if (d < 1.1) {
          th.collected = true;
          th.mesh.visible = false;
          th.respawnTimer = 22;
          this.game.onTrailHeartCollected();
        }
      }
    });

    // 11. Energy Snacks
    this.snacks.forEach(s => {
      if (s.collected) {
        s.respawnTimer -= delta;
        if (s.respawnTimer <= 0) { s.collected = false; s.grp.visible = true; }
        return;
      }
      s.grp.rotation.y = time * 2.2 + s.phase;
      s.grp.position.y = s.baseY + Math.sin(time * 3.0 + s.phase) * 0.1;
      if (coupleCenter.distanceTo(s.grp.position) < 1.6) {
        s.collected = true;
        s.grp.visible = false;
        s.respawnTimer = 18;
        this.game.onSnackCollected(s.data);
      }
    });

    // 12. Falling Cherry Blossoms & Rising Wishing Lanterns
    this.blossomPetals.forEach(p => {
      p.mesh.position.y -= p.speed * delta;
      if (p.mesh.position.y < 1.35) p.mesh.position.y = 4.3;
    });
    this.wishingLanterns.forEach(l => {
      l.age += delta;
      l.group.position.y += delta * 1.25;
      if (l.age > 14) l.group.visible = false;
    });

    // 13. Hidden Heart Discovery
    this.hiddenHearts.forEach(h => {
      if (h.collected) return;
      h.mesh.rotation.y = time * 2.6;
      h.mesh.position.y = h.baseY + Math.sin(time * 3.0 + h.id) * 0.12;
      const d = coupleCenter.distanceTo(h.mesh.position);
      h.light.intensity = d < 9.0 ? 2.0 : 0.75;

      if (d < 3.2) {
        h.mesh.position.lerp(coupleCenter.clone().setY(coupleCenter.y + 0.75), delta * 7.5);
        if (d < 1.15) {
          h.collected = true;
          h.mesh.visible = false;
          this.discoveredHearts.add(h.id);
          this.game.onHeartDiscovered(h.id, h.label);
          this.checkStageUnlock(h.id);
        }
      }
    });

    if (!this.s7Celebrated && this.builtStages.has(7) && this.discoveredHearts.size >= 6) {
      this.s7Celebrated = true;
      this.spawnCelebrationBurst(new THREE.Vector3(0, 2.5, 0), 40);
      this.game.onAllStagesGrandFinale();
    }

    this.campfireEmbers.forEach(e => {
      e.age += e.speed * delta;
      if (e.age > 1.8) e.age = 0;
      e.mesh.position.set(
        e.base.x + Math.sin(time * 4 + e.age * 3) * 0.16,
        e.base.y + e.age * 1.1,
        e.base.z + Math.cos(time * 3 + e.age * 3) * 0.16
      );
      e.mesh.scale.setScalar(Math.max(0.1, 1 - e.age / 1.8));
    });

    this.sparks = this.sparks.filter(s => {
      s.age += delta;
      s.vel.y -= 6.5 * delta;
      s.mesh.position.addScaledVector(s.vel, delta);
      s.mesh.scale.setScalar(Math.max(0.05, 1 - s.age / 1.4));
      if (s.age > 1.4) {
        this.stageGroup.remove(s.mesh);
        return false;
      }
      return true;
    });
  }
}

window.WorldEcosystem = WorldEcosystem;
