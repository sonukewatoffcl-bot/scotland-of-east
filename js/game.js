// ===================================================================
// SCOTLAND OF EAST — Crisp Blender 3D Clarity, Temple Run Collectors,
// Marshmallow Energy System, Clear Campfire Actions & Keyboard/Mobile Play
// ===================================================================

class Game {
  constructor() {
    this.container = document.getElementById('canvas-container');

    this.coupleNames = {
      boy: localStorage.getItem('twohearts_boy_name') || 'Leo',
      girl: localStorage.getItem('twohearts_girl_name') || 'Mia'
    };

    // POV & Couple States
    this.povMode = 'first';
    this.activeKey = 'boy';
    this.isHoldingHands = true;
    this.isMapOpen = false;
    this.fpProp = null;

    // Temple Run Score, Energy & Packed Marshmallows
    this.score = 0;
    this.coinCombo = 0;
    this.comboTimer = 0;
    this.energy = 100; // 0..100
    this.snacksBag = 2; // Start with 2 packed marshmallows so you can eat anytime!
    this.magnetTimer = 0;
    this.isTouchSprinting = false;

    // Facing East (+X) from Stage 1
    this.cameraYaw = -Math.PI * 0.5;
    this.cameraPitch = -0.04;
    this.smoothCameraPos = new THREE.Vector3(-49, 3.0, 2.2);
    this.headBobPhase = 0;

    this.stageZones = [
      { id: 1, x: -45, spawn: new THREE.Vector3(-48.2, 1.42, 2.2), name: "S1: Grand Archway", icon: "🌸", clue: "Follow coins & search behind the Archway!" },
      { id: 2, x: -30, spawn: new THREE.Vector3(-34.2, 1.42, 2.0), name: "S2: Waterfall Bridge", icon: "🌊", clue: "Cross the rope bridge & roast by the cliff campfire!" },
      { id: 3, x: -15, spawn: new THREE.Vector3(-18.0, 1.54, 1.2), name: "S3: Forest Campsite", icon: "⛺", clue: "Press E by the campfire to roast & eat marshmallows!" },
      { id: 4, x: 0,   spawn: new THREE.Vector3(-4.5,  1.42, 1.2), name: "S4: Glowing Mushrooms", icon: "🍄", clue: "Collect trail coins & find the mushroom heart!" },
      { id: 5, x: 15,  spawn: new THREE.Vector3(10.5,  1.45, 1.4), name: "S5: Sunflower Garden", icon: "🌻", clue: "Look inside the sunflower heart arch!" },
      { id: 6, x: 30,  spawn: new THREE.Vector3(24.5,  1.44, 1.4), name: "S6: Twilight Forest", icon: "🌙", clue: "Visit the fox & release a wishing lantern!" },
      { id: 7, x: 45,  spawn: new THREE.Vector3(41.5,  1.42, 1.4), name: "S7: Candyland & Aurora", icon: "🍭", clue: "Enjoy the Candyland finale!" }
    ];
    this.currentZoneId = 1;
    this.visitedZones = new Set([1]);

    this.walkableMeshes = [];
    this.groundRaycaster = new THREE.Raycaster();
    this.downVec = new THREE.Vector3(0, -1, 0);

    this.keys = {};
    this.leftStick = { active: false, touchId: null, startX: 0, startY: 0, dirX: 0, dirZ: 0 };
    this.touchLook = { active: false, touchId: null, lastX: 0, lastY: 0 };
    this.mouseDragging = false;
    this.lastMouse = { x: 0, y: 0 };

    this.initThree();
    this.initManagers();
    this.initCharactersAndRig();
    this.initControls();
    this.initUI();

    this.loadContinuousWorld();

    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initThree() {
    this.scene = new THREE.Scene();

    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(62, aspect, 0.08, 220);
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

    this.boy.position.set(-48.2, 1.42, 2.2);
    this.boy.baseY = 1.42;
    this.girl.position.set(-48.2, 1.42, 1.3);
    this.girl.baseY = 1.42;

    this.boy.setHoldingHands(this.isHoldingHands);
    this.girl.setHoldingHands(this.isHoldingHands);

    this.scene.add(this.boy.group);
    this.scene.add(this.girl.group);

    this.fpRig = new FirstPersonRig(this.camera);
    this.applyPOVVisibility();
    this.updateStatsUI();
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
    if (povIcon) povIcon.textContent = isFirst ? '👁️' : '🎥';
    if (povLabel) povLabel.textContent = isFirst ? '1st View' : '3rd View';

    const swapBtn = document.getElementById('btn-swap');
    if (swapBtn) swapBtn.textContent = `🔄 Play as: ${active.name}`;
  }

  // Load Continuous World & strip misty haze spheres for razor-sharp clarity
  loadContinuousWorld() {
    const loader = new THREE.GLTFLoader();
    const loadingScreen = document.getElementById('loading-screen');
    const loadingText = document.getElementById('loading-text');
    const progressFill = document.getElementById('progress-fill');

    loader.load(
      './stage_panel.glb?v=14',
      (gltf) => {
        const world = gltf.scene;
        world.traverse((child) => {
          if (!child.isMesh) return;
          const nm = child.name.toLowerCase();
          const matName = child.material && child.material.name ? child.material.name.toLowerCase() : '';

          // Hide static dolls AND milky mist/rain spheres that obscure 1st-person clarity!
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

          this.walkableMeshes.push(child);
        });

        this.worldModel = world;
        this.scene.add(world);
        if (loadingScreen) loadingScreen.classList.add('hidden');
        this.refreshMapDrawer();
      },
      (xhr) => {
        if (xhr.total > 0) {
          const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
          if (loadingText) loadingText.textContent = `Loading: ${pct}%`;
          if (progressFill) progressFill.style.width = `${pct}%`;
        }
      },
      (err) => {
        console.error('Error loading continuous world GLB:', err);
        if (loadingScreen) loadingScreen.classList.add('hidden');
      }
    );
  }

  getGroundHeight(x, z, currentY) {
    if (this.walkableMeshes.length === 0) return { y: 1.42, terrain: 'grass' };

    this.groundRaycaster.set(new THREE.Vector3(x, currentY + 1.4, z), this.downVec);
    this.groundRaycaster.far = 3.2;
    const hits = this.groundRaycaster.intersectObjects(this.walkableMeshes, false);

    for (let i = 0; i < hits.length; i++) {
      const h = hits[i];
      if (h.point.y >= 1.15 && h.point.y <= currentY + 1.0) {
        return {
          y: h.point.y,
          terrain: h.object.userData.terrain || (x > 38 ? 'candy' : 'grass')
        };
      }
    }
    return { y: 1.42, terrain: x > 38 ? 'candy' : 'grass' };
  }

  initControls() {
    const canvas = this.renderer.domElement;

    canvas.addEventListener('mousedown', (e) => {
      this.mouseDragging = true;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('mouseup', () => { this.mouseDragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!this.mouseDragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      this.lastMouse = { x: e.clientX, y: e.clientY };
      this.cameraYaw -= dx * 0.0045;
      this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch - dy * 0.0045, -1.0, 0.9);
    });

    canvas.addEventListener('touchstart', (e) => {
      const t = e.changedTouches[0];
      if (!t) return;
      this.touchLook.active = true;
      this.touchLook.touchId = t.identifier;
      this.touchLook.lastX = t.clientX;
      this.touchLook.lastY = t.clientY;
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!this.touchLook.active) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this.touchLook.touchId) {
          const dx = t.clientX - this.touchLook.lastX;
          const dy = t.clientY - this.touchLook.lastY;
          this.touchLook.lastX = t.clientX;
          this.touchLook.lastY = t.clientY;
          this.cameraYaw -= dx * 0.005;
          this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch - dy * 0.005, -1.0, 0.9);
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

    // Keyboard Listeners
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

      if (key === 'v') this.togglePOV();
      else if (key === 'h') this.toggleHoldHands();
      else if (key === 'm') this.toggleMapDrawer();
      else if (key === 'f') this.eatPackedSnack();
      else if (code === 'Space') this.triggerJump();
      else if (key === 'e' || key === 'enter') this.triggerNearbyActivity();
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      this.keys[e.key.toLowerCase()] = false;
    });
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
        this.speech.say(this.getPartnerChar(), `Let's grab those golden coins & find the hidden hearts!`, 4200);
      }, 600);
    }
  }

  initUI() {
    const titleCoupleSub = document.getElementById('title-couple-sub');
    if (titleCoupleSub) {
      titleCoupleSub.textContent = `Run, explore & camp together as ${this.coupleNames.boy} & ${this.coupleNames.girl}`;
    }

    document.getElementById('btn-start-adventure')?.addEventListener('click', () => this.dismissTitlePopup());
    document.getElementById('title-intro-popup')?.addEventListener('click', () => this.dismissTitlePopup());

    document.getElementById('btn-pov')?.addEventListener('click', () => this.togglePOV());
    document.getElementById('btn-mood')?.addEventListener('click', () => this.toggleDayNight());
    document.getElementById('btn-map')?.addEventListener('click', () => this.toggleMapDrawer());

    document.getElementById('btn-jump')?.addEventListener('click', () => this.triggerJump());
    document.getElementById('btn-hold-hands')?.addEventListener('click', () => this.toggleHoldHands());
    document.getElementById('btn-eat-snack')?.addEventListener('click', () => this.eatPackedSnack());
    document.getElementById('btn-context-action')?.addEventListener('click', () => this.triggerNearbyActivity());

    // Touch Sprint Button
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

  // Temple Run Collectors, Marshmallow Energy & HUD Updates
  onCoinCollected() {
    this.coinCombo++;
    this.comboTimer = 1.6;
    const pts = 10 + Math.min(40, this.coinCombo * 2);
    this.score += pts;
    this.energy = Math.min(100, this.energy + 1.5);
    this.audio.playCoinStreak(this.coinCombo);
    this.spawnFloatingFX(`+${pts} 🪙`);
    this.updateStatsUI();
  }

  onSnackCollected(snack) {
    if (this.energy < 85) {
      this.grantEnergyAndScore(snack.energy, snack.pts, `🍡 ${snack.label}! +${snack.energy}⚡ +${snack.pts}`);
      this.audio.playEatCrunch();
    } else {
      this.snacksBag++;
      this.score += snack.pts;
      this.audio.playCoinStreak(4);
      this.spawnFloatingFX(`🍡 Packed ${snack.label}! +${snack.pts}`);
      this.updateStatsUI();
    }
  }

  eatPackedSnack() {
    if (this.snacksBag <= 0) {
      this.showWhisper("No packed marshmallows! Roast by a Campfire or grab snacks on the trail!", 3000);
      return;
    }
    this.snacksBag--;
    this.fpProp = 'marshmallow';
    const active = this.getActiveChar();
    const partner = this.getPartnerChar();
    active.setMarshmallowStick(true, 0.8);
    partner.setMarshmallowStick(true, 0.8);
    this.audio.playEatCrunch();
    this.grantEnergyAndScore(40, 100, "🍡 Ate Marshmallow! +40⚡ +100");
    this.speech.say(partner, "Yum! That gave us a burst of energy!", 2600);

    setTimeout(() => {
      this.fpProp = null;
      active.setMarshmallowStick(false);
      partner.setMarshmallowStick(false);
    }, 900);
  }

  grantEnergyAndScore(energyGain, scoreGain, msg) {
    this.energy = Math.min(100, this.energy + energyGain);
    this.score += scoreGain;
    this.spawnFloatingFX(msg);
    this.updateStatsUI(true);
  }

  activateCoinMagnet() {
    this.magnetTimer = 8.0;
    this.score += 150;
    this.audio.playPowerup();
    this.spawnFloatingFX("🧲 Coin Magnet 8s! +150");
    document.getElementById('magnet-badge')?.classList.remove('hidden');
    this.updateStatsUI(true);
  }

  spawnFloatingFX(text) {
    const layer = document.getElementById('floating-fx-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'score-pop';
    el.textContent = text;
    el.style.left = `${46 + (Math.random() - 0.5) * 14}%`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 960);
  }

  updateStatsUI(bump = false) {
    const scoreEl = document.getElementById('score-count');
    const energyEl = document.getElementById('energy-bar-fill');
    const snackEl = document.getElementById('snack-count');
    const drawerScore = document.getElementById('drawer-score-total');

    if (scoreEl) scoreEl.textContent = this.score.toLocaleString();
    if (drawerScore) drawerScore.textContent = this.score.toLocaleString();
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

  togglePOV() {
    this.povMode = this.povMode === 'first' ? 'third' : 'first';
    this.applyPOVVisibility();
    this.audio.playChime(587);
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
      const badge = !hasHeart ? '✨ Finale' : (found ? '💖 Found' : '🤍 Search');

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
    partner.position.set(z.spawn.x, z.spawn.y, z.spawn.z - 0.95);
    this.cameraYaw = -Math.PI * 0.5;
    this.currentZoneId = zoneId;
    document.getElementById('stage-title').textContent = z.name;
    this.speech.say(partner, z.clue, 3800);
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
    const act = this.ecosystem.getNearbyActivity(active.position);
    if (act) this.ecosystem.runSimpleActivity(act, active, partner);
  }

  onHeartDiscovered(stageId, label) {
    const count = this.ecosystem.discoveredHearts.size;
    const countEl = document.getElementById('hearts-count');
    if (countEl) countEl.textContent = `${count}/6`;

    this.grantEnergyAndScore(30, 500, `💖 Heart ${count}/6! +500`);
    this.triggerHeartCelebration(16);
    if (this.audio) this.audio.playHeartCollect();
    this.showWhisper(`💖 Heart ${count}/6 Found: ${label}!`, 4000);
    this.refreshMapDrawer();
  }

  onAllStagesGrandFinale() {
    this.triggerHeartCelebration(28);
    if (this.audio) this.audio.playStageClear();
    this.grantEnergyAndScore(100, 1000, "🏆 All 6 Hearts! +1000");
    this.speech.say(this.getPartnerChar(), `We found all 6 Hearts across Scotland Of East!`, 5000);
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

    // Timers for Coin Combo & Magnet
    if (this.comboTimer > 0) {
      this.comboTimer -= delta;
      if (this.comboTimer <= 0) this.coinCombo = 0;
    }
    if (this.magnetTimer > 0) {
      this.magnetTimer -= delta;
      if (this.magnetTimer <= 0) document.getElementById('magnet-badge')?.classList.add('hidden');
    }

    // 1. Movement & Energy Drain / Regen
    const moveRes = this.updatePlayerMovement(active, delta);
    if (moveRes.sprinting && moveRes.isMoving) {
      this.energy = Math.max(0, this.energy - 14 * delta);
    } else {
      const regen = this.isHoldingHands ? 4.5 : 2.5;
      this.energy = Math.min(100, this.energy + regen * delta);
    }
    this.updateStatsUI();

    // 2. Partner AI
    this.updatePartnerAI(active, partner, moveRes, delta);

    // 3. Stage Zone Detection
    const nearestZone = this.stageZones.reduce((best, z) =>
      Math.abs(active.position.x - z.x) < Math.abs(active.position.x - best.x) ? z : best
    );
    if (nearestZone.id !== this.currentZoneId) {
      this.currentZoneId = nearestZone.id;
      document.getElementById('stage-title').textContent = nearestZone.name;
      if (!this.visitedZones.has(nearestZone.id)) {
        this.visitedZones.add(nearestZone.id);
        this.speech.say(partner, nearestZone.clue, 4000);
      }
    }

    // 4. Contextual Land Activity Prompt
    const act = this.ecosystem.getNearbyActivity(active.position);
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
    this.ecosystem.update(time, delta, this.boy.position, this.girl.position, this.magnetTimer > 0);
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
    const speed = sprinting ? 6.2 : 3.6;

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

      active.position.x = THREE.MathUtils.clamp(active.position.x + (dirX / len) * speed * delta, -51.5, 51.5);
      active.position.z = THREE.MathUtils.clamp(active.position.z + (dirZ / len) * speed * delta, -4.3, 4.4);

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
    let targetX, targetZ;
    if (this.isHoldingHands) {
      const sideSign = partner.isBoy ? -1 : 1;
      const angle = active.rotation.y;
      targetX = active.position.x + Math.cos(angle) * 0.88 * sideSign;
      targetZ = active.position.z - Math.sin(angle) * 0.88 * sideSign;
    } else {
      targetX = active.position.x + Math.cos(this.cameraYaw) * 1.2;
      targetZ = active.position.z - Math.sin(this.cameraYaw) * 1.2;
    }

    const dx = targetX - partner.position.x;
    const dz = targetZ - partner.position.z;
    const dist = Math.hypot(dx, dz);

    let isMoving = false;
    const pSpeed = moveRes.sprinting ? 6.2 : 3.8;
    if (dist > (this.isHoldingHands ? 0.14 : 0.45)) {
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
    const euler = new THREE.Euler(this.cameraPitch, this.cameraYaw, 0, 'YXZ');

    if (this.povMode === 'first') {
      const bobY = moveRes.isMoving ? Math.sin(this.headBobPhase) * 0.04 : Math.sin(time * 2.0) * 0.008;
      this.camera.position.set(active.position.x, active.position.y + 1.54 + bobY, active.position.z);
      this.camera.quaternion.setFromEuler(euler);
      this.fpRig.update(true, this.isHoldingHands, this.fpProp, 0.75, active.walkCycle, moveRes.isMoving, time);
    } else {
      this.fpRig.update(false, false, null, 0, 0, false, time);
      const targetAnchor = new THREE.Vector3(active.position.x, active.position.y + 1.45, active.position.z);
      const offset = new THREE.Vector3(0, 0, 4.6).applyEuler(euler);
      const desiredCam = targetAnchor.clone().add(offset);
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
