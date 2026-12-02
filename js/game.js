// ===================================================================
// SCOTLAND OF EAST — Seamless Continuous 3D Romantic Adventure
// Dual-POV (1st-Person POV + 3rd-Person Spring-Arm Orbit),
// Universal Controls (WASD + PointerLock / Dual-Thumb Mobile),
// Autonomous Partner AI, Diegetic 3D Speech, & Discovery Hearts (0/6)
// ===================================================================

class Game {
  constructor() {
    this.container = document.getElementById('canvas-container');

    this.coupleNames = {
      boy: localStorage.getItem('twohearts_boy_name') || 'Leo',
      girl: localStorage.getItem('twohearts_girl_name') || 'Mia'
    };

    // Core Mode & Camera State (Default: 1st-Person POV!)
    this.povMode = 'first'; // 'first' | 'third'
    this.activeKey = 'boy'; // 'boy' | 'girl'
    this.isHoldingHands = true;
    this.isSprinting = false;
    this.isMapOpen = false;
    this.lookSensitivity = parseFloat(localStorage.getItem('soe_sensitivity') || '1.0');

    // Camera Angles (Yaw 0 faces along -Z/North, or +X toward Stage 2!)
    // Start facing East (+X) along the path through Grand Archway (-PI/2 faces +X)
    this.cameraYaw = -Math.PI * 0.45;
    this.cameraPitch = -0.05;
    this.smoothCameraPos = new THREE.Vector3(-49, 3.0, 2.2);
    this.headBobPhase = 0;

    // Zone definitions across the continuous panel (X = -45 .. +45)
    this.stageZones = [
      { id: 1, x: -45, spawn: new THREE.Vector3(-48.2, 1.42, 2.4), name: "S1: Grand Archway", icon: "🌸", clue: "Hold hands under the falling archway petals" },
      { id: 2, x: -30, spawn: new THREE.Vector3(-34.8, 1.45, 2.0), name: "S2: Waterfall Bridge", icon: "🌊", clue: "Cross the rope bridge & watch the glowing fish" },
      { id: 3, x: -15, spawn: new THREE.Vector3(-18.5, 1.56, 1.2), name: "S3: Forest Campsite", icon: "⛺", clue: "Toast a golden marshmallow by the campfire" },
      { id: 4, x: 0,   spawn: new THREE.Vector3(-4.5,  1.42, 1.2), name: "S4: Glowing Mushrooms", icon: "🍄", clue: "Chime all 3 musical glowing mushrooms" },
      { id: 5, x: 15,  spawn: new THREE.Vector3(10.5,  1.45, 1.4), name: "S5: Sunflower Garden", icon: "🌻", clue: "Turn 3 sleepy sunflowers toward the light" },
      { id: 6, x: 30,  spawn: new THREE.Vector3(24.5,  1.44, 1.4), name: "S6: Twilight Forest", icon: "🌙", clue: "Release a wishing lantern near the forest fox" },
      { id: 7, x: 45,  spawn: new THREE.Vector3(41.5,  1.42, 1.4), name: "S7: Candyland & Aurora", icon: "🍭", clue: "Celebrate beneath the rainbow aurora sky!" }
    ];
    this.currentZoneId = 1;
    this.visitedZones = new Set([1]);

    // Walkable surface raycasting cache
    this.walkableMeshes = [];
    this.groundRaycaster = new THREE.Raycaster();
    this.downVec = new THREE.Vector3(0, -1, 0);

    // Input State
    this.keys = {};
    this.leftStick = { active: false, touchId: null, startX: 0, startY: 0, dirX: 0, dirZ: 0, mag: 0 };
    this.rightLook = { active: false, touchId: null, lastX: 0, lastY: 0 };
    this.mouseDragging = false;
    this.lastMouse = { x: 0, y: 0 };

    // Auto-hide HUD while walking
    this.walkingTime = 0;
    this.hudAutoHidden = false;
    this.holdingContextAction = false;
    this.sparkleCooldown = 0;

    this.initThree();
    this.initManagers();
    this.initCharactersAndRig();
    this.initHandLinkFX();
    this.initControls();
    this.initUI();

    this.loadContinuousWorld();

    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  // -----------------------------------------------------------------
  // 1. Three.js Renderer & Camera
  // -----------------------------------------------------------------
  initThree() {
    this.scene = new THREE.Scene();

    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(62, aspect, 0.08, 220);
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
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

    // Add ecosystem bridges to walkable raycast list
    this.ecosystem.bridgeMeshes.forEach(m => this.walkableMeshes.push(m));
  }

  initCharactersAndRig() {
    this.boy = new CoupleCharacter('boy', this.coupleNames.boy, true);
    this.girl = new CoupleCharacter('girl', this.coupleNames.girl, false);

    // Spawn at Stage 1 Grand Archway arrival overlooking the path
    this.boy.position.set(-48.2, 1.42, 2.2);
    this.boy.baseY = 1.42;
    this.girl.position.set(-48.2, 1.42, 1.25);
    this.girl.baseY = 1.42;

    this.boy.setHoldingHands(this.isHoldingHands);
    this.girl.setHoldingHands(this.isHoldingHands);

    this.scene.add(this.boy.group);
    this.scene.add(this.girl.group);

    this.fpRig = new FirstPersonRig(this.camera);
    this.applyPOVVisibility();
  }

  initHandLinkFX() {
    const mat = new THREE.MeshBasicMaterial({ color: 0xff80ab, transparent: true, opacity: 0.75 });
    this.handLinkSpark = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), mat);
    this.scene.add(this.handLinkSpark);
  }

  getActiveChar() {
    return this.activeKey === 'boy' ? this.boy : this.girl;
  }

  getPartnerChar() {
    return this.activeKey === 'boy' ? this.girl : this.boy;
  }

  applyPOVVisibility() {
    const active = this.getActiveChar();
    const partner = this.getPartnerChar();
    const isFirst = this.povMode === 'first';

    active.setFirstPersonHidden(isFirst);
    partner.setFirstPersonHidden(false);
    this.fpRig.setCharacterStyle(active.isBoy);

    const reticle = document.getElementById('fps-reticle');
    if (reticle) reticle.classList.toggle('visible', isFirst);

    const povIcon = document.getElementById('pov-icon');
    const povLabel = document.getElementById('pov-label');
    if (povIcon) povIcon.textContent = isFirst ? '👁️' : '🎥';
    if (povLabel) povLabel.textContent = isFirst ? '1st' : '3rd';

    const swapLabel = document.getElementById('swap-label');
    if (swapLabel) swapLabel.textContent = active.name;
  }

  // -----------------------------------------------------------------
  // 2. Load Continuous 7-Stage Blender Panel World
  // -----------------------------------------------------------------
  loadContinuousWorld() {
    const loader = new THREE.GLTFLoader();
    const loadingScreen = document.getElementById('loading-screen');
    const loadingText = document.getElementById('loading-text');
    const progressFill = document.getElementById('progress-fill');

    loader.load(
      './stage_panel.glb?v=12',
      (gltf) => {
        const world = gltf.scene;
        world.traverse((child) => {
          if (!child.isMesh) return;
          const nm = child.name.toLowerCase();
          const matName = child.material && child.material.name ? child.material.name.toLowerCase() : '';

          // Remove any leftover static dolls
          if (nm.includes('boy') || nm.includes('girl') || nm.includes('camper') || nm.includes('explorer') || nm.includes('doll')) {
            child.visible = false;
            return;
          }

          // Make Blender weather/mist puffs wispy translucent so 1st-person vision is crystal clear
          if (nm.includes('weather') || nm.includes('mist') || nm.includes('rain') || matName.includes('haze') || matName.includes('mist')) {
            if (child.material) {
              child.material = child.material.clone();
              child.material.transparent = true;
              child.material.opacity = 0.14;
              child.material.depthWrite = false;
            }
            child.castShadow = false;
            return;
          }

          child.castShadow = true;
          child.receiveShadow = true;

          // Register ground, cliffs, bridges, stones, terraces for terrain height & sound detection
          const isWalkable =
            nm.includes('meadow') || nm.includes('island') || nm.includes('cliff') ||
            nm.includes('terrace') || nm.includes('plateau') || nm.includes('surface') ||
            nm.includes('plank') || nm.includes('bridge') || nm.includes('stone') ||
            nm.includes('path') || nm.includes('tile') || nm.includes('clearing') ||
            nm.includes('river') || nm.includes('stream') || nm.includes('bank') ||
            nm.includes('mound') || nm.includes('cake hill');

          if (isWalkable) {
            if (nm.includes('plank') || nm.includes('bridge')) {
              child.userData.terrain = 'wood';
            } else if (nm.includes('stone') || nm.includes('tile') || nm.includes('path')) {
              child.userData.terrain = 'stone';
            } else if (nm.includes('cake') || nm.includes('wafer') || nm.includes('pink')) {
              child.userData.terrain = 'candy';
            } else {
              child.userData.terrain = 'grass';
            }
            this.walkableMeshes.push(child);
          }
        });

        this.worldModel = world;
        this.scene.add(world);

        // Snap characters onto exact terrain height on initial load
        this.snapToTerrain(this.boy);
        this.snapToTerrain(this.girl);

        if (loadingScreen) loadingScreen.classList.add('hidden');
        this.refreshMapDrawer();
      },
      (xhr) => {
        if (xhr.total > 0) {
          const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
          if (loadingText) loadingText.textContent = `Loading world: ${pct}%`;
          if (progressFill) progressFill.style.width = `${pct}%`;
        }
      },
      (err) => {
        console.error('Error loading continuous world GLB:', err);
        if (loadingScreen) loadingScreen.classList.add('hidden');
      }
    );
  }

  sampleTerrain(x, z, currentY) {
    if (this.walkableMeshes.length === 0) return { hit: true, y: 1.42, terrain: 'grass' };

    this.groundRaycaster.set(new THREE.Vector3(x, currentY + 1.8, z), this.downVec);
    this.groundRaycaster.far = 5.0;
    const hits = this.groundRaycaster.intersectObjects(this.walkableMeshes, false);

    if (hits.length > 0) {
      const topHit = hits[0];
      const nm = topHit.object.name ? topHit.object.name.toLowerCase() : '';
      // Avoid stepping into deep water/river base when not on a bridge plank
      if ((nm.includes('river base') || nm.includes('lagoon')) && topHit.point.y < 0.7) {
        return { hit: false, y: currentY, terrain: 'water' };
      }
      const terrain = topHit.object.userData.terrain || (x > 38 ? 'candy' : 'grass');
      return { hit: true, y: topHit.point.y, terrain };
    }
    return { hit: false, y: currentY, terrain: 'grass' };
  }

  snapToTerrain(char) {
    const res = this.sampleTerrain(char.position.x, char.position.z, char.position.y + 1.0);
    if (res.hit) {
      char.position.y = res.y;
      char.baseY = res.y;
      char.currentTerrain = res.terrain;
    }
  }

  // -----------------------------------------------------------------
  // 3. Universal Controls (Desktop PointerLock + Dual-Thumb Touch)
  // -----------------------------------------------------------------
  initControls() {
    const canvas = this.renderer.domElement;

    // Desktop Pointer Lock + Mouse Look
    canvas.addEventListener('click', () => {
      if (this.isMapOpen) return;
      const intro = document.getElementById('title-intro-popup');
      if (intro && !intro.classList.contains('fade-out')) return;
      if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
        try { canvas.requestPointerLock(); } catch (e) {}
      }
    });

    canvas.addEventListener('mousedown', (e) => {
      if (document.pointerLockElement !== canvas) {
        this.mouseDragging = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
      }
    });
    window.addEventListener('mouseup', () => { this.mouseDragging = false; });

    window.addEventListener('mousemove', (e) => {
      this.wakeHUD();
      const sens = 0.0024 * this.lookSensitivity;
      if (document.pointerLockElement === canvas) {
        this.cameraYaw -= e.movementX * sens;
        this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch - e.movementY * sens, -1.15, 1.05);
      } else if (this.mouseDragging) {
        const dx = e.clientX - this.lastMouse.x;
        const dy = e.clientY - this.lastMouse.y;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        this.cameraYaw -= dx * sens * 1.4;
        this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch - dy * sens * 1.4, -1.15, 1.05);
      }
    });

    // Mobile Left Thumbstick (Move + Outer Ring Sprint)
    const leftZone = document.getElementById('left-thumb-zone');
    const knob = document.getElementById('joystick-knob');
    if (leftZone && knob) {
      const maxDist = 42;
      const startLeft = (e) => {
        e.preventDefault();
        this.wakeHUD();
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
        this.leftStick.mag = clamped / maxDist;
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
        this.leftStick.mag = 0;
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

    // Mobile Right Thumb 360° Look Pad
    const rightZone = document.getElementById('right-look-zone');
    if (rightZone) {
      rightZone.addEventListener('touchstart', (e) => {
        const t = e.changedTouches[0];
        this.rightLook.active = true;
        this.rightLook.touchId = t.identifier;
        this.rightLook.lastX = t.clientX;
        this.rightLook.lastY = t.clientY;
        this.wakeHUD();
      }, { passive: true });

      window.addEventListener('touchmove', (e) => {
        if (!this.rightLook.active) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (t.identifier === this.rightLook.touchId) {
            const dx = t.clientX - this.rightLook.lastX;
            const dy = t.clientY - this.rightLook.lastY;
            this.rightLook.lastX = t.clientX;
            this.rightLook.lastY = t.clientY;
            const sens = 0.005 * this.lookSensitivity;
            this.cameraYaw -= dx * sens;
            this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch - dy * sens, -1.15, 1.05);
          }
        }
      }, { passive: true });

      const endRight = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === this.rightLook.touchId) {
            this.rightLook.active = false;
          }
        }
      };
      window.addEventListener('touchend', endRight);
      window.addEventListener('touchcancel', endRight);
    }

    // Keyboard Controls
    window.addEventListener('keydown', (e) => {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      this.keys[k] = true;
      this.wakeHUD();

      if (k === 'v') this.togglePOV();
      else if (k === 'tab') { e.preventDefault(); this.swapPOVCharacter(); }
      else if (k === 'h') this.toggleHoldHands();
      else if (k === 'm') this.toggleMapDrawer();
      else if (k === ' ') { e.preventDefault(); this.triggerJump(); }
      else if (k === 'e') {
        this.holdingContextAction = true;
        this.handleContextInteractPress();
      }
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      this.keys[k] = false;
      if (k === 'e') this.holdingContextAction = false;
    });
  }

  // -----------------------------------------------------------------
  // 4. UI Bindings & Collapsible Map Drawer
  // -----------------------------------------------------------------
  initUI() {
    const titlePopup = document.getElementById('title-intro-popup');
    const titleCoupleSub = document.getElementById('title-couple-sub');
    if (titleCoupleSub) {
      titleCoupleSub.textContent = `A Seamless First-Person & Couple Journey for ${this.coupleNames.boy} & ${this.coupleNames.girl}`;
    }

    const dismissIntro = () => {
      if (titlePopup && !titlePopup.classList.contains('fade-out')) {
        titlePopup.classList.add('fade-out');
        if (this.audio) {
          this.audio.init();
          this.audio.playChime(660);
        }
        setTimeout(() => {
          this.speech.say(this.getPartnerChar(), `Look at the Grand Archway ahead, ${this.getActiveChar().name}! Let's explore together!`, 4600);
        }, 700);
      }
    };
    const btnStart = document.getElementById('btn-start-adventure');
    if (btnStart) btnStart.addEventListener('click', dismissIntro);
    if (titlePopup) titlePopup.addEventListener('click', dismissIntro);

    // Top HUD Actions
    document.getElementById('btn-pov')?.addEventListener('click', () => this.togglePOV());
    document.getElementById('btn-swap')?.addEventListener('click', () => this.swapPOVCharacter());
    document.getElementById('btn-mood')?.addEventListener('click', () => this.toggleDayNight());
    document.getElementById('btn-map')?.addEventListener('click', () => this.toggleMapDrawer());

    // Mobile / Action Buttons
    document.getElementById('btn-jump')?.addEventListener('click', () => this.triggerJump());
    document.getElementById('btn-hold-hands')?.addEventListener('click', () => this.toggleHoldHands());

    // Contextual Proximity Action Button (Tap or Hold for marshmallow!)
    const ctxBtn = document.getElementById('btn-context-action');
    if (ctxBtn) {
      const pressDown = (e) => {
        e.preventDefault();
        this.holdingContextAction = true;
        this.handleContextInteractPress();
      };
      const pressUp = () => { this.holdingContextAction = false; };
      ctxBtn.addEventListener('touchstart', pressDown, { passive: false });
      ctxBtn.addEventListener('touchend', pressUp);
      ctxBtn.addEventListener('mousedown', pressDown);
      window.addEventListener('mouseup', pressUp);
    }

    // Drawer Controls
    document.getElementById('btn-close-drawer')?.addEventListener('click', () => this.toggleMapDrawer(false));
    document.getElementById('map-drawer')?.addEventListener('click', (e) => {
      if (e.target.id === 'map-drawer') this.toggleMapDrawer(false);
    });

    document.getElementById('btn-drawer-photo')?.addEventListener('click', () => this.takePhoto());
    document.getElementById('btn-drawer-sound')?.addEventListener('click', (e) => {
      const enabled = this.audio.toggle();
      e.target.textContent = enabled ? '🎵 Sound: On' : '🔇 Sound: Off';
    });
    document.getElementById('btn-drawer-mood')?.addEventListener('click', () => this.toggleDayNight());

    const sliderSens = document.getElementById('slider-sensitivity');
    if (sliderSens) {
      sliderSens.value = this.lookSensitivity;
      sliderSens.addEventListener('input', (e) => {
        this.lookSensitivity = parseFloat(e.target.value);
        localStorage.setItem('soe_sensitivity', String(this.lookSensitivity));
      });
    }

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
      this.speech.say(this.getPartnerChar(), `Ready to explore together, ${this.getActiveChar().name}!`, 3000);
    });
  }

  togglePOV() {
    this.povMode = this.povMode === 'first' ? 'third' : 'first';
    this.applyPOVVisibility();
    this.audio.playChime(587);
    this.wakeHUD();
  }

  swapPOVCharacter() {
    this.activeKey = this.activeKey === 'boy' ? 'girl' : 'boy';
    this.applyPOVVisibility();
    this.audio.playChime(740);
    this.speech.say(this.getPartnerChar(), `Now seeing through ${this.getActiveChar().name}'s eyes!`, 2600);
    this.wakeHUD();
  }

  toggleHoldHands() {
    this.isHoldingHands = !this.isHoldingHands;
    this.boy.setHoldingHands(this.isHoldingHands);
    this.girl.setHoldingHands(this.isHoldingHands);
    document.getElementById('btn-hold-hands')?.classList.toggle('active', this.isHoldingHands);

    if (this.isHoldingHands) {
      this.audio.playHoldHands();
      this.triggerHeartCelebration(8);
      this.speech.say(this.getPartnerChar(), "Hand in hand feels so warm.", 2800);
    }
    this.wakeHUD();
  }

  triggerJump() {
    const active = this.getActiveChar();
    const partner = this.getPartnerChar();
    const boost = Math.abs(active.position.x) < 7.5 ? 9.5 : 7.2; // Bouncier in Mushroom forest!
    active.jump(boost);
    setTimeout(() => partner.jump(boost), 110);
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
    const drawer = document.getElementById('map-drawer');
    if (drawer) drawer.classList.toggle('open', this.isMapOpen);
    if (this.isMapOpen && document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (e) {}
    }
    this.refreshMapDrawer();
  }

  refreshMapDrawer() {
    const grid = document.getElementById('map-stages-grid');
    const totalEl = document.getElementById('drawer-hearts-total');
    const count = this.ecosystem ? this.ecosystem.discoveredHearts.size : 0;
    if (totalEl) totalEl.textContent = `${count}/6`;
    if (!grid) return;

    grid.innerHTML = '';
    this.stageZones.forEach(z => {
      const btn = document.createElement('button');
      btn.className = 'map-stage-item' + (z.id === this.currentZoneId ? ' current' : '');
      const hasHeart = z.id <= 6;
      const found = hasHeart && this.ecosystem.discoveredHearts.has(z.id);
      const badge = !hasHeart ? '✨ Finale' : (found ? '💖 Found' : '🤍 Hidden');

      btn.innerHTML = `
        <div class="map-stage-left">
          <span style="font-size:1.2rem">${z.icon}</span>
          <div>
            <div class="map-stage-title">${z.name}</div>
            <div class="map-stage-clue">${z.clue}</div>
          </div>
        </div>
        <span style="font-size:0.72rem;font-weight:700;color:${found ? '#ffd54f' : '#bfa8e6'}">${badge}</span>
      `;
      btn.addEventListener('click', () => {
        this.teleportToZone(z.id);
        this.toggleMapDrawer(false);
      });
      grid.appendChild(btn);
    });
  }

  teleportToZone(zoneId) {
    const z = this.stageZones.find(s => s.id === zoneId);
    if (!z) return;
    const active = this.getActiveChar();
    const partner = this.getPartnerChar();
    active.position.copy(z.spawn);
    partner.position.set(z.spawn.x, z.spawn.y, z.spawn.z - 1.0);
    this.snapToTerrain(active);
    this.snapToTerrain(partner);
    this.cameraYaw = -Math.PI * 0.45;
    this.currentZoneId = zoneId;
    this.updateZoneHUD(z);
    this.speech.say(partner, `${z.clue}!`, 3800);
  }

  takePhoto() {
    const flash = document.getElementById('photo-flash');
    if (flash) {
      flash.classList.add('flash');
      setTimeout(() => flash.classList.remove('flash'), 170);
    }
    this.audio.playChime(880);
  }

  handleContextInteractPress() {
    const active = this.getActiveChar();
    const partner = this.getPartnerChar();
    const ctx = this.ecosystem.getContextInteraction(active.position);
    if (ctx && !ctx.holdAction) {
      this.ecosystem.triggerContextAction(ctx, active, partner, this.isHoldingHands);
    }
  }

  onHeartDiscovered(stageId, label) {
    const count = this.ecosystem.discoveredHearts.size;
    const countEl = document.getElementById('hearts-count');
    if (countEl) countEl.textContent = `${count}/6`;

    const pill = document.querySelector('.hearts-corner-pill');
    if (pill) {
      pill.classList.add('bump');
      setTimeout(() => pill.classList.remove('bump'), 600);
    }

    this.triggerHeartCelebration(16);
    if (this.audio) this.audio.playHeartCollect();
    this.showWhisper(`💖 Heart ${count}/6 Discovered: ${label}!`, 4500);
    this.refreshMapDrawer();
  }

  onAllStagesGrandFinale() {
    this.triggerHeartCelebration(30);
    if (this.audio) this.audio.playStageClear();
    this.speech.say(this.getPartnerChar(), `All 6 Love Hearts discovered across Scotland Of East!`, 5500);
    this.showWhisper(`🍭 Rainbow Aurora Finale Unlocked! Enjoy Candyland together!`, 6000);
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

  wakeHUD() {
    this.walkingTime = 0;
    if (this.hudAutoHidden) {
      this.hudAutoHidden = false;
      document.getElementById('top-hud')?.classList.remove('hud-walking');
    }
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

  updateZoneHUD(zone) {
    const titleEl = document.getElementById('stage-title');
    if (titleEl) titleEl.textContent = zone.name;
  }

  // -----------------------------------------------------------------
  // 5. Main Loop: Movement, Companion AI, Camera & Ecosystem
  // -----------------------------------------------------------------
  animate() {
    requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.08);
    const time = this.clock.getElapsedTime();

    const active = this.getActiveChar();
    const partner = this.getPartnerChar();

    // 1. Update Active Player Movement
    const moveRes = this.updatePlayerMovement(active, delta);

    // 2. Auto-Hide HUD while continuously walking
    if (moveRes.isMoving) {
      this.walkingTime += delta;
      if (this.walkingTime > 1.7 && !this.hudAutoHidden) {
        this.hudAutoHidden = true;
        document.getElementById('top-hud')?.classList.add('hud-walking');
      }
    } else {
      this.wakeHUD();
    }

    // 3. Autonomous Partner AI Steering & Head Look
    this.updatePartnerAI(active, partner, moveRes, delta, time);

    // 4. Linked Hands 3D Spark Ribbon
    if (this.isHoldingHands && active.position.distanceTo(partner.position) < 1.65) {
      const pHand = partner.getHandWorldPos(partner.isBoy ? 'right' : 'left');
      const aHand = this.povMode === 'first'
        ? active.position.clone().lerp(pHand, 0.5).setY(active.position.y + 0.95)
        : active.getHandWorldPos(active.isBoy ? 'right' : 'left');
      this.handLinkSpark.position.lerpVectors(aHand, pHand, 0.5);
      this.handLinkSpark.visible = true;

      this.sparkleCooldown -= delta;
      if (moveRes.isMoving && this.sparkleCooldown <= 0) {
        this.sparkleCooldown = 0.55;
        this.handLinkSpark.scale.setScalar(1.3);
      } else {
        this.handLinkSpark.scale.lerp(new THREE.Vector3(0.75, 0.75, 0.75), delta * 6);
      }
    } else {
      this.handLinkSpark.visible = false;
    }

    // 5. Seamless Zone Detection & Companion Hints
    const nearestZone = this.stageZones.reduce((best, z) =>
      Math.abs(active.position.x - z.x) < Math.abs(active.position.x - best.x) ? z : best
    );
    if (nearestZone.id !== this.currentZoneId) {
      this.currentZoneId = nearestZone.id;
      this.updateZoneHUD(nearestZone);
      if (!this.visitedZones.has(nearestZone.id)) {
        this.visitedZones.add(nearestZone.id);
        this.speech.say(partner, nearestZone.clue, 4400);
      }
    }

    // 6. Contextual Interaction Check & Toast Mini-Game
    const ctx = this.ecosystem.getContextInteraction(active.position);
    const ctxWrap = document.getElementById('context-action-wrap');
    if (ctxWrap) {
      if (ctx) {
        document.getElementById('ctx-icon').textContent = ctx.icon;
        document.getElementById('ctx-label').textContent = ctx.label;
        ctxWrap.classList.add('visible');
      } else {
        ctxWrap.classList.remove('visible');
      }
    }
    const isToasting = !!(ctx && ctx.id === 's3_campfire' && this.holdingContextAction);
    this.ecosystem.updateToastMinigame(isToasting, delta, active, partner);

    // 7. Reactive Ecosystem, Lighting & Spatial Audio
    this.ecosystem.update(time, delta, this.boy.position, this.girl.position, this.isSprinting, this.isHoldingHands);
    const dist = this.boy.position.distanceTo(this.girl.position);
    this.lighting.update(time, delta, this.boy.position, this.girl.position, this.isHoldingHands, dist);
    this.audio.updateSpatialAmbient(active.position, this.lighting.isNightMode, delta);

    // 8. Dual-POV Camera Update + First-Person Rig
    this.updateCamera(active, moveRes, delta, time);
    this.speech.update(this.camera);

    // 9. Render
    this.renderer.render(this.scene, this.camera);
  }

  updatePlayerMovement(active, delta) {
    let moveForward = 0;
    let moveRight = 0;

    if (this.keys['w'] || this.keys['arrowup']) moveForward += 1;
    if (this.keys['s'] || this.keys['arrowdown']) moveForward -= 1;
    if (this.keys['d'] || this.keys['arrowright']) moveRight += 1;
    if (this.keys['a'] || this.keys['arrowleft']) moveRight -= 1;

    let stickSprint = false;
    if (this.leftStick.active) {
      moveForward -= this.leftStick.dirZ;
      moveRight += this.leftStick.dirX;
      if (this.leftStick.mag > 0.82) stickSprint = true;
    }

    this.isSprinting = !!(this.keys['shift'] || stickSprint);
    const speed = this.isSprinting ? 4.8 : 2.95;

    const mag = Math.hypot(moveForward, moveRight);
    if (mag > 0.06 && !this.ecosystem.s3Toasting) {
      const nf = moveForward / mag;
      const nr = moveRight / mag;

      // Camera-relative planar axes
      const fwdX = -Math.sin(this.cameraYaw);
      const fwdZ = -Math.cos(this.cameraYaw);
      const rightX = Math.cos(this.cameraYaw);
      const rightZ = -Math.sin(this.cameraYaw);

      const dirX = fwdX * nf + rightX * nr;
      const dirZ = fwdZ * nf + rightZ * nr;
      const len = Math.hypot(dirX, dirZ) || 1;
      const vx = (dirX / len) * speed * delta;
      const vz = (dirZ / len) * speed * delta;

      const tryX = THREE.MathUtils.clamp(active.position.x + vx, -51.5, 51.5);
      const tryZ = THREE.MathUtils.clamp(active.position.z + vz, -4.6, 4.8);

      const tRes = this.sampleTerrain(tryX, tryZ, active.position.y);
      if (tRes.hit) {
        active.position.x = tryX;
        active.position.z = tryZ;
        active.baseY = tRes.y;
        active.currentTerrain = tRes.terrain;
      } else {
        // Slide smoothly along valid axis if hitting cliff boundary
        const tX = this.sampleTerrain(tryX, active.position.z, active.position.y);
        if (tX.hit) {
          active.position.x = tryX;
          active.baseY = tX.y;
        } else {
          const tZ = this.sampleTerrain(active.position.x, tryZ, active.position.y);
          if (tZ.hit) {
            active.position.z = tryZ;
            active.baseY = tZ.y;
          }
        }
      }

      if (this.povMode === 'first') {
        active.rotation.y = this.cameraYaw + Math.PI;
      } else {
        active.rotation.y = Math.atan2(dirX, dirZ);
      }

      active.animate(delta, true, speed, this.getPartnerChar().position, true);
      return { isMoving: true, speed, dirX, dirZ };
    }

    if (this.povMode === 'first') {
      active.rotation.y = this.cameraYaw + Math.PI;
    }
    active.animate(delta, false, 0, this.getPartnerChar().position, false);
    return { isMoving: false, speed: 0, dirX: 0, dirZ: 0 };
  }

  updatePartnerAI(active, partner, moveRes, delta, time) {
    let targetX, targetZ;

    if (this.isHoldingHands) {
      // Align neatly beside active character's hand side
      const sideSign = partner.isBoy ? -1 : 1;
      const angle = active.rotation.y;
      const rightX = Math.cos(angle);
      const rightZ = -Math.sin(angle);
      targetX = active.position.x + rightX * 0.88 * sideSign;
      targetZ = active.position.z + rightZ * 0.88 * sideSign;
    } else {
      // Autonomous companion steering: flank slightly ahead/beside active character
      const fwdX = -Math.sin(this.cameraYaw);
      const fwdZ = -Math.cos(this.cameraYaw);
      const sideX = Math.cos(this.cameraYaw);
      const sideZ = -Math.sin(this.cameraYaw);
      targetX = active.position.x + fwdX * 0.45 + sideX * 1.35;
      targetZ = active.position.z + fwdZ * 0.45 + sideZ * 1.35;
    }

    const dx = targetX - partner.position.x;
    const dz = targetZ - partner.position.z;
    const dist = Math.hypot(dx, dz);

    let isPartnerMoving = false;
    let partnerSpeed = 2.9;

    if (dist > (this.isHoldingHands ? 0.14 : 0.45)) {
      isPartnerMoving = true;
      partnerSpeed = dist > 2.8 ? 4.8 : (moveRes.isMoving ? moveRes.speed : 2.9);
      const step = Math.min(dist, partnerSpeed * delta);
      const nx = partner.position.x + (dx / dist) * step;
      const nz = partner.position.z + (dz / dist) * step;

      const tRes = this.sampleTerrain(nx, nz, partner.position.y);
      if (tRes.hit) {
        partner.position.x = nx;
        partner.position.z = nz;
        partner.baseY = tRes.y;
        partner.currentTerrain = tRes.terrain;
      } else {
        partner.position.x = nx;
        partner.position.z = nz;
        partner.baseY = active.baseY;
      }

      if (this.isHoldingHands && moveRes.isMoving) {
        partner.rotation.y = active.rotation.y;
      } else {
        const targetYaw = Math.atan2(dx, dz);
        partner.rotation.y = targetYaw;
      }
    } else if (this.isHoldingHands) {
      partner.rotation.y = active.rotation.y;
    }

    // Companion turns head lovingly toward active player when close or idle
    if (!isPartnerMoving || this.isHoldingHands) {
      partner.setHeadLook(active.position, delta);
    } else {
      partner.setHeadLook(null, delta);
    }

    partner.animate(delta, isPartnerMoving, partnerSpeed, active.position, false);
  }

  updateCamera(active, moveRes, delta, time) {
    if (moveRes.isMoving) {
      this.headBobPhase += delta * (this.isSprinting ? 13.5 : 9.0);
    }

    const euler = new THREE.Euler(this.cameraPitch, this.cameraYaw, 0, 'YXZ');

    if (this.povMode === 'first') {
      const bobY = moveRes.isMoving ? Math.sin(this.headBobPhase) * 0.042 : Math.sin(time * 2.0) * 0.008;
      this.camera.position.set(active.position.x, active.position.y + 1.54 + bobY, active.position.z);
      this.camera.quaternion.setFromEuler(euler);

      const prop = this.ecosystem.s3Toasting ? 'marshmallow' : (this.ecosystem.s6LanternReleased ? 'lantern' : null);
      this.fpRig.update(true, this.isHoldingHands, prop, this.ecosystem.s3ToastProgress, active.walkCycle, moveRes.isMoving, time);
    } else {
      // 3rd-Person Spring-Arm Orbit Camera
      this.fpRig.update(false, false, null, 0, 0, false, time);

      const armDist = 4.6;
      const targetAnchor = new THREE.Vector3(active.position.x, active.position.y + 1.45, active.position.z);
      const offset = new THREE.Vector3(0, 0, armDist).applyEuler(euler);
      const desiredCam = targetAnchor.clone().add(offset);

      // Keep camera above terrain
      desiredCam.y = Math.max(active.position.y + 0.65, desiredCam.y);

      this.smoothCameraPos.lerp(desiredCam, Math.min(1, delta * 12));
      this.camera.position.copy(this.smoothCameraPos);
      this.camera.lookAt(targetAnchor);
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
