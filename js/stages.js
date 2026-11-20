// ===================================================================
// STAGES BUILDER: Exact Match to Blender 7-Stage Continuous Panel
// Placement: X = -45, -30, -15, 0, +15, +30, +45 with 6 Slim Dividers
// ===================================================================

class StageBuilder {
  constructor(scene, lightingManager) {
    this.scene = scene;
    this.lighting = lightingManager;
    this.panelGroup = new THREE.Group();
    this.scene.add(this.panelGroup);

    this.collectibles = [];
    this.interactables = [];
    this.animatedProps = [];

    this.stageList = [
      { id: 1, x: -45.0, name: "Stage 1: Grand Archway", icon: "🌸", desc: "Welcome to Scotland of the East", quote: "Every great journey begins hand in hand." },
      { id: 2, x: -30.0, name: "Stage 2: Waterfall Bridge", icon: "🌊", desc: "Waterfall Suspension Bridge", quote: "No chasm is too wide when crossed together." },
      { id: 3, x: -15.0, name: "Stage 3: Forest Campsite", icon: "⛺", desc: "Warm Campfire & Canvas Tent", quote: "Your presence is warmer than any campfire." },
      { id: 4, x: 0.0, name: "Stage 4: Glowing Mushrooms", icon: "🍄", desc: "Bioluminescent Spore Grove", quote: "Even in darkness, you light up my world." },
      { id: 5, x: 15.0, name: "Stage 5: Sunflower Garden", icon: "🌻", desc: "Sunflower Heart Formation & Gazebo", quote: "Like sunflowers, our love always seeks the light." },
      { id: 6, x: 30.0, name: "Stage 6: Twilight Forest", icon: "🌙", desc: "Ancient Hollow Tree & Amber Lanterns", quote: "In the quiet twilight, my heart rests with you." },
      { id: 7, x: 45.0, name: "Stage 7: Candyland & Aurora", icon: "🍭", desc: "Gummy Bears & Rainbow Aurora", quote: "You make life sweet and wondrous every day!" }
    ];

    this.buildContinuousPanel();
  }

  buildContinuousPanel() {
    this.buildDividers();
    this.buildStage1(-45.0);
    this.buildStage2(-30.0);
    this.buildStage3(-15.0);
    this.buildStage4(0.0);
    this.buildStage5(15.0);
    this.buildStage6(30.0);
    this.buildStage7(45.0);
  }

  // 1. Six slim dividers matching Blender script
  // for x in (-37.5, -22.5, -7.5, 7.5, 22.5, 37.5)
  buildDividers() {
    const dividerMat = new THREE.MeshStandardMaterial({ color: 0x5c704f, roughness: 0.65 });
    const divGeo = new THREE.BoxGeometry(0.24, 0.28, 12.0);
    [-37.5, -22.5, -7.5, 7.5, 22.5, 37.5].forEach(x => {
      const divider = new THREE.Mesh(divGeo, dividerMat);
      divider.position.set(x, 0.14, 0);
      divider.receiveShadow = true;
      divider.castShadow = true;
      this.panelGroup.add(divider);
    });
  }

