// ===================================================================
// LIGHTING MANAGER: Seamless Crossfading Zone Atmospheres
// Night Glow (Enchanted) & Golden Daylight Modes + Couple Aura Bloom
// ===================================================================

class LightingManager {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;

    if (this.renderer) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
    }

    this.isNightMode = true;

    // Zone lighting presets keyed by Stage X centers (-45..+45)
    this.zoneProfiles = [
      { id: 1, x: -45, nightFog: 0x160b24, dayFog: 0xd0f0ff, accent: 0xff6699, nightDensity: 0.015, dayDensity: 0.005 },
      { id: 2, x: -30, nightFog: 0x0b1729, dayFog: 0xc2eef8, accent: 0x4fc3f7, nightDensity: 0.014, dayDensity: 0.0055 },
      { id: 3, x: -15, nightFog: 0x1b1014, dayFog: 0xffe8cc, accent: 0xffa726, nightDensity: 0.013, dayDensity: 0.005 },
      { id: 4, x: 0,   nightFog: 0x0d142b, dayFog: 0xc8e6df, accent: 0x64ffda, nightDensity: 0.017, dayDensity: 0.006 },
      { id: 5, x: 15,  nightFog: 0x1e160d, dayFog: 0xfff5d6, accent: 0xffd54f, nightDensity: 0.012, dayDensity: 0.0045 },
      { id: 6, x: 30,  nightFog: 0x120926, dayFog: 0xd1c4e9, accent: 0xb388ff, nightDensity: 0.018, dayDensity: 0.007 },
      { id: 7, x: 45,  nightFog: 0x240b24, dayFog: 0xffd9ec, accent: 0xff4081, nightDensity: 0.013, dayDensity: 0.0045 }
    ];

    this.targetFogColor = new THREE.Color(0x160b24);
    this.targetAccentColor = new THREE.Color(0xff6699);
    this.targetFogDensity = 0.015;

    this.initLights();
    this.applyMode(this.isNightMode);
  }

  initLights() {
    this.hemiLight = new THREE.HemisphereLight(0x281a3d, 0x0f0a17, 0.55);
    this.hemiLight.position.set(0, 35, 0);
    this.scene.add(this.hemiLight);

    this.mainLight = new THREE.DirectionalLight(0x8c9eff, 0.75);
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
    this.mainLight.shadow.bias = -0.0005;
    this.scene.add(this.mainLight);
    this.scene.add(this.mainLight.target);

    this.rimLight = new THREE.DirectionalLight(0x6a1b9a, 0.38);
    this.rimLight.position.set(-14, 16, -12);
    this.scene.add(this.rimLight);

    // Couple Personal Aura Point Lights
    this.boyAura = new THREE.PointLight(0xaed581, 1.1, 6.0, 1.7);
    this.scene.add(this.boyAura);

    this.girlAura = new THREE.PointLight(0xff80ab, 1.1, 6.0, 1.7);
    this.scene.add(this.girlAura);

    this.coupleAuraLight = new THREE.PointLight(0xff3377, 0.0, 10.0, 1.6);
    this.scene.add(this.coupleAuraLight);

    // Moving Zone Accent Light (follows active zone smoothly)
    this.stageLight = new THREE.PointLight(0xff6699, 2.2, 22, 1.4);
    this.stageLight.position.set(-45, 4.5, 0);
    this.scene.add(this.stageLight);

    this.scene.background = new THREE.Color(0x160b24);
    this.scene.fog = new THREE.FogExp2(0x160b24, 0.015);
  }

  applyMode(isNight) {
    this.isNightMode = isNight;

    if (this.isNightMode) {
      this.hemiLight.color.setHex(0x2d1e46);
      this.hemiLight.groundColor.setHex(0x0b0714);
      this.hemiLight.intensity = 0.55;

      this.mainLight.color.setHex(0x9fa8da);
      this.mainLight.intensity = 0.72;

      this.rimLight.color.setHex(0x7b1fa2);
      this.rimLight.intensity = 0.42;

      this.stageLight.intensity = 2.4;
      this.boyAura.intensity = 1.15;
      this.girlAura.intensity = 1.15;
    } else {
      this.hemiLight.color.setHex(0x90b4ed);
      this.hemiLight.groundColor.setHex(0x524436);
      this.hemiLight.intensity = 0.92;

      this.mainLight.color.setHex(0xfff5e4);
      this.mainLight.intensity = 1.45;

      this.rimLight.color.setHex(0xffcc80);
      this.rimLight.intensity = 0.45;

      this.stageLight.intensity = 0.9;
      this.boyAura.intensity = 0.35;
      this.girlAura.intensity = 0.35;
    }

    return {
      isNight: this.isNightMode,
      icon: this.isNightMode ? "🌙" : "☀️",
      label: this.isNightMode ? "Night Glow" : "Daylight"
    };
  }

  toggleLightingMode() {
    return this.applyMode(!this.isNightMode);
  }

  toggleMode() {
    return this.toggleLightingMode();
  }

  // Smoothly crossfade fog & lighting based on continuous X coordinate (-52 .. +52)
  updateZoneCrossfade(xPos, delta) {
    // Clamp X and blend between the 2 nearest stage profiles
    const clampedX = Math.max(-45, Math.min(45, xPos));
    const idxFloat = (clampedX + 45) / 15; // 0..6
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

    // Keep shadow frustum centered around active couple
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
        const pulse = (this.isNightMode ? 2.1 : 1.0) + 0.45 * Math.sin(time * 5.5);
        this.coupleAuraLight.intensity = pulse;
        this.coupleAuraLight.distance = 10.5;
      } else if (distance < 3.2) {
        const factor = 1.0 - (distance / 3.2);
        this.coupleAuraLight.intensity = factor * (this.isNightMode ? 1.4 : 0.6);
        this.coupleAuraLight.distance = 7.0;
      } else {
        this.coupleAuraLight.intensity = 0.0;
      }
    }

    if (this.isNightMode) {
      this.stageLight.intensity = 2.25 + 0.3 * Math.sin(time * 6.5);
    }
  }
}

window.LightingManager = LightingManager;
