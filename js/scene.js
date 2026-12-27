import * as THREE from 'three';
import { createCharacterModel } from './models.js';

function createChalkboardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  // Deep chalkboard green with subtle chalk dust
  ctx.fillStyle = '#1b4732';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 450; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 20 + Math.random() * 60, 4);
  }

  // Chalk writings
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = 'bold 54px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('隨 心 所 欲 教 室', 512, 92);

  ctx.fillStyle = '#ffe57f';
  ctx.font = 'bold 34px "Noto Sans TC", sans-serif';
  ctx.fillText('今日重點：用愛（與物理）感化所有人', 512, 165);

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
  ctx.fillText('值日生：老師本人', 46, 250);
  ctx.fillText('聯絡簿：請勿給狗吃', 46, 298);
  ctx.fillText('下班時間：遙遙無期', 46, 344);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ff9e80';
  ctx.fillText('距離校務評鑑：還有 1 天！', 978, 255);
  ctx.fillStyle = '#b9f6ca';
  ctx.fillText('※ 講台禁區：拒絕即開打 ※', 978, 315);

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

    this.camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 130);

    // Spacious classroom/auditorium arena bounds (3x larger area for group brawls!)
    this.bounds = { minX: -16.4, maxX: 16.4, minZ: -13.6, maxZ: 14.2 };
    this.podiumZ = -10.8;

    this.destructibles = [];
    this.paperStacks = [];
    this.deskDiscs = [];
    this.bystanders = [];
    this.particles = [];
    this.ambientLight = null;
    this.sunLight = null;

    this._buildLights();
    this._buildRoom();
    this._buildTeacherPodium();
    this._buildStudentFurniture();
    this._buildBystanders();

    window.addEventListener('resize', () => this.onResize());
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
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

  setAtmosphere(mode) {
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

  _buildRoom() {
    // Wooden plank classroom floor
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
    this.scene.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.88 });
    const dadoMat = new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.8 });

    // Front wall (behind teacher podium, z = -15.6)
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(36, 7.6, 0.4), wallMat);
    frontWall.position.set(0, 3.8, -15.6);
    frontWall.receiveShadow = true;
    this.scene.add(frontWall);

    // Back wall (z = 15.6)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(36, 7.6, 0.4), wallMat);
    backWall.position.set(0, 3.8, 15.6);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    // Left wall (window side, x = -17.8)
    const leftLower = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.4, 32), dadoMat);
    leftLower.position.set(-17.8, 1.2, 0);
    const leftUpper = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.8, 32), wallMat);
    leftUpper.position.set(-17.8, 6.7, 0);
    this.scene.add(leftLower, leftUpper);

    // Window mullions
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x5c3c20, roughness: 0.7 });
    for (let z = -13.5; z <= 13.5; z += 4.5) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.6, 0.28), frameMat);
      pillar.position.set(-17.75, 4.1, z);
      this.scene.add(pillar);
    }

    // Right wall (corridor & doors, x = 17.8)
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.6, 32), wallMat);
    rightWall.position.set(17.8, 3.8, 0);
    rightWall.receiveShadow = true;
    this.scene.add(rightWall);

    // Classroom Doors (front & back on right wall)
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7 });
    for (const dz of [-9.5, 9.5]) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.4, 2.0), doorMat);
      door.position.set(17.55, 1.7, dz);
      this.scene.add(door);
    }

    // Wide Chalkboard on front wall
    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 3.6, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x6e421f, roughness: 0.65 })
    );
    boardFrame.position.set(0, 3.45, -15.32);
    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(11.7, 3.25),
      new THREE.MeshStandardMaterial({ map: createChalkboardTexture(), roughness: 0.85 })
    );
    boardFace.position.set(0, 3.45, -15.2);
    this.scene.add(boardFrame, boardFace);

    // Wall Clock above chalkboard
    const clockBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.12, 18),
      new THREE.MeshStandardMaterial({ color: 0xfefefe })
    );
    clockBody.rotation.x = Math.PI / 2;
    clockBody.position.set(0, 6.0, -15.3);
    const clockRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.06, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0x3b2614 })
    );
    clockRim.position.set(0, 6.0, -15.23);
    this.scene.add(clockBody, clockRim);

    // Raised wooden teacher platform
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(16.5, 0.24, 4.4),
      new THREE.MeshStandardMaterial({ color: 0x9c6b3b, roughness: 0.72 })
    );
    platform.position.set(0, 0.12, -12.6);
    platform.receiveShadow = true;
    this.scene.add(platform);

    // Bulletin board on back wall
    const cork = new THREE.Mesh(
      new THREE.BoxGeometry(11.0, 2.8, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xc28e53, roughness: 0.9 })
    );
    cork.position.set(0, 3.4, 15.35);
    this.scene.add(cork);
  }

  _buildTeacherPodium() {
    this.podiumGroup = new THREE.Group();
    this.podiumGroup.position.set(0, 0.24, this.podiumZ);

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

    // Tea mug on corner of desk
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.075, 0.18, 10),
      new THREE.MeshStandardMaterial({ color: 0xf4f4f4 })
    );
    mug.position.set(1.18, 1.26, -0.35);

    this.podiumGroup.add(base, top, mug);

    // 3 interactive 3D stamp discs on the teacher's podium (inspired by Judge As You Please!)
    const discConfigs = [
      { action: 'accept', label: '答應', x: -0.78, bg: '#1f9d55', rim: '#115e32' },
      { action: 'refuse', label: '拒絕', x: 0.0, bg: '#d92b2b', rim: '#7a1212' },
      { action: 'flip', label: '翻桌', x: 0.78, bg: '#e69500', rim: '#7a4b00' }
    ];

    discConfigs.forEach((d) => {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.32, 0.09, 20),
        [
          new THREE.MeshStandardMaterial({ color: d.rim, roughness: 0.5 }),
          new THREE.MeshStandardMaterial({ map: createStampDiscTexture(d.label, d.bg, d.rim), roughness: 0.4 }),
          new THREE.MeshStandardMaterial({ color: d.rim })
        ]
      );
      disc.position.set(d.x, 1.21, 0.12);
      disc.castShadow = true;
      disc.userData.deskAction = d.action;
      disc.userData.baseY = 1.21;
      this.podiumGroup.add(disc);
      this.deskDiscs.push(disc);
    });

    // 3D animated pointer sitting on podium during desk mode
    this.deskPointer = new THREE.Group();
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.036, 1.15, 8),
      new THREE.MeshStandardMaterial({ color: 0xd9a05b })
    );
    stick.rotation.z = Math.PI / 2;
    stick.position.x = -0.4;
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xd92b2b })
    );
    tip.position.x = -0.98;
    this.deskPointer.add(stick, tip);
    this.deskPointer.position.set(0.95, 1.62, 0.12);
    this.deskPointer.rotation.z = -0.25;
    this.podiumGroup.add(this.deskPointer);

    // Container for accumulating paperwork stacks when player clicks Accept
    this.paperStackGroup = new THREE.Group();
    this.podiumGroup.add(this.paperStackGroup);

    this.scene.add(this.podiumGroup);
  }

  addPaperworkStack() {
    const idx = this.paperStacks.length;
    const stack = new THREE.Group();
    const side = idx % 2 === 0 ? -1.16 : 1.12;
    const zOff = (idx % 3 - 1) * 0.22;
    const baseY = 1.18 + Math.floor(idx / 2) * 0.24;

    const layers = 4;
    for (let i = 0; i < layers; i++) {
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.055, 0.54),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xfdf8ec : 0xffe4d6 })
      );
      sheet.position.y = i * 0.058;
      sheet.rotation.y = (Math.random() - 0.5) * 0.24;
      sheet.castShadow = true;
      stack.add(sheet);
    }
    stack.position.set(side, baseY + 1.4, zOff);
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
      this.deskPointer.userData.slamTargetX = disc.position.x + 0.95;
      this.deskPointer.userData.slamTimer = 0.28;
    }
  }

  _buildStudentFurniture() {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0xc28d54, roughness: 0.65 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.45, roughness: 0.45 });

    // Create 4 rows x 6 columns of destructible desks & chairs with a wide center battle arena!
    const xs = [-13.0, -9.2, -5.6, 5.6, 9.2, 13.0];
    const zs = [-3.8, 0.4, 4.8, 9.2];

    for (const z of zs) {
      for (const x of xs) {
        // Desk (slightly scaled to match nimble characters & spacious room)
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
        desk.position.set(x, 0, z);
        desk.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        this.scene.add(desk);
        this.destructibles.push({
          mesh: desk,
          homePos: new THREE.Vector3(x, 0, z),
          vel: new THREE.Vector3(),
          angVel: new THREE.Vector3(),
          radius: 0.7,
          damaged: false
        });

        // Chair behind desk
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
        chair.position.set(x, 0, z + 0.7);
        chair.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        this.scene.add(chair);
        this.destructibles.push({
          mesh: chair,
          homePos: new THREE.Vector3(x, 0, z + 0.7),
          vel: new THREE.Vector3(),
          angVel: new THREE.Vector3(),
          radius: 0.44,
          damaged: false
        });
      }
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

  _buildBystanders() {
    const spots = [
      { x: -13.0, z: -3.1, type: 'studentMinion', label: '吃瓜學生A' },
      { x: 13.0, z: -3.1, type: 'studentMinion', label: '吃瓜學生B' },
      { x: -9.2, z: 5.5, type: 'studentMinion', label: '吃瓜學生C' },
      { x: 9.2, z: 5.5, type: 'colleague', label: '路過同事' },
      { x: -13.0, z: 9.9, type: 'studentMinion', label: '吃瓜學生D' },
      { x: 13.0, z: 9.9, type: 'studentMinion', label: '吃瓜學生E' }
    ];
    spots.forEach((s) => {
      const mesh = createCharacterModel(s.type);
      mesh.scale.setScalar(0.66);
      mesh.position.set(s.x, 0, s.z);
      mesh.rotation.y = Math.PI; // Facing podium
      this.scene.add(mesh);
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
        d.angVel.set(
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.5) * 9
        );
        if (!d.damaged) {
          d.damaged = true;
          if (onPropDamaged) onPropDamaged();
        }
      }
    }
  }

  updateEnvironment(dt, time) {
    // Animate paperwork stacks dropping onto desk
    for (const st of this.paperStacks) {
      if (st.position.y > st.userData.targetY) {
        st.position.y = Math.max(st.userData.targetY, st.position.y - dt * 9.5);
      }
    }

    // Animate desk discs & pointer slam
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
      this.deskPointer.position.x = THREE.MathUtils.lerp(
        this.deskPointer.position.x,
        this.deskPointer.userData.slamTargetX ?? 0.95,
        0.35
      );
      this.deskPointer.rotation.z = -0.25 + Math.sin(t * Math.PI) * 0.72;
    } else if (this.deskPointer) {
      this.deskPointer.position.x = THREE.MathUtils.lerp(this.deskPointer.position.x, 0.95, 0.1);
      this.deskPointer.rotation.z = -0.25 + Math.sin(time * 3.2) * 0.04;
    }

    // Update destructible furniture physics
    for (const d of this.destructibles) {
      if (d.vel.lengthSq() > 0.002 || d.mesh.position.y > 0.01) {
        d.vel.y -= 18 * dt;
        d.mesh.position.addScaledVector(d.vel, dt);
        d.mesh.rotation.x += d.angVel.x * dt;
        d.mesh.rotation.y += d.angVel.y * dt;
        d.mesh.rotation.z += d.angVel.z * dt;

        // Floor bounce
        if (d.mesh.position.y < 0) {
          d.mesh.position.y = 0;
          d.vel.y = -d.vel.y * 0.35;
          d.vel.x *= 0.72;
          d.vel.z *= 0.72;
          d.angVel.multiplyScalar(0.65);
          if (Math.abs(d.vel.y) < 0.6) d.vel.y = 0;
        }

        // Wall clamp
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

    // Update particles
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
