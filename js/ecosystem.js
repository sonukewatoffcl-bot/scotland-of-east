// ===================================================================
// WORLD ECOSYSTEM: Connecting Bridges, Reactive Grass,
// Temple Run Point Coin Trails, Energy Marshmallows & Snacks,
// Coin Magnets, 6 Searchable Love Hearts & Clear Campfire Eating
// ===================================================================

class WorldEcosystem {
  constructor(scene, game) {
    this.scene = scene;
    this.game = game;

    this.bridgeMeshes = [];
    this.swayingFlora = [];
    this.blossomPetals = [];
    this.wishingLanterns = [];
    this.hiddenHearts = [];
    this.discoveredHearts = new Set();

    // Temple Run Coin Collectors & Energy Pickups
    this.coins = [];
    this.snacks = [];
    this.magnets = [];
    this.s7Celebrated = false;

    this.buildConnectingBridges();
    this.buildReactiveFlora();
    this.buildTempleRunTrails();
    this.buildHiddenHearts();
    this.buildSimpleProps();
  }

  // 1. Connecting Bridges between all 7 Stages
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

  // 2. Reactive Grass & Wildflowers (Crisp 3D flora, no buggy plane butterflies!)
  buildReactiveFlora() {
    const bladeGeo = new THREE.ConeGeometry(0.06, 0.34, 4);
    bladeGeo.translate(0, 0.17, 0);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x62ab37, roughness: 0.75 });
    const flowerColors = [0xff80ab, 0xffd54f, 0x80d8ff, 0xffffff];

    [-45, -15, 0, 15, 30, 45].forEach((cx, sIdx) => {
      for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2 + sIdx;
        const dist = 1.8 + (i % 5) * 0.9;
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

  // 3. Temple Run-Style Point Coin Trails, Marshmallow/Berry Energy Snacks & Magnets
  buildTempleRunTrails() {
    // Flowing continuous trail waypoints across all 7 lands & connecting bridges
    const trailPoints = [
      new THREE.Vector3(-48.5, 1.85, 2.2),
      new THREE.Vector3(-45.0, 1.95, 1.0),
      new THREE.Vector3(-41.0, 1.90, 2.0),
      new THREE.Vector3(-37.5, 1.92, 2.0), // S1->S2 Bridge
      new THREE.Vector3(-33.5, 1.95, 2.0),
      new THREE.Vector3(-30.0, 2.05, 0.0), // S2 Suspension Bridge
      new THREE.Vector3(-25.8, 2.05, -2.0),
      new THREE.Vector3(-22.5, 2.05, -1.8), // S2->S3 Bridge
      new THREE.Vector3(-18.5, 2.00, 0.2),
      new THREE.Vector3(-14.5, 2.05, 1.4),  // S3 Campfire loop
      new THREE.Vector3(-10.5, 1.95, 1.0),
      new THREE.Vector3(-7.5,  1.92, 1.0),  // S3->S4 Bridge
      new THREE.Vector3(-3.5,  1.95, 1.2),
      new THREE.Vector3(0.0,   1.95, 0.2),  // S4 Mushroom forest
      new THREE.Vector3(4.0,   1.95, 1.2),
      new THREE.Vector3(7.5,   1.92, 1.2),  // S4->S5 Bridge
      new THREE.Vector3(11.5,  1.95, 1.4),
      new THREE.Vector3(15.0,  2.00, 0.2),  // S5 Sunflower arch
      new THREE.Vector3(18.5,  1.95, 1.4),
      new THREE.Vector3(22.5,  1.92, 1.4),  // S5->S6 Bridge
      new THREE.Vector3(26.5,  1.95, 0.8),
      new THREE.Vector3(30.5,  1.95, 1.4),  // S6 Twilight tree
      new THREE.Vector3(34.5,  1.95, 1.0),
      new THREE.Vector3(37.5,  1.92, 1.0),  // S6->S7 Bridge
      new THREE.Vector3(41.5,  1.95, 1.0),
      new THREE.Vector3(45.5,  2.00, 0.0),  // S7 Candyland
      new THREE.Vector3(49.0,  1.95, -1.2)
    ];

    const curve = new THREE.CatmullRomCurve3(trailPoints);
    const numCoins = 76;

    const coinGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.06, 16);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      emissive: 0xffa000,
      emissiveIntensity: 0.45,
      metalness: 0.75,
      roughness: 0.2
    });

    for (let i = 0; i < numCoins; i++) {
      const t = i / (numCoins - 1);
      const pt = curve.getPoint(t);
      // Slight Temple Run arc wave height over bridges/meadows
      const arcBoost = (i % 8 === 3 || i % 8 === 4) ? 0.28 : 0.0;

      const mesh = new THREE.Mesh(coinGeo, coinMat);
      mesh.position.set(pt.x, pt.y + arcBoost, pt.z);
      mesh.castShadow = true;
      this.scene.add(mesh);

      this.coins.push({
        mesh,
        basePos: mesh.position.clone(),
        phase: i * 0.35,
        collected: false,
        respawnTimer: 0
      });
    }

    // Energy Snacks along the journey: Marshmallows (🍡) & Forest Berries (🍓)
    const snackSpots = [
      { pos: new THREE.Vector3(-42.5, 2.0, 1.8), type: 'marshmallow', color: 0xfff8e7, label: 'Sweet Marshmallow', energy: 35, pts: 100 },
      { pos: new THREE.Vector3(-33.5, 2.0, 1.6), type: 'berry',       color: 0xff4081, label: 'Wild Mist Berry',   energy: 25, pts: 75 },
      { pos: new THREE.Vector3(-16.0, 2.1, 0.6), type: 'marshmallow', color: 0xfff8e7, label: 'Camp Marshmallow',  energy: 35, pts: 100 },
      { pos: new THREE.Vector3(-12.5, 2.0, 1.8), type: 'marshmallow', color: 0xffecb3, label: 'Honey Marshmallow', energy: 40, pts: 120 },
      { pos: new THREE.Vector3(-2.0,  2.0, 1.5), type: 'berry',       color: 0x00e5ff, label: 'Glowing Berry',     energy: 30, pts: 90 },
      { pos: new THREE.Vector3(13.0,  2.0, 1.8), type: 'berry',       color: 0xffca28, label: 'Sun Honey Berry',   energy: 30, pts: 90 },
      { pos: new THREE.Vector3(28.5,  2.0, 1.5), type: 'marshmallow', color: 0xfff8e7, label: 'Twilight S\'more',  energy: 40, pts: 120 },
      { pos: new THREE.Vector3(43.5,  2.0, 1.2), type: 'berry',       color: 0xff80ab, label: 'Candy Drop',        energy: 35, pts: 100 }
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
          new THREE.MeshStandardMaterial({ color: s.color, emissive: s.color, emissiveIntensity: 0.45, roughness: 0.3 })
        );
        const leaf = new THREE.Mesh(
          new THREE.ConeGeometry(0.09, 0.14, 5),
          new THREE.MeshStandardMaterial({ color: 0x4caf50 })
        );
        leaf.position.y = 0.22;
        grp.add(berry, leaf);
      }

      const glow = new THREE.PointLight(s.color, 0.75, 3.2);
      grp.add(glow);
      this.scene.add(grp);

      this.snacks.push({
        grp,
        baseY: s.pos.y,
        phase: idx,
        data: s,
        collected: false,
        respawnTimer: 0
      });
    });

    // Golden Magnet Power-Ups (attracts Temple Run coins for 8s!)
    const magnetPositions = [
      new THREE.Vector3(-39.0, 2.05, 1.8),
      new THREE.Vector3(-14.5, 2.15, -1.2),
      new THREE.Vector3(8.5,   2.05, 1.2),
      new THREE.Vector3(36.0,  2.05, 1.0)
    ];

    magnetPositions.forEach((pos, idx) => {
      const grp = new THREE.Group();
      grp.position.copy(pos);
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 0),
        new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00b0ff, emissiveIntensity: 1.1, metalness: 0.5 })
      );
      grp.add(star);
      this.scene.add(grp);
      this.magnets.push({ grp, baseY: pos.y, phase: idx, collected: false, respawnTimer: 0 });
    });
  }

  // 4. 6 Hidden Searchable Love Hearts tucked around iconic stage spots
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
      const mat = new THREE.MeshStandardMaterial({
        color: 0xff3377,
        emissive: 0xff1744,
        emissiveIntensity: 1.0,
        roughness: 0.22
      });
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

  // Clear, doable interactions near Campfires, Lanterns & Archway
  getNearbyActivity(pos) {
    if (!pos) return null;
    // Stage 3 or Stage 2 Campfire -> Clear Roast & Eat Marshmallow!
    if (Math.hypot(pos.x - (-14.55), pos.z - 0.05) < 2.8 || Math.hypot(pos.x - (-26.1), pos.z - (-2.5)) < 2.8) {
      return { id: 'camp', icon: '🔥', label: 'Roast & Eat Marshmallow (+50⚡ +250 pts)' };
    }
    if (Math.hypot(pos.x - 26.2, pos.z - 0.5) < 2.8) {
      return { id: 'lantern', icon: '🏮', label: 'Release Wishing Lantern (+200 pts)' };
    }
    if (Math.hypot(pos.x - (-45.0), pos.z - 0.95) < 2.4) {
      return { id: 'dance', icon: '🌸', label: 'Blossom Petal Dance (+150 pts)' };
    }
    if (Math.hypot(pos.x - 45.0, pos.z - 0.0) < 4.5) {
      return { id: 'candy', icon: '🍭', label: 'Candyland Aurora Party (+300 pts)' };
    }
    return null;
  }

  runSimpleActivity(act, activeChar, partnerChar) {
    if (!act) return;
    if (act.id === 'camp') {
      activeChar.setMarshmallowStick(true, 0.75);
      partnerChar.setSitting(true);
      partnerChar.setMarshmallowStick(true, 0.75);
      this.game.setFirstPersonProp('marshmallow');
      this.game.speech.say(partnerChar, "Roasting golden marshmallows over the fire!", 2400);

      setTimeout(() => {
        activeChar.setMarshmallowStick(false);
        partnerChar.setSitting(false);
        partnerChar.setMarshmallowStick(false);
        this.game.setFirstPersonProp(null);
        this.game.grantEnergyAndScore(50, 250, "🔥 Roasted Marshmallow! +50⚡ +250");
        if (window.soundEngine) window.soundEngine.playEatCrunch();
      }, 1300);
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
      this.game.grantEnergyAndScore(20, 200, "🏮 Wish Released! +20⚡ +200");
      this.game.speech.say(partnerChar, "Watch our glowing lantern float into the sky!", 3800);
    } else if (act.id === 'dance') {
      partnerChar.dance();
      this.game.grantEnergyAndScore(15, 150, "🌸 Blossom Dance! +15⚡ +150");
      this.game.speech.say(partnerChar, "Dancing under the petals with you!", 3200);
    } else {
      partnerChar.dance();
      this.game.grantEnergyAndScore(30, 300, "🍭 Candy Aurora! +30⚡ +300");
      this.game.speech.say(partnerChar, "So sweet beneath the rainbow aurora!", 3500);
    }
  }

  update(time, delta, boyPos, girlPos, magnetActive) {
    const coupleCenter = new THREE.Vector3().addVectors(boyPos, girlPos).multiplyScalar(0.5);

    // 1. Reactive Grass & Flowers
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

    // 2. Temple Run Coin Collectors
    const pickupRadius = magnetActive ? 4.8 : 1.15;
    this.coins.forEach(c => {
      if (c.collected) {
        c.respawnTimer -= delta;
        if (c.respawnTimer <= 0) {
          c.collected = false;
          c.mesh.visible = true;
          c.mesh.position.copy(c.basePos);
        }
        return;
      }

      c.mesh.rotation.y = time * 3.2 + c.phase;
      c.mesh.position.y = c.basePos.y + Math.sin(time * 3.5 + c.phase) * 0.08;

      const d = coupleCenter.distanceTo(c.mesh.position);
      if (d < pickupRadius) {
        c.mesh.position.lerp(coupleCenter.clone().setY(coupleCenter.y + 1.0), delta * 11.0);
        if (d < 0.95) {
          c.collected = true;
          c.mesh.visible = false;
          c.respawnTimer = 28; // Respawns later so you can keep running trails!
          this.game.onCoinCollected();
        }
      }
    });

    // 3. Marshmallows & Berry Snacks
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
        s.respawnTimer = 24;
        this.game.onSnackCollected(s.data);
      }
    });

    // 4. Golden Star Coin Magnets
    this.magnets.forEach(m => {
      if (m.collected) {
        m.respawnTimer -= delta;
        if (m.respawnTimer <= 0) {
          m.collected = false;
          m.grp.visible = true;
        }
        return;
      }
      m.grp.rotation.y = time * 3.0;
      m.grp.rotation.x = time * 1.4;
      m.grp.position.y = m.baseY + Math.sin(time * 3.2 + m.phase) * 0.12;
      if (coupleCenter.distanceTo(m.grp.position) < 1.3) {
        m.collected = true;
        m.grp.visible = false;
        m.respawnTimer = 30;
        this.game.activateCoinMagnet();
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
        }
      }
    });

    if (!this.s7Celebrated && coupleCenter.x > 41.0 && this.discoveredHearts.size >= 6) {
      this.s7Celebrated = true;
      this.game.onAllStagesGrandFinale();
    }
  }
}

window.WorldEcosystem = WorldEcosystem;