  // ==================== STAGE 1: WELCOME TO SCOTLAND OF THE EAST (X = -45) ====================
  buildStage1(ox) {
    const s1Group = new THREE.Group();
    s1Group.position.set(ox, 0, 0);

    const s1_earth = new THREE.MeshStandardMaterial({ color: 0x704f38, roughness: 0.85 });
    const s1_grass = new THREE.MeshStandardMaterial({ color: 0x579429, roughness: 0.85 });
    const s1_grass_hi = new THREE.MeshStandardMaterial({ color: 0x7ab83d, roughness: 0.8 });
    const s1_arch_moss = new THREE.MeshStandardMaterial({ color: 0x4d8f29, roughness: 0.85 });

    // Entrance Island Cliff & Meadow Top (Blender uv size: 7.2, 4.9, 1.25)
    const baseGeo = new THREE.CylinderGeometry(7.2, 7.6, 1.25, 32);
    const cliff = new THREE.Mesh(baseGeo, s1_earth);
    cliff.position.set(0, -0.62, 0.1);
    cliff.receiveShadow = true;
    s1Group.add(cliff);

    const topGeo = new THREE.CylinderGeometry(7.18, 7.18, 0.48, 32);
    const meadow = new THREE.Mesh(topGeo, s1_grass);
    meadow.position.set(0, 0.14, 0.1);
    meadow.receiveShadow = true;
    s1Group.add(meadow);

    // Rear camp plateau
    const plateau = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.8, 0.44, 24), s1_grass_hi);
    plateau.position.set(-0.8, 0.45, -2.15);
    plateau.receiveShadow = true;
    s1Group.add(plateau);

    // Central curved pastel pathway tiles (Blender: for p_i in range(16))
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xe6cdb3, roughness: 0.85 });
    for (let p_i = 0; p_i < 14; p_i++) {
      const t = p_i / 13;
      const px = -0.3 + 0.9 * Math.sin(t * Math.PI * 1.6);
      const pz = -2.8 + t * 5.4;
      const tile = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.42), pathMat);
      tile.position.set(px, 0.38, pz);
      tile.rotation.y = Math.cos(t * Math.PI * 1.6) * 0.4;
      tile.receiveShadow = true;
      s1Group.add(tile);
    }

    // Plush Mossy Grand Archway Core & Moss nodules
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, 0.38, 0.95),
      new THREE.Vector3(-1.6, 2.8, 0.95),
      new THREE.Vector3(-0.25, 4.2, 0.95),
      new THREE.Vector3(1.1, 2.8, 0.95),
      new THREE.Vector3(1.6, 0.38, 0.95)
    ]);
    const archGeo = new THREE.TubeGeometry(archCurve, 32, 0.46, 12, false);
    const archMesh = new THREE.Mesh(archGeo, s1_arch_moss);
    archMesh.castShadow = true;
    s1Group.add(archMesh);

    // Moss highlights & climbing nodules
    const noduleGeo = new THREE.SphereGeometry(0.25, 8, 8);
    for (let k = 0; k < 18; k++) {
      const a = Math.PI * (k / 17);
      const nod = new THREE.Mesh(noduleGeo, s1_grass_hi);
      nod.position.set(-0.25 + 1.85 * Math.cos(a), 1.34 + 2.75 * Math.sin(a), 0.95);
      nod.castShadow = true;
      s1Group.add(nod);
    }

    // Golden A-frame Camp Tent at top of trail
    const tentGeo = new THREE.ConeGeometry(1.6, 2.0, 4);
    const tentMat = new THREE.MeshStandardMaterial({ color: 0xf2ad38, roughness: 0.65 });
    const tent = new THREE.Mesh(tentGeo, tentMat);
    tent.position.set(-3.2, 1.45, -2.4);
    tent.rotation.y = Math.PI / 4;
    tent.castShadow = true;
    s1Group.add(tent);

    // White & orange polka-dot boulders
    const stoneCream = new THREE.MeshStandardMaterial({ color: 0xf5ebd6, roughness: 0.8 });
    const stoneOrange = new THREE.MeshStandardMaterial({ color: 0xeb852e, roughness: 0.8 });
    const rock1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 1), stoneCream);
    rock1.position.set(2.8, 0.6, 1.2);
    rock1.castShadow = true;
    s1Group.add(rock1);
    const dot1 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), stoneOrange);
    dot1.position.set(2.8, 0.95, 1.2);
    s1Group.add(dot1);

    // Cute Little Monkey Mascot sitting beside sign 1
    const monkeyMat = new THREE.MeshStandardMaterial({ color: 0x613d26 });
    const monkeyFace = new THREE.MeshStandardMaterial({ color: 0xdcb085 });
    const monkeyBody = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), monkeyMat);
    monkeyBody.position.set(-2.2, 0.72, 1.9);
    s1Group.add(monkeyBody);
    const monkeyHead = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), monkeyMat);
    monkeyHead.position.set(-2.2, 1.15, 1.9);
    s1Group.add(monkeyHead);
    const monkeySnout = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), monkeyFace);
    monkeySnout.position.set(-2.2, 1.12, 2.1);
    s1Group.add(monkeySnout);

    // Signpost "1 | WELCOME"
    this.createSignpost("1", -2.8, 0.38, 2.2, s1Group);

    // Floating heart tokens
    this.spawnHeartToken(ox - 1.65, 1.8, 0.45, "s1_h1");
    this.spawnHeartToken(ox + 1.35, 1.8, 0.55, "s1_h2");
    this.spawnHeartToken(ox, 1.8, -1.8, "s1_h3");

    // Dual Pads for Stage 1
    this.createDualPads(ox - 1.8, ox + 1.8, 0.95, 0.95);

    this.panelGroup.add(s1Group);
  }

  // ==================== STAGE 2: WATERFALL BRIDGE (X = -30) ====================
  buildStage2(ox) {
    const s2Group = new THREE.Group();
    s2Group.position.set(ox, 0, 0);

    const waterMat = new THREE.MeshStandardMaterial({ color: 0x097a9e, roughness: 0.15, metalness: 0.15, transparent: true, opacity: 0.88 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x635c4f, roughness: 0.9 });
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x527d24, roughness: 0.85 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c2b13, roughness: 0.85 });

    // River Base (Blender: cube (15.5, 8.5, 0.35) at (0, 0, -0.25))
    const river = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.35, 8.5), waterMat);
    river.position.set(0, -0.25, 0);
    s2Group.add(river);

    // Foreground Floating Cliff & Grassy Top (-4.55, 2.15 in Three.js Z)
    const fgCliff = new THREE.Mesh(new THREE.CylinderGeometry(3.35, 3.5, 1.15, 20), rockMat);
    fgCliff.position.set(-4.55, 0.35, 2.15);
    fgCliff.receiveShadow = true;
    s2Group.add(fgCliff);
    const fgTop = new THREE.Mesh(new THREE.CylinderGeometry(3.38, 3.38, 0.42, 20), grassMat);
    fgTop.position.set(-4.55, 1.0, 2.15);
    fgTop.receiveShadow = true;
    s2Group.add(fgTop);

    // Far Meadow Cliff & Grassy Top (4.55, -2.05 in Three.js Z)
    const farCliff = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.3, 1.10, 20), rockMat);
    farCliff.position.set(4.55, 0.45, -2.05);
    farCliff.receiveShadow = true;
    s2Group.add(farCliff);
    const farTop = new THREE.Mesh(new THREE.CylinderGeometry(3.18, 3.18, 0.38, 20), grassMat);
    farTop.position.set(4.55, 1.1, -2.05);
    farTop.receiveShadow = true;
    s2Group.add(farTop);

    // Stepping waterfall rocks with moss caps
    const stepRockPositions = [
      [-1.8, 0.5, 0.5, 1.2, 0.8],
      [0.2, 0.35, -0.2, 1.4, 0.9],
      [2.2, 0.6, -1.0, 1.3, 0.8]
    ];
    stepRockPositions.forEach(p => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(p[3] * 0.5, 1), rockMat);
      rock.position.set(p[0], p[1], p[2]);
      rock.castShadow = true;
      s2Group.add(rock);
      const mossCap = new THREE.Mesh(new THREE.SphereGeometry(p[3] * 0.48, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), grassMat);
      mossCap.position.set(p[0], p[1] + p[4] * 0.35, p[2]);
      s2Group.add(mossCap);
    });

    // Wooden Suspension Rope Bridge connecting the two cliffs
    // From (-4.0, 1.0, 1.8) to (4.0, 1.1, -1.6)
    const p1 = new THREE.Vector3(-4.0, 1.0, 1.8);
    const p2 = new THREE.Vector3(4.0, 1.1, -1.6);
    const plankGeo = new THREE.BoxGeometry(0.42, 0.08, 1.4);

    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const x = p1.x + (p2.x - p1.x) * t;
      const z = p1.z + (p2.z - p1.z) * t;
      const sag = Math.sin(t * Math.PI) * -0.35;
      const plank = new THREE.Mesh(plankGeo, woodMat);
      plank.position.set(x, 1.05 + sag, z);
      plank.rotation.y = -Math.atan2(p2.z - p1.z, p2.x - p1.x);
      plank.castShadow = true;
      plank.receiveShadow = true;
      s2Group.add(plank);
    }

    // Bridge Rope Rails
    const railMat = new THREE.MeshStandardMaterial({ color: 0x8c5e30 });
    const leftRailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.0, 1.6, 2.3),
      new THREE.Vector3(0.0, 1.25, 0.4),
      new THREE.Vector3(4.0, 1.7, -1.1)
    ]);
    const rightRailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.0, 1.6, 1.3),
      new THREE.Vector3(0.0, 1.25, -0.6),
      new THREE.Vector3(4.0, 1.7, -2.1)
    ]);
    s2Group.add(new THREE.Mesh(new THREE.TubeGeometry(leftRailCurve, 20, 0.04, 6, false), railMat));
    s2Group.add(new THREE.Mesh(new THREE.TubeGeometry(rightRailCurve, 20, 0.04, 6, false), railMat));

    // Signpost "2"
    this.createSignpost("2", -5.2, 1.0, 2.6, s2Group);

    // Heart tokens
    this.spawnHeartToken(ox - 3.2, 1.8, 1.4, "s2_h1");
    this.spawnHeartToken(ox, 1.6, 0.1, "s2_h2");
    this.spawnHeartToken(ox + 3.2, 1.8, -1.2, "s2_h3");

    this.createDualPads(ox + 3.5, ox + 5.2, -1.8, -2.4);

    this.panelGroup.add(s2Group);
  }

  // ==================== STAGE 3: FOREST CAMPSITE (X = -15) ====================
  buildStage3(ox) {
    const s3Group = new THREE.Group();
    s3Group.position.set(ox, 0, 0);

    const s3_earth = new THREE.MeshStandardMaterial({ color: 0x7a5c40, roughness: 0.9 });
    const s3_grass = new THREE.MeshStandardMaterial({ color: 0x47751f, roughness: 0.85 });
    const s3_cream = new THREE.MeshStandardMaterial({ color: 0xf0dfc7, roughness: 0.8 });
    const s3_wood = new THREE.MeshStandardMaterial({ color: 0x572a12, roughness: 0.85 });

    // Meadow island
    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 1.25, 32), s3_earth);
    cliff.position.set(0, -0.62, 0.1);
    s3Group.add(cliff);
    const meadow = new THREE.Mesh(new THREE.CylinderGeometry(7.18, 7.18, 0.48, 32), s3_grass);
    meadow.position.set(0, 0.14, 0.1);
    s3Group.add(meadow);

    // Cream Canvas A-frame tent at (3.8, -1.2)
    const tentGeo = new THREE.CylinderGeometry(1.6, 1.6, 2.8, 3, 1, false);
    tentGeo.rotateZ(Math.PI / 2);
    const tent = new THREE.Mesh(tentGeo, s3_cream);
    tent.position.set(3.8, 1.45, -1.8);
    tent.castShadow = true;
    s3Group.add(tent);

    // Central Campfire Ring of Stones
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x615649, roughness: 0.95 });
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 5) {
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), rockMat);
      stone.position.set(0.5 + Math.cos(a) * 0.85, 0.45, 0.1 + Math.sin(a) * 0.85);
      stone.castShadow = true;
      s3Group.add(stone);
    }

    // Wooden Fire Logs & Glowing Flame
    const log1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 8), s3_wood);
    log1.rotation.set(0.3, 0.4, 0.8);
    log1.position.set(0.5, 0.52, 0.1);
    s3Group.add(log1);
    const log2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 8), s3_wood);
    log2.rotation.set(-0.3, -0.6, -0.7);
    log2.position.set(0.5, 0.52, 0.1);
    s3Group.add(log2);

    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff5500 });
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 8), flameMat);
    flame.position.set(0.5, 0.85, 0.1);
    s3Group.add(flame);
    this.animatedProps.push({ mesh: flame, type: 'flame' });

    // Hanging string lights with glowing bulbs between pine trees
    this.createPineTree(-4.5, 0.38, -2.5, s3Group);
    this.createPineTree(5.2, 0.38, 2.2, s3Group);
    this.createPineTree(-5.2, 0.38, 2.5, s3Group);

    // String light wire & bulbs
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffb347 });
    for (let b = 0; b < 6; b++) {
      const bx = -2.5 + b * 1.0;
      const bz = -2.2 + Math.sin(b * 0.6) * 0.4;
      const by = 2.6 - Math.sin((b / 5) * Math.PI) * 0.4;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), bulbMat);
      bulb.position.set(bx, by, bz);
      s3Group.add(bulb);
    }

    // Picnic fruits & kettle
    const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.35, 10), new THREE.MeshStandardMaterial({ color: 0x4a4f52, metalness: 0.8, roughness: 0.3 }));
    kettle.position.set(1.4, 0.55, 0.6);
    s3Group.add(kettle);

    // Signpost "3"
    this.createSignpost("3", -3.2, 0.38, 1.8, s3Group);

    this.spawnHeartToken(ox - 2.5, 1.6, 0.8, "s3_h1");
    this.spawnHeartToken(ox + 0.5, 1.8, 1.6, "s3_h2");
    this.spawnHeartToken(ox + 3.8, 1.6, 0.2, "s3_h3");

    this.createDualPads(ox - 1.2, ox + 2.2, 0.1, 0.1);

    this.panelGroup.add(s3Group);
  }

  // ==================== STAGE 4: GLOWING MUSHROOM FOREST (X = 0) ====================
  buildStage4(ox) {
    const s4Group = new THREE.Group();
    s4Group.position.set(ox, 0, 0);

    const s4_earth = new THREE.MeshStandardMaterial({ color: 0x52454f, roughness: 0.85 });
    const s4_grass = new THREE.MeshStandardMaterial({ color: 0x33573d, roughness: 0.8 });

    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 1.25, 32), s4_earth);
    cliff.position.set(0, -0.62, 0.1);
    s4Group.add(cliff);
    const meadow = new THREE.Mesh(new THREE.CylinderGeometry(7.18, 7.18, 0.48, 32), s4_grass);
    meadow.position.set(0, 0.14, 0.1);
    s4Group.add(meadow);

    // Giant Bioluminescent Mushrooms (Cyan, Violet, Golden Amber)
    const mushConfigs = [
      { x: -3.8, z: -2.2, h: 3.4, r: 1.8, col: 0x2ae0f5, spotCol: 0xffffff },
      { x: 3.8, z: -1.8, h: 3.0, r: 1.6, col: 0xa847e6, spotCol: 0xff80ea },
      { x: -0.2, z: -3.8, h: 4.2, r: 2.2, col: 0xffab3d, spotCol: 0xfff0aa },
      { x: -4.5, z: 1.8, h: 2.2, r: 1.2, col: 0x3df58b, spotCol: 0xd4ffea }
    ];

    mushConfigs.forEach(m => {
      // Stalk
      const stalkMat = new THREE.MeshStandardMaterial({ color: 0x5c4a63, roughness: 0.7 });
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(m.r * 0.18, m.r * 0.28, m.h, 12), stalkMat);
      stalk.position.set(m.x, 0.38 + m.h / 2, m.z);
      stalk.castShadow = true;
      s4Group.add(stalk);

      // Glowing Cap
      const capMat = new THREE.MeshStandardMaterial({
        color: m.col,
        emissive: m.col,
        emissiveIntensity: 0.7,
        roughness: 0.35
      });
      const cap = new THREE.Mesh(new THREE.SphereGeometry(m.r, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), capMat);
      cap.position.set(m.x, 0.38 + m.h, m.z);
      cap.castShadow = true;
      s4Group.add(cap);

      // Glowing polka-dot spots on cap
      const spotMat = new THREE.MeshBasicMaterial({ color: m.spotCol });
      for (let s = 0; s < 6; s++) {
        const spot = new THREE.Mesh(new THREE.SphereGeometry(0.14 * m.r, 6, 6), spotMat);
        const ang = s * (Math.PI / 3);
        spot.position.set(m.x + Math.cos(ang) * (m.r * 0.65), 0.38 + m.h + 0.35, m.z + Math.sin(ang) * (m.r * 0.65));
        s4Group.add(spot);
      }
    });

    // Signpost "4"
    this.createSignpost("4", -2.4, 0.38, 2.0, s4Group);

    this.spawnHeartToken(ox - 2.8, 1.8, -0.5, "s4_h1");
    this.spawnHeartToken(ox + 2.8, 1.8, -0.5, "s4_h2");
    this.spawnHeartToken(ox, 1.8, -2.5, "s4_h3");

    this.createDualPads(ox - 1.8, ox + 1.8, 0.8, 0.8);

    this.panelGroup.add(s4Group);
  }

  // ==================== STAGE 5: SUNFLOWER HEART GARDEN (X = +15) ====================
  buildStage5(ox) {
    const s5Group = new THREE.Group();
    s5Group.position.set(ox, 0, 0);

    const s5_earth = new THREE.MeshStandardMaterial({ color: 0x6e523d, roughness: 0.85 });
    const s5_grass = new THREE.MeshStandardMaterial({ color: 0x457a26, roughness: 0.85 });
    const s5_grass2 = new THREE.MeshStandardMaterial({ color: 0x6b9933, roughness: 0.8 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.7 });

    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 1.25, 32), s5_earth);
    cliff.position.set(0, -0.62, 0.1);
    s5Group.add(cliff);
    const meadow = new THREE.Mesh(new THREE.CylinderGeometry(7.18, 7.18, 0.48, 32), s5_grass);
    meadow.position.set(0, 0.14, 0.1);
    s5Group.add(meadow);

    // Raised Sunflower Terrace
    const terrace = new THREE.Mesh(new THREE.CylinderGeometry(6.9, 7.0, 0.42, 24), s5_grass2);
    terrace.position.set(0, 0.45, -2.55);
    s5Group.add(terrace);

    // Central Stone Gazebo Pavilion
    const gazeboBase = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.35, 16), stoneMat);
    gazeboBase.position.set(0, 0.55, -0.5);
    s5Group.add(gazeboBase);

    for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.6, 8), stoneMat);
      pil.position.set(Math.cos(a) * 2.0, 1.85, -0.5 + Math.sin(a) * 2.0);
      pil.castShadow = true;
      s5Group.add(pil);
    }
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), stoneMat);
    dome.position.set(0, 3.15, -0.5);
    s5Group.add(dome);

    // Giant Sunflowers in a Heart Formation
    for (let t = 0; t <= Math.PI * 2; t += 0.4) {
      const hx = 16 * Math.pow(Math.sin(t), 3) * 0.38;
      const hz = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) * 0.38 - 0.5;
      if (Math.hypot(hx, hz + 0.5) > 2.5) {
        this.createSunflower(hx, 0.38, hz, s5Group);
      }
    }

    // Signpost "5"
    this.createSignpost("5", -3.2, 0.38, 2.2, s5Group);

    this.spawnHeartToken(ox - 2.8, 1.8, 1.0, "s5_h1");
    this.spawnHeartToken(ox + 2.8, 1.8, 1.0, "s5_h2");
    this.spawnHeartToken(ox, 1.8, 2.4, "s5_h3");

    this.createDualPads(ox - 1.4, ox + 1.4, -0.5, -0.5);

    this.panelGroup.add(s5Group);
  }

  // ==================== STAGE 6: ENCHANTED TWILIGHT FOREST (X = +30) ====================
  buildStage6(ox) {
    const s6Group = new THREE.Group();
    s6Group.position.set(ox, 0, 0);

    const s6_earth = new THREE.MeshStandardMaterial({ color: 0x241f3d, roughness: 0.85 });
    const s6_moss = new THREE.MeshStandardMaterial({ color: 0x1c384d, roughness: 0.85 });
    const s6_bark = new THREE.MeshStandardMaterial({ color: 0x211740, roughness: 0.78 });

    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 1.25, 32), s6_earth);
    cliff.position.set(0, -0.62, 0.1);
    s6Group.add(cliff);
    const meadow = new THREE.Mesh(new THREE.CylinderGeometry(7.18, 7.18, 0.48, 32), s6_moss);
    meadow.position.set(0, 0.14, 0.1);
    s6Group.add(meadow);

    // Giant Ancient Twisted Indigo Tree with hollow glowing interior
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.8, 4.2, 12), s6_bark);
    trunk.position.set(0, 2.4, -1.5);
    trunk.castShadow = true;
    s6Group.add(trunk);

    const canopy = new THREE.Mesh(new THREE.SphereGeometry(3.5, 14, 12), new THREE.MeshStandardMaterial({ color: 0x2e355c, roughness: 0.8 }));
    canopy.position.set(0, 5.2, -1.5);
    canopy.castShadow = true;
    s6Group.add(canopy);

    // Tree Hollow glowing interior (Blender s6_hollow cyan glow)
    const hollowMat = new THREE.MeshBasicMaterial({ color: 0x1fe3ff });
    const hollow = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), hollowMat);
    hollow.position.set(0, 1.4, -0.6);
    s6Group.add(hollow);

    // Hanging Amber Paper Lanterns
    const lanternMat = new THREE.MeshStandardMaterial({ color: 0xffb74d, emissive: 0xff9100, emissiveIntensity: 0.8 });
    [[-2.2, 3.8, -0.8], [2.2, 3.8, -0.8], [0, 3.6, -2.8]].forEach(lp => {
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.55, 10), lanternMat);
      lantern.position.set(lp[0], lp[1], lp[2]);
      s6Group.add(lantern);
    });

    // Little Forest Fox sitting beside the path
    const foxMat = new THREE.MeshStandardMaterial({ color: 0x856661 });
    const fox = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), foxMat);
    fox.position.set(2.4, 0.65, 1.2);
    s6Group.add(fox);

    // Signpost "6"
    this.createSignpost("6", -2.8, 0.38, 2.0, s6Group);

    this.spawnHeartToken(ox - 2.8, 1.8, 0.6, "s6_h1");
    this.spawnHeartToken(ox + 2.8, 1.8, 0.6, "s6_h2");
    this.spawnHeartToken(ox, 1.8, -1.5, "s6_h3");

    this.createDualPads(ox - 1.8, ox + 1.8, -0.2, -0.2);

    this.panelGroup.add(s6Group);
  }

  // ==================== STAGE 7: CANDYLAND & RAINBOW AURORA (X = +45) ====================
  buildStage7(ox) {
    const s7Group = new THREE.Group();
    s7Group.position.set(ox, 0, 0);

    const s7_earth = new THREE.MeshStandardMaterial({ color: 0x945c3d, roughness: 0.8 });
    const s7_pink_grass = new THREE.MeshStandardMaterial({ color: 0xf09ec7, roughness: 0.65 });
    const chocMat = new THREE.MeshStandardMaterial({ color: 0x452112, roughness: 0.25 });

    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 1.25, 32), s7_earth);
    cliff.position.set(0, -0.62, 0.1);
    s7Group.add(cliff);
    const meadow = new THREE.Mesh(new THREE.CylinderGeometry(7.18, 7.18, 0.48, 32), s7_pink_grass);
    meadow.position.set(0, 0.14, 0.1);
    s7Group.add(meadow);

    // Glossy Chocolate River
    const chocStream = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 14.0), chocMat);
    chocStream.position.set(0, 0.38, 0);
    s7Group.add(chocStream);

    // Marshmallow stepping stones
    const mallowMat = new THREE.MeshStandardMaterial({ color: 0xfaf5fa, roughness: 0.4 });
    [-3.0, -1.0, 1.0, 3.0].forEach(z => {
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.18, 12), mallowMat);
      stone.position.set(Math.sin(z) * 0.4, 0.45, z);
      stone.castShadow = true;
      s7Group.add(stone);
    });

    // Giant Colorful Gummy Bears (Red, Blue, Green, Yellow, Purple)
    const gummies = [
      { x: -4.5, z: -1.5, col: 0xeb3446 },
      { x: 4.5, z: -1.5, col: 0x34d5eb },
      { x: -3.5, z: 2.2, col: 0x5ceb34 },
      { x: 3.5, z: 2.2, col: 0xebda34 },
      { x: 0, z: -4.5, col: 0xb434eb }
    ];
    gummies.forEach(g => this.createGummyBear(g.x, 0.38, g.z, g.col, s7Group));

    // Swirl Lollipops & Candy Canes
    this.createLollipop(-5.5, 0.38, -3.2, 0xff4081, s7Group);
    this.createLollipop(5.5, 0.38, -3.2, 0x00e5ff, s7Group);

    // 3 Glowing 3D Rainbow Aurora Ribbons in the Sky
    const auroraColors = [0xfa8ed1, 0x7ae0fa, 0xfadc7a];
    auroraColors.forEach((col, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-9, 6.5 + idx * 0.7, -7),
        new THREE.Vector3(-4, 8.5 + idx * 0.7, -5),
        new THREE.Vector3(2, 7.8 + idx * 0.7, -6),
        new THREE.Vector3(9, 7.2 + idx * 0.7, -7)
      ]);
      const ribbon = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.22, 6, false), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 }));
      s7Group.add(ribbon);
    });

    // Signpost "7"
    this.createSignpost("7", -3.2, 0.38, 2.2, s7Group);

    this.spawnHeartToken(ox - 2.8, 1.8, 0.8, "s7_h1");
    this.spawnHeartToken(ox + 2.8, 1.8, 0.8, "s7_h2");
    this.spawnHeartToken(ox, 1.8, -4.5, "s7_h3");

    this.createDualPads(ox - 1.8, ox + 1.8, -2.5, -2.5);

    this.panelGroup.add(s7Group);
  }

  // ==================== HELPER PROCEDURAL PROPS ====================
  createPineTree(x, y, z, parentGroup) {
    const treeGroup = new THREE.Group();
    treeGroup.position.set(x, y, z);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x4a2e19 }));
    trunk.position.y = 0.7;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x294f1c, roughness: 0.8 });
    [
      { r: 1.4, h: 1.6, y: 1.7 },
      { r: 1.1, h: 1.4, y: 2.7 },
      { r: 0.8, h: 1.1, y: 3.6 }
    ].forEach(c => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(c.r, c.h, 8), foliageMat);
      cone.position.y = c.y;
      cone.castShadow = true;
      treeGroup.add(cone);
    });

    parentGroup.add(treeGroup);
  }

  createSunflower(x, y, z, parentGroup) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.8, 6), new THREE.MeshStandardMaterial({ color: 0x438029 }));
    stem.position.y = 0.9;
    stem.castShadow = true;
    group.add(stem);

    const center = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0x4a2a18, roughness: 0.9 }));
    center.position.set(0, 1.8, 0);
    center.rotation.x = 0.35;
    group.add(center);

    const petalMat = new THREE.MeshStandardMaterial({ color: 0xffc107, roughness: 0.4 });
    const petalGeo = new THREE.ConeGeometry(0.12, 0.45, 5);
    petalGeo.translate(0, 0.22, 0);

    for (let i = 0; i < 10; i++) {
      const p = new THREE.Mesh(petalGeo, petalMat);
      p.position.set(0, 1.8, 0);
      p.rotation.x = 0.35;
      p.rotation.z = (i / 10) * Math.PI * 2;
      p.position.x += Math.cos(p.rotation.z) * 0.36;
      p.position.y += Math.sin(p.rotation.z) * 0.36;
      group.add(p);
    }

    parentGroup.add(group);
  }

  createGummyBear(x, y, z, colorHex, parentGroup) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.2, transparent: true, opacity: 0.88 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), mat);
    body.scale.set(1, 1.25, 0.9);
    body.position.y = 0.82;
    body.castShadow = true;
    group.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), mat);
    head.position.y = 1.75;
    head.castShadow = true;
    group.add(head);

    parentGroup.add(group);
  }

  createLollipop(x, y, z, colorHex, parentGroup) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 8), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    stick.position.y = 1.4;
    group.add(stick);
    const candy = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.2, 20), new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.2 }));
    candy.position.y = 2.8;
    candy.rotation.x = Math.PI / 2;
    candy.castShadow = true;
    group.add(candy);
    parentGroup.add(group);
  }

  createSignpost(numberStr, x, y, z, parentGroup) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0x5a3d24 }));
    post.position.y = 0.75;
    post.castShadow = true;
    group.add(post);

    const board = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.1), new THREE.MeshStandardMaterial({ color: 0x825a36 }));
    board.position.set(0, 1.35, 0);
    board.castShadow = true;
    group.add(board);

    parentGroup.add(group);
  }

  spawnHeartToken(x, y, z, id) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const heartShape = new THREE.Shape();
    const x0 = 0, y0 = 0;
    heartShape.moveTo(x0 + 0.25, y0 + 0.25);
    heartShape.bezierCurveTo(x0 + 0.25, y0 + 0.25, x0 + 0.20, y0, x0, y0);
    heartShape.bezierCurveTo(x0 - 0.30, y0, x0 - 0.30, y0 + 0.35, x0 - 0.30, y0 + 0.35);
    heartShape.bezierCurveTo(x0 - 0.30, y0 + 0.55, x0 - 0.10, y0 + 0.77, x0 + 0.25, y0 + 0.95);
    heartShape.bezierCurveTo(x0 + 0.6, y0 + 0.77, x0 + 0.8, y0 + 0.55, x0 + 0.8, y0 + 0.35);
    heartShape.bezierCurveTo(x0 + 0.8, y0 + 0.35, x0 + 0.8, y0, x0 + 0.5, y0);
    heartShape.bezierCurveTo(x0 + 0.35, y0, x0 + 0.25, y0 + 0.25, x0 + 0.25, y0 + 0.25);

    const extrudeSettings = { depth: 0.12, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.04, bevelThickness: 0.04 };
    const heartGeo = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
    heartGeo.center();
    heartGeo.scale(0.48, 0.48, 0.48);

    const heartMat = new THREE.MeshStandardMaterial({
      color: 0xff3366,
      emissive: 0xff1744,
      emissiveIntensity: 0.65,
      roughness: 0.25
    });
    const heartMesh = new THREE.Mesh(heartGeo, heartMat);
    group.add(heartMesh);

    const glowLight = new THREE.PointLight(0xff3366, 0.7, 3.2);
    group.add(glowLight);

    this.panelGroup.add(group);
    this.collectibles.push({ id, group, mesh: heartMesh, collected: false, baseY: y });
  }

  createDualPads(x1, x2, z1, z2) {
    const padMat1 = new THREE.MeshStandardMaterial({ color: 0x8bc34a, emissive: 0x558b2f, emissiveIntensity: 0.3 });
    const padMat2 = new THREE.MeshStandardMaterial({ color: 0xff4081, emissive: 0xc2185b, emissiveIntensity: 0.3 });

    const pad1 = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.08, 16), padMat1);
    pad1.position.set(x1, 0.42, z1);
    this.panelGroup.add(pad1);

    const pad2 = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.08, 16), padMat2);
    pad2.position.set(x2, 0.42, z2);
    this.panelGroup.add(pad2);

    this.interactables.push({
      type: 'dualPad',
      pad1: { x: x1, z: z1, mesh: pad1 },
      pad2: { x: x2, z: z2, mesh: pad2 },
      triggered: false
    });
  }

  update(time) {
    this.collectibles.forEach(c => {
      if (!c.collected) {
        c.group.rotation.y = time * 2.2;
        c.group.position.y = c.baseY + Math.sin(time * 3.5 + c.group.position.x) * 0.12;
      }
    });

    this.animatedProps.forEach(p => {
      if (p.type === 'flame') {
        const s = 1.0 + Math.sin(time * 16.0) * 0.12;
        p.mesh.scale.set(s, 1.0 + Math.cos(time * 20.0) * 0.18, s);
      }
    });
  }
}

window.StageBuilder = StageBuilder;
