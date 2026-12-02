// ===================================================================
// WORLD ECOSYSTEM: Task-Based Progression, CoC-Style Builder Plots,
// Stage Unlock Gates, Hidden Love Hearts (0/6) & Energy Marshmallows
// ===================================================================

class WorldEcosystem {
  constructor(scene, game) {
    this.scene = scene;
    this.game = game;

    this.bridgeMeshes = [];
    this.bridgeGates = {}; // stageId -> { group, unlocked }
    this.swayingFlora = [];
    this.blossomPetals = [];
    this.wishingLanterns = [];

    this.hiddenHearts = [];
    this.discoveredHearts = new Set();

    // CoC-style Builder Plots (one iconic structure per stage 1..7)
    this.builderPlots = [];
    this.builtStages = new Set();
    this.unlockedStages = new Set([1]); // Stage 1 unlocked initially

    // Live Celebration Sparks & Campfire Embers ("Happening" effects!)
    this.sparks = [];
    this.campfireEmbers = [];

    // Clean Marshmallow & Berry energy pickups (no coin spam!)
    this.snacks = [];
    this.s7Celebrated = false;

    this.buildConnectingBridgesAndGates();
    this.buildReactiveFlora();
    this.buildCoCBuilderPlots();
    this.buildEnergySnacks();
    this.buildHiddenHearts();
    this.buildSimpleProps();
    this.buildCampfireEmbers();
  }

