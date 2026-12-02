// ===================================================================
// LIGHTING MANAGER: Rich Enchanted Night (Moon, Auroras, Stars, Firefly Motes)
// & Vibrant Sunlit Day (Golden Sun Orb, Drifting Fluffy 3D Clouds)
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
      this.renderer.toneMappingExposure = 1.14;
    }

    this.isNightMode = true;

    this.zoneProfiles = [
      { id: 1, x: -45, nightFog: 0x160c2b, dayFog: 0x99dcff, accent: 0xff6699, nightDensity: 0.0042, dayDensity: 0.0020 },
      { id: 2, x: -30, nightFog: 0x0b1c36, dayFog: 0x8be2ff, accent: 0x4fc3f7, nightDensity: 0.0042, dayDensity: 0.0020 },
      { id: 3, x: -15, nightFog: 0x24131c, dayFog: 0xffe0b2, accent: 0xffa726, nightDensity: 0.0040, dayDensity: 0.0020 },
      { id: 4, x: 0,   nightFog: 0x0d1738, dayFog: 0xa7efe2, accent: 0x64ffda, nightDensity: 0.0046, dayDensity: 0.0022 },
      { id: 5, x: 15,  nightFog: 0x261a0e, dayFog: 0xfff0b3, accent: 0xffd54f, nightDensity: 0.0040, dayDensity: 0.0020 },
      { id: 6, x: 30,  nightFog: 0x13082e, dayFog: 0xc5b8f0, accent: 0xb388ff, nightDensity: 0.0052, dayDensity: 0.0024 },
      { id: 7, x: 45,  nightFog: 0x2b0c2e, dayFog: 0xffcce6, accent: 0xff4081, nightDensity: 0.0040, dayDensity: 0.0020 }
    ];

    this.targetFogColor = new THREE.Color(0x160c2b);
    this.targetAccentColor = new THREE.Color(0xff6699);
    this.targetFogDensity = 0.0042;

    this.clouds = [];
    this.nightFireflies = [];
    this.skyAuroras = [];

    this.initLights();
    this.buildSkyElements();
    this.applyMode(this.isNightMode);
  }

  initLights() {
    this.hemiLight = new THREE.HemisphereLight(0x523e7a, 0x1e1428, 0.88);
    this.hemiLight.position.set(0, 35, 0);
    this.scene.add(this.hemiLight);

    this.mainLight = new THREE.DirectionalLight(0xc5ceff, 1.18);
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

    this.rimLight = new THREE.DirectionalLight(0xa355d4, 0.68);
    this.rimLight.position.set(-16, 18, -14);
    this.scene.add(this.rimLight);

    this.boyAura = new THREE.PointLight(0xaed581, 0.9, 6.0, 1.7);
    this.scene.add(this.boyAura);

    this.girlAura = new THREE.PointLight(0xff80ab, 0.9, 6.0, 1.7);
    this.scene.add(this.girlAura);

    this.coupleAuraLight = new THREE.PointLight(0xff3377, 0.0, 9.5, 1.6);
    this.scene.add(this.coupleAuraLight);

    this.stageLight = new THREE.PointLight(0xff6699, 2.0, 22, 1.4);
    this.stageLight.position.set(-45, 4.5, 0);
    this.scene.add(this.stageLight);

    this.scene.background = new THREE.Color(0x160c2b);
    this.scene.fog = new THREE.FogExp2(0x160c2b, 0.0042);
  }

  buildSkyElements() {
    // 1. Night Sky: Starfield + Glowing Crescent Moon + Aurora Ribbons + Warm Firefly Motes
    const starCount = 650;
    const pos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 190;
      pos[i * 3 + 1] = 14 + Math.random() * 44;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 120;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff8dc, size: 0.28, transparent: true, opacity: 0.9 }));
    this.scene.add(this.stars);

    // Glowing Moon Group
    this.moonGroup = new THREE.Group();
    this.moonGroup.position.set(0, 24, -36);
    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff5d6 })
    );
    const moonHalo = new THREE.Mesh(
      new THREE.SphereGeometry(3.8, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xb388ff, transparent: true, opacity: 0.22 })
    );
    this.moonGroup.add(moonMesh, moonHalo);
    this.scene.add(this.moonGroup);

    // Glowing Night Sky Auroras stretching across the horizon
    const auroraCols = [0x00e5ff, 0xff80ab, 0xb388ff];
    auroraCols.forEach((col, idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-55, 13 + idx * 1.5, -22),
        new THREE.Vector3(-20, 16 + idx * 1.5, -25),
        new THREE.Vector3(15,  14 + idx * 1.5, -23),
        new THREE.Vector3(55,  16 + idx * 1.5, -26)
      ]);
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 48, 0.35, 6, false),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.28 })
      );
      this.scene.add(mesh);
      this.skyAuroras.push({ mesh, phase: idx * 1.5 });
    });

    // Subtle glowing firefly motes (tiny warm round orbs, not butterflies)
    const moteGeo = new THREE.SphereGeometry(0.055, 6, 6);
    for (let i = 0; i < 48; i++) {
      const col = i % 2 === 0 ? 0xffea00 : 0x64ffda;
      const mote = new THREE.Mesh(moteGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 }));
      const cx = -46 + (i % 7) * 15 + (Math.random() - 0.5) * 9;
      const cy = 1.9 + Math.random() * 2.2;
      const cz = (Math.random() - 0.5) * 7.5;
      mote.position.set(cx, cy, cz);
      this.scene.add(mote);
      this.nightFireflies.push({ mesh: mote, home: new THREE.Vector3(cx, cy, cz), phase: Math.random() * 10 });
    }

    // 2. Day Sky: Golden Sun + Fluffy Drifting 3D Clouds
    this.sunGroup = new THREE.Group();
    this.sunGroup.position.set(12, 26, -32);
    const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(3.0, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffe57f }));
    const sunHalo = new THREE.Mesh(new THREE.SphereGeometry(4.6, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffca28, transparent: true, opacity: 0.25 }));
    this.sunGroup.add(sunOrb, sunHalo);
    this.scene.add(this.sunGroup);

    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, emissive: 0xfff8e1, emissiveIntensity: 0.2 });
    for (let c = 0; c < 14; c++) {
      const cloudGrp = new THREE.Group();
      const bx = -50 + c * 8 + (Math.random() - 0.5) * 4;
      const by = 11 + Math.random() * 6;
      const bz = -14 - Math.random() * 16;
      cloudGrp.position.set(bx, by, bz);

      for (let p = 0; p < 4; p++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(1.1 + Math.random() * 0.7, 10, 8), cloudMat);
        puff.position.set((p - 1.5) * 1.1, Math.sin(p) * 0.35, (Math.random() - 0.5) * 0.6);
        puff.scale.y = 0.68;
        cloudGrp.add(puff);
      }
      this.scene.add(cloudGrp);
      this.clouds.push({ group: cloudGrp, speed: 0.25 + Math.random() * 0.25 });
    }
  }

  applyMode(isNight) {
    this.isNightMode = isNight;

    if (this.isNightMode) {
      this.hemiLight.color.setHex(0x4b3873);
      this.hemiLight.groundColor.setHex(0x1a1124);
      this.hemiLight.intensity = 0.88;

      this.mainLight.color.setHex(0xc5ceff);
      this.mainLight.intensity = 1.18;

      this.rimLight.color.setHex(0xa855f7);
      this.rimLight.intensity = 0.68;

      this.stageLight.intensity = 2.1;
      this.boyAura.intensity = 0.95;
      this.girlAura.intensity = 0.95;

      if (this.stars) this.stars.visible = true;
      if (this.moonGroup) this.moonGroup.visible = true;
      if (this.sunGroup) this.sunGroup.visible = false;
      this.skyAuroras.forEach(a => a.mesh.visible = true);
      this.nightFireflies.forEach(f => f.mesh.visible = true);
      this.clouds.forEach(c => c.group.visible = false);
    } else {
      this.hemiLight.color.setHex(0x9ec9ff);
      this.hemiLight.groundColor.setHex(0x63503e);
      this.hemiLight.intensity = 1.12;

      this.mainLight.color.setHex(0xfff4dd);
      this.mainLight.intensity = 1.65;

      this.rimLight.color.setHex(0xffcc80);
      this.rimLight.intensity = 0.6;

      this.stageLight.intensity = 0.85;
      this.boyAura.intensity = 0.25;
      this.girlAura.intensity = 0.25;

      if (this.stars) this.stars.visible = false;
      if (this.moonGroup) this.moonGroup.visible = false;
      if (this.sunGroup) this.sunGroup.visible = true;
      this.skyAuroras.forEach(a => a.mesh.visible = false);
      this.nightFireflies.forEach(f => f.mesh.visible = false);
      this.clouds.forEach(c => c.group.visible = true);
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
    if (this.moonGroup) this.moonGroup.position.x = xPos;
    if (this.sunGroup) this.sunGroup.position.x = xPos + 8;
  }

  update(time, delta, boyPos, girlPos, isHoldingHands, distance) {
    if (boyPos) this.boyAura.position.set(boyPos.x, boyPos.y + 0.7, boyPos.z);
    if (girlPos) this.girlAura.position.set(girlPos.x, girlPos.y + 0.7, girlPos.z);

    if (boyPos && girlPos) {
      const midX = (boyPos.x + girlPos.x) / 2;
      const midY = (boyPos.y + girlPos.y) / 2 + 0.75;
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
      this.skyAuroras.forEach(a => {
        a.mesh.material.opacity = 0.22 + Math.sin(time * 1.4 + a.phase) * 0.12;
      });
      this.nightFireflies.forEach(f => {
        f.mesh.position.set(
          f.home.x + Math.sin(time * 1.1 + f.phase) * 0.9,
          f.home.y + Math.sin(time * 1.8 + f.phase) * 0.35,
          f.home.z + Math.cos(time * 0.9 + f.phase) * 0.9
        );
      });
    } else {
      this.clouds.forEach(c => {
        c.group.position.x += c.speed * delta;
        if (c.group.position.x > 62) c.group.position.x = -62;
      });
    }
  }
}

window.LightingManager = LightingManager;
