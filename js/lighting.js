// ===================================================================
// LIGHTING MANAGER: High-Clarity Depth, Crisp Shadows, Starlit Sky,
// Smooth Crossfade Zones & Couple Aura Glow
// ===================================================================

class LightingManager {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;

    if (this.renderer) {
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;
    }

    this.isNightMode = true;

    // Subtle crisp atmospheric depth fog (very low density so world stays sharp & vibrant!)
    this.zoneProfiles = [
      { id: 1, x: -45, nightFog: 0x180e2c, dayFog: 0xcbeeff, accent: 0xff6699, nightDensity: 0.0045, dayDensity: 0.0022 },
      { id: 2, x: -30, nightFog: 0x0e1d33, dayFog: 0xbdeeff, accent: 0x4fc3f7, nightDensity: 0.0045, dayDensity: 0.0022 },
      { id: 3, x: -15, nightFog: 0x22141a, dayFog: 0xffe4c4, accent: 0xffa726, nightDensity: 0.0042, dayDensity: 0.0022 },
      { id: 4, x: 0,   nightFog: 0x101936, dayFog: 0xc4ebe2, accent: 0x64ffda, nightDensity: 0.0048, dayDensity: 0.0024 },
      { id: 5, x: 15,  nightFog: 0x241a10, dayFog: 0xfff3cc, accent: 0xffd54f, nightDensity: 0.0042, dayDensity: 0.0022 },
      { id: 6, x: 30,  nightFog: 0x150c2e, dayFog: 0xd5c8f0, accent: 0xb388ff, nightDensity: 0.0052, dayDensity: 0.0025 },
      { id: 7, x: 45,  nightFog: 0x280f28, dayFog: 0xffd9ec, accent: 0xff4081, nightDensity: 0.0042, dayDensity: 0.0022 }
    ];

    this.targetFogColor = new THREE.Color(0x180e2c);
    this.targetAccentColor = new THREE.Color(0xff6699);
    this.targetFogDensity = 0.0045;