  // 1. Connecting Bridges + Golden Unlock Gates between Stages
  buildConnectingBridgesAndGates() {
    const plankMat = new THREE.MeshStandardMaterial({ color: 0x704526, roughness: 0.85 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0x4f301b, roughness: 0.88 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0xffca28, emissive: 0xffa000, emissiveIntensity: 1.4 });

    const connectors = [
      { nextStage: 2, x: -37.5, z: 2.0,  y: 1.42, width: 2.8, depth: 2.4 },
      { nextStage: 3, x: -22.5, z: -1.8, y: 1.54, width: 2.8, depth: 2.4 },
      { nextStage: 4, x: -7.5,  z: 1.0,  y: 1.42, width: 2.8, depth: 2.5 },
      { nextStage: 5, x: 7.5,   z: 1.2,  y: 1.42, width: 2.8, depth: 2.5 },
      { nextStage: 6, x: 22.5,  z: 1.4,  y: 1.42, width: 2.8, depth: 2.5 },
      { nextStage: 7, x: 37.5,  z: 1.0,  y: 1.42, width: 2.8, depth: 2.5 }
    ];

    connectors.forEach(c => {
      const grp = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const px = c.x - c.width / 2 + (i + 0.5) * (c.width / 6);
        const plank = new THREE.Mesh(
          new THREE.BoxGeometry(c.width / 6 - 0.05, 0.14, c.depth),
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

      // Soft translucent golden Unlock Gate on the bridge until previous stage is cleared
      const gateGrp = new THREE.Group();
      gateGrp.position.set(c.x, c.y + 0.85, c.z);
      const barrier = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 1.5, c.depth),
        new THREE.MeshBasicMaterial({ color: 0xff80ab, transparent: true, opacity: 0.32 })
      );
      const diamond = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({ color: 0xffca28, emissive: 0xffa000, emissiveIntensity: 1.2 })
      );
      diamond.position.y = 0.85;
      gateGrp.add(barrier, diamond);
      this.scene.add(gateGrp);

      this.bridgeGates[c.nextStage] = { group: gateGrp, diamond, x: c.x, unlocked: false };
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
      for (let i = 0; i < 18; i++) {
        const angle = (i / 18) * Math.PI * 2 + sIdx;
        const dist = 1.8 + (i % 5) * 0.9;
        const tuft = new THREE.Group();
        tuft.position.set(cx + Math.cos(angle) * dist, 1.38, Math.sin(angle) * (dist * 0.65));

        tuft.add(new THREE.Mesh(bladeGeo, grassMat));
        if (i % 3 === 0) {
          const bud = new THREE.Mesh(
            new THREE.SphereGeometry(0.075, 6, 6),
            new THREE.MeshStandardMaterial({
              color: flowerColors[(i + sIdx) % flowerColors.length],
              emissive: flowerColors[(i + sIdx) % flowerColors.length],
              emissiveIntensity: 0.2
            })
          );
          bud.position.y = 0.32;
          tuft.add(bud);
        }

        this.scene.add(tuft);
        this.swayingFlora.push({ group: tuft, phase: i * 0.7 + sIdx });
      }
    });
  }

  // 3. Clash-of-Clans Style Builder Plots (1 signature build per stage!)
  buildCoCBuilderPlots() {
    const specs = [
      { stageId: 1, pos: new THREE.Vector3(-44.0, 1.44, 0.8),  name: "Welcome Lanterns",     icon: "🏮", color: 0xff80ab },
      { stageId: 2, pos: new THREE.Vector3(-29.8, 1.45, 0.2),  name: "Bridge Fire Lamps",    icon: "🔥", color: 0x4fc3f7 },
      { stageId: 3, pos: new THREE.Vector3(-14.5, 1.56, 0.2),  name: "Cozy Camp Log Seats",  icon: "🪑", color: 0xffa726 },
      { stageId: 4, pos: new THREE.Vector3(-0.8,  1.44, 1.2),  name: "Crystal Shroom Lamp",  icon: "🍄", color: 0x00e5ff },
      { stageId: 5, pos: new THREE.Vector3(15.0,  1.45, 1.2),  name: "Sunflower Garden Seat",icon: "🌻", color: 0xffd54f },
      { stageId: 6, pos: new THREE.Vector3(26.5,  1.45, 0.5),  name: "Wishing Lantern Shrine",icon: "🦊", color: 0xb388ff },
      { stageId: 7, pos: new THREE.Vector3(45.0,  1.44, 0.2),  name: "Aurora Heart Monument",icon: "🍭", color: 0xff4081 }
    ];

    specs.forEach(sp => {
      const plotGroup = new THREE.Group();
      plotGroup.position.copy(sp.pos);

      // CoC-style Dashed Pad Ring + Hammer Beacon
      const padRing = new THREE.Mesh(
        new THREE.RingGeometry(0.85, 1.05, 24),
        new THREE.MeshBasicMaterial({ color: sp.color, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      padRing.rotation.x = -Math.PI / 2;
      padRing.position.y = 0.04;

      const innerPad = new THREE.Mesh(
        new THREE.CircleGeometry(0.82, 24),
        new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
      );
      innerPad.rotation.x = -Math.PI / 2;
      innerPad.position.y = 0.03;

      const floatGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22, 0),
        new THREE.MeshStandardMaterial({ color: 0xffca28, emissive: 0xffa000, emissiveIntensity: 1.2 })
      );
      floatGem.position.y = 0.85;

      // Translucent pulsing beacon beam so build plot is unmistakably clear & exciting!
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.72, 2.8, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: sp.color, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
      );
      beam.position.y = 1.4;

      // Hidden Constructed 3D Structure (pops up with bouncy CoC animation when built!)
      const builtMesh = this.createBuiltStructure(sp.stageId, sp.color);
      builtMesh.visible = false;
      builtMesh.scale.set(0.01, 0.01, 0.01);

      plotGroup.add(padRing, innerPad, floatGem, beam, builtMesh);
      this.scene.add(plotGroup);

      this.builderPlots.push({
        stageId: sp.stageId,
        name: sp.name,
        icon: sp.icon,
        pos: sp.pos,
        plotGroup,
        padRing,
        innerPad,
        floatGem,
        beam,
        builtMesh,
        built: false,
        popProgress: 0
      });
    });
  }

  createBuiltStructure(stageId, colorHex) {
    const grp = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.8 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, emissive: 0xffa000, emissiveIntensity: 0.9 });
    const glowMat = new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 1.1 });

    if (stageId === 1 || stageId === 2 || stageId === 6) {
      // Twin Romantic Lantern Pillars / Shrine Arch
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
      // Cozy Log Seats & Warm Table/Bench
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
      // Giant Crystal Mushroom Lamp
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.2, 10), new THREE.MeshStandardMaterial({ color: 0xeceff1 }));
      stalk.position.y = 0.6;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), glowMat);
      cap.position.y = 1.15;
      const light = new THREE.PointLight(colorHex, 2.2, 8.5);
      light.position.y = 1.4;
      grp.add(stalk, cap, light);
    } else {
      // Stage 7: Grand Aurora Heart Monument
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

    // Special stage flavor when built!
    if (stageId === 6) {
      this.releaseWishingLantern(plot.pos.clone().setY(2.2));
    } else if (stageId === 3) {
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
    this.scene.add(grp);
    this.wishingLanterns.push({ group: grp, age: 0 });
  }

  // 4. Clean Energy Snacks (Marshmallows & Berries — no coin spam!)
  buildEnergySnacks() {
    const snackSpots = [
      { pos: new THREE.Vector3(-42.5, 1.95, 1.8), type: 'marshmallow', color: 0xfff8e7, label: 'Sweet Marshmallow', energy: 35 },
      { pos: new THREE.Vector3(-26.8, 2.00, -2.0),type: 'marshmallow', color: 0xffecb3, label: 'Cliff Marshmallow', energy: 40 },
      { pos: new THREE.Vector3(-15.8, 2.05, 1.2), type: 'marshmallow', color: 0xfff8e7, label: 'Camp Marshmallow',  energy: 40 },
      { pos: new THREE.Vector3(-2.0,  1.95, 1.5), type: 'berry',       color: 0x00e5ff, label: 'Glowing Berry',     energy: 30 },
      { pos: new THREE.Vector3(13.0,  1.95, 1.8), type: 'berry',       color: 0xffca28, label: 'Sun Honey Berry',   energy: 30 },
      { pos: new THREE.Vector3(28.5,  1.95, 1.5), type: 'marshmallow', color: 0xfff8e7, label: 'Twilight S\'more',  energy: 40 },
      { pos: new THREE.Vector3(43.5,  1.95, 1.2), type: 'berry',       color: 0xff80ab, label: 'Candy Drop',        energy: 35 }
    ];

    snackSpots.forEach((s, idx) => {
      const grp = new THREE.Group();
      grp.position.copy(s.pos);

      if (s.type === 'marshmallow') {
        const mallow = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12),
          new THREE.MeshStandardMaterial({ color: s.color, emissive: 0xffe0b2, emissiveIntensity: 0.35, roughness: 0.5 })
        );
        const stick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.45, 6),
          new THREE.MeshStandardMaterial({ color: 0x8d6e63 })
        );
        stick.position.y = -0.22;
        grp.add(mallow, stick);
      } else {
        const berry = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 12, 10),
          new THREE.MeshStandardMaterial({ color: s.color, emissive: s.color, emissiveIntensity: 0.45 })
        );
        grp.add(berry);
      }

      grp.add(new THREE.PointLight(s.color, 0.7, 3.0));
      this.scene.add(grp);
      this.snacks.push({ grp, baseY: s.pos.y, phase: idx, data: s, collected: false, respawnTimer: 0 });
    });
  }

  // 5. 6 Hidden Searchable Love Hearts (S1..S6)
  buildHiddenHearts() {
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.25);
    heartShape.bezierCurveTo(0, 0.45, -0.35, 0.6, -0.35, 0.3);
    heartShape.bezierCurveTo(-0.35, 0.1, 0, -0.2, 0, -0.35);
    heartShape.bezierCurveTo(0, -0.2, 0.35, 0.1, 0.35, 0.3);
    heartShape.bezierCurveTo(0.35, 0.6, 0, 0.45, 0, 0.25);

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.12, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.05, bevelThickness: 0.05 });
    heartGeo.center();

    const spots = [
      { id: 1, pos: new THREE.Vector3(-45.5, 2.05, -2.2), label: "Archway Camp Plateau" },
      { id: 2, pos: new THREE.Vector3(-26.1, 2.05, -2.5), label: "Waterfall Cliff Campfire" },
      { id: 3, pos: new THREE.Vector3(-17.8, 2.15, -1.6), label: "Cozy Tent Terrace" },
      { id: 4, pos: new THREE.Vector3(2.8,   2.05, -1.5), label: "Glowing Mushroom Grove" },
      { id: 5, pos: new THREE.Vector3(15.0,  2.15, -2.2), label: "Sunflower Heart Arch" },
      { id: 6, pos: new THREE.Vector3(26.2,  2.10, 0.5),  label: "Twilight Fox Hollow" }
    ];

    spots.forEach(s => {
      const mat = new THREE.MeshStandardMaterial({ color: 0xff3377, emissive: 0xff1744, emissiveIntensity: 1.0, roughness: 0.22 });
      const mesh = new THREE.Mesh(heartGeo, mat);
      mesh.position.copy(s.pos);
      mesh.scale.set(0.6, 0.6, 0.6);

      const light = new THREE.PointLight(0xff4081, 1.0, 4.2);
      mesh.add(light);
      this.scene.add(mesh);

      this.hiddenHearts.push({ id: s.id, label: s.label, mesh, light, baseY: s.pos.y, collected: false });
    });
  }

  buildSimpleProps() {
    const petalGeo = new THREE.CircleGeometry(0.065, 5);
    const petalMat = new THREE.MeshBasicMaterial({ color: 0xffb3d9, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 20; i++) {
      const p = new THREE.Mesh(petalGeo, petalMat);
      p.position.set(-45 + (Math.random() - 0.5) * 3.4, 1.8 + Math.random() * 2.8, 0.95 + (Math.random() - 0.5) * 1.6);
      this.scene.add(p);
      this.blossomPetals.push({ mesh: p, speed: 0.4 + Math.random() * 0.4 });
    }
  }

  buildCampfireEmbers() {
    const emberGeo = new THREE.SphereGeometry(0.045, 6, 6);
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xff9100 });
    [new THREE.Vector3(-14.55, 1.8, 0.05), new THREE.Vector3(-26.1, 1.8, -2.5)].forEach(base => {
      for (let i = 0; i < 10; i++) {
        const m = new THREE.Mesh(emberGeo, emberMat);
        m.position.copy(base);
        this.scene.add(m);
        this.campfireEmbers.push({ mesh: m, base, age: Math.random() * 2.0, speed: 0.6 + Math.random() * 0.6 });
      }
    });
  }

  spawnCelebrationBurst(origin, count = 20) {
    const colors = [0xff4081, 0xffca28, 0x00e5ff, 0x69f0ae];
    const geo = new THREE.SphereGeometry(0.075, 6, 6);
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: colors[i % colors.length] }));
      mesh.position.copy(origin);
      this.scene.add(mesh);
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
    const plot = this.builderPlots.find(p => p.stageId === stageId);
    if (plot && !plot.built) return plot.pos;
    const heart = this.hiddenHearts.find(h => h.id === stageId);
    if (heart && !heart.collected) return heart.mesh.position;
    const gate = this.bridgeGates[stageId + 1];
    if (gate) return new THREE.Vector3(gate.x, 1.6, gate.group.position.z);
    return null;
  }

  checkStageUnlock(stageId) {
    if (stageId < 7 && this.builtStages.has(stageId) && this.discoveredHearts.has(stageId)) {
      const nextId = stageId + 1;
      if (!this.unlockedStages.has(nextId)) {
        this.unlockedStages.add(nextId);
        const gate = this.bridgeGates[nextId];
        if (gate) {
          gate.unlocked = true;
          gate.group.visible = false;
        }
        this.game.onStageUnlocked(nextId);
      }
    }
    this.game.updateTaskChecklist();
  }

  // Contextual Nearby Action (CoC Build Plot OR Campfire Marshmallow Roast)
  getNearbyActivity(pos) {
    if (!pos) return null;

    // 1. CoC Builder Plot nearby?
    for (const p of this.builderPlots) {
      if (!p.built && Math.hypot(pos.x - p.pos.x, pos.z - p.pos.z) < 2.6) {
        return { id: 'build', stageId: p.stageId, icon: '🔨', label: `Build ${p.name}` };
      }
    }

    // 2. Campfire Marshmallow Roast (Stage 2 or Stage 3)?
    if (Math.hypot(pos.x - (-14.55), pos.z - 0.05) < 2.8 || Math.hypot(pos.x - (-26.1), pos.z - (-2.5)) < 2.8) {
      return { id: 'camp', icon: '🔥', label: 'Roast & Eat Marshmallow (+50⚡)' };
    }

    return null;
  }

  runSimpleActivity(act, activeChar, partnerChar) {
    if (!act) return;
    if (act.id === 'build') {
      this.buildPlot(act.stageId, activeChar, partnerChar);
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

  update(time, delta, boyPos, girlPos) {
    const coupleCenter = new THREE.Vector3().addVectors(boyPos, girlPos).multiplyScalar(0.5);

    // 1. Reactive Grass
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

    // 2. CoC Builder Plots bobbing & bouncy scale pop animation
    this.builderPlots.forEach(p => {
      if (!p.built) {
        p.floatGem.rotation.y = time * 2.4;
        p.floatGem.position.y = 0.75 + Math.sin(time * 3.0) * 0.1;
      } else if (p.popProgress < 1) {
        p.popProgress = Math.min(1, p.popProgress + delta * 2.8);
        // Overshoot spring pop curve
        const t = p.popProgress;
        const s = t < 0.7 ? (t / 0.7) * 1.15 : 1.15 - ((t - 0.7) / 0.3) * 0.15;
        p.builtMesh.scale.set(s, s, s);
      }
    });

    // 3. Bridge Gate Diamonds bobbing
    Object.values(this.bridgeGates).forEach(g => {
      if (!g.unlocked) {
        g.diamond.rotation.y = time * 2.0;
      }
    });

    // 4. Energy Snacks (Marshmallows & Berries)
    this.snacks.forEach(s => {
      if (s.collected) {
        s.respawnTimer -= delta;
        if (s.respawnTimer <= 0) {
          s.collected = false;
          s.grp.visible = true;
        }
        return;
      }
      s.grp.rotation.y = time * 2.2 + s.phase;
      s.grp.position.y = s.baseY + Math.sin(time * 3.0 + s.phase) * 0.1;
      if (coupleCenter.distanceTo(s.grp.position) < 1.2) {
        s.collected = true;
        s.grp.visible = false;
        s.respawnTimer = 25;
        this.game.onSnackCollected(s.data);
      }
    });

    // 5. Falling Petals & Rising Lanterns
    this.blossomPetals.forEach(p => {
      p.mesh.position.y -= p.speed * delta;
      if (p.mesh.position.y < 1.35) p.mesh.position.y = 4.3;
    });
    this.wishingLanterns.forEach(l => {
      l.age += delta;
      l.group.position.y += delta * 1.25;
      if (l.age > 14) l.group.visible = false;
    });

    // 6. 6 Hidden Searchable Love Hearts
    this.hiddenHearts.forEach(h => {
      if (h.collected) return;
      h.mesh.rotation.y = time * 2.6;
      h.mesh.position.y = h.baseY + Math.sin(time * 3.0 + h.id) * 0.12;
      const d = coupleCenter.distanceTo(h.mesh.position);
      h.light.intensity = d < 6.0 ? 1.6 : 0.6;

      if (d < 2.2) {
        h.mesh.position.lerp(coupleCenter.clone().setY(coupleCenter.y + 1.1), delta * 6.5);
        if (d < 0.85) {
          h.collected = true;
          h.mesh.visible = false;
          this.discoveredHearts.add(h.id);
          this.game.onHeartDiscovered(h.id, h.label);
          this.checkStageUnlock(h.id);
        }
      }
    });

    // 7. Grand Finale at Stage 7 once built & all hearts collected
    if (!this.s7Celebrated && this.builtStages.has(7) && this.discoveredHearts.size >= 6) {
      this.s7Celebrated = true;
      this.spawnCelebrationBurst(new THREE.Vector3(45, 2.5, 0), 40);
      this.game.onAllStagesGrandFinale();
    }

    // 8. Rising Campfire Embers & Celebration Sparks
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
        this.scene.remove(s.mesh);
        return false;
      }
      return true;
    });
  }
}

window.WorldEcosystem = WorldEcosystem;
