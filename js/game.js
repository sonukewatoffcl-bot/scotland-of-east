// ===================================================================
// GAME CONTROLLER: Two Hearts - Romantic 3D Mobile Adventure
// Features: Exact Blender GLBs, Centered Coordinates, Extended Cobblestone Road,
// 6 Accessible Floating Hearts with Magnet, 3D Guide Arrow,
// Land Exploration Activities (Camping, Marshmallows, Mushroom Bouncing,
// Fox Petting, Blossom Wishes), App-First Mobile Controls & Clear Quest Steps
// ===================================================================

class Game {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.currentStageId = 1;
    this.stageCache = {};
    this.heartsCollected = 0;
    this.totalHearts = 6;
    this.isHoldingHands = true;
    this.isAllPanelMode = false;

    // Interactive Stage Activity State
    this.isActivityUnlocked = false;
    this.inActivity = false;
    this.activeActivity = null;

    this.coupleNames = {
      boy: localStorage.getItem('twohearts_boy_name') || 'Leo',
      girl: localStorage.getItem('twohearts_girl_name') || 'Mia'
    };

    // Stage configurations with centered models, roads, and land activities
    this.stageConfigs = [
      {
        id: 1,
        file: './stage_1.glb',
        name: "Stage 1: Grand Archway",
        icon: "🌸",
        quote: "Hand in hand beneath the sacred blossom archway",
        camPos: new THREE.Vector3(0, 3.8, 7.8),
        camLook: new THREE.Vector3(0, 1.6, 0),
        boyPos: new THREE.Vector3(-0.5, 1.45, 2.4),
        girlPos: new THREE.Vector3(0.5, 1.45, 2.4),
        roadWaypoints: [
          new THREE.Vector3(0, 1.4, 3.0),
          new THREE.Vector3(-0.5, 1.42, 1.6),
          new THREE.Vector3(0.3, 1.48, 0.2),
          new THREE.Vector3(-0.2, 1.5, -0.9),
          new THREE.Vector3(0.2, 1.52, -1.8),
          new THREE.Vector3(0, 1.45, -2.6)
        ],
        activity: {
          name: "Blossom Archway Wish",
          icon: "🌸",
          pos: new THREE.Vector3(0.0, 1.45, -2.0),
          camPos: new THREE.Vector3(0.0, 2.6, 1.8),
          camLook: new THREE.Vector3(0.0, 1.5, -2.0),
          type: "archway",
          story: {
            boy: "They say wishes made under the Blossom Archway always come true.",
            girl: "Then my wish is already granted—standing right here with you."
          }
        }
      },
      {
        id: 2,
        file: './stage_2.glb',
        name: "Stage 2: Waterfall Bridge",
        icon: "🌊",
        quote: "Crossing the mist-kissed wooden suspension bridge together",
        camPos: new THREE.Vector3(0, 4.0, 10.2),
        camLook: new THREE.Vector3(0, 1.4, 0),
        boyPos: new THREE.Vector3(-4.0, 1.4, 2.0),
        girlPos: new THREE.Vector3(-3.0, 1.4, 2.0),
        roadWaypoints: [
          new THREE.Vector3(-4.2, 1.35, 2.2),
          new THREE.Vector3(-2.8, 1.5, 1.8),
          new THREE.Vector3(-1.0, 1.65, 1.0),
          new THREE.Vector3(0.8, 1.65, 0.2),
          new THREE.Vector3(2.6, 1.5, -0.6),
          new THREE.Vector3(4.2, 1.35, -1.2)
        ],
        activity: {
          name: "Waterfall Mist Overlook",
          icon: "🌊",
          pos: new THREE.Vector3(-2.2, 1.7, 1.6),
          camPos: new THREE.Vector3(-2.2, 2.8, 4.6),
          camLook: new THREE.Vector3(-2.2, 1.7, 1.6),
          type: "bridge",
          story: {
            boy: "Look at the rainbow forming in the mist below!",
            girl: "Toss our lucky coin into the falls! May our adventure go on forever."
          }
        }
      },
      {
        id: 3,
        file: './stage_3.glb',
        name: "Stage 3: Forest Campsite",
        icon: "⛺",
        quote: "Sharing stories by the glowing campfire and cozy tent",
        camPos: new THREE.Vector3(0, 4.0, 8.5),
        camLook: new THREE.Vector3(0, 1.4, 0),
        boyPos: new THREE.Vector3(-2.2, 1.4, 2.0),
        girlPos: new THREE.Vector3(-1.2, 1.4, 2.0),
        roadWaypoints: [
          new THREE.Vector3(-2.5, 1.4, 2.4),
          new THREE.Vector3(-1.4, 1.48, 1.2),
          new THREE.Vector3(0.0, 1.55, 0.4),
          new THREE.Vector3(1.2, 1.55, -0.6),
          new THREE.Vector3(2.2, 1.48, -1.5),
          new THREE.Vector3(3.0, 1.4, -2.2)
        ],
        activity: {
          name: "Camp & Roast Marshmallows",
          icon: "🔥",
          pos: new THREE.Vector3(0.5, 1.6, 0.5),
          camPos: new THREE.Vector3(0.5, 3.0, 3.6),
          camLook: new THREE.Vector3(0.5, 1.6, 0.5),
          type: "camping",
          story: {
            boy: "Fire is crackling warmly! Here, I toasted the sweetest marshmallow for you.",
            girl: "Mmm, delicious! Sitting out under the stars with you is my favorite place to be."
          }
        }
      },
      {
        id: 4,
        file: './stage_4.glb',
        name: "Stage 4: Glowing Mushrooms",
        icon: "🍄",
        quote: "Enchanted trail illuminated by radiant neon mushroom caps",
        camPos: new THREE.Vector3(0, 4.2, 9.6),
        camLook: new THREE.Vector3(0, 1.6, 0),
        boyPos: new THREE.Vector3(-2.2, 1.4, 1.8),
        girlPos: new THREE.Vector3(-1.2, 1.4, 1.8),
        roadWaypoints: [
          new THREE.Vector3(-2.8, 1.4, 2.2),
          new THREE.Vector3(-1.6, 1.48, 1.0),
          new THREE.Vector3(-0.2, 1.52, 0.0),
          new THREE.Vector3(1.2, 1.52, -0.9),
          new THREE.Vector3(2.4, 1.48, -1.8),
          new THREE.Vector3(3.6, 1.4, -2.6)
        ],
        activity: {
          name: "Mushroom Trampoline",
          icon: "🍄",
          pos: new THREE.Vector3(-4.5, 2.0, -2.4),
          camPos: new THREE.Vector3(-4.5, 3.4, 1.6),
          camLook: new THREE.Vector3(-4.5, 2.0, -2.4),
          type: "mushroom",
          story: {
            boy: "Whoa! These giant glowing mushrooms bounce so high!",
            girl: "Higher! Catch all the glowing neon fairy spores in the air!"
          }
        }
      },
      {
        id: 5,
        file: './stage_5.glb',
        name: "Stage 5: Sunflower Garden",
        icon: "🌻",
        quote: "A sea of giant blooming sunflowers encircling our path",
        camPos: new THREE.Vector3(-1.2, 4.2, 9.0),
        camLook: new THREE.Vector3(-1.2, 1.6, 0),
        boyPos: new THREE.Vector3(-3.0, 1.4, 2.0),
        girlPos: new THREE.Vector3(-2.0, 1.4, 2.0),
        roadWaypoints: [
          new THREE.Vector3(-3.5, 1.4, 2.4),
          new THREE.Vector3(-2.2, 1.48, 1.2),
          new THREE.Vector3(-1.2, 1.52, 0.0),
          new THREE.Vector3(0.0, 1.52, -1.0),
          new THREE.Vector3(1.0, 1.48, -1.8),
          new THREE.Vector3(2.0, 1.4, -2.5)
        ],
        activity: {
          name: "Sunlit Bench Promise",
          icon: "🌻",
          pos: new THREE.Vector3(-4.4, 1.8, 1.4),
          camPos: new THREE.Vector3(-4.4, 2.8, 4.4),
          camLook: new THREE.Vector3(-4.4, 1.8, 1.4),
          type: "bench",
          story: {
            boy: "Every sunflower here faces the sun, just like I always look to you.",
            girl: "Sitting beside you, every single day feels bright and sunny."
          }
        }
      },
      {
        id: 6,
        file: './stage_6.glb',
        name: "Stage 6: Twilight Forest",
        icon: "🌙",
        quote: "Paper lanterns casting amber glows through the ancient tree",
        camPos: new THREE.Vector3(0, 4.8, 10.8),
        camLook: new THREE.Vector3(0, 2.0, 0),
        boyPos: new THREE.Vector3(-2.5, 1.4, 2.0),
        girlPos: new THREE.Vector3(-1.5, 1.4, 2.0),
        roadWaypoints: [
          new THREE.Vector3(-3.2, 1.4, 2.5),
          new THREE.Vector3(-1.8, 1.48, 1.2),
          new THREE.Vector3(-0.2, 1.52, 0.2),
          new THREE.Vector3(1.0, 1.52, -0.8),
          new THREE.Vector3(2.2, 1.48, -1.8),
          new THREE.Vector3(3.4, 1.4, -2.8)
        ],
        activity: {
          name: "Pet Fox & Sky Lantern",
          icon: "🦊",
          pos: new THREE.Vector3(-4.8, 1.6, 1.4),
          camPos: new THREE.Vector3(-4.8, 2.8, 4.4),
          camLook: new THREE.Vector3(-4.8, 1.6, 1.4),
          type: "fox",
          story: {
            boy: "Look at the gentle woodland fox in the hollow! It's welcoming us.",
            girl: "Let's release our starlight sky lantern into the evening canopy!"
          }
        }
      },
      {
        id: 7,
        file: './stage_7.glb',
        name: "Stage 7: Candyland & Aurora",
        icon: "🍭",
        quote: "Sweet confectionery hills beneath vibrant shifting auroras",
        camPos: new THREE.Vector3(0, 4.4, 9.2),
        camLook: new THREE.Vector3(0, 1.6, -0.6),
        boyPos: new THREE.Vector3(-2.2, 1.4, 2.0),
        girlPos: new THREE.Vector3(-1.2, 1.4, 2.0),
        roadWaypoints: [
          new THREE.Vector3(-2.8, 1.4, 2.4),
          new THREE.Vector3(-1.5, 1.48, 1.0),
          new THREE.Vector3(-0.2, 1.52, -0.2),
          new THREE.Vector3(1.0, 1.52, -1.2),
          new THREE.Vector3(2.2, 1.48, -2.0),
          new THREE.Vector3(3.2, 1.4, -2.8)
        ],
        activity: {
          name: "Sugar Peak Aurora Dance",
          icon: "🍭",
          pos: new THREE.Vector3(-4.5, 2.2, -2.0),
          camPos: new THREE.Vector3(-4.5, 3.6, 2.0),
          camLook: new THREE.Vector3(-4.5, 2.2, -2.0),
          type: "cake",
          story: {
            boy: "We crossed all 7 lands hand-in-hand!",
            girl: "And this is just the beginning of our endless love journey!"
          }
        }
      }
    ];