    this.initLights();
    this.buildStarfield();
    this.applyMode(this.isNightMode);
  }

  initLights() {
    // Rich sky/ground fill for crisp 3D depth modeling
    this.hemiLight = new THREE.HemisphereLight(0x523e7a, 0x1e1428, 0.85);
    this.hemiLight.position.set(0, 35, 0);
    this.scene.add(this.hemiLight);

    // Key directional light with high-res crisp shadows
    this.mainLight = new THREE.DirectionalLight(0xbec7ff, 1.15);
    this.mainLight.position.set(14, 30, 18);
    this.mainLight.castShadow = true;
    this.mainLight.shadow.mapSize.width = 2048;
    this.mainLight.shadow.mapSize.height = 2048;
    this.mainLight.shadow.camera.near = 1.0;
    this.mainLight.shadow.camera.far = 110;
    const d = 24;
    this.mainLight.shadow.camera.left = -d;
    this.mainLight.shadow.camera.right = d;
    this.mainLight.shadow.camera.top = d;
    this.mainLight.shadow.camera.bottom = -d;
    this.mainLight.shadow.bias = -0.0003;
    this.scene.add(this.mainLight);
    this.scene.add(this.mainLight.target);

    // Strong cool/warm rim backlight to separate silhouettes & props
    this.rimLight = new THREE.DirectionalLight(0xa355d4, 0.65);
    this.rimLight.position.set(-16, 18, -14);
    this.scene.add(this.rimLight);

    // Personal aura lights
    this.boyAura = new THREE.PointLight(0xaed581, 0.9, 6.0, 1.7);
    this.scene.add(this.boyAura);

    this.girlAura = new THREE.PointLight(0xff80ab, 0.9, 6.0, 1.7);
    this.scene.add(this.girlAura);

    this.coupleAuraLight = new THREE.PointLight(0xff3377, 0.0, 9.5, 1.6);
    this.scene.add(this.coupleAuraLight);

    this.stageLight = new THREE.PointLight(0xff6699, 2.0, 22, 1.4);
    this.stageLight.position.set(-45, 4.5, 0);
    this.scene.add(this.stageLight);

    this.scene.background = new THREE.Color(0x180e2c);
    this.scene.fog = new THREE.FogExp2(0x180e2c, 0.0045);
  }

  buildStarfield() {
    const count = 450;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 180;
      pos[i * 3 + 1] = 16 + Math.random() * 40;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 110;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xfff6d6, size: 0.25, transparent: true, opacity: 0.85 });
    this.stars = new THREE.Points(geo, mat);
    this.scene.add(this.stars);
  }

  applyMode(isNight) {
    this.isNightMode = isNight;

    if (this.isNightMode) {
      this.hemiLight.color.setHex(0x4b3873);
      this.hemiLight.groundColor.setHex(0x1a1124);
      this.hemiLight.intensity = 0.85;

      this.mainLight.color.setHex(0xc5ceff);
      this.mainLight.intensity = 1.15;

      this.rimLight.color.setHex(0xa855f7);
      this.rimLight.intensity = 0.65;

      this.stageLight.intensity = 2.0;
      this.boyAura.intensity = 0.9;
      this.girlAura.intensity = 0.9;
      if (this.stars) this.stars.visible = true;
    } else {
      this.hemiLight.color.setHex(0xa6c8ff);
      this.hemiLight.groundColor.setHex(0x5c4c3c);
      this.hemiLight.intensity = 1.05;

      this.mainLight.color.setHex(0xfff5e4);
      this.mainLight.intensity = 1.55;

      this.rimLight.color.setHex(0xffcc80);
      this.rimLight.intensity = 0.55;

      this.stageLight.intensity = 0.85;
      this.boyAura.intensity = 0.25;
      this.girlAura.intensity = 0.25;
      if (this.stars) this.stars.visible = false;
    }

    return {
      isNight: this.isNightMode,
      icon: this.isNightMode ? "🌙" : "☀️",
      label: this.isNightMode ? "Night" : "Day"
    };
  }

  toggleLightingMode() { return this.applyMode(!this.isNightMode); }
  toggleMode() { return this.toggleLightingMode(); }

  updateZoneCrossfade(xPos, delta) {
    const clampedX = Math.max(-45, Math.min(45, xPos));
    const idxFloat = (clampedX + 45) / 15;
    const i0 = Math.min(5, Math.max(0, Math.floor(idxFloat)));
    const i1 = i0 + 1;
    const t = Math.min(1, Math.max(0, idxFloat - i0));

    const p0 = this.zoneProfiles[i0];
    const p1 = this.zoneProfiles[i1];

    const c0 = new THREE.Color(this.isNightMode ? p0.nightFog : p0.dayFog);
    const c1 = new THREE.Color(this.isNightMode ? p1.nightFog : p1.dayFog);
    this.targetFogColor.copy(c0).lerp(c1, t);

    const a0 = new THREE.Color(p0.accent);
    const a1 = new THREE.Color(p1.accent);
    this.targetAccentColor.copy(a0).lerp(a1, t);

    const d0 = this.isNightMode ? p0.nightDensity : p0.dayDensity;
    const d1 = this.isNightMode ? p1.nightDensity : p1.dayDensity;
    this.targetFogDensity = d0 + (d1 - d0) * t;

    const lerpRate = Math.min(1, delta * 3.5);
    this.scene.background.lerp(this.targetFogColor, lerpRate);
    this.scene.fog.color.lerp(this.targetFogColor, lerpRate);
    this.scene.fog.density += (this.targetFogDensity - this.scene.fog.density) * lerpRate;
    this.stageLight.color.lerp(this.targetAccentColor, lerpRate);
    this.stageLight.position.x += (xPos - this.stageLight.position.x) * lerpRate;

    this.mainLight.position.set(xPos + 14, 30, 18);
    this.mainLight.target.position.set(xPos, 1.5, 0);
  }

  update(time, delta, boyPos, girlPos, isHoldingHands, distance) {
    if (boyPos) this.boyAura.position.set(boyPos.x, boyPos.y + 1.15, boyPos.z);
    if (girlPos) this.girlAura.position.set(girlPos.x, girlPos.y + 1.15, girlPos.z);

    if (boyPos && girlPos) {
      const midX = (boyPos.x + girlPos.x) / 2;
      const midY = (boyPos.y + girlPos.y) / 2 + 1.15;
      const midZ = (boyPos.z + girlPos.z) / 2;
      this.coupleAuraLight.position.set(midX, midY, midZ);
      this.updateZoneCrossfade(midX, delta);

      if (isHoldingHands) {
        this.coupleAuraLight.intensity = (this.isNightMode ? 1.8 : 0.8) + 0.35 * Math.sin(time * 5.0);
        this.coupleAuraLight.distance = 9.5;
      } else if (distance < 3.2) {
        this.coupleAuraLight.intensity = (1.0 - distance / 3.2) * (this.isNightMode ? 1.1 : 0.5);
        this.coupleAuraLight.distance = 6.5;
      } else {
        this.coupleAuraLight.intensity = 0.0;
      }
    }

    if (this.isNightMode) {
      this.stageLight.intensity = 2.0 + 0.25 * Math.sin(time * 6.0);
    }
  }
}

window.LightingManager = LightingManager;
