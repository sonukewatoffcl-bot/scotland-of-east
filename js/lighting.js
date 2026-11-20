// ===================================================================
// LIGHTING MANAGER: Enchanted Night Glow (Dark) & Golden Daylight Modes
// Glowing Lanterns, Campfires, Mushrooms & Couple Proximity Bloom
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

    this.isNightMode = true; // Default to the requested glowing dark version
    this.stageAccents = [];
    this.campfireLight = null;

    this.initLights();
    this.applyMode(this.isNightMode);
  }

  initLights() {
    // 1. Hemisphere Ambient Fill
    this.hemiLight = new THREE.HemisphereLight(0x281a3d, 0x0f0a17, 0.45);
    this.hemiLight.position.set(0, 35, 0);
    this.scene.add(this.hemiLight);

    // 2. Main Directional Light (Moonlight or Sunlight)
    this.mainLight = new THREE.DirectionalLight(0x7986cb, 0.65);
    this.mainLight.position.set(12, 28, 18);
    this.mainLight.castShadow = true;
    this.mainLight.shadow.mapSize.width = 2048;
    this.mainLight.shadow.mapSize.height = 2048;
    this.mainLight.shadow.camera.near = 1.0;
    this.mainLight.shadow.camera.far = 100;
    const d = 22;
    this.mainLight.shadow.camera.left = -d;
    this.mainLight.shadow.camera.right = d;
    this.mainLight.shadow.camera.top = d;
    this.mainLight.shadow.camera.bottom = -d;
    this.mainLight.shadow.bias = -0.0005;
    this.scene.add(this.mainLight);

    // 3. Subtle Rim Fill
    this.rimLight = new THREE.DirectionalLight(0x5c3d7a, 0.35);
    this.rimLight.position.set(-14, 16, -12);
    this.scene.add(this.rimLight);

    // 4. Couple Personal Aura Point Lights
    // Leo: Warm olive/gold glow
    this.boyAura = new THREE.PointLight(0xaed581, 1.2, 5.5, 1.8);
    this.boyAura.position.set(0, 1.2, 0);
    this.scene.add(this.boyAura);

    // Mia: Soft rose/pink glow
    this.girlAura = new THREE.PointLight(0xff80ab, 1.2, 5.5, 1.8);
    this.girlAura.position.set(0, 1.2, 0);
    this.scene.add(this.girlAura);

    // Romantic Heart Bloom (Intense warm pool when holding hands)
    this.coupleAuraLight = new THREE.PointLight(0xff3377, 0.0, 9.5, 1.6);
    this.coupleAuraLight.position.set(0, 1.4, 0);
    this.scene.add(this.coupleAuraLight);

    // 5. Stage Atmospheric Accent Lights
    this.stageLight = new THREE.PointLight(0xffb74d, 2.2, 16, 1.5);
    this.stageLight.position.set(0, 2.5, 0);
    this.scene.add(this.stageLight);
  }

  applyMode(isNight) {
    this.isNightMode = isNight;

    if (this.isNightMode) {
      // Dark enchanted version: deep violet/indigo sky, glowing lights stand out
      this.hemiLight.color.setHex(0x281a3d);
      this.hemiLight.groundColor.setHex(0x0a0612);
      this.hemiLight.intensity = 0.45;

      this.mainLight.color.setHex(0x9fa8da);
      this.mainLight.intensity = 0.7;

      this.rimLight.color.setHex(0x6a1b9a);
      this.rimLight.intensity = 0.4;

      this.stageLight.intensity = 2.4;

      this.scene.background = new THREE.Color(0x0e081c);
      if (this.scene.fog) {
        this.scene.fog.color.setHex(0x110920);
        this.scene.fog.density = 0.016;
      } else {
        this.scene.fog = new THREE.FogExp2(0x110920, 0.016);
      }
    } else {
      // Light daylight version: warm sunny sky, crisp visibility
      this.hemiLight.color.setHex(0x8aa8e0);
      this.hemiLight.groundColor.setHex(0x4a3d31);
      this.hemiLight.intensity = 0.85;

      this.mainLight.color.setHex(0xfff3e0);
      this.mainLight.intensity = 1.45;

      this.rimLight.color.setHex(0xffcc80);
      this.rimLight.intensity = 0.45;

      this.stageLight.intensity = 1.0;

      this.scene.background = new THREE.Color(0x87ceeb);
      if (this.scene.fog) {
        this.scene.fog.color.setHex(0xb2ebf2);
        this.scene.fog.density = 0.006;
      } else {
        this.scene.fog = new THREE.FogExp2(0xb2ebf2, 0.006);
      }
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

  updateStageAtmosphere(stageId) {
    const stageHues = {
      1: 0xff6699, // Archway: pink blossoms
      2: 0x4fc3f7, // Bridge: cyan waterfall mist
      3: 0xffa726, // Campsite: warm campfire gold
      4: 0xb388ff, // Mushrooms: bioluminescent neon violet
      5: 0xffd54f, // Sunflowers: golden sun warmth
      6: 0x9c27b0, // Twilight: deep purple starlight
      7: 0xff4081  // Candyland: sweet strawberry pink
    };
    const hue = stageHues[stageId] || 0xff6699;
    this.setStageLightColor(hue, this.isNightMode ? 2.5 : 1.2);
  }

  setStageLightColor(colorHex, intensity = 2.2) {
    this.stageLight.color.setHex(colorHex);
    this.stageLight.intensity = intensity;
  }

  update(time, boyPos, girlPos, isHoldingHands, distance) {
    if (boyPos) this.boyAura.position.set(boyPos.x, boyPos.y + 1.1, boyPos.z);
    if (girlPos) this.girlAura.position.set(girlPos.x, girlPos.y + 1.1, girlPos.z);

    if (boyPos && girlPos) {
      const midX = (boyPos.x + girlPos.x) / 2;
      const midY = (boyPos.y + girlPos.y) / 2 + 1.1;
      const midZ = (boyPos.z + girlPos.z) / 2;
      this.coupleAuraLight.position.set(midX, midY, midZ);

      if (isHoldingHands) {
        const pulse = 2.4 + 0.5 * Math.sin(time * 6.0);
        this.coupleAuraLight.intensity = pulse;
        this.coupleAuraLight.distance = 11.0;
      } else if (distance < 3.2) {
        const factor = 1.0 - (distance / 3.2);
        this.coupleAuraLight.intensity = factor * 1.5;
        this.coupleAuraLight.distance = 7.0;
      } else {
        this.coupleAuraLight.intensity = 0.0;
      }
    }

    // Dynamic flame/lantern shimmer
    if (this.isNightMode) {
      this.stageLight.intensity = 2.2 + 0.35 * Math.sin(time * 7.5);
    }
  }
}

window.LightingManager = LightingManager;
