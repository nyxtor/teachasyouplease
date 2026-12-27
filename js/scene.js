import * as THREE from 'three';
import { createCharacterModel } from './models.js';

function createSignTexture({ bg = '#1b4732', border = null, title, subtitle = '', leftLines = [], rightLines = [], titleColor = '#ffffff', subColor = '#ffe57f' }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 18;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
  }

  for (let i = 0; i < 280; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.035})`;
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 20 + Math.random() * 60, 4);
  }

  ctx.fillStyle = titleColor;
  ctx.font = 'bold 54px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 512, 98);

  if (subtitle) {
    ctx.fillStyle = subColor;
    ctx.font = 'bold 34px "Noto Sans TC", sans-serif';
    ctx.fillText(subtitle, 512, 168);
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = titleColor;
  ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
  leftLines.forEach((line, idx) => ctx.fillText(line, 48, 248 + idx * 46));

  ctx.textAlign = 'right';
  rightLines.forEach((line, idx) => {
    ctx.fillStyle = idx === 0 ? '#ff9e80' : '#b9f6ca';
    ctx.fillText(line, 976, 255 + idx * 54);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStampDiscTexture(label, bgColor, rimColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = rimColor;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 64px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTileTexture(c1, c2, gridColor, size = 512, cells = 8) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const step = size / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? c1 : c2;
      ctx.fillRect(x * step, y * step, step, step);
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(x * step, y * step, step, step);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class ClassroomScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x9bd1e5);
    this.scene.fog = new THREE.Fog(0xd8e8dc, 36, 78);

    this.camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 140);
    this._updateCameraFov();

    this.bounds = { minX: -16.4, maxX: 16.4, minZ: -13.6, maxZ: 14.2 };
    this.podiumZ = -10.8;

    this.currentArena = 'classroom';
    this.arenaGroups = {};
    this.arenaDestructibles = {
      classroom: [],
      teachersOffice: [],
      schoolGate: [],
      principalOffice: [],
      bureauOffice: []
    };
    this.destructibles = this.arenaDestructibles.classroom;

    this.paperStacks = [];
    this.deskDiscs = [];
    this.bystanders = [];
    this.particles = [];
    this.koiFish = [];
    this.ambientLight = null;
    this.sunLight = null;

    this._buildLights();
    this._buildClassroomArena();
    this._buildTeachersOfficeArena();
    this._buildSchoolGateArena();
    this._buildPrincipalOfficeArena();
    this._buildBureauOfficeArena();

    this.setArena('classroom');
    window.addEventListener('resize', () => this.onResize());
  }

  _updateCameraFov() {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.camera.aspect = aspect;
    if (aspect < 1.0) {
      const targetHFovRad = THREE.MathUtils.degToRad(56);
      const vFovRad = 2 * Math.atan(Math.tan(targetHFovRad / 2) / Math.max(0.42, aspect));
      this.camera.fov = Math.min(82, Math.max(58, THREE.MathUtils.radToDeg(vFovRad)));
    } else {
      this.camera.fov = 56;
    }
    this.camera.updateProjectionMatrix();
  }

  onResize() {
    this._updateCameraFov();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  _buildLights() {
    this.ambientLight = new THREE.AmbientLight(0xfff5e4, 0.72);
    this.scene.add(this.ambientLight);

    const hemi = new THREE.HemisphereLight(0xdff4ff, 0x8d6e4c, 0.55);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(0xfff4d6, 1.35);
    this.sunLight.position.set(16, 24, 10);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 64;
    this.sunLight.shadow.camera.left = -22;
    this.sunLight.shadow.camera.right = 22;
    this.sunLight.shadow.camera.top = 22;
    this.sunLight.shadow.camera.bottom = -22;
    this.sunLight.shadow.bias = -0.0008;
    this.scene.add(this.sunLight);
  }

  setPodiumVisible(visible) {
    if (this.podiumGroup) {
      this.podiumGroup.visible = Boolean(visible);
    }
  }

  setArena(arenaId) {
    const target = this.arenaGroups[arenaId] ? arenaId : 'classroom';
    this.currentArena = target;
    for (const [id, grp] of Object.entries(this.arenaGroups)) {
      grp.visible = id === target;
    }
    this.destructibles = this.arenaDestructibles[target] || [];
    this.resetFurniture();
    this._applyDeskTheme(target);

    // Arena-tailored default sky/lighting
    if (target === 'teachersOffice') {
      this.scene.background.setHex(0xdbeafe);
      this.scene.fog.color.setHex(0xe2e8f0);
      this.ambientLight.color.setHex(0xf0f7ff);
      this.sunLight.color.setHex(0xffffff);
    } else if (target === 'schoolGate') {
      // Open-air warm golden afternoon sky!
      this.scene.background.setHex(0xfdb97d);
      this.scene.fog.color.setHex(0xf6cda6);
      this.ambientLight.color.setHex(0xffe8cc);
      this.sunLight.color.setHex(0xffd28e);
    } else if (target === 'principalOffice') {
      this.scene.background.setHex(0x3a2016);
      this.scene.fog.color.setHex(0x4b2a1d);
      this.ambientLight.color.setHex(0xffe4b8);
      this.sunLight.color.setHex(0xffcc80);
    } else if (target === 'bureauOffice') {
      this.scene.background.setHex(0x111827);
      this.scene.fog.color.setHex(0x1e293b);
      this.ambientLight.color.setHex(0xcbd5e1);
      this.sunLight.color.setHex(0xffe0b2);
    } else {
      this.scene.background.setHex(0x9bd1e5);
      this.scene.fog.color.setHex(0xd8e8dc);
      this.ambientLight.color.setHex(0xfff5e4);
      this.sunLight.color.setHex(0xfff4d6);
    }
  }

  setAtmosphere(mode) {
    // Only tint heavily on classroom; custom arenas already have bespoke dramatic lighting!
    if (this.currentArena !== 'classroom') return;
    if (mode === 'finalBoss') {
      this.scene.background.setHex(0x2a0f12);
      this.scene.fog.color.setHex(0x3a1418);
      this.ambientLight.color.setHex(0xffb5a7);
      this.sunLight.color.setHex(0xff7043);
    } else if (mode === 'overdrive') {
      this.scene.background.setHex(0x4b1d14);
      this.scene.fog.color.setHex(0x5e2618);
      this.ambientLight.color.setHex(0xffd0b0);
      this.sunLight.color.setHex(0xff8a65);
    } else {
      this.scene.background.setHex(0x9bd1e5);
      this.scene.fog.color.setHex(0xd8e8dc);
      this.ambientLight.color.setHex(0xfff5e4);
      this.sunLight.color.setHex(0xfff4d6);
    }
  }

  _registerProp(arenaId, mesh, x, z, radius = 0.72) {
    mesh.position.set(x, 0, z);
    mesh.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.arenaGroups[arenaId].add(mesh);
    this.arenaDestructibles[arenaId].push({
      mesh,
      homePos: new THREE.Vector3(x, 0, z),
      vel: new THREE.Vector3(),
      angVel: new THREE.Vector3(),
      radius,
      damaged: false
    });
  }

  // =========================================================================
  // 1) CLASSROOM ARENA (Daily desk + Students + Directors)
  // =========================================================================
  _buildClassroomArena() {
    const g = new THREE.Group();
    this.arenaGroups.classroom = g;
    this.scene.add(g);

    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 512;
    floorCanvas.height = 512;
    const fctx = floorCanvas.getContext('2d');
    fctx.fillStyle = '#cfa06e';
    fctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      fctx.fillStyle = y % 64 === 0 ? '#c79561' : '#d5a776';
      fctx.fillRect(0, y, 512, 30);
      fctx.fillStyle = 'rgba(80,45,15,0.22)';
      fctx.fillRect(0, y + 30, 512, 2);
    }
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(10, 9);
    floorTex.colorSpace = THREE.SRGBColorSpace;

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 32),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    g.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.88 });
    const dadoMat = new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.8 });

    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(36, 7.6, 0.4), wallMat);
    frontWall.position.set(0, 3.8, -15.6);
    frontWall.receiveShadow = true;

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(36, 7.6, 0.4), wallMat);
    backWall.position.set(0, 3.8, 15.6);
    backWall.receiveShadow = true;

    const leftLower = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.4, 32), dadoMat);
    leftLower.position.set(-17.8, 1.2, 0);
    const leftUpper = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 32), wallMat);
    leftUpper.position.set(-17.8, 6.7, 0);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 32), wallMat);
    rightWall.position.set(17.8, 3.8, 0);
    rightWall.receiveShadow = true;

    g.add(frontWall, backWall, leftLower, leftUpper, rightWall);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x5c3c20, roughness: 0.7 });
    for (let z = -13.5; z <= 13.5; z += 4.5) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.6, 0.28), frameMat);
      pillar.position.set(-17.75, 4.1, z);
      g.add(pillar);
    }

    const doorMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7 });
    for (const dz of [-9.5, 9.5]) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.4, 2.0), doorMat);
      door.position.set(17.55, 1.7, dz);
      g.add(door);
    }

    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(12.2, 3.6, 0.18), new THREE.MeshStandardMaterial({ color: 0x6e421f, roughness: 0.65 }));
    boardFrame.position.set(0, 3.45, -15.32);
    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(11.7, 3.25),
      new THREE.MeshStandardMaterial({
        map: createSignTexture({
          bg: '#1b4732',
          title: '隨 心 所 欲 教 室',
          subtitle: '今日重點：用愛與耐心傾聽每一位訪客',
          leftLines: ['值日生：老師本人', '學生手冊：請勿給狗吃', '放工時間：遙遙無期'],
          rightLines: ['距離校務評鑑：還有 1 天！', '※ 辦公室公約：保持微笑，量力而為 ※']
        }),
        roughness: 0.85
      })
    );
    boardFace.position.set(0, 3.45, -15.2);
    g.add(boardFrame, boardFace);

    const clockBody = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.12, 18), new THREE.MeshStandardMaterial({ color: 0xfefefe }));
    clockBody.rotation.x = Math.PI / 2;
    clockBody.position.set(0, 6.0, -15.3);
    const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.06, 8, 24), new THREE.MeshStandardMaterial({ color: 0x3b2614 }));
    clockRim.position.set(0, 6.0, -15.23);

    const platform = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.24, 4.4), new THREE.MeshStandardMaterial({ color: 0x9c6b3b, roughness: 0.72 }));
    platform.position.set(0, 0.12, -12.6);
    platform.receiveShadow = true;

    const cork = new THREE.Mesh(new THREE.BoxGeometry(11.0, 2.8, 0.14), new THREE.MeshStandardMaterial({ color: 0xc28e53, roughness: 0.9 }));
    cork.position.set(0, 3.4, 15.35);
    g.add(clockBody, clockRim, platform, cork);

    // Attach podium directly to scene so desk mode works in ANY arena (Classroom, Teachers' Office, School Gate, Principal Office)!
    this._buildTeacherPodium(this.scene);

    // Destructible student desks & chairs
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xc28d54, roughness: 0.65 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.45, roughness: 0.45 });
    const xs = [-13.0, -9.2, -5.6, 5.6, 9.2, 13.0];
    const zs = [-3.8, 0.4, 4.8, 9.2];

    for (const z of zs) {
      for (const x of xs) {
        const desk = new THREE.Group();
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.09, 0.78), woodMat);
        top.position.y = 0.72;
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.2, 0.66), woodMat);
        shelf.position.y = 0.58;
        desk.add(top, shelf);
        for (const lx of [-0.5, 0.5]) {
          for (const lz of [-0.3, 0.3]) {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.68, 0.065), metalMat);
            leg.position.set(lx, 0.34, lz);
            desk.add(leg);
          }
        }
        this._registerProp('classroom', desk, x, z, 0.7);

        const chair = new THREE.Group();
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.07, 0.56), woodMat);
        seat.position.y = 0.42;
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.07), woodMat);
        back.position.set(0, 0.66, 0.25);
        chair.add(seat, back);
        for (const lx of [-0.23, 0.23]) {
          for (const lz of [-0.21, 0.21]) {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), metalMat);
            leg.position.set(lx, 0.21, lz);
            chair.add(leg);
          }
        }
        this._registerProp('classroom', chair, x, z + 0.7, 0.44);
      }
    }

    // Classroom bystanders
    const spots = [
      { x: -13.0, z: -3.1, type: 'studentMinion', gender: 'male', label: '吃瓜學生A' },
      { x: 13.0, z: -3.1, type: 'studentMinion', gender: 'female', label: '吃瓜學生B' },
      { x: -9.2, z: 5.5, type: 'studentMinion', gender: 'female', label: '吃瓜學生C' },
      { x: 9.2, z: 5.5, type: 'colleague', gender: 'male', label: '路過同事' },
      { x: -13.0, z: 9.9, type: 'studentMinion', gender: 'male', label: '吃瓜學生D' },
      { x: 13.0, z: 9.9, type: 'studentMinion', gender: 'female', label: '吃瓜學生E' }
    ];
    spots.forEach((s) => {
      const mesh = createCharacterModel(s.type, s.gender);
      mesh.scale.setScalar(0.66);
      mesh.position.set(s.x, 0, s.z);
      mesh.rotation.y = Math.PI;
      g.add(mesh);
      this.bystanders.push({
        mesh,
        homePos: new THREE.Vector3(s.x, 0, s.z),
        vel: new THREE.Vector3(),
        panicking: false,
        panicTimer: 0,
        shoutCooldown: 2 + Math.random() * 4,
        label: s.label
      });
    });
  }

  _createClipboardPaperTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 384;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#fffdf5';
    ctx.fillRect(0, 0, 512, 384);

    // Header band
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(20, 22, 472, 52);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 28px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('校 門 放 學 當 值 紀 錄 表', 256, 58);

    // Ruled form lines
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
    ctx.lineWidth = 2;
    for (let y = 104; y <= 346; y += 34) {
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(484, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 17px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('值勤教師：班導師', 34, 98);
    ctx.textAlign = 'right';
    ctx.fillText('地點：校門家長接送區', 478, 98);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _applyDeskTheme(arenaId) {
    if (!this.deskThemes || !this.deskSurfaceGroup) return;
    const themeKey = this.deskThemes[arenaId] ? arenaId : 'classroom';
    for (const [k, grp] of Object.entries(this.deskThemes)) {
      grp.visible = k === themeKey;
    }
    if (this.deskToolMeshes) {
      for (const [k, grp] of Object.entries(this.deskToolMeshes)) {
        grp.visible = k === themeKey;
      }
    }

    if (themeKey === 'schoolGate') {
      // Outdoor school gate: NO desk on the ground — tilted handheld duty clipboard!
      this.deskSurfaceGroup.position.set(0, 1.24, -0.36);
      this.deskSurfaceGroup.rotation.set(-0.34, 0, 0);
      if (this.paperStackGroup) {
        this.paperStackGroup.scale.set(0.92, 0.55, 0.65);
        this.paperStackGroup.position.set(0, 0.01, 0.22);
      }
    } else {
      // Indoor arenas: flat tabletop (Classroom Podium / Office Desk / Principal Tea Table)
      this.deskSurfaceGroup.position.set(0, 1.17, 0.06);
      this.deskSurfaceGroup.rotation.set(0, 0, 0);
      if (this.paperStackGroup) {
        this.paperStackGroup.scale.set(1, 1, 1);
        this.paperStackGroup.position.set(0, 0, 0);
      }
    }
  }

  _buildTeacherPodium(parentGroup) {
    this.podiumGroup = new THREE.Group();
    this.podiumGroup.position.set(0, 0.24, this.podiumZ);

    // Interactive surface pivot (flat on tables indoors, tilted handheld clipboard at schoolGate!)
    this.deskSurfaceGroup = new THREE.Group();
    this.deskSurfaceGroup.position.set(0, 1.17, 0.06);
    this.podiumGroup.add(this.deskSurfaceGroup);

    this.deskThemes = {};

    // ----- Theme 1: Classroom Wooden Podium -----
    const classroomDesk = new THREE.Group();
    const woodDark = new THREE.MeshStandardMaterial({ color: 0x6b3f1d, roughness: 0.62 });
    const woodTop = new THREE.MeshStandardMaterial({ color: 0x8f592c, roughness: 0.55 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.05, 1.15), woodDark);
    base.position.y = 0.525;
    base.castShadow = true;
    base.receiveShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 1.32), woodTop);
    top.position.y = 1.1;
    top.castShadow = true;
    top.receiveShadow = true;
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.17, 10), new THREE.MeshStandardMaterial({ color: 0xf4f4f4 }));
    mug.position.set(-1.24, 1.26, -0.4);
    const chalkWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), new THREE.MeshStandardMaterial({ color: 0xffffff }));
    chalkWhite.rotation.z = Math.PI / 2;
    chalkWhite.position.set(1.12, 1.185, -0.42);
    const chalkYellow = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), new THREE.MeshStandardMaterial({ color: 0xfef08a }));
    chalkYellow.rotation.z = Math.PI / 2;
    chalkYellow.rotation.y = 0.25;
    chalkYellow.position.set(1.06, 1.185, -0.35);
    classroomDesk.add(base, top, mug, chalkWhite, chalkYellow);
    this.podiumGroup.add(classroomDesk);
    this.deskThemes.classroom = classroomDesk;

    // ----- Theme 2: Teachers' Office Modern Cubicle Desk -----
    const officeDesk = new THREE.Group();
    const offTopMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
    const offSteelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 });
    const offPanelMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.8 });
    const offTop = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.12, 1.38), offTopMat);
    offTop.position.y = 1.11;
    offTop.castShadow = true;
    offTop.receiveShadow = true;
    const offBackPanel = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.96, 0.08), offSteelMat);
    offBackPanel.position.set(0, 0.56, 0.54);
    for (const lx of [-1.32, 1.32]) {
      const sideLeg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 1.22), offSteelMat);
      sideLeg.position.set(lx, 0.525, 0);
      sideLeg.castShadow = true;
      officeDesk.add(sideLeg);
      // Low blue cubicle partition wings on left/right sides (leaves center open to see visitor!)
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 1.38), offPanelMat);
      wing.position.set(lx * 1.11, 1.3, 0);
      officeDesk.add(wing);
    }
    // Mini Office Monitor on back-right corner (clear of paperwork stacks!)
    const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.16), offSteelMat);
    monStand.position.set(-1.26, 1.23, 0.48);
    const monBody = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.05), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    monBody.position.set(-1.26, 1.44, 0.5);
    monBody.rotation.y = 0.45;
    const monScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.3, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45 })
    );
    monScreen.position.set(-1.24, 1.44, 0.47);
    monScreen.rotation.y = 0.45;
    // Iced Americano coffee cup with straw on front-left corner
    const iceCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.058, 0.21, 10),
      new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.2 })
    );
    iceCup.position.set(1.26, 1.27, -0.38);
    const iceLid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.025, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    iceLid.position.set(1.26, 1.38, -0.38);
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
    straw.position.set(1.26, 1.44, -0.38);
    straw.rotation.z = 0.18;
    const stickyNote = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.015, 0.18), new THREE.MeshStandardMaterial({ color: 0xfef08a }));
    stickyNote.position.set(1.18, 1.18, -0.12);
    stickyNote.rotation.y = 0.18;
    officeDesk.add(offTop, offBackPanel, monStand, monBody, monScreen, iceCup, iceLid, straw, stickyNote);
    this.podiumGroup.add(officeDesk);
    this.deskThemes.teachersOffice = officeDesk;

    // ----- Theme 3: Principal's Office Mahogany Gongfu Tea Table -----
    const principalDesk = new THREE.Group();
    const mahoDark = new THREE.MeshStandardMaterial({ color: 0x3b150c, roughness: 0.32 });
    const mahoTopMat = new THREE.MeshStandardMaterial({ color: 0x5c2112, roughness: 0.26 });
    const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.78, roughness: 0.22 });
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(2.72, 1.04, 1.2), mahoDark);
    pBase.position.y = 0.52;
    pBase.castShadow = true;
    const pTop = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.16, 1.44), mahoTopMat);
    pTop.position.y = 1.09;
    pTop.castShadow = true;
    const pTrimFront = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.05, 0.05), goldTrimMat);
    pTrimFront.position.set(0, 1.14, -0.72);
    const pTrimBack = pTrimFront.clone();
    pTrimBack.position.z = 0.72;
    // Bamboo Gongfu Tea Tray + Purple-Clay Teapot + 2 Tiny Teacups (front-right corner)
    const teaTray = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.46), new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.5 }));
    teaTray.position.set(-1.16, 1.195, -0.36);
    const clayMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.4 });
    const potBody = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), clayMat);
    potBody.scale.set(1.1, 0.85, 1.1);
    potBody.position.set(-1.22, 1.29, -0.34);
    const potKnob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), clayMat);
    potKnob.position.set(-1.22, 1.4, -0.34);
    const potSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.14, 8), clayMat);
    potSpout.rotation.z = -1.05;
    potSpout.position.set(-1.08, 1.31, -0.34);
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.25 });
    const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 0.06, 10), cupMat);
    cup1.position.set(-1.0, 1.25, -0.46);
    const cup2 = cup1.clone();
    cup2.position.set(-0.92, 1.25, -0.32);
    // Gold Nameplate
    const nameplate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.09), goldTrimMat);
    nameplate.position.set(1.16, 1.22, 0.5);
    principalDesk.add(pBase, pTop, pTrimFront, pTrimBack, teaTray, potBody, potKnob, potSpout, cup1, cup2, nameplate);
    this.podiumGroup.add(principalDesk);
    this.deskThemes.principalOffice = principalDesk;

    // ----- Theme 4: School Gate Handheld Duty Clipboard (attached to deskSurfaceGroup, NO ground table!) -----
    const clipboardGroup = new THREE.Group();
    const boardMat = new THREE.MeshStandardMaterial({ color: 0x9a6434, roughness: 0.65 });
    const boardRimMat = new THREE.MeshStandardMaterial({ color: 0x6b3e18, roughness: 0.6 });
    const clipMetalMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.85, roughness: 0.2 });
    const cbBoard = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.06, 1.54), boardMat);
    cbBoard.position.set(0, -0.032, 0.04);
    cbBoard.castShadow = true;
    cbBoard.receiveShadow = true;
    const cbRim = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.04, 1.6), boardRimMat);
    cbRim.position.set(0, -0.04, 0.04);
    const cbPaper = new THREE.Mesh(
      new THREE.PlaneGeometry(2.04, 1.34),
      new THREE.MeshStandardMaterial({ map: this._createClipboardPaperTexture(), roughness: 0.85 })
    );
    cbPaper.rotation.set(-Math.PI / 2, 0, Math.PI);
    cbPaper.position.set(0, 0.002, 0.04);
    cbPaper.receiveShadow = true;
    // Metallic top spring clip
    const clipBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.16), clipMetalMat);
    clipBase.position.set(0, 0.035, 0.69);
    const clipArch = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 16, Math.PI), clipMetalMat);
    clipArch.rotation.x = Math.PI / 2;
    clipArch.position.set(0, 0.055, 0.72);
    // Cute teacher hands + sleeves gripping both lower sides so it reads unmistakably as HANDHELD!
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd1b3, roughness: 0.65 });
    const cuffMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.75 });
    for (const side of [-1, 1]) {
      const hand = new THREE.Group();
      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.12, 4, 8), skinMat);
      thumb.rotation.x = Math.PI / 2;
      thumb.rotation.z = side * 0.25;
      thumb.position.set(side * 1.04, 0.04, -0.34);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.28), skinMat);
      palm.position.set(side * 1.18, -0.03, -0.36);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.16, 10), cuffMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.set(side * 1.22, -0.06, -0.58);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.115, 0.36, 10), jacketMat);
      sleeve.rotation.x = Math.PI / 2;
      sleeve.position.set(side * 1.24, -0.08, -0.82);
      hand.add(thumb, palm, cuff, sleeve);
      clipboardGroup.add(hand);
    }
    // Red duty whistle clipped near top-right corner
    const whistle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 10), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 }));
    whistle.rotation.z = Math.PI / 2;
    whistle.position.set(-0.92, 0.05, 0.56);
    clipboardGroup.add(cbBoard, cbRim, cbPaper, clipBase, clipArch, whistle);
    this.deskSurfaceGroup.add(clipboardGroup);
    this.deskThemes.schoolGate = clipboardGroup;

    // Interactive 3D Stamp Discs (live inside deskSurfaceGroup so they tilt with the clipboard!)
    const discConfigs = [
      { action: 'accept', label: '答應', x: 0.42, bg: '#1f9d55', rim: '#115e32' },
      { action: 'refuse', label: '拒絕', x: -0.42, bg: '#d92b2b', rim: '#7a1212' }
    ];

    discConfigs.forEach((d) => {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.27, 0.29, 0.09, 20),
        [
          new THREE.MeshStandardMaterial({ color: d.rim, roughness: 0.5 }),
          new THREE.MeshStandardMaterial({ map: createStampDiscTexture(d.label, d.bg, d.rim), roughness: 0.4 }),
          new THREE.MeshStandardMaterial({ color: d.rim })
        ]
      );
      disc.position.set(d.x, 0.04, 0);
      disc.rotation.y = -Math.PI / 2;
      disc.castShadow = true;
      disc.userData.deskAction = d.action;
      disc.userData.baseY = 0.04;
      this.deskSurfaceGroup.add(disc);
      this.deskDiscs.push(disc);
    });

    // Scene-specific Desk Slammer Tools (Pointer / Red Grading Pen / Traffic Baton / Gold Fountain Pen)
    this.deskPointer = new THREE.Group();
    this.deskToolMeshes = {};

    // 1) Classroom: Wooden Pointer
    const tClassroom = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.032, 0.92, 8), new THREE.MeshStandardMaterial({ color: 0xd9a05b }));
    stick.rotation.z = Math.PI / 2;
    stick.position.x = 0.34;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), new THREE.MeshStandardMaterial({ color: 0xd92b2b }));
    tip.position.x = 0.8;
    tClassroom.add(stick, tip);
    this.deskPointer.add(tClassroom);
    this.deskToolMeshes.classroom = tClassroom;

    // 2) Teachers' Office: Red Grading Pen
    const tOffice = new THREE.Group();
    const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.72, 10), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 }));
    penBody.rotation.z = Math.PI / 2;
    penBody.position.x = 0.34;
    const penCone = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    penCone.rotation.z = -Math.PI / 2;
    penCone.position.x = 0.76;
    const penClip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.014, 0.02), clipMetalMat);
    penClip.position.set(0.18, 0.038, 0);
    tOffice.add(penBody, penCone, penClip);
    this.deskPointer.add(tOffice);
    this.deskToolMeshes.teachersOffice = tOffice;

    // 3) School Gate: Glowing Traffic Baton
    const tGate = new THREE.Group();
    const bHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.26, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    bHandle.rotation.z = Math.PI / 2;
    bHandle.position.x = 0.06;
    const bTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.034, 0.62, 10),
      new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff2a1f, emissiveIntensity: 0.75, roughness: 0.2 })
    );
    bTube.rotation.z = Math.PI / 2;
    bTube.position.x = 0.5;
    tGate.add(bHandle, bTube);
    this.deskPointer.add(tGate);
    this.deskToolMeshes.schoolGate = tGate;

    // 4) Principal's Office: Gold Executive Fountain Pen
    const tPrincipal = new THREE.Group();
    const gBody = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.74, 10), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.2, metalness: 0.4 }));
    gBody.rotation.z = Math.PI / 2;
    gBody.position.x = 0.34;
    const gRing = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.08, 10), goldTrimMat);
    gRing.rotation.z = Math.PI / 2;
    gRing.position.x = 0.42;
    const gNib = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.14, 8), goldTrimMat);
    gNib.rotation.z = -Math.PI / 2;
    gNib.position.x = 0.77;
    tPrincipal.add(gBody, gRing, gNib);
    this.deskPointer.add(tPrincipal);
    this.deskToolMeshes.principalOffice = tPrincipal;

    this.deskPointer.position.set(-1.22, 0.16, -0.28);
    this.deskPointer.rotation.z = 0.22;
    this.deskPointer.rotation.y = -0.35;
    this.deskSurfaceGroup.add(this.deskPointer);

    this.paperStackGroup = new THREE.Group();
    this.deskSurfaceGroup.add(this.paperStackGroup);
    parentGroup.add(this.podiumGroup);
  }

  // =========================================================================
  // 2) TEACHERS' OFFICE ARENA (vs 同事教師聯盟)
  // =========================================================================
  _buildTeachersOfficeArena() {
    const g = new THREE.Group();
    this.arenaGroups.teachersOffice = g;
    this.scene.add(g);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 32),
      new THREE.MeshStandardMaterial({ map: makeTileTexture('#e2e8f0', '#cbd5e1', 'rgba(100,116,139,0.22)'), roughness: 0.55 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    g.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.78 });
    const front = new THREE.Mesh(new THREE.BoxGeometry(36, 7.6, 0.4), wallMat);
    front.position.set(0, 3.8, -15.6);
    const back = new THREE.Mesh(new THREE.BoxGeometry(36, 7.6, 0.4), wallMat);
    back.position.set(0, 3.8, 15.6);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 32), wallMat);
    left.position.set(-17.8, 3.8, 0);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 32), wallMat);
    right.position.set(17.8, 3.8, 0);
    g.add(front, back, left, right);

    // Big Office Whiteboard
    const wbFrame = new THREE.Mesh(new THREE.BoxGeometry(12.5, 3.5, 0.16), new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5 }));
    wbFrame.position.set(0, 3.5, -15.32);
    const wbFace = new THREE.Mesh(
      new THREE.PlaneGeometry(12.0, 3.15),
      new THREE.MeshStandardMaterial({
        map: createSignTexture({
          bg: '#f8fafc',
          border: '#94a3b8',
          title: '教 師 辦 公 室',
          subtitle: '本週代課登記表 ｜ 冷凍大蒜麵包團購還差 18 盒',
          titleColor: '#0f172a',
          subColor: '#0f766e',
          leftLines: ['影印機狀態：卡紙中', '茶水間：免費咖啡已空'],
          rightLines: ['校門當值：永遠是你', '※ 請勿將考卷堆到同事桌上 ※']
        }),
        roughness: 0.35
      })
    );
    wbFace.position.set(0, 3.5, -15.2);
    g.add(wbFrame, wbFace);

    // Water dispenser & big copy machine along wall
    const copier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 1.4), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    copier.position.set(-14.5, 0.9, -12.5);
    const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.0, 0.9), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    cooler.position.set(14.8, 1.0, -12.5);
    const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.75, 12), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 }));
    jug.position.set(14.8, 2.38, -12.5);
    g.add(copier, cooler, jug);

    // Office cubicles (desks with partitions, monitors & swivel chairs!)
    const deskMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.6 });
    const partMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.75 });
    const monMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35 });
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x334155 });

    const xs = [-11.5, -6.4, 6.4, 11.5];
    const zs = [-5.0, 1.2, 7.4];
    for (const z of zs) {
      for (const x of xs) {
        const cubicle = new THREE.Group();
        const top = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.1), deskMat);
        top.position.y = 0.78;
        const divider = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 0.08), partMat);
        divider.position.set(0, 1.12, -0.52);
        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75, 1.0), chairMat);
        legL.position.set(-0.95, 0.375, 0);
        const legR = legL.clone();
        legR.position.x = 0.95;
        const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.44, 0.06), monMat);
        monitor.position.set(-0.3, 1.1, -0.25);
        const scr = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.37, 0.02), screenMat);
        scr.position.set(-0.3, 1.1, -0.21);
        const papers = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.55), new THREE.MeshStandardMaterial({ color: 0xfef9e7 }));
        papers.position.set(0.55, 1.0, 0.05);
        cubicle.add(top, divider, legL, legR, monitor, scr, papers);
        this._registerProp('teachersOffice', cubicle, x, z, 1.0);

        const swChair = new THREE.Group();
        const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.09, 12), chairMat);
        seat.position.y = 0.48;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8), monMat);
        stem.position.y = 0.24;
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.52, 0.09), chairMat);
        back.position.set(0, 0.78, 0.26);
        swChair.add(seat, stem, back);
        this._registerProp('teachersOffice', swChair, x, z + 0.95, 0.48);
      }
    }
  }

  // =========================================================================
  // 3) SCHOOL GATE & ATHLETIC FIELD ARENA (vs 家長會大軍 — 校門接送操場)
  // =========================================================================
  _buildSchoolGateArena() {
    const g = new THREE.Group();
    this.arenaGroups.schoolGate = g;
    this.scene.add(g);

    // Asphalt pickup zone + red athletic track + green lawn!
    const groundCanvas = document.createElement('canvas');
    groundCanvas.width = 1024;
    groundCanvas.height = 1024;
    const ctx = groundCanvas.getContext('2d');
    // Green sports lawn center
    ctx.fillStyle = '#3f8f47';
    ctx.fillRect(0, 0, 1024, 1024);
    // Red athletic running track band around perimeter
    ctx.strokeStyle = '#c84b31';
    ctx.lineWidth = 145;
    ctx.strokeRect(110, 220, 804, 680);
    // White lane lines on track
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 4;
    ctx.strokeRect(85, 195, 854, 730);
    ctx.strokeRect(135, 245, 754, 630);
    // Asphalt school gate pickup zone at top (-Z)
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, 1024, 165);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 10;
    ctx.setLineDash([28, 18]);
    ctx.beginPath();
    ctx.moveTo(40, 130);
    ctx.lineTo(984, 130);
    ctx.stroke();

    const groundTex = new THREE.CanvasTexture(groundCanvas);
    groundTex.colorSpace = THREE.SRGBColorSpace;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 36),
      new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.88 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    g.add(ground);

    // Grand Red-Brick School Gate Archway at -Z
    const brickMat = new THREE.MeshStandardMaterial({ color: 0xa44a3f, roughness: 0.8 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    const pL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 6.2, 2.2), brickMat);
    pL.position.set(-7.5, 3.1, -15.4);
    const pR = pL.clone();
    pR.position.x = 7.5;
    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(18.0, 1.8, 2.0), stoneMat);
    archBeam.position.set(0, 6.0, -15.4);
    const gateSign = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, 1.45),
      new THREE.MeshStandardMaterial({
        map: createSignTexture({
          bg: '#1e3a8a',
          border: '#fbbf24',
          title: '隨 心 所 欲 中 學',
          subtitle: '※ 放學家長接送區・請勿併排停車 ※',
          titleColor: '#fef08a',
          subColor: '#ffffff'
        })
      })
    );
    gateSign.position.set(0, 6.0, -14.35);
    g.add(pL, pR, archBeam, gateSign);

    // Low perimeter fences & trees
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.4 });
    const backFence = new THREE.Mesh(new THREE.BoxGeometry(36, 1.4, 0.25), fenceMat);
    backFence.position.set(0, 0.7, 15.6);
    const leftFence = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.4, 32), fenceMat);
    leftFence.position.set(-17.8, 0.7, 0);
    const rightFence = leftFence.clone();
    rightFence.position.x = 17.8;
    g.add(backFence, leftFence, rightFence);

    // Trees around field
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4226 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2f7d32 });
    for (const [tx, tz] of [[-16.2, -13], [16.2, -13], [-16.2, 0], [16.2, 0], [-16.2, 13], [16.2, 13]]) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 2.6, 8), trunkMat);
      trunk.position.set(tx, 1.3, tz);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.75, 10, 8), leafMat);
      crown.position.set(tx, 3.6, tz);
      g.add(trunk, crown);
    }

    // Basketball hoop at far +Z end of field
    const hoopPole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.6, 8), fenceMat);
    hoopPole.position.set(0, 2.3, 14.5);
    const backboard = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 0.12), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    backboard.position.set(0, 4.3, 13.9);
    const hoopRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 8, 16), new THREE.MeshStandardMaterial({ color: 0xea580c }));
    hoopRing.rotation.x = Math.PI / 2;
    hoopRing.position.set(0, 3.85, 13.45);
    g.add(hoopPole, backboard, hoopRing);

    // Destructible orange traffic cones & waiting benches!
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const benchWood = new THREE.MeshStandardMaterial({ color: 0xb45309 });

    for (const [cx, cz] of [[-10, -8], [-5, -8], [5, -8], [10, -8], [-11, 2], [11, 2], [-10, 9], [10, 9]]) {
      const cone = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.65), coneMat);
      base.position.y = 0.04;
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.9, 10), coneMat);
      body.position.y = 0.5;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.18, 10), stripeMat);
      band.position.y = 0.55;
      cone.add(base, body, band);
      this._registerProp('schoolGate', cone, cx, cz, 0.45);
    }

    for (const [bx, bz] of [[-12.5, -3], [12.5, -3], [-12.5, 6], [12.5, 6]]) {
      const bench = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.65), benchWood);
      seat.position.y = 0.52;
      const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 0.55), fenceMat);
      l1.position.set(-0.9, 0.26, 0);
      const l2 = l1.clone();
      l2.position.x = 0.9;
      bench.add(seat, l1, l2);
      this._registerProp('schoolGate', bench, bx, bz, 0.95);
    }
  }

  // =========================================================================
  // 4) LUXURY PRINCIPAL'S OFFICE ARENA (vs 王校長 — 紅木泡茶桌＋錦鯉池！)
  // =========================================================================
  _buildPrincipalOfficeArena() {
    const g = new THREE.Group();
    this.arenaGroups.principalOffice = g;
    this.scene.add(g);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 32),
      new THREE.MeshStandardMaterial({ map: makeTileTexture('#5c301c', '#4e2716', 'rgba(20,8,2,0.3)'), roughness: 0.42 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    g.add(floor);

    // Royal crimson carpet down center
    const carpet = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 26),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.9 })
    );
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.y = 0.02;
    carpet.receiveShadow = true;
    g.add(carpet);

    // Mahogany walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x3f2114, roughness: 0.65 });
    const front = new THREE.Mesh(new THREE.BoxGeometry(36, 8.0, 0.4), wallMat);
    front.position.set(0, 4.0, -15.6);
    const back = new THREE.Mesh(new THREE.BoxGeometry(36, 8.0, 0.4), wallMat);
    back.position.set(0, 4.0, 15.6);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8.0, 32), wallMat);
    left.position.set(-17.8, 4.0, 0);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8.0, 32), wallMat);
    right.position.set(17.8, 4.0, 0);
    g.add(front, back, left, right);

    // Giant gilded "AI Metaverse School" plaque!
    const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(13.0, 3.6, 0.2), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.7, roughness: 0.25 }));
    plaqueFrame.position.set(0, 4.1, -15.3);
    const plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(12.4, 3.2),
      new THREE.MeshStandardMaterial({
        map: createSignTexture({
          bg: '#450a0a',
          border: '#fbbf24',
          title: '校 長 室 ・ 共 體 時 艱',
          subtitle: 'AI 雙語元宇宙標竿特色名校 總舵',
          titleColor: '#fde047',
          subColor: '#fef3c7',
          leftLines: ['預算分配：泡茶桌 60%', '錦鯉生態池 40%'],
          rightLines: ['教學設備：用愛發電', '朝會致詞：預計三小時']
        })
      })
    );
    plaqueFace.position.set(0, 4.1, -15.16);
    g.add(plaqueFrame, plaqueFace);

    // Luxury Indoor Koi Pond (錦鯉池!) on left side of room with swimming orange koi fish!
    const pondRim = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.35, 10, 28), new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.8 }));
    pondRim.rotation.x = Math.PI / 2;
    pondRim.position.set(-11.2, 0.22, -6.5);
    const pondWater = new THREE.Mesh(
      new THREE.CircleGeometry(3.3, 28),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.3 })
    );
    pondWater.rotation.x = -Math.PI / 2;
    pondWater.position.set(-11.2, 0.18, -6.5);
    g.add(pondRim, pondWater);

    for (let i = 0; i < 4; i++) {
      const fish = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.65, 6),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xff6b00 : 0xfef08a, emissive: 0x993300, emissiveIntensity: 0.25 })
      );
      fish.rotation.x = Math.PI / 2;
      g.add(fish);
      this.koiFish.push({ mesh: fish, centerX: -11.2, centerZ: -6.5, radius: 1.4 + i * 0.38, speed: 0.7 + i * 0.2, offset: i * 1.6 });
    }

    // Destructible red-wood tea tables, leather armchairs & golden trophy stands!
    const mahoMat = new THREE.MeshStandardMaterial({ color: 0x5c2314, roughness: 0.35 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.75, roughness: 0.2 });

    for (const [tx, tz] of [[10.5, -5.5], [10.5, 4.5], [-10.5, 5.5]]) {
      const teaTable = new THREE.Group();
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18, 1.3), mahoMat);
      top.position.y = 0.65;
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.56, 0.9), mahoMat);
      base.position.y = 0.28;
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: 0x92400e }));
      pot.position.set(0, 0.88, 0);
      teaTable.add(top, base, pot);
      this._registerProp('principalOffice', teaTable, tx, tz, 1.05);

      const sofa = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.95), leatherMat);
      seat.position.y = 0.32;
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.68, 0.24), leatherMat);
      back.position.set(0, 0.78, 0.38);
      sofa.add(seat, back);
      this._registerProp('principalOffice', sofa, tx, tz + 1.45, 0.78);
    }

    for (const [px, pz] of [[-6.5, -11.5], [6.5, -11.5], [-13.5, 11.0], [13.5, 11.0]]) {
      const stand = new THREE.Group();
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 1.15, 10), mahoMat);
      ped.position.y = 0.575;
      const trophy = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.45, 10), goldMat);
      trophy.position.y = 1.38;
      stand.add(ped, trophy);
      this._registerProp('principalOffice', stand, px, pz, 0.55);
    }
  }

  // =========================================================================
  // 5) EDUCATION BUREAU CHIEF'S OFFICE ARENA (vs 教育局吳局長)
  // =========================================================================
  _buildBureauOfficeArena() {
    const g = new THREE.Group();
    this.arenaGroups.bureauOffice = g;
    this.scene.add(g);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 32),
      new THREE.MeshStandardMaterial({ map: makeTileTexture('#1e293b', '#0f172a', 'rgba(251,191,36,0.22)'), roughness: 0.28, metalness: 0.2 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    g.add(floor);

    // Massive glowing golden Bureau Crest ring embedded in floor center!
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 4.65, 36),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.03;
    g.add(floorRing);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.25 });
    const front = new THREE.Mesh(new THREE.BoxGeometry(36, 9.0, 0.4), wallMat);
    front.position.set(0, 4.5, -15.6);
    const back = new THREE.Mesh(new THREE.BoxGeometry(36, 9.0, 0.4), wallMat);
    back.position.set(0, 4.5, 15.6);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9.0, 32), wallMat);
    left.position.set(-17.8, 4.5, 0);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9.0, 32), wallMat);
    right.position.set(17.8, 4.5, 0);
    g.add(front, back, left, right);

    // Towering marble-gold pillars along sides
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.3 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 });
    for (const px of [-15.2, 15.2]) {
      for (const pz of [-10, -2, 6, 12]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 8.6, 12), pillarMat);
        col.position.set(px, 4.3, pz);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 1.5), goldMat);
        cap.position.set(px, 0.18, pz);
        g.add(col, cap);
      }
    }

    // Grand Bureau HQ emblem wall banner
    const crestFrame = new THREE.Mesh(new THREE.BoxGeometry(13.6, 3.9, 0.22), goldMat);
    crestFrame.position.set(0, 4.4, -15.3);
    const crestFace = new THREE.Mesh(
      new THREE.PlaneGeometry(13.0, 3.5),
      new THREE.MeshStandardMaterial({
        map: createSignTexture({
          bg: '#090d16',
          border: '#ef4444',
          title: '教 育 局 局 長 室',
          subtitle: '全國最高教育評鑑總部 ・ 特派視導指揮中心',
          titleColor: '#fbbf24',
          subColor: '#fca5a5',
          leftLines: ['評鑑指標：9,999 項', '補件期限：昨日下班前'],
          rightLines: ['最高權限：考績丙等官印', '※ 禁止任何形式準時下班 ※']
        })
      })
    );
    crestFace.position.set(0, 4.4, -15.16);
    g.add(crestFrame, crestFace);

    // Destructible towering steel filing cabinets & velvet stanchion posts!
    const cabMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.4 });
    const drawerMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.4 });
    for (const [fx, fz] of [[-11.5, -8], [11.5, -8], [-11.5, 1], [11.5, 1], [-11.5, 9], [11.5, 9]]) {
      const cab = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.9), cabMat);
      body.position.y = 1.0;
      cab.add(body);
      for (let d = 0; d < 3; d++) {
        const dr = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.48, 0.08), drawerMat);
        dr.position.set(0, 0.42 + d * 0.58, 0.46);
        cab.add(dr);
      }
      this._registerProp('bureauOffice', cab, fx, fz, 0.8);
    }

    for (const [sx, sz] of [[-5.8, -6], [5.8, -6], [-5.8, 5], [5.8, 5]]) {
      const post = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.1, 12), goldMat);
      base.position.y = 0.05;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 8), goldMat);
      pole.position.y = 0.62;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), goldMat);
      orb.position.y = 1.24;
      post.add(base, pole, orb);
      this._registerProp('bureauOffice', post, sx, sz, 0.45);
    }
  }

  // ===== Desk Paperwork & Stamp Helpers =====
  addPaperworkStack() {
    const idx = this.paperStacks.length;
    const stack = new THREE.Group();
    const side = idx % 2 === 0 ? 1.0 : -1.0;
    const zOff = 0.22 + ((idx % 3) - 1) * 0.08;
    const baseY = 0.01 + Math.floor(idx / 2) * 0.27;

    const folderColors = [0xfef9e7, 0xffd166, 0xfff1e6, 0x90dbf4, 0xffadad];
    const layers = 4;
    for (let i = 0; i < layers; i++) {
      const col = i === layers - 1
        ? folderColors[(idx + 1) % folderColors.length]
        : (i % 2 === 0 ? 0xfdf8ec : 0xffe4d6);
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.062, 0.52),
        new THREE.MeshStandardMaterial({ color: col })
      );
      sheet.position.y = i * 0.065;
      sheet.rotation.y = (Math.random() - 0.5) * 0.22;
      sheet.castShadow = true;
      stack.add(sheet);
    }
    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.14), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    tag.position.set(0, layers * 0.062, -0.26);
    stack.add(tag);

    stack.position.set(side, baseY + 1.5, zOff);
    stack.userData.targetY = baseY;
    this.paperStackGroup.add(stack);
    this.paperStacks.push(stack);
  }

  clearPaperworkStacks() {
    while (this.paperStackGroup.children.length > 0) {
      this.paperStackGroup.remove(this.paperStackGroup.children[0]);
    }
    this.paperStacks = [];
  }

  animateDeskStamp(action) {
    const disc = this.deskDiscs.find((d) => d.userData.deskAction === action);
    if (!disc) return;
    disc.userData.pressTimer = 0.25;
    if (this.deskPointer) {
      this.deskPointer.userData.slamTargetX = disc.position.x - 0.72;
      this.deskPointer.userData.slamTimer = 0.28;
    }
  }

  resetFurniture() {
    for (const d of this.destructibles) {
      d.mesh.position.copy(d.homePos);
      d.mesh.rotation.set(0, 0, 0);
      d.vel.set(0, 0, 0);
      d.angVel.set(0, 0, 0);
      d.damaged = false;
    }
    this.resetBystanders();
  }

  resetBystanders() {
    this.bystanders.forEach((b) => {
      b.mesh.position.copy(b.homePos);
      b.mesh.rotation.set(0, Math.PI, 0);
      b.vel.set(0, 0, 0);
      b.panicking = false;
      b.panicTimer = 0;
    });
  }

  spawnParticles(pos, color = 0xffffff, count = 12, speed = 5.5) {
    const geo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    const m = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i++) {
      const p = new THREE.Mesh(geo, m);
      p.position.copy(pos);
      this.scene.add(p);
      this.particles.push({
        mesh: p,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * speed * 2,
          2 + Math.random() * speed,
          (Math.random() - 0.5) * speed * 2
        ),
        life: 0.45 + Math.random() * 0.35
      });
    }
  }

  kickFurniture(center, radius, force, onPropDamaged) {
    for (const d of this.destructibles) {
      const dx = d.mesh.position.x - center.x;
      const dz = d.mesh.position.z - center.z;
      const dist = Math.hypot(dx, dz);
      if (dist < radius + d.radius) {
        const dirX = dist > 0.01 ? dx / dist : (Math.random() - 0.5);
        const dirZ = dist > 0.01 ? dz / dist : (Math.random() - 0.5);
        d.vel.set(dirX * force, 3.2 + Math.random() * 2.5, dirZ * force);
        d.angVel.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
        if (!d.damaged) {
          d.damaged = true;
          if (onPropDamaged) onPropDamaged();
        }
      }
    }
  }

  updateEnvironment(dt, time) {
    for (const st of this.paperStacks) {
      if (st.position.y > st.userData.targetY) {
        st.position.y = Math.max(st.userData.targetY, st.position.y - dt * 9.5);
      }
    }

    // Swim Koi Fish in Principal's Office!
    if (this.currentArena === 'principalOffice') {
      for (const k of this.koiFish) {
        const a = time * k.speed + k.offset;
        k.mesh.position.set(k.centerX + Math.cos(a) * k.radius, 0.24, k.centerZ + Math.sin(a) * k.radius);
        k.mesh.rotation.y = -a;
      }
    }

    for (const disc of this.deskDiscs) {
      const hoverLift = disc.userData.hovered ? 0.045 : 0;
      if (disc.userData.pressTimer > 0) {
        disc.userData.pressTimer = Math.max(0, disc.userData.pressTimer - dt);
        disc.position.y = disc.userData.baseY - Math.sin((disc.userData.pressTimer / 0.25) * Math.PI) * 0.055;
      } else {
        disc.position.y = THREE.MathUtils.lerp(disc.position.y, disc.userData.baseY + hoverLift, 0.25);
      }
      const targetScale = disc.userData.hovered ? 1.12 : 1.0;
      disc.scale.x = THREE.MathUtils.lerp(disc.scale.x, targetScale, 0.22);
      disc.scale.z = THREE.MathUtils.lerp(disc.scale.z, targetScale, 0.22);
    }

    if (this.deskPointer && this.deskPointer.userData.slamTimer > 0) {
      this.deskPointer.userData.slamTimer = Math.max(0, this.deskPointer.userData.slamTimer - dt);
      const t = 1 - this.deskPointer.userData.slamTimer / 0.28;
      this.deskPointer.position.x = THREE.MathUtils.lerp(this.deskPointer.position.x, this.deskPointer.userData.slamTargetX ?? -1.22, 0.38);
      this.deskPointer.position.z = THREE.MathUtils.lerp(this.deskPointer.position.z, 0, 0.35);
      this.deskPointer.rotation.z = 0.22 - Math.sin(t * Math.PI) * 0.65;
      this.deskPointer.rotation.y = THREE.MathUtils.lerp(this.deskPointer.rotation.y, 0, 0.35);
    } else if (this.deskPointer) {
      this.deskPointer.position.x = THREE.MathUtils.lerp(this.deskPointer.position.x, -1.22, 0.12);
      this.deskPointer.position.z = THREE.MathUtils.lerp(this.deskPointer.position.z, -0.28, 0.12);
      this.deskPointer.rotation.z = 0.22 + Math.sin(time * 3.0) * 0.03;
      this.deskPointer.rotation.y = THREE.MathUtils.lerp(this.deskPointer.rotation.y, -0.35, 0.12);
    }

    for (const d of this.destructibles) {
      if (d.vel.lengthSq() > 0.002 || d.mesh.position.y > 0.01) {
        d.vel.y -= 18 * dt;
        d.mesh.position.addScaledVector(d.vel, dt);
        d.mesh.rotation.x += d.angVel.x * dt;
        d.mesh.rotation.y += d.angVel.y * dt;
        d.mesh.rotation.z += d.angVel.z * dt;

        if (d.mesh.position.y < 0) {
          d.mesh.position.y = 0;
          d.vel.y = -d.vel.y * 0.35;
          d.vel.x *= 0.72;
          d.vel.z *= 0.72;
          d.angVel.multiplyScalar(0.65);
          if (Math.abs(d.vel.y) < 0.6) d.vel.y = 0;
        }
        if (d.mesh.position.x < this.bounds.minX || d.mesh.position.x > this.bounds.maxX) {
          d.mesh.position.x = THREE.MathUtils.clamp(d.mesh.position.x, this.bounds.minX, this.bounds.maxX);
          d.vel.x *= -0.5;
        }
        if (d.mesh.position.z < this.bounds.minZ || d.mesh.position.z > this.bounds.maxZ) {
          d.mesh.position.z = THREE.MathUtils.clamp(d.mesh.position.z, this.bounds.minZ, this.bounds.maxZ);
          d.vel.z *= -0.5;
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vel.y -= 14 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += 8 * dt;
      p.mesh.rotation.y += 6 * dt;
      p.mesh.scale.setScalar(Math.max(0.01, p.life * 1.5));
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }
  }

  projectToScreen(worldPos) {
    const v = worldPos.clone().project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight,
      visible: v.z < 1
    };
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