    // Tap-to-move destination
    this.moveTarget = null;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    // Virtual Joystick State
    this.joystick = {
      active: false,
      touchId: null,
      startX: 0,
      startY: 0,
      currX: 0,
      currY: 0,
      dirX: 0,
      dirZ: 0
    };

    // Keyboard support
    this.keys = {};

    // 3D Groups
    this.roadGroup = new THREE.Group();
    this.heartsGroup = new THREE.Group();
    this.activeHearts = [];

    this.initThree();
    this.initLighting();
    this.initCharacters();
    this.initGuideArrow();
    this.initActivityBeacon();
    this.initControls();
    this.initUI();

    // Start with Stage 1
    this.loadStage(1);

    // Main Game Loop
    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  // -----------------------------------------------------------------
  // 1. Three.js Engine Setup
  // -----------------------------------------------------------------
  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0e081c);

    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 200);
    this.camera.position.set(0, 4.0, 8.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 22.0;
    this.controls.target.set(0, 1.5, 0);

    this.scene.add(this.roadGroup);
    this.scene.add(this.heartsGroup);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // -----------------------------------------------------------------
  // 2. Lighting & Audio
  // -----------------------------------------------------------------
  initLighting() {
    this.lighting = new LightingManager(this.scene, this.renderer);
    this.audio = window.soundEngine || new SoundEngine();
  }

  // -----------------------------------------------------------------
  // 3. Playable Couple Characters
  // -----------------------------------------------------------------
  initCharacters() {
    this.boy = new CoupleCharacter('boy', this.coupleNames.boy, true);
    this.girl = new CoupleCharacter('girl', this.coupleNames.girl, false);

    this.scene.add(this.boy.group);
    this.scene.add(this.girl.group);
  }

  // -----------------------------------------------------------------
  // 4. Floating 3D Guide Arrow (Compass to Nearest Heart / Activity)
  // -----------------------------------------------------------------
  initGuideArrow() {
    this.arrowGroup = new THREE.Group();

    const coneGeo = new THREE.ConeGeometry(0.18, 0.42, 16);
    coneGeo.rotateX(Math.PI / 2);
    this.arrowMat = new THREE.MeshStandardMaterial({
      color: 0xff4081,
      emissive: 0xff1744,
      emissiveIntensity: 0.9,
      roughness: 0.3
    });
    const coneMesh = new THREE.Mesh(coneGeo, this.arrowMat);
    coneMesh.position.z = 0.24;

    const stickGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.28, 12);
    stickGeo.rotateX(Math.PI / 2);
    const stickMat = new THREE.MeshStandardMaterial({
      color: 0xffca28,
      emissive: 0xffb300,
      emissiveIntensity: 0.7
    });
    const stickMesh = new THREE.Mesh(stickGeo, stickMat);
    stickMesh.position.z = -0.06;

    this.arrowGroup.add(coneMesh);
    this.arrowGroup.add(stickMesh);

    // Floating heart symbol on top of arrow
    const miniHeartShape = new THREE.Shape();
    const x = 0, y = 0;
    miniHeartShape.moveTo(x, y + 0.1);
    miniHeartShape.bezierCurveTo(x, y + 0.18, x - 0.14, y + 0.24, x - 0.14, y + 0.12);
    miniHeartShape.bezierCurveTo(x - 0.14, y + 0.04, x, y - 0.08, x, y - 0.14);
    miniHeartShape.bezierCurveTo(x, y - 0.08, x + 0.14, y + 0.04, x + 0.14, y + 0.12);
    miniHeartShape.bezierCurveTo(x + 0.14, y + 0.24, x, y + 0.18, x, y + 0.1);

    const miniHeartGeo = new THREE.ShapeGeometry(miniHeartShape);
    const miniHeartMat = new THREE.MeshBasicMaterial({ color: 0xff4081, side: THREE.DoubleSide });
    const miniHeartMesh = new THREE.Mesh(miniHeartGeo, miniHeartMat);
    miniHeartMesh.position.y = 0.22;
    this.arrowGroup.add(miniHeartMesh);

    this.arrowGroup.visible = false;
    this.scene.add(this.arrowGroup);
  }

  // -----------------------------------------------------------------
  // 5. 3D Glowing Activity Beacon (Appears at Stage Hotspot)
  // -----------------------------------------------------------------
  initActivityBeacon() {
    this.beaconGroup = new THREE.Group();

    // Glowing ground circle
    const ringGeo = new THREE.RingGeometry(0.7, 0.95, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffca28,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });
    this.beaconRing = new THREE.Mesh(ringGeo, ringMat);
    this.beaconGroup.add(this.beaconRing);

    // Vertical translucent beacon beam
    const beamGeo = new THREE.CylinderGeometry(0.65, 0.65, 3.2, 24, 1, true);
    beamGeo.translate(0, 1.6, 0);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffa000,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide
    });
    this.beaconBeam = new THREE.Mesh(beamGeo, beamMat);
    this.beaconGroup.add(this.beaconBeam);

    // Warm beacon light
    this.beaconLight = new THREE.PointLight(0xffca28, 1.5, 6.0, 2.0);
    this.beaconLight.position.set(0, 1.2, 0);
    this.beaconGroup.add(this.beaconLight);

    this.beaconGroup.visible = false;
    this.scene.add(this.beaconGroup);
  }

  // -----------------------------------------------------------------
  // 6. Extended Cobblestone Road & Accessible Heart Generator
  // -----------------------------------------------------------------
  generateRoadAndHearts(cfg) {
    while (this.roadGroup.children.length > 0) {
      const obj = this.roadGroup.children.pop();
      if (obj.geometry) obj.geometry.dispose();
    }
    while (this.heartsGroup.children.length > 0) {
      const obj = this.heartsGroup.children.pop();
      if (obj.geometry) obj.geometry.dispose();
    }
    this.activeHearts = [];
    this.heartsCollected = 0;
    this.isActivityUnlocked = false;
    this.inActivity = false;
    this.updateHUD();

    const waypoints = cfg.roadWaypoints;
    if (!waypoints || waypoints.length < 2) return;

    const curve = new THREE.CatmullRomCurve3(waypoints);
    const numPoints = 80;
    const curvePoints = curve.getPoints(numPoints);

    const stoneGeo = new THREE.CylinderGeometry(0.42, 0.46, 0.06, 7);
    const stoneMat1 = new THREE.MeshStandardMaterial({ color: 0x4a4358, roughness: 0.85 });
    const stoneMat2 = new THREE.MeshStandardMaterial({ color: 0x625a72, roughness: 0.82 });
    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xffca28,
      emissive: 0xffa000,
      emissiveIntensity: 1.4,
      roughness: 0.2
    });

    for (let i = 0; i < curvePoints.length; i += 2) {
      const pt = curvePoints[i];
      const tangent = curve.getTangent(i / curvePoints.length);
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      const stone1 = new THREE.Mesh(stoneGeo, (i % 4 === 0) ? stoneMat1 : stoneMat2);
      stone1.position.copy(pt);
      stone1.position.y += 0.02;
      stone1.rotation.y = (i * 0.4);
      stone1.receiveShadow = true;
      this.roadGroup.add(stone1);

      const leftOffset = normal.clone().multiplyScalar(0.45);
      const rightOffset = normal.clone().multiplyScalar(-0.45);

      const stoneLeft = new THREE.Mesh(stoneGeo, stoneMat1);
      stoneLeft.position.copy(pt).add(leftOffset);
      stoneLeft.position.y += 0.015;
      stoneLeft.scale.set(0.75, 0.9, 0.75);
      stoneLeft.receiveShadow = true;
      this.roadGroup.add(stoneLeft);

      const stoneRight = new THREE.Mesh(stoneGeo, stoneMat2);
      stoneRight.position.copy(pt).add(rightOffset);
      stoneRight.position.y += 0.015;
      stoneRight.scale.set(0.75, 0.9, 0.75);
      stoneRight.receiveShadow = true;
      this.roadGroup.add(stoneRight);

      if (i > 0 && i % 16 === 0) {
        const side = (i % 32 === 0) ? leftOffset : rightOffset;
        const lampPos = pt.clone().add(side.multiplyScalar(2.0));
        lampPos.y += 0.25;

        const lampMesh = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), lanternMat);
        lampMesh.position.copy(lampPos);
        this.roadGroup.add(lampMesh);

        const pLight = new THREE.PointLight(0xffb74d, 0.8, 3.5, 2.0);
        pLight.position.copy(lampPos);
        this.roadGroup.add(pLight);
      }
    }

    // Spawn 6 Easily Accessible Floating Glowing Hearts
    const heartShape = new THREE.Shape();
    const hx = 0, hy = 0;
    heartShape.moveTo(hx, hy + 0.25);
    heartShape.bezierCurveTo(hx, hy + 0.45, hx - 0.35, hy + 0.60, hx - 0.35, hy + 0.30);
    heartShape.bezierCurveTo(hx - 0.35, hy + 0.10, hx, hy - 0.20, hx, hy - 0.35);
    heartShape.bezierCurveTo(hx, hy - 0.20, hx + 0.35, hy + 0.10, hx + 0.35, hy + 0.30);
    heartShape.bezierCurveTo(hx + 0.35, hy + 0.60, hx, hy + 0.45, hx, hy + 0.25);

    const extrudeSettings = {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.06
    };
    const heartGeo = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
    heartGeo.center();

    for (let h = 0; h < this.totalHearts; h++) {
      const t = 0.08 + (h / (this.totalHearts - 1)) * 0.84;
      const roadPos = curve.getPoint(t);

      const heartMat = new THREE.MeshStandardMaterial({
        color: 0xff3377,
        emissive: 0xff1744,
        emissiveIntensity: 0.85,
        roughness: 0.25,
        metalness: 0.1
      });

      const heartMesh = new THREE.Mesh(heartGeo, heartMat);
      heartMesh.position.set(roadPos.x, roadPos.y + 0.85, roadPos.z);
      heartMesh.scale.set(0.65, 0.65, 0.65);
      heartMesh.castShadow = true;

      const heartLight = new THREE.PointLight(0xff4081, 1.2, 4.0, 2.0);
      heartLight.position.set(0, 0, 0);
      heartMesh.add(heartLight);

      this.heartsGroup.add(heartMesh);
      this.activeHearts.push({
        id: h,
        mesh: heartMesh,
        initialY: heartMesh.position.y,
        basePos: roadPos.clone(),
        collected: false,
        pulseOffset: h * 1.05
      });
    }

    // Setup Activity Beacon
    if (cfg.activity) {
      this.beaconGroup.position.copy(cfg.activity.pos);
      this.beaconGroup.visible = true;
    }

    this.arrowGroup.visible = true;
  }

  // -----------------------------------------------------------------
  // 7. Stage Loading & Doll Stripping
  // -----------------------------------------------------------------
  loadStage(stageId) {
    const cfg = this.stageConfigs.find(s => s.id === stageId);
    if (!cfg) return;

    this.currentStageId = stageId;
    this.isAllPanelMode = false;
    this.inActivity = false;

    // Reset Character Poses & Positions
    this.boy.setSitting(false);
    this.girl.setSitting(false);
    this.boy.setMarshmallowStick(false);
    this.girl.setMarshmallowStick(false);
    this.boy.setPetting(false);
    this.girl.setPetting(false);

    this.boy.position.copy(cfg.boyPos);
    this.boy.baseY = cfg.boyPos.y;
    this.boy.rotation.set(0, 0, 0);

    this.girl.position.copy(cfg.girlPos);
    this.girl.baseY = cfg.girlPos.y;
    this.girl.rotation.set(0, 0, 0);

    // Camera Framing
    this.camera.position.copy(cfg.camPos);
    this.controls.target.copy(cfg.camLook);
    this.controls.update();

    // Hide any active activity modals & prompts
    const promptWrap = document.getElementById('activity-prompt-wrap');
    if (promptWrap) promptWrap.classList.remove('visible');
    const actModal = document.getElementById('activity-dialog-modal');
    if (actModal) actModal.classList.remove('show');

    // Generate Stage Road & Collectables
    this.generateRoadAndHearts(cfg);

    // Update Atmosphere for current stage
    if (this.lighting) {
      this.lighting.updateStageAtmosphere(stageId);
    }

    if (this.currentModel) this.currentModel.visible = false;
    if (this.panelModel) this.panelModel.visible = false;

    if (this.stageCache[stageId]) {
      this.currentModel = this.stageCache[stageId];
      this.currentModel.visible = true;
      this.updateHUD();
      return;
    }

    const loader = new THREE.GLTFLoader();
    const loadingScreen = document.getElementById('loading-screen');
    const loadingText = document.getElementById('loading-text');
    if (loadingScreen) loadingScreen.classList.remove('hidden');

    loader.load(
      cfg.file + "?v=8",
      (gltf) => {
        const model = gltf.scene;
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            const nm = child.name.toLowerCase();
            if (nm.includes('boy') || nm.includes('girl') || nm.includes('camper') || nm.includes('explorer') || nm.includes('doll')) {
              child.visible = false;
            }
          }
        });

        this.stageCache[stageId] = model;
        this.currentModel = model;
        this.scene.add(model);

        if (loadingScreen) loadingScreen.classList.add('hidden');
        this.updateHUD();
      },
      (xhr) => {
        if (xhr.total > 0 && loadingText) {
          const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
          loadingText.textContent = `Loading ${cfg.name}: ${pct}%`;
        }
      },
      (err) => {
        console.error('Error loading stage GLB:', err);
        if (loadingScreen) loadingScreen.classList.add('hidden');
      }
    );
  }

  // -----------------------------------------------------------------
  // 8. Load 7-Stage World Panel View
  // -----------------------------------------------------------------
  loadAllStagesPanel() {
    this.isAllPanelMode = true;
    if (this.currentModel) this.currentModel.visible = false;

    this.camera.position.set(0, 14, 38);
    this.controls.target.set(0, 0, 0);
    this.controls.update();

    if (this.panelModel) {
      this.panelModel.visible = true;
      this.updateHUD();
      return;
    }

    const loader = new THREE.GLTFLoader();
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) loadingScreen.classList.remove('hidden');

    loader.load('./stage_panel.glb?v=8', (gltf) => {
      const model = gltf.scene;
      model.traverse(c => {
        if (c.isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
          const nm = c.name.toLowerCase();
          if (nm.includes('boy') || nm.includes('girl') || nm.includes('camper') || nm.includes('explorer') || nm.includes('doll')) {
            c.visible = false;
          }
        }
      });
      this.panelModel = model;
      this.scene.add(model);
      if (loadingScreen) loadingScreen.classList.add('hidden');
      this.updateHUD();
    });
  }

  // -----------------------------------------------------------------
  // 9. Single Master Virtual Thumbstick & Tap-To-Move
  // -----------------------------------------------------------------
  initControls() {
    const joystickZone = document.getElementById('joystick-zone');
    const joystickKnob = document.getElementById('joystick-knob');

    if (joystickZone && joystickKnob) {
      const maxDist = 42;

      const onTouchStart = (e) => {
        const touch = e.changedTouches ? e.changedTouches[0] : e;
        const rect = joystickZone.getBoundingClientRect();
        this.joystick.active = true;
        this.joystick.touchId = touch.identifier !== undefined ? touch.identifier : 'mouse';
        this.joystick.startX = rect.left + rect.width / 2;
        this.joystick.startY = rect.top + rect.height / 2;
        this.moveTarget = null;
        onTouchMove(e);
      };

      const onTouchMove = (e) => {
        if (!this.joystick.active) return;
        let touch = null;
        if (e.changedTouches) {
          for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === this.joystick.touchId) {
              touch = e.changedTouches[i];
              break;
            }
          }
        } else {
          touch = e;
        }
        if (!touch) return;

        const deltaX = touch.clientX - this.joystick.startX;
        const deltaY = touch.clientY - this.joystick.startY;
        const dist = Math.hypot(deltaX, deltaY);
        const angle = Math.atan2(deltaY, deltaX);

        const clampedDist = Math.min(dist, maxDist);
        const knobX = Math.cos(angle) * clampedDist;
        const knobY = Math.sin(angle) * clampedDist;

        joystickKnob.style.transform = `translate(calc(-50% + ${knobX}px), calc(-50% + ${knobY}px))`;

        this.joystick.dirX = knobX / maxDist;
        this.joystick.dirZ = knobY / maxDist;
      };

      const onTouchEnd = () => {
        this.joystick.active = false;
        this.joystick.dirX = 0;
        this.joystick.dirZ = 0;
        joystickKnob.style.transform = `translate(-50%, -50%)`;
      };

      joystickZone.addEventListener('touchstart', onTouchStart, { passive: false });
      window.addEventListener('touchmove', onTouchMove, { passive: false });
      window.addEventListener('touchend', onTouchEnd);
      window.addEventListener('touchcancel', onTouchEnd);

      joystickZone.addEventListener('mousedown', onTouchStart);
      window.addEventListener('mousemove', (e) => { if (this.joystick.active) onTouchMove(e); });
      window.addEventListener('mouseup', onTouchEnd);
    }

    // Tap to move
    this.container.addEventListener('pointerdown', (e) => {
      if (e.target !== this.renderer.domElement) return;
      if (this.joystick.active || this.inActivity) return;

      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);

      const targets = [];
      if (this.currentModel) targets.push(this.currentModel);
      targets.push(this.roadGroup);

      const intersects = this.raycaster.intersectObjects(targets, true);
      if (intersects.length > 0) {
        const hit = intersects[0];
        if (hit.point) {
          this.moveTarget = new THREE.Vector3(hit.point.x, this.boy.position.y, hit.point.z);
          this.spawnTapRing(hit.point);
          if (this.audio) this.audio.playFootstep();
        }
      }
    });

    window.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
      this.moveTarget = null;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  spawnTapRing(pt) {
    const ringGeo = new THREE.RingGeometry(0.15, 0.28, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff3377,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(pt.x, pt.y + 0.05, pt.z);
    this.scene.add(ring);

    let progress = 0;
    const expandAnim = () => {
      progress += 0.05;
      ring.scale.set(1 + progress * 2.2, 1, 1 + progress * 2.2);
      ringMat.opacity = Math.max(0, 0.9 - progress);
      if (progress < 1) {
        requestAnimationFrame(expandAnim);
      } else {
        this.scene.remove(ring);
        ringGeo.dispose();
        ringMat.dispose();
      }
    };
    requestAnimationFrame(expandAnim);
  }

  // -----------------------------------------------------------------
  // 10. Interactive Land Activities Execution
  // -----------------------------------------------------------------
  startStageActivity() {
    const cfg = this.stageConfigs.find(s => s.id === this.currentStageId);
    if (!cfg || !cfg.activity) return;

    this.inActivity = true;
    this.activeActivity = cfg.activity;
    this.moveTarget = null;

    // Hide Prompt
    const promptWrap = document.getElementById('activity-prompt-wrap');
    if (promptWrap) promptWrap.classList.remove('visible');

    // Smoothly step couple to activity spot
    const act = cfg.activity;
    this.boy.position.set(act.pos.x - 0.55, act.pos.y, act.pos.z + 0.2);
    this.girl.position.set(act.pos.x + 0.55, act.pos.y, act.pos.z + 0.2);

    // Look at activity focus
    this.boy.rotation.y = 0.4;
    this.girl.rotation.y = -0.4;

    // Trigger Activity Specific Animations
    if (act.type === 'camping') {
      this.boy.setSitting(true);
      this.girl.setSitting(true);
      this.boy.setMarshmallowStick(true);
      this.girl.setMarshmallowStick(true);
    } else if (act.type === 'mushroom') {
      this.boy.jump(11.5);
      this.girl.jump(11.5);
    } else if (act.type === 'bench') {
      this.boy.setSitting(true);
      this.girl.setSitting(true);
    } else if (act.type === 'fox') {
      this.boy.setPetting(true);
      this.girl.setPetting(true);
    } else if (act.type === 'archway') {
      this.boy.dance();
      this.girl.dance();
      this.triggerHeartCelebration(20);
    } else if (act.type === 'cake') {
      this.boy.dance();
      this.girl.dance();
      this.triggerHeartCelebration(25);
    }

    // Smooth Camera Transition to cinematic perspective
    this.camera.position.copy(act.camPos);
    this.controls.target.copy(act.camLook);
    this.controls.update();

    // Play Sound & Celebrations
    this.triggerHeartCelebration(14);
    if (this.audio) this.audio.playFanfare();

    // Show Cinematic Dialog Card
    const modal = document.getElementById('activity-dialog-modal');
    const icon = document.getElementById('act-modal-icon');
    const title = document.getElementById('act-modal-title');
    const stage = document.getElementById('act-modal-stage');
    const boyName = document.getElementById('act-boy-name');
    const girlName = document.getElementById('act-girl-name');
    const storyDiv = document.getElementById('act-modal-story');

    if (modal) {
      if (icon) icon.textContent = act.icon;
      if (title) title.textContent = act.name;
      if (stage) stage.textContent = cfg.name;
      if (storyDiv) {
        storyDiv.innerHTML = `
          <p class="dialogue-line"><strong>${this.coupleNames.boy}</strong>: "${act.story.boy}"</p>
          <p class="dialogue-line"><strong>${this.coupleNames.girl}</strong>: "${act.story.girl}" 💖</p>
        `;
      }
      modal.classList.add('show');
    }
  }

  resumeExploration() {
    this.inActivity = false;
    const modal = document.getElementById('activity-dialog-modal');
    if (modal) modal.classList.remove('show');

    // Restore characters
    this.boy.setSitting(false);
    this.girl.setSitting(false);
    this.boy.setMarshmallowStick(false);
    this.girl.setMarshmallowStick(false);
    this.boy.setPetting(false);
    this.girl.setPetting(false);

    // Restore default camera
    const cfg = this.stageConfigs.find(s => s.id === this.currentStageId);
    if (cfg) {
      this.camera.position.copy(cfg.camPos);
      this.controls.target.copy(cfg.camLook);
      this.controls.update();
    }
  }

  // -----------------------------------------------------------------
  // 11. Modern App HUD & Action Buttons
  // -----------------------------------------------------------------
  initUI() {
    // 0. Title Intro Pop-up: "Scotland Of East"
    const titlePopup = document.getElementById('title-intro-popup');
    const btnStart = document.getElementById('btn-start-adventure');

    const dismissTitle = () => {
      if (titlePopup && !titlePopup.classList.contains('fade-out')) {
        titlePopup.classList.add('fade-out');
        if (this.audio) {
          if (typeof this.audio.init === 'function') this.audio.init();
          this.audio.playChime(660);
        }
        this.triggerHeartCelebration(16);
      }
    };

    if (btnStart) btnStart.addEventListener('click', dismissTitle);
    if (titlePopup) titlePopup.addEventListener('click', dismissTitle);

    // 1. Hold Hands Toggle Button
    const btnHoldHands = document.getElementById('btn-hold-hands');
    const handsLabel = document.getElementById('hands-label');
    if (btnHoldHands) {
      btnHoldHands.addEventListener('click', () => {
        this.isHoldingHands = !this.isHoldingHands;
        if (this.isHoldingHands) {
          btnHoldHands.classList.add('holding');
          if (handsLabel) handsLabel.textContent = "Holding Hands";
          this.audio.playChime(660);
          this.triggerHeartCelebration(10);
        } else {
          btnHoldHands.classList.remove('holding');
          if (handsLabel) handsLabel.textContent = "Hold Hands";
        }
      });
    }

    // 2. Hop / Jump Button
    const btnJump = document.getElementById('btn-jump');
    if (btnJump) {
      btnJump.addEventListener('click', () => {
        const strength = (this.currentStageId === 4) ? 11.5 : 7.5;
        this.boy.jump(strength);
        this.girl.jump(strength);
        this.audio.playFootstep();
      });
    }

    // 3. Kiss / Emote Button
    const btnKiss = document.getElementById('btn-kiss');
    if (btnKiss) {
      btnKiss.addEventListener('click', () => {
        this.boy.dance();
        this.girl.dance();
        this.triggerHeartCelebration(16);
        this.audio.playFanfare();
      });
    }

    // 4. Night Glow / Daylight Toggle Button
    const btnMood = document.getElementById('btn-mood');
    const moodIcon = document.getElementById('mood-icon');
    const moodText = document.getElementById('mood-text');
    if (btnMood) {
      btnMood.addEventListener('click', () => {
        const res = this.lighting.toggleMode();
        if (res.isNight) {
          if (moodIcon) moodIcon.textContent = "🌙";
          if (moodText) moodText.textContent = "Night";
        } else {
          if (moodIcon) moodIcon.textContent = "☀️";
          if (moodText) moodText.textContent = "Day";
        }
        this.audio.playFootstep();
      });
    }

    // 5. Photo Snapshot Button
    const btnPhoto = document.getElementById('btn-photo');
    const photoFlash = document.getElementById('photo-flash');
    if (btnPhoto) {
      btnPhoto.addEventListener('click', () => {
        if (photoFlash) {
          photoFlash.classList.add('flash');
          setTimeout(() => photoFlash.classList.remove('flash'), 180);
        }
        this.audio.playChime(880);
      });
    }

    // 6. Sound Toggle Button
    const btnSound = document.getElementById('btn-sound');
    if (btnSound) {
      btnSound.addEventListener('click', () => {
        const enabled = this.audio.toggle();
        btnSound.textContent = enabled ? '🎵' : '🔇';
      });
    }

    // 7. Dynamic Activity Hotspot CTA Button
    const btnActivityPrompt = document.getElementById('activity-prompt-btn');
    if (btnActivityPrompt) {
      btnActivityPrompt.addEventListener('click', () => {
        this.startStageActivity();
      });
    }

    // 8. Activity Dialog Modal Buttons
    const btnActPhoto = document.getElementById('btn-act-photo');
    if (btnActPhoto) {
      btnActPhoto.addEventListener('click', () => {
        if (photoFlash) {
          photoFlash.classList.add('flash');
          setTimeout(() => photoFlash.classList.remove('flash'), 180);
        }
        this.audio.playChime(880);
      });
    }

    const btnActResume = document.getElementById('btn-act-resume');
    if (btnActResume) {
      btnActResume.addEventListener('click', () => {
        this.resumeExploration();
      });
    }

    const btnActNext = document.getElementById('btn-act-next');
    if (btnActNext) {
      btnActNext.addEventListener('click', () => {
        this.resumeExploration();
        const nextId = (this.currentStageId % 7) + 1;
        this.loadStage(nextId);
        const stagePills = document.querySelectorAll('.stage-nav-pill, .stage-nav-btn');
        stagePills.forEach(p => {
          if (p.dataset.id === String(nextId)) p.classList.add('active');
          else p.classList.remove('active');
        });
      });
    }

    // 9. Settings Modal
    const btnSettings = document.getElementById('btn-settings');
    const modalSettings = document.getElementById('modal-settings');
    const btnSaveCouple = document.getElementById('btn-save-couple');
    const inputBoy = document.getElementById('input-boy-name');
    const inputGirl = document.getElementById('input-girl-name');

    if (btnSettings && modalSettings) {
      btnSettings.addEventListener('click', () => {
        if (inputBoy) inputBoy.value = this.coupleNames.boy;
        if (inputGirl) inputGirl.value = this.coupleNames.girl;
        modalSettings.classList.add('show');
      });

      if (btnSaveCouple) {
        btnSaveCouple.addEventListener('click', () => {
          if (inputBoy && inputBoy.value.trim()) {
            this.coupleNames.boy = inputBoy.value.trim();
            localStorage.setItem('twohearts_boy_name', this.coupleNames.boy);
            this.boy.name = this.coupleNames.boy;
          }
          if (inputGirl && inputGirl.value.trim()) {
            this.coupleNames.girl = inputGirl.value.trim();
            localStorage.setItem('twohearts_girl_name', this.coupleNames.girl);
            this.girl.name = this.coupleNames.girl;
          }
          modalSettings.classList.remove('show');
          this.audio.playChime(523);
        });
      }
    }

    // 10. Stage Navigation Bar Pills
    const stagePills = document.querySelectorAll('.stage-nav-pill, .stage-nav-btn');
    stagePills.forEach(pill => {
      pill.addEventListener('click', () => {
        stagePills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        const stageId = pill.dataset.id;
        if (stageId === 'all') {
          this.loadAllStagesPanel();
        } else {
          this.loadStage(parseInt(stageId, 10));
        }
        this.audio.playFootstep();
      });
    });

    // 11. Victory Modal Next Stage Button
    const btnNextStage = document.getElementById('btn-next-stage');
    const modalVictory = document.getElementById('modal-victory');
    if (btnNextStage && modalVictory) {
      btnNextStage.addEventListener('click', () => {
        modalVictory.classList.remove('show');
        const nextId = (this.currentStageId % 7) + 1;
        stagePills.forEach(p => {
          if (p.dataset.id === String(nextId)) p.classList.add('active');
          else p.classList.remove('active');
        });
        this.loadStage(nextId);
      });
    }
  }

  // -----------------------------------------------------------------
  // 12. Floating Heart Celebrations & Step 2 Unlock
  // -----------------------------------------------------------------
  triggerHeartCelebration(count = 12) {
    const container = document.getElementById('celebration-overlay');
    if (!container) return;

    for (let i = 0; i < count; i++) {
      const heart = document.createElement('div');
      heart.className = 'floating-heart';
      const emojis = ['💖', '💕', '✨', '🌸', '💫', '🌟'];
      heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      heart.style.left = `${Math.random() * 85 + 7.5}%`;
      heart.style.bottom = `${Math.random() * 25 + 15}%`;
      heart.style.animationDelay = `${Math.random() * 0.4}s`;
      container.appendChild(heart);
      setTimeout(() => heart.remove(), 2600);
    }
  }

  onHeartsCollected() {
    this.isActivityUnlocked = true;
    this.triggerHeartCelebration(20);
    if (this.audio) this.audio.playFanfare();

    // Turn Arrow Material to Gold
    if (this.arrowMat) {
      this.arrowMat.color.setHex(0xffca28);
      this.arrowMat.emissive.setHex(0xffb300);
    }

    this.updateHUD();
  }

  // -----------------------------------------------------------------
  // 13. HUD & Quest Instructions Update
  // -----------------------------------------------------------------
  updateHUD() {
    const cfg = this.stageConfigs.find(s => s.id === this.currentStageId);
    if (!cfg) return;

    const titleEl = document.getElementById('stage-title');
    if (titleEl) {
      titleEl.textContent = this.isAllPanelMode ? "7-Stage World Panel" : `${cfg.name}`;
    }

    const heartsCountEl = document.getElementById('hearts-count');
    if (heartsCountEl) {
      heartsCountEl.textContent = `${this.heartsCollected}/${this.totalHearts}`;
    }

    const questBadgeEl = document.getElementById('quest-badge');
    const questTextEl = document.getElementById('quest-text');
    const questIconEl = document.getElementById('quest-icon');

    if (!this.isActivityUnlocked) {
      // Step 1: Hearts Exploration
      if (questBadgeEl) {
        questBadgeEl.textContent = "STEP 1";
        questBadgeEl.classList.remove('step2');
      }
      if (questIconEl) questIconEl.textContent = "💖";
      if (questTextEl) {
        questTextEl.textContent = `Follow trail & gather 6 Love Hearts (${this.heartsCollected}/${this.totalHearts})`;
      }
    } else {
      // Step 2: Land Activity Unlocked
      if (questBadgeEl) {
        questBadgeEl.textContent = "STEP 2";
        questBadgeEl.classList.add('step2');
      }
      if (questIconEl) questIconEl.textContent = cfg.activity ? cfg.activity.icon : "🌟";
      if (questTextEl) {
        questTextEl.textContent = `Activity Unlocked! Walk to the ${cfg.activity ? cfg.activity.name : 'Beacon'}!`;
      }
    }

    const questFillEl = document.getElementById('quest-fill');
    if (questFillEl) {
      const pct = (this.heartsCollected / this.totalHearts) * 100;
      questFillEl.style.width = `${pct}%`;
    }

    const loveBarFill = document.getElementById('love-bar-fill');
    if (loveBarFill) {
      const pct = (this.heartsCollected / this.totalHearts) * 100;
      loveBarFill.style.width = `${pct}%`;
    }
  }

  // -----------------------------------------------------------------
  // 14. Main Animation & Physics Loop
  // -----------------------------------------------------------------
  animate() {
    requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.1);
    const time = this.clock.getElapsedTime();

    this.controls.update();

    if (this.lighting && this.boy && this.girl) {
      const coupleDist = this.boy.position.distanceTo(this.girl.position);
      this.lighting.update(time, this.boy.position, this.girl.position, this.isHoldingHands, coupleDist);
    }

    const coupleCenter = new THREE.Vector3()
      .addVectors(this.boy.position, this.girl.position)
      .multiplyScalar(0.5);

    const cfg = this.stageConfigs.find(s => s.id === this.currentStageId);

    // 1. Update Floating Hearts (Bobbing, Magnetism, Collection)
    let nearestHeart = null;
    let minHeartDist = Infinity;

    this.activeHearts.forEach(h => {
      if (h.collected) return;

      h.mesh.rotation.y = time * 2.2 + h.pulseOffset;
      h.mesh.position.y = h.initialY + Math.sin(time * 3.0 + h.pulseOffset) * 0.12;

      const d = coupleCenter.distanceTo(h.mesh.position);
      if (d < minHeartDist) {
        minHeartDist = d;
        nearestHeart = h;
      }

      // Heart Magnet
      if (d < 2.4) {
        h.mesh.position.lerp(coupleCenter, 6.0 * delta);

        if (d < 0.6) {
          h.collected = true;
          this.heartsCollected++;
          this.updateHUD();
          this.audio.playChime(520 + this.heartsCollected * 65);
          this.triggerHeartCelebration(6);

          let scale = 0.65;
          const popAnim = () => {
            scale -= 0.08;
            if (scale > 0) {
              h.mesh.scale.set(scale, scale, scale);
              requestAnimationFrame(popAnim);
            } else {
              h.mesh.visible = false;
            }
          };
          requestAnimationFrame(popAnim);

          if (this.heartsCollected >= this.totalHearts) {
            this.onHeartsCollected();
          }
        }
      }
    });

    // 2. Update Beacon & Activity Prompt
    if (this.beaconGroup && cfg && cfg.activity) {
      this.beaconRing.rotation.z = time * 1.5;
      const pulseScale = 1.0 + Math.sin(time * 3.5) * 0.12;
      this.beaconRing.scale.set(pulseScale, pulseScale, pulseScale);
      this.beaconBeam.material.opacity = this.isActivityUnlocked
        ? 0.35 + Math.sin(time * 4.0) * 0.12
        : 0.12;

      const distToBeacon = coupleCenter.distanceTo(cfg.activity.pos);

      // Show/Hide Activity Prompt Button
      const promptWrap = document.getElementById('activity-prompt-wrap');
      const promptTitle = document.getElementById('activity-btn-title');
      const promptIcon = document.getElementById('activity-btn-icon');

      if (promptWrap && !this.inActivity) {
        if (distToBeacon < 2.8) {
          if (promptTitle) promptTitle.textContent = cfg.activity.name;
          if (promptIcon) promptIcon.textContent = cfg.activity.icon;
          promptWrap.classList.add('visible');
        } else {
          promptWrap.classList.remove('visible');
        }
      }
    }

    // 3. Update 3D Floating Guide Arrow
    if (this.arrowGroup) {
      if (!this.isActivityUnlocked && nearestHeart && !nearestHeart.collected) {
        // Point to nearest uncollected heart
        this.arrowGroup.visible = true;
        this.arrowGroup.position.set(coupleCenter.x, coupleCenter.y + 1.85, coupleCenter.z);
        const targetPos = nearestHeart.mesh.position.clone();
        targetPos.y = this.arrowGroup.position.y;
        this.arrowGroup.lookAt(targetPos);
      } else if (this.isActivityUnlocked && cfg && cfg.activity && !this.inActivity) {
        // Point to Activity Beacon
        this.arrowGroup.visible = true;
        this.arrowGroup.position.set(coupleCenter.x, coupleCenter.y + 1.85, coupleCenter.z);
        const targetPos = cfg.activity.pos.clone();
        targetPos.y = this.arrowGroup.position.y;
        this.arrowGroup.lookAt(targetPos);
      } else {
        this.arrowGroup.visible = false;
      }
    }

    // 4. Update Movement if not locked in activity
    if (!this.inActivity) {
      this.updateCoupleMovement(delta);
    } else {
      // Idle activity animation
      this.boy.animate(delta, false, 0, this.girl.position);
      this.girl.animate(delta, false, 0, this.boy.position);
    }

    // 5. Render Scene
    this.renderer.render(this.scene, this.camera);
  }

  // -----------------------------------------------------------------
  // 15. Smooth Couple Movement
  // -----------------------------------------------------------------
  updateCoupleMovement(delta) {
    let dirX = 0;
    let dirZ = 0;

    if (this.joystick.active) {
      dirX = this.joystick.dirX;
      dirZ = this.joystick.dirZ;
    }

    if (this.keys['w'] || this.keys['arrowup']) dirZ -= 1;
    if (this.keys['s'] || this.keys['arrowdown']) dirZ += 1;
    if (this.keys['a'] || this.keys['arrowleft']) dirX -= 1;
    if (this.keys['d'] || this.keys['arrowright']) dirX += 1;

    if (this.moveTarget && !this.joystick.active) {
      const leader = this.boy;
      const dx = this.moveTarget.x - leader.position.x;
      const dz = this.moveTarget.z - leader.position.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.2) {
        dirX = dx / dist;
        dirZ = dz / dist;
      } else {
        this.moveTarget = null;
      }
    }

    const moveMag = Math.hypot(dirX, dirZ);
    const moveSpeed = 3.2;

    if (moveMag > 0.05) {
      const normX = dirX / moveMag;
      const normZ = dirZ / moveMag;
      const angle = Math.atan2(normX, normZ);

      if (this.isHoldingHands) {
        this.boy.rotation.y = angle;
        this.girl.rotation.y = angle;

        const moveStepX = normX * moveSpeed * delta;
        const moveStepZ = normZ * moveSpeed * delta;

        this.boy.position.x += moveStepX;
        this.boy.position.z += moveStepZ;

        const sideOffset = 0.95;
        const perpX = Math.cos(angle) * sideOffset;
        const perpZ = -Math.sin(angle) * sideOffset;
        this.girl.position.x = this.boy.position.x + perpX;
        this.girl.position.z = this.boy.position.z + perpZ;

        this.boy.animate(delta, true, moveSpeed, this.girl.position);
        this.girl.animate(delta, true, moveSpeed, this.boy.position);
      } else {
        this.boy.rotation.y = angle;
        this.boy.position.x += normX * moveSpeed * delta;
        this.boy.position.z += normZ * moveSpeed * delta;

        const followTarget = new THREE.Vector3(
          this.boy.position.x - normX * 1.1,
          this.boy.position.y,
          this.boy.position.z - normZ * 1.1
        );
        this.girl.position.lerp(followTarget, 7.0 * delta);
        this.girl.rotation.y = angle;

        this.boy.animate(delta, true, moveSpeed, this.girl.position);
        this.girl.animate(delta, true, moveSpeed, this.boy.position);
      }
    } else {
      this.boy.animate(delta, false, 0, this.girl.position);
      this.girl.animate(delta, false, 0, this.boy.position);
    }

    [this.boy, this.girl].forEach(char => {
      const r = Math.hypot(char.position.x, char.position.z);
      if (r > 6.5) {
        char.position.x = (char.position.x / r) * 6.5;
        char.position.z = (char.position.z / r) * 6.5;
      }
    });
  }
}

// Start Game on Page Load
window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
