// ===================================================================
// SCOTLAND OF EAST — Task-Based Couple Builder & Adventure
// Features: 1st-Person, 3rd-Person & 360° CoC Aerial View,
// Zoom In/Out Buttons + Scroll/Pinch, Tap-to-Build in 360° View,
// Hidden Heart Search, Unlockable Stage Bridges & Energy Marshmallows
// ===================================================================

class Game {
  constructor() {
    this.container = document.getElementById('canvas-container');

    this.coupleNames = {
      boy: localStorage.getItem('twohearts_boy_name') || 'Leo',
      girl: localStorage.getItem('twohearts_girl_name') || 'Mia'
    };

    // View Modes: 'first' | 'third' | 'aerial' (360° CoC View)
    this.povMode = 'first';
    this.activeKey = 'boy';
    this.isHoldingHands = true;
    this.isMapOpen = false;
    this.fpProp = null;

    // Camera Angles & Zoom Distance
    this.cameraYaw = -Math.PI * 0.5;
    this.cameraPitch = -0.02;
    this.aerialPitch = -0.68;
    this.thirdDist = 3.2;
    this.aerialDist = 12.5;
    this.firstFov = 62;

    this.smoothCameraPos = new THREE.Vector3(-2.2, 3.0, 3.2);
    this.headBobPhase = 0;

    // Energy, Light Pink Trail Score & Snacks
    this.trailScore = 0;
    this.trailCombo = 0;
    this.comboTimer = 0;
    this.energy = 100;
    this.snacksBag = 2;
    this.isTouchSprinting = false;

    // Each Stage (1..7) loads its own isolated centered GLB (stage_1.glb .. stage_7.glb) around (0,0,0)
    this.stageZones = [
      { id: 1, spawn: new THREE.Vector3(-2.2, 1.42, 3.0), name: "S1: Grand Archway", icon: "🌸", task: "Build Welcome Lanterns" },
      { id: 2, spawn: new THREE.Vector3(-4.2, 1.42, 2.0), name: "S2: Waterfall Bridge", icon: "🌊", task: "Build Bridge Fire Lamps" },
      { id: 3, spawn: new THREE.Vector3(-2.5, 1.50, 2.2), name: "S3: Forest Campsite", icon: "⛺", task: "Build Cozy Camp Seats" },
      { id: 4, spawn: new THREE.Vector3(-3.2, 1.42, 2.2), name: "S4: Glowing Mushrooms", icon: "🍄", task: "Build Crystal Shroom Lamp" },
      { id: 5, spawn: new THREE.Vector3(-3.5, 1.44, 2.2), name: "S5: Sunflower Garden", icon: "🌻", task: "Build Sunflower Seat" },
      { id: 6, spawn: new THREE.Vector3(-4.0, 1.44, 2.4), name: "S6: Twilight Forest", icon: "🌙", task: "Fight Monster & Build Shrine" },
      { id: 7, spawn: new THREE.Vector3(-3.5, 1.42, 2.2), name: "S7: Candyland & Aurora", icon: "🍭", task: "Build Aurora Monument" }
    ];
    this.currentZoneId = 1;
    this.visitedZones = new Set([1]);
    this.stageCache = {};
    this.worldModel = null;
    this.isLoadingStage = false;

    this.walkableMeshes = [];
    this.groundRaycaster = new THREE.Raycaster();
    this.clickRaycaster = new THREE.Raycaster();
    this.downVec = new THREE.Vector3(0, -1, 0);

    this.keys = {};
    this.leftStick = { active: false, touchId: null, startX: 0, startY: 0, dirX: 0, dirZ: 0 };
    this.touchLook = { active: false, touchId: null, lastX: 0, lastY: 0 };
    this.pinchDist = 0;
    this.mouseDragging = false;
    this.dragMoved = false;
    this.lastMouse = { x: 0, y: 0 };

    this.initThree();
    this.initManagers();
    this.initCharactersAndRig();
    this.initControls();
    this.initUI();

    this.loadStage(1, true);

    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initThree() {
    this.scene = new THREE.Scene();

    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(this.firstFov, aspect, 0.08, 220);
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.container.appendChild(this.renderer.domElement);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  initManagers() {
    this.lighting = new LightingManager(this.scene, this.renderer);
    this.audio = window.soundEngine || new SoundEngine();
    this.speech = new SpeechBubbleManager();
    this.ecosystem = new WorldEcosystem(this.scene, this);

    this.ecosystem.bridgeMeshes.forEach(m => this.walkableMeshes.push(m));
  }

  initCharactersAndRig() {
    this.boy = new CoupleCharacter('boy', this.coupleNames.boy, true);
    this.girl = new CoupleCharacter('girl', this.coupleNames.girl, false);

    this.boy.position.set(-2.2, 1.42, 3.0);
    this.boy.baseY = 1.42;
    this.girl.position.set(-2.2, 1.42, 2.45);
    this.girl.baseY = 1.42;

    this.boy.setHoldingHands(this.isHoldingHands);
    this.girl.setHoldingHands(this.isHoldingHands);

    this.scene.add(this.boy.group);
    this.scene.add(this.girl.group);

    this.fpRig = new FirstPersonRig(this.camera);
    this.applyPOVVisibility();
    this.updateStatsUI();
    this.updateTaskChecklist();
  }

  getActiveChar() { return this.activeKey === 'boy' ? this.boy : this.girl; }
  getPartnerChar() { return this.activeKey === 'boy' ? this.girl : this.boy; }
  setFirstPersonProp(prop) { this.fpProp = prop; }

  applyPOVVisibility() {
    const active = this.getActiveChar();
    const partner = this.getPartnerChar();
    const isFirst = this.povMode === 'first';

    active.setFirstPersonHidden(isFirst);
    partner.setFirstPersonHidden(false);
    this.fpRig.setCharacterStyle(active.isBoy);

    const povIcon = document.getElementById('pov-icon');
    const povLabel = document.getElementById('pov-label');
    if (this.povMode === 'first') {
      if (povIcon) povIcon.textContent = '👁️';
      if (povLabel) povLabel.textContent = '1st View';
    } else if (this.povMode === 'third') {
      if (povIcon) povIcon.textContent = '🎥';
      if (povLabel) povLabel.textContent = '3rd View';
    } else {
      if (povIcon) povIcon.textContent = '🦅';
      if (povLabel) povLabel.textContent = '360° CoC';
    }

    const swapBtn = document.getElementById('btn-swap');
    if (swapBtn) swapBtn.textContent = `🔄 Play as: ${active.name}`;
  }

  // Zoom In / Zoom Out across all 3 Camera Modes
  adjustZoom(deltaZoom) {
    if (this.povMode === 'aerial') {
      this.aerialDist = THREE.MathUtils.clamp(this.aerialDist + deltaZoom * 2.2, 6.0, 24.0);
    } else if (this.povMode === 'third') {
      this.thirdDist = THREE.MathUtils.clamp(this.thirdDist + deltaZoom * 0.9, 2.4, 9.5);
    } else {
      this.firstFov = THREE.MathUtils.clamp(this.firstFov + deltaZoom * 5.0, 42, 76);
      this.camera.fov = this.firstFov;
      this.camera.updateProjectionMatrix();
    }
  }

  loadStage(stageId, isInitial = false) {
    const zone = this.stageZones.find(z => z.id === stageId);
    if (!zone || this.isLoadingStage) return;

    this.isLoadingStage = true;
    const loadingScreen = document.getElementById('loading-screen');
    const loadingText = document.getElementById('loading-text');
    const progressFill = document.getElementById('progress-fill');

    if (loadingScreen && !this.stageCache[stageId]) {
      loadingScreen.classList.remove('hidden');
      if (loadingText) loadingText.textContent = `Loading ${zone.name}...`;
      if (progressFill) progressFill.style.width = '15%';
    }

    const activateLoadedStage = (entry) => {
      if (this.worldModel) {
        this.scene.remove(this.worldModel);
      }
      this.worldModel = entry.scene;
      this.walkableMeshes = entry.walkableMeshes;
      this.scene.add(entry.scene);

      this.currentZoneId = stageId;
      this.visitedZones.add(stageId);
      const titleEl = document.getElementById('stage-title');
      if (titleEl) titleEl.textContent = zone.name;

      // Position Leo & Mia cleanly at stage spawn
      this.boy.position.copy(zone.spawn);
      this.boy.baseY = zone.spawn.y;
      this.boy.setFallen(false);
      this.girl.position.set(zone.spawn.x, zone.spawn.y, zone.spawn.z - 0.55);
      this.girl.baseY = zone.spawn.y;
      this.girl.setFallen(false);

      this.cameraYaw = stageId === 2 ? -Math.PI * 0.45 : -Math.PI * 0.25;
      this.smoothCameraPos.set(zone.spawn.x, zone.spawn.y + 1.6, zone.spawn.z + 2.5);

      this.lighting.setActiveStage(stageId);
      this.ecosystem.setupStage(stageId);

      if (loadingScreen) loadingScreen.classList.add('hidden');
      this.isLoadingStage = false;

      this.updateTaskChecklist();
      this.updateStatsUI();
      this.refreshMapDrawer();
      this.updateNextStageBanner();

      if (!isInitial) {
        this.showWhisper(`${zone.icon} Welcome to ${zone.name}!`, 3200);
        this.speech.say(this.getPartnerChar(), `Let's explore ${zone.name} together!`, 3200);
      }
    };

    if (this.stageCache[stageId]) {
      activateLoadedStage(this.stageCache[stageId]);
      return;
    }

    const loader = new THREE.GLTFLoader();
    loader.load(
      `./stage_${stageId}.glb?v=19`,
      (gltf) => {
        const world = gltf.scene;
        const stageWalkable = [];
        world.traverse((child) => {
          if (!child.isMesh) return;
          const nm = child.name.toLowerCase();
          const matName = child.material && child.material.name ? child.material.name.toLowerCase() : '';

          if (
            nm.includes('boy') || nm.includes('girl') || nm.includes('camper') ||
            nm.includes('explorer') || nm.includes('doll') ||
            nm.includes('weather') || nm.includes('mist') || nm.includes('rain') ||
            matName.includes('haze') || matName.includes('mist')
          ) {
            child.visible = false;
            return;
          }

          child.castShadow = true;
          child.receiveShadow = true;

          if (nm.includes('plank') || nm.includes('bridge')) child.userData.terrain = 'wood';
          else if (nm.includes('stone') || nm.includes('tile') || nm.includes('path')) child.userData.terrain = 'stone';
          else if (nm.includes('cake') || nm.includes('wafer') || nm.includes('pink')) child.userData.terrain = 'candy';
          else child.userData.terrain = 'grass';

          stageWalkable.push(child);
        });

        const entry = { scene: world, walkableMeshes: stageWalkable };
        this.stageCache[stageId] = entry;
        activateLoadedStage(entry);
      },
      (xhr) => {
        if (xhr.total > 0) {
          const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
          if (loadingText) loadingText.textContent = `Loading ${zone.name}: ${pct}%`;
          if (progressFill) progressFill.style.width = `${pct}%`;
        }
      },
      (err) => {
        console.error(`Error loading stage_${stageId}.glb:`, err);
        if (loadingScreen) loadingScreen.classList.add('hidden');
        this.isLoadingStage = false;
      }
    );
  }

  getGroundHeight(x, z, currentY) {
    const defaultTerrain = this.currentZoneId === 7 ? 'candy' : 'grass';
    if (this.walkableMeshes.length === 0) return { y: 1.42, terrain: defaultTerrain };

    this.groundRaycaster.set(new THREE.Vector3(x, currentY + 1.4, z), this.downVec);
    this.groundRaycaster.far = 3.2;
    const hits = this.groundRaycaster.intersectObjects(this.walkableMeshes, false);

    for (let i = 0; i < hits.length; i++) {
      const h = hits[i];
      if (h.point.y >= 1.15 && h.point.y <= currentY + 1.0) {
        return {
          y: h.point.y,
          terrain: h.object.userData.terrain || defaultTerrain
        };
      }
    }
    return { y: 1.42, terrain: defaultTerrain };
  }

  initControls() {
    const canvas = this.renderer.domElement;

    // 1. Desktop Drag to Rotate 360° + Scroll Wheel Zoom + Click CoC Plot in Aerial/3rd view
    canvas.addEventListener('mousedown', (e) => {
      this.mouseDragging = true;
      this.dragMoved = false;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('mouseup', (e) => {
      if (this.mouseDragging && !this.dragMoved && this.povMode !== 'first') {
        this.tryTapBuilderPlot(e.clientX, e.clientY);
      }
      this.mouseDragging = false;
    });
    window.addEventListener('mousemove', (e) => {
      if (!this.mouseDragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      if (Math.hypot(dx, dy) > 3) this.dragMoved = true;
      this.lastMouse = { x: e.clientX, y: e.clientY };
      this.cameraYaw -= dx * 0.0045;
      if (this.povMode === 'aerial') {
        this.aerialPitch = THREE.MathUtils.clamp(this.aerialPitch - dy * 0.004, -1.25, -0.25);
      } else {
        this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch - dy * 0.0045, -1.0, 0.9);
      }
    });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.adjustZoom(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });

    // 2. Touch 360° Rotate + Pinch Zoom
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        this.pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        return;
      }
      const t = e.changedTouches[0];
      if (!t) return;
      this.touchLook.active = true;
      this.touchLook.touchId = t.identifier;
      this.touchLook.lastX = t.clientX;
      this.touchLook.lastY = t.clientY;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2) {
        const nd = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const diff = this.pinchDist - nd;
        this.pinchDist = nd;
        if (Math.abs(diff) > 1) this.adjustZoom(diff * 0.03);
        return;
      }
      if (!this.touchLook.active) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this.touchLook.touchId) {
          const dx = t.clientX - this.touchLook.lastX;
          const dy = t.clientY - this.touchLook.lastY;
          this.touchLook.lastX = t.clientX;
          this.touchLook.lastY = t.clientY;
          this.cameraYaw -= dx * 0.005;
          if (this.povMode === 'aerial') {
            this.aerialPitch = THREE.MathUtils.clamp(this.aerialPitch - dy * 0.0045, -1.25, -0.25);
          } else {
            this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch - dy * 0.005, -1.0, 0.9);
          }
        }
      }
    }, { passive: true });

    const endTouchLook = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === this.touchLook.touchId) {
          this.touchLook.active = false;
        }
      }
    };
    window.addEventListener('touchend', endTouchLook);
    window.addEventListener('touchcancel', endTouchLook);

    // 3. Left Thumbstick
    const leftZone = document.getElementById('left-thumb-zone');
    const knob = document.getElementById('joystick-knob');
    if (leftZone && knob) {
      const maxDist = 42;
      const startLeft = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const t = e.changedTouches ? e.changedTouches[0] : e;
        const rect = leftZone.getBoundingClientRect();
        this.leftStick.active = true;
        this.leftStick.touchId = t.identifier !== undefined ? t.identifier : 'mouse';
        this.leftStick.startX = rect.left + rect.width / 2;
        this.leftStick.startY = rect.top + rect.height / 2;
        moveLeft(e);
      };
      const moveLeft = (e) => {
        if (!this.leftStick.active) return;
        let t = null;
        if (e.changedTouches) {
          for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === this.leftStick.touchId) { t = e.changedTouches[i]; break; }
          }
        } else t = e;
        if (!t) return;
        const dx = t.clientX - this.leftStick.startX;
        const dy = t.clientY - this.leftStick.startY;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const clamped = Math.min(dist, maxDist);
        const kx = Math.cos(ang) * clamped;
        const ky = Math.sin(ang) * clamped;
        knob.style.transform = `translate(calc(-50% + ${kx}px), calc(-50% + ${ky}px))`;
        this.leftStick.dirX = kx / maxDist;
        this.leftStick.dirZ = ky / maxDist;
      };
      const endLeft = (e) => {
        if (e.changedTouches && this.leftStick.touchId !== 'mouse') {
          let found = false;
          for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === this.leftStick.touchId) found = true;
          }
          if (!found) return;
        }
        this.leftStick.active = false;
        this.leftStick.dirX = 0;
        this.leftStick.dirZ = 0;
        knob.style.transform = 'translate(-50%, -50%)';
      };

      leftZone.addEventListener('touchstart', startLeft, { passive: false });
      window.addEventListener('touchmove', moveLeft, { passive: false });
      window.addEventListener('touchend', endLeft);
      window.addEventListener('touchcancel', endLeft);
      leftZone.addEventListener('mousedown', startLeft);
      window.addEventListener('mousemove', (e) => { if (this.leftStick.active && this.leftStick.touchId === 'mouse') moveLeft(e); });
      window.addEventListener('mouseup', () => { if (this.leftStick.touchId === 'mouse') endLeft({}); });
    }

    // 4. Universal Keyboard Listeners
    window.addEventListener('keydown', (e) => {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;

      const intro = document.getElementById('title-intro-popup');
      if (intro && !intro.classList.contains('fade-out')) {
        this.dismissTitlePopup();
      }

      const code = e.code;
      const key = e.key.toLowerCase();
      this.keys[code] = true;
      this.keys[key] = true;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }

      if (key === 'v') this.cyclePOV();
      else if (key === 'h') this.toggleHoldHands();
      else if (key === 'm') this.toggleMapDrawer();
      else if (key === 'f') this.eatPackedSnack();
      else if (key === '=' || key === '+') this.adjustZoom(-1);
      else if (key === '-') this.adjustZoom(1);
      else if (code === 'Space') this.triggerJump();
      else if (key === 'e' || key === 'enter') this.triggerNearbyActivity();
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  tryTapBuilderPlot(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    this.clickRaycaster.setFromCamera(mouse, this.camera);
    const plotTargets = this.ecosystem.builderPlots.filter(p => !p.built).map(p => p.plotGroup);
    const hits = this.clickRaycaster.intersectObjects(plotTargets, true);
    if (hits.length > 0) {
      // Find matching plot
      for (const p of this.ecosystem.builderPlots) {
        if (!p.built && hits[0].point.distanceTo(p.pos) < 2.2) {
          this.ecosystem.buildPlot(p.stageId, this.getActiveChar(), this.getPartnerChar());
          break;
        }
      }
    }
  }

  dismissTitlePopup() {
    const titlePopup = document.getElementById('title-intro-popup');
    if (titlePopup && !titlePopup.classList.contains('fade-out')) {
      titlePopup.classList.add('fade-out');
      if (this.audio) {
        this.audio.init();
        this.audio.playChime(660);
      }
      setTimeout(() => {
        this.speech.say(this.getPartnerChar(), `Let's build the Welcome Lanterns & find the Hidden Heart!`, 4200);
      }, 600);
    }
  }

  initUI() {
    const titleCoupleSub = document.getElementById('title-couple-sub');
    if (titleCoupleSub) {
      titleCoupleSub.textContent = `Build, explore & unlock 7 magical lands as ${this.coupleNames.boy} & ${this.coupleNames.girl}`;
    }

    document.getElementById('btn-start-adventure')?.addEventListener('click', () => this.dismissTitlePopup());
    document.getElementById('title-intro-popup')?.addEventListener('click', () => this.dismissTitlePopup());

    document.getElementById('btn-pov')?.addEventListener('click', () => this.cyclePOV());
    document.getElementById('btn-zoom-in')?.addEventListener('click', () => this.adjustZoom(-1));
    document.getElementById('btn-zoom-out')?.addEventListener('click', () => this.adjustZoom(1));
    document.getElementById('btn-mood')?.addEventListener('click', () => this.toggleDayNight());
    document.getElementById('btn-map')?.addEventListener('click', () => this.toggleMapDrawer());
    document.getElementById('task-checklist-pill')?.addEventListener('click', () => this.faceNextObjective());

    document.getElementById('btn-jump')?.addEventListener('click', () => this.triggerJump());
    document.getElementById('btn-hold-hands')?.addEventListener('click', () => this.toggleHoldHands());
    document.getElementById('btn-eat-snack')?.addEventListener('click', () => this.eatPackedSnack());
    document.getElementById('btn-context-action')?.addEventListener('click', () => this.triggerNearbyActivity());
    document.getElementById('btn-go-next-stage')?.addEventListener('click', () => {
      const nextId = this.currentZoneId + 1;
      if (nextId <= 7 && this.ecosystem.unlockedStages.has(nextId)) {
        this.loadStage(nextId);
      }
    });

    const btnSprint = document.getElementById('btn-sprint');
    if (btnSprint) {
      const startSprint = (e) => { e.preventDefault(); this.isTouchSprinting = true; btnSprint.classList.add('active'); };
      const stopSprint = () => { this.isTouchSprinting = false; btnSprint.classList.remove('active'); };
      btnSprint.addEventListener('touchstart', startSprint, { passive: false });
      btnSprint.addEventListener('touchend', stopSprint);
      btnSprint.addEventListener('mousedown', startSprint);
      window.addEventListener('mouseup', stopSprint);
    }

    document.getElementById('btn-close-drawer')?.addEventListener('click', () => this.toggleMapDrawer(false));
    document.getElementById('map-drawer')?.addEventListener('click', (e) => {
      if (e.target.id === 'map-drawer') this.toggleMapDrawer(false);
    });

    document.getElementById('btn-swap')?.addEventListener('click', () => {
      this.activeKey = this.activeKey === 'boy' ? 'girl' : 'boy';
      this.applyPOVVisibility();
      this.audio.playChime(740);
    });

    document.getElementById('btn-drawer-photo')?.addEventListener('click', () => this.takePhoto());
    document.getElementById('btn-drawer-sound')?.addEventListener('click', (e) => {
      const enabled = this.audio.toggle();
      e.target.textContent = enabled ? '🎵 Sound: On' : '🔇 Sound: Off';
    });
    document.getElementById('btn-drawer-mood')?.addEventListener('click', () => this.toggleDayNight());

    const inputBoy = document.getElementById('input-boy-name');
    const inputGirl = document.getElementById('input-girl-name');
    if (inputBoy) inputBoy.value = this.coupleNames.boy;
    if (inputGirl) inputGirl.value = this.coupleNames.girl;

    document.getElementById('btn-save-couple')?.addEventListener('click', () => {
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
      this.applyPOVVisibility();
      this.audio.playChime(659);
    });
  }

  // Cycle: 1st Person -> 3rd Person -> 360° Bird's-Eye CoC View -> 1st Person
  cyclePOV() {
    if (this.povMode === 'first') this.povMode = 'third';
    else if (this.povMode === 'third') this.povMode = 'aerial';
    else this.povMode = 'first';
    this.applyPOVVisibility();
    this.audio.playChime(587);
  }

  onStructureBuilt(plot) {
    this.grantEnergy(50, `🔨 Built ${plot.name}! +50⚡`);
    this.triggerHeartCelebration(14);
    this.speech.say(this.getPartnerChar(), `Awesome! We built the ${plot.name}!`, 3500);
    this.updateStatsUI(true);
    this.refreshMapDrawer();
  }

  onStageUnlocked(nextStageId) {
    const nextZone = this.stageZones.find(z => z.id === nextStageId);
    this.triggerHeartCelebration(24);
    if (this.audio) this.audio.playStageClear();
    this.showWhisper(`🔓 ${nextZone ? nextZone.name : 'Next Stage'} Unlocked! Tap Next Stage ➜`, 5000);
    this.refreshMapDrawer();
    this.updateNextStageBanner();
  }

  updateNextStageBanner() {
    const banner = document.getElementById('next-stage-banner');
    const btn = document.getElementById('btn-go-next-stage');
    if (!banner || !this.ecosystem) return;
    const nextId = this.currentZoneId + 1;
    const canAdvance = nextId <= 7 && this.ecosystem.unlockedStages.has(nextId);
    banner.classList.toggle('hidden', !canAdvance);
    if (canAdvance && btn) {
      const nextZone = this.stageZones.find(z => z.id === nextId);
      btn.textContent = `Go to Stage ${nextId}: ${nextZone ? nextZone.icon : ''} ➜`;
    }
  }

  onSnackCollected(snack) {
    if (this.energy < 85) {
      this.grantEnergy(snack.energy, `🍡 ${snack.label}! +${snack.energy}⚡`);
      this.audio.playEatCrunch();
    } else {
      this.snacksBag++;
      this.audio.playChime(660);
      this.spawnFloatingFX(`🍡 Packed ${snack.label}!`);
      this.updateStatsUI();
    }
  }

  eatPackedSnack() {
    if (this.snacksBag <= 0) {
      this.showWhisper("No packed marshmallows! Roast by a Campfire or pick up snacks!", 3000);
      return;
    }
    this.snacksBag--;
    this.fpProp = 'marshmallow';
    const active = this.getActiveChar();
    const partner = this.getPartnerChar();
    active.setMarshmallowStick(true, 0.8);
    partner.setMarshmallowStick(true, 0.8);
    this.audio.playEatCrunch();
    this.grantEnergy(40, "🍡 Ate Marshmallow! +40⚡");
    this.speech.say(partner, "Yum! That boosted our energy!", 2400);

    setTimeout(() => {
      this.fpProp = null;
      active.setMarshmallowStick(false);
      partner.setMarshmallowStick(false);
    }, 900);
  }

  onTrailHeartCollected() {
    this.trailCombo++;
    this.comboTimer = 1.6;
    const pts = 10 + Math.min(30, this.trailCombo * 2);
    this.trailScore += pts;
    this.energy = Math.min(100, this.energy + 3);
    if (this.audio) this.audio.playCoinStreak(this.trailCombo);
    this.spawnFloatingFX(`+${pts} 🩷`);
    this.updateStatsUI();
  }

  grantEnergy(gain, msg) {
    this.energy = Math.min(100, this.energy + gain);
    if (msg) this.spawnFloatingFX(msg);
    this.updateStatsUI(true);
  }

  spawnFloatingFX(text) {
    const layer = document.getElementById('floating-fx-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'score-pop';
    el.textContent = text;
    el.style.left = `${48 + (Math.random() - 0.5) * 12}%`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 960);
  }

  updateStatsUI(bump = false) {
    const builtEl = document.getElementById('built-count');
    const scoreEl = document.getElementById('score-count');
    const heartsEl = document.getElementById('hearts-count');
    const energyEl = document.getElementById('energy-bar-fill');
    const snackEl = document.getElementById('snack-count');

    const builtCount = this.ecosystem ? this.ecosystem.builtStages.size : 0;
    const heartCount = this.ecosystem ? this.ecosystem.discoveredHearts.size : 0;

    if (builtEl) builtEl.textContent = `${builtCount}/7`;
    if (scoreEl) scoreEl.textContent = String(this.trailScore);
    if (heartsEl) heartsEl.textContent = `${heartCount}/6`;
    if (snackEl) snackEl.textContent = String(this.snacksBag);
    if (energyEl) {
      energyEl.style.width = `${Math.round(this.energy)}%`;
      energyEl.classList.toggle('low', this.energy < 25);
    }

    if (bump) {
      const pill = document.querySelector('.metrics-corner-pill');
      if (pill) {
        pill.classList.add('bump');
        setTimeout(() => pill.classList.remove('bump'), 350);
      }
    }
  }

  faceNextObjective() {
    if (!this.ecosystem) return;
    const target = this.ecosystem.getNextObjectivePos(this.currentZoneId);
    if (!target) return;
    const active = this.getActiveChar();
    const dx = target.x - active.position.x;
    const dz = target.z - active.position.z;
    // Note: forward vector is (-sin(yaw), -cos(yaw))
    this.cameraYaw = Math.atan2(-dx, -dz);
    this.audio.playChime(659);
    this.showWhisper("Pointed toward your current objective! Walk forward!", 2200);
  }

  updateTaskChecklist() {
    const zone = this.stageZones.find(z => z.id === this.currentZoneId);
    const nextEl = document.getElementById('task-next-step');
    const buildEl = document.getElementById('task-build-item');
    const heartEl = document.getElementById('task-heart-item');
    if (!zone || !this.ecosystem) return;

    const isBuilt = this.ecosystem.builtStages.has(zone.id);
    const isHeartFound = zone.id <= 6 ? this.ecosystem.discoveredHearts.has(zone.id) : true;

    if (nextEl) {
      if (!isBuilt) {
        nextEl.textContent = `🎯 Next: ${zone.task} (Press E)`;
      } else if (!isHeartFound) {
        nextEl.textContent = `🎯 Next: Search for Hidden 💖 Heart!`;
      } else if (zone.id < 7) {
        nextEl.textContent = `✅ Bridge Open! Walk Right ➜ S${zone.id + 1}`;
      } else {
        nextEl.textContent = `🏆 All Stages Complete!`;
      }
    }

    if (buildEl) {
      buildEl.textContent = `🔨 ${isBuilt ? '1/1' : '0/1'}`;
      buildEl.classList.toggle('done', isBuilt);
    }
    if (heartEl) {
      if (zone.id === 7) {
        heartEl.textContent = isBuilt ? '✨ Done' : '✨ Finale';
        heartEl.classList.toggle('done', isBuilt);
      } else {
        heartEl.textContent = `💖 ${isHeartFound ? '1/1' : '0/1'}`;
        heartEl.classList.toggle('done', isHeartFound);
      }
    }
  }

  toggleHoldHands() {
    this.isHoldingHands = !this.isHoldingHands;
    this.boy.setHoldingHands(this.isHoldingHands);
    this.girl.setHoldingHands(this.isHoldingHands);
    document.getElementById('btn-hold-hands')?.classList.toggle('active', this.isHoldingHands);
    if (this.isHoldingHands) {
      this.audio.playHoldHands();
      this.triggerHeartCelebration(8);
    }
  }

  triggerJump() {
    const active = this.getActiveChar();
    const partner = this.getPartnerChar();
    const boost = Math.abs(active.position.x) < 7.5 ? 9.5 : 7.2;
    active.jump(boost);
    setTimeout(() => partner.jump(boost), 100);
    this.audio.playTerrainFootstep(active.currentTerrain);
  }

  toggleDayNight() {
    const res = this.lighting.toggleMode();
    const btnMood = document.getElementById('btn-mood');
    const drawerMood = document.getElementById('btn-drawer-mood');
    if (btnMood) btnMood.textContent = res.icon;
    if (drawerMood) drawerMood.textContent = `${res.icon} ${res.label}`;
    this.audio.playChime(523);
  }

  toggleMapDrawer(forceState) {
    this.isMapOpen = forceState !== undefined ? forceState : !this.isMapOpen;
    document.getElementById('map-drawer')?.classList.toggle('open', this.isMapOpen);
    this.refreshMapDrawer();
  }

  refreshMapDrawer() {
    const grid = document.getElementById('map-stages-grid');
    const hTotal = document.getElementById('drawer-hearts-total');
    const bTotal = document.getElementById('drawer-built-total');
    if (hTotal) hTotal.textContent = `${this.ecosystem.discoveredHearts.size}/6`;
    if (bTotal) bTotal.textContent = `${this.ecosystem.builtStages.size}/7`;
    if (!grid) return;

    grid.innerHTML = '';
    this.stageZones.forEach(z => {
      const btn = document.createElement('button');
      const unlocked = this.ecosystem.unlockedStages.has(z.id);
      const built = this.ecosystem.builtStages.has(z.id);
      const heart = z.id <= 6 ? this.ecosystem.discoveredHearts.has(z.id) : true;
      btn.className = 'map-stage-item' + (z.id === this.currentZoneId ? ' current' : '');

      const statusText = !unlocked
        ? '🔓 Tap to Visit'
        : `${built ? '🔨✅' : '🔨⬜'} ${z.id <= 6 ? (heart ? '💖✅' : '💖⬜') : '✨'}`;

      btn.innerHTML = `
        <div class="map-stage-left">
          <span style="font-size:1.2rem">${z.icon}</span>
          <div>
            <div class="map-stage-title">${z.name}</div>
            <div class="map-stage-clue">${z.task}</div>
          </div>
        </div>
        <span style="font-size:0.72rem;font-weight:700;color:${unlocked ? '#ffd54f' : '#80d8ff'}">${statusText}</span>
      `;
      btn.addEventListener('click', () => {
        if (!this.ecosystem.unlockedStages.has(z.id)) {
          this.ecosystem.unlockedStages.add(z.id);
          if (this.audio) this.audio.playChime(740);
        }
        this.teleportToZone(z.id);
        this.toggleMapDrawer(false);
      });
      grid.appendChild(btn);
    });
  }

  teleportToZone(zoneId) {
    this.loadStage(zoneId);
  }

  takePhoto() {
    const flash = document.getElementById('photo-flash');
    if (flash) {
      flash.classList.add('flash');
      setTimeout(() => flash.classList.remove('flash'), 170);
    }
    this.audio.playChime(880);
  }

  triggerNearbyActivity() {
    const active = this.getActiveChar();
    const partner = this.getPartnerChar();
    const act = this.ecosystem.getNearbyActivity(active.position, partner);
    if (act) this.ecosystem.runSimpleActivity(act, active, partner);
  }

  onHeartDiscovered(stageId, label) {
    this.grantEnergy(30, `💖 Heart ${this.ecosystem.discoveredHearts.size}/6 Found!`);
    this.triggerHeartCelebration(16);
    if (this.audio) this.audio.playHeartCollect();
    this.showWhisper(`💖 Hidden Heart Found: ${label}!`, 3800);
    this.updateStatsUI(true);
    this.updateTaskChecklist();
    this.refreshMapDrawer();
  }

  onAllStagesGrandFinale() {
    this.triggerHeartCelebration(30);
    if (this.audio) this.audio.playStageClear();
    this.speech.say(this.getPartnerChar(), `All 7 Lands Built & All 6 Hearts Discovered!`, 5500);
    this.showWhisper(`🏆 Scotland Of East Complete! Happy Exploring Together!`, 6000);
  }

  showWhisper(text, duration = 3500) {
    const pill = document.getElementById('whisper-clue-pill');
    const txt = document.getElementById('whisper-text');
    if (!pill || !txt) return;
    txt.textContent = text;
    pill.classList.remove('hidden');
    clearTimeout(this.whisperTimer);
    this.whisperTimer = setTimeout(() => pill.classList.add('hidden'), duration);
  }

  triggerHeartCelebration(count = 10) {
    const container = document.getElementById('celebration-overlay');
    if (!container) return;
    const emojis = ['💖', '💕', '✨', '🌸'];
    for (let i = 0; i < count; i++) {
      const heart = document.createElement('div');
      heart.className = 'floating-heart';
      heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      heart.style.left = `${Math.random() * 82 + 9}%`;
      heart.style.bottom = `${Math.random() * 20 + 14}%`;
      heart.style.animationDelay = `${Math.random() * 0.3}s`;
      container.appendChild(heart);
      setTimeout(() => heart.remove(), 2400);
    }
  }

  animate() {
    requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.08);
    const time = this.clock.getElapsedTime();
    const active = this.getActiveChar();
    const partner = this.getPartnerChar();

    // 1. Movement & Energy (easier gentle drain)
    if (this.comboTimer > 0) {
      this.comboTimer -= delta;
      if (this.comboTimer <= 0) this.trailCombo = 0;
    }
    const moveRes = this.updatePlayerMovement(active, delta);
    if (moveRes.sprinting && moveRes.isMoving) {
      this.energy = Math.max(0, this.energy - 8 * delta);
    } else {
      const regen = this.isHoldingHands ? 6.0 : 3.5;
      this.energy = Math.min(100, this.energy + regen * delta);
    }
    this.updateStatsUI();

    // 2. Partner AI
    this.updatePartnerAI(active, partner, moveRes, delta);

    // 3. Stage Progression Banner Check
    const titleEl = document.getElementById('stage-title');
    const curZone = this.stageZones.find(z => z.id === this.currentZoneId);
    if (titleEl && curZone && titleEl.textContent !== curZone.name) {
      titleEl.textContent = curZone.name;
    }

    // 4. Contextual Proximity Action
    const act = this.ecosystem.getNearbyActivity(active.position, partner);
    const ctxWrap = document.getElementById('context-action-wrap');
    if (ctxWrap) {
      if (act) {
        document.getElementById('ctx-icon').textContent = act.icon;
        document.getElementById('ctx-label').textContent = act.label;
        ctxWrap.classList.add('visible');
      } else {
        ctxWrap.classList.remove('visible');
      }
    }

    // 5. Ecosystem, Lighting, Audio
    this.ecosystem.update(time, delta, this.boy.position, this.girl.position, active, partner);
    const dist = this.boy.position.distanceTo(this.girl.position);
    this.lighting.update(time, delta, this.boy.position, this.girl.position, this.isHoldingHands, dist);
    this.audio.updateSpatialAmbient(active.position, this.lighting.isNightMode, delta);

    // 6. Camera & Speech
    this.updateCamera(active, moveRes, delta, time);
    this.speech.update(this.camera);

    this.renderer.render(this.scene, this.camera);
  }

  updatePlayerMovement(active, delta) {
    const forward = (this.keys['KeyW'] || this.keys['ArrowUp'] || this.keys['w'] ? 1 : 0)
                  - (this.keys['KeyS'] || this.keys['ArrowDown'] || this.keys['s'] ? 1 : 0);
    const turn = (this.keys['KeyA'] || this.keys['ArrowLeft'] || this.keys['a'] ? 1 : 0)
               - (this.keys['KeyD'] || this.keys['ArrowRight'] || this.keys['d'] ? 1 : 0);

    if (turn !== 0) {
      this.cameraYaw += turn * 2.2 * delta;
    }

    let moveForward = forward;
    let moveRight = 0;

    if (this.leftStick.active) {
      moveForward -= this.leftStick.dirZ;
      moveRight += this.leftStick.dirX;
    }

    const wantSprint = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.keys['shift'] || this.isTouchSprinting);
    const sprinting = wantSprint && this.energy > 3;
    const speed = sprinting ? 6.8 : 4.2;

    const mag = Math.hypot(moveForward, moveRight);

    if (mag > 0.06) {
      const nf = moveForward / mag;
      const nr = moveRight / mag;

      const fwdX = -Math.sin(this.cameraYaw);
      const fwdZ = -Math.cos(this.cameraYaw);
      const rightX = Math.cos(this.cameraYaw);
      const rightZ = -Math.sin(this.cameraYaw);

      const dirX = fwdX * nf + rightX * nr;
      const dirZ = fwdZ * nf + rightZ * nr;
      const len = Math.hypot(dirX, dirZ) || 1;

      const nextX = THREE.MathUtils.clamp(active.position.x + (dirX / len) * speed * delta, -7.0, 7.0);
      const nextZ = THREE.MathUtils.clamp(active.position.z + (dirZ / len) * speed * delta, -4.6, 4.6);

      active.position.x = nextX;
      active.position.z = nextZ;

      const g = this.getGroundHeight(active.position.x, active.position.z, active.position.y);
      active.baseY = g.y;
      active.currentTerrain = g.terrain;

      active.rotation.y = this.povMode === 'first' ? this.cameraYaw + Math.PI : Math.atan2(dirX, dirZ);
      active.animate(delta, true, speed, this.getPartnerChar().position, true);
      return { isMoving: true, speed, sprinting };
    }

    if (this.povMode === 'first') {
      active.rotation.y = this.cameraYaw + Math.PI;
    }
    active.animate(delta, false, 0, this.getPartnerChar().position, false);
    return { isMoving: false, speed: 0, sprinting: false };
  }

  updatePartnerAI(active, partner, moveRes, delta) {
    if (partner.isFallen) {
      partner.animate(delta, false, 0, active.position, false);
      return;
    }
    let targetX, targetZ;
    if (this.isHoldingHands) {
      const sideSign = partner.isBoy ? -1 : 1;
      const angle = active.rotation.y;
      targetX = active.position.x + Math.cos(angle) * 0.52 * sideSign;
      targetZ = active.position.z - Math.sin(angle) * 0.52 * sideSign;
    } else {
      targetX = active.position.x + Math.cos(this.cameraYaw) * 0.85;
      targetZ = active.position.z - Math.sin(this.cameraYaw) * 0.85;
    }

    const dx = targetX - partner.position.x;
    const dz = targetZ - partner.position.z;
    const dist = Math.hypot(dx, dz);

    let isMoving = false;
    const pSpeed = moveRes.sprinting ? 6.2 : 3.8;
    if (dist > (this.isHoldingHands ? 0.1 : 0.35)) {
      isMoving = true;
      const step = Math.min(dist, pSpeed * delta);
      partner.position.x += (dx / dist) * step;
      partner.position.z += (dz / dist) * step;
      const g = this.getGroundHeight(partner.position.x, partner.position.z, partner.position.y);
      partner.baseY = g.y;
      partner.rotation.y = this.isHoldingHands && moveRes.isMoving ? active.rotation.y : Math.atan2(dx, dz);
    } else if (this.isHoldingHands) {
      partner.rotation.y = active.rotation.y;
    }

    partner.setHeadLook(!isMoving || this.isHoldingHands ? active.position : null, delta);
    partner.animate(delta, isMoving, pSpeed, active.position, false);
  }

  updateCamera(active, moveRes, delta, time) {
    if (moveRes.isMoving) this.headBobPhase += delta * (moveRes.sprinting ? 13.0 : 9.0);

    if (this.povMode === 'first') {
      const euler = new THREE.Euler(this.cameraPitch, this.cameraYaw, 0, 'YXZ');
      const bobY = moveRes.isMoving ? Math.sin(this.headBobPhase) * 0.028 : Math.sin(time * 2.0) * 0.005;
      // Miniature explorer eye height (+0.88m) so arches, mushrooms & sunflowers tower vividly!
      this.camera.position.set(active.position.x, active.position.y + 0.88 + bobY, active.position.z);
      this.camera.quaternion.setFromEuler(euler);
      this.fpRig.update(true, this.isHoldingHands, this.fpProp, 0.75, active.walkCycle, moveRes.isMoving, time);
    } else if (this.povMode === 'third') {
      this.fpRig.update(false, false, null, 0, 0, false, time);
      const euler = new THREE.Euler(this.cameraPitch, this.cameraYaw, 0, 'YXZ');
      const targetAnchor = new THREE.Vector3(active.position.x, active.position.y + 0.82, active.position.z);
      const offset = new THREE.Vector3(0, 0, this.thirdDist).applyEuler(euler);
      const desiredCam = targetAnchor.clone().add(offset);
      desiredCam.y = Math.max(active.position.y + 0.45, desiredCam.y);
      this.smoothCameraPos.lerp(desiredCam, Math.min(1, delta * 12));
      this.camera.position.copy(this.smoothCameraPos);
      this.camera.lookAt(targetAnchor);
    } else {
      // 360° CoC Aerial Isometric-style Scenic View!
      this.fpRig.update(false, false, null, 0, 0, false, time);
      const euler = new THREE.Euler(this.aerialPitch, this.cameraYaw, 0, 'YXZ');
      const targetAnchor = new THREE.Vector3(active.position.x, 1.6, 0.2);
      const offset = new THREE.Vector3(0, 0, this.aerialDist).applyEuler(euler);
      const desiredCam = targetAnchor.clone().add(offset);
      desiredCam.y = Math.max(4.5, desiredCam.y);
      this.smoothCameraPos.lerp(desiredCam, Math.min(1, delta * 9));
      this.camera.position.copy(this.smoothCameraPos);
      this.camera.lookAt(targetAnchor);
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
