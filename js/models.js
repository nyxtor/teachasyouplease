import * as THREE from 'three';

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.65,
    metalness: opts.metalness ?? 0.08,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0
  });
}

// Create a crisp stylized low-poly weapon mesh for the Teacher
export function createWeaponMesh(level = 1) {
  const group = new THREE.Group();

  if (level === 1) {
    // 木頭教鞭 (Wooden Pointer)
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.35, 8), mat(0x5c361a));
    handle.position.y = 0.18;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.036, 1.35, 8), mat(0xd4a36a));
    shaft.position.y = 0.98;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), mat(0xd92b2b));
    tip.position.y = 1.66;
    group.add(handle, shaft, tip);
  } else if (level === 2) {
    // 巨型愛的小手 (Giant Red Slap Hand)
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.35, 8), mat(0xf6f6f6));
    rod.position.y = 0.68;
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.1), mat(0xef233c, { roughness: 0.35 }));
    palm.position.y = 1.5;
    group.add(rod, palm);
    // Fingers
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.28, 0.09), mat(0xef233c, { roughness: 0.35 }));
      f.position.set(-0.15 + i * 0.1, 1.82 + (i === 1 || i === 2 ? 0.04 : 0), 0);
      group.add(f);
    }
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.09), mat(0xef233c, { roughness: 0.35 }));
    thumb.position.set(0.3, 1.48, 0);
    thumb.rotation.z = 0.45;
    group.add(thumb);
  } else {
    // 黃金紅筆＆巨型三角板 (Ultimate Golden Set-Square + Red Grading Pen)
    const goldMat = mat(0xffca28, { metalness: 0.55, roughness: 0.25, emissive: 0xff9800, emissiveIntensity: 0.35 });
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.5, 10), mat(0xc62828, { emissive: 0x660000, emissiveIntensity: 0.3 }));
    grip.position.y = 0.25;

    // Giant triangle blade built from beams
    const beamA = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.75, 0.09), goldMat);
    beamA.position.set(-0.22, 1.25, 0);
    const beamB = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.11, 0.09), goldMat);
    beamB.position.set(0.26, 0.44, 0);
    const beamC = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.98, 0.09), goldMat);
    beamC.position.set(0.26, 1.25, 0);
    beamC.rotation.z = 0.52;

    // Glowing Red Pen core
    const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8), mat(0xff1744, { emissive: 0xd50000, emissiveIntensity: 0.4 }));
    penBody.position.set(0, 1.18, 0.08);
    const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.25, 8), goldMat);
    penTip.position.set(0, 2.05, 0.08);

    group.add(grip, beamA, beamB, beamC, penBody, penTip);
  }

  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
    }
  });
  return group;
}

function buildHumanoidBase(cfg) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skin = mat(cfg.skin ?? 0xffd7b5);
  const torsoMat = mat(cfg.shirt ?? 0x2d6a4f);
  const pantsMat = mat(cfg.pants ?? 0x2b303a);
  const hairMat = mat(cfg.hair ?? 0x231b16);

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.18, 0.65, 0);
  const legGeo = new THREE.BoxGeometry(0.22, 0.65, 0.24);
  const lLegMesh = new THREE.Mesh(legGeo, pantsMat);
  lLegMesh.position.y = -0.32;
  const shoeGeo = new THREE.BoxGeometry(0.24, 0.14, 0.34);
  const lShoe = new THREE.Mesh(shoeGeo, mat(0x222222));
  lShoe.position.set(0, -0.62, 0.05);
  leftLeg.add(lLegMesh, lShoe);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.18, 0.65, 0);
  const rLegMesh = new THREE.Mesh(legGeo, pantsMat);
  rLegMesh.position.y = -0.32;
  const rShoe = new THREE.Mesh(shoeGeo, mat(0x222222));
  rShoe.position.set(0, -0.62, 0.05);
  rightLeg.add(rLegMesh, rShoe);

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.82, 0.38), torsoMat);
  torso.position.y = 1.08;

  // Tie / Accent
  if (cfg.tie) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.05), mat(cfg.tie));
    tie.position.set(0, 1.12, 0.2);
    bodyPivot.add(tie);
  }

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.78, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.5), skin);
  headGroup.add(head);

  // Eyes
  const eyeGeo = new THREE.BoxGeometry(0.08, 0.08, 0.05);
  const eyeMat = mat(0x111111);
  const lEye = new THREE.Mesh(eyeGeo, eyeMat);
  lEye.position.set(-0.12, 0.04, 0.25);
  const rEye = new THREE.Mesh(eyeGeo, eyeMat);
  rEye.position.set(0.12, 0.04, 0.25);
  headGroup.add(lEye, rEye);

  // Angry eyebrows (toggleable)
  const browMat = mat(0x1c120e);
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, 0.05), browMat);
  browL.position.set(-0.13, 0.13, 0.26);
  browL.rotation.z = -0.35;
  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.045, 0.05), browMat);
  browR.position.set(0.13, 0.13, 0.26);
  browR.rotation.z = 0.35;
  const angryGroup = new THREE.Group();
  angryGroup.add(browL, browR);
  // Comic vein mark on forehead
  const vein1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.04), mat(0xff1e1e, { emissive: 0xff0000, emissiveIntensity: 0.4 }));
  vein1.position.set(0.15, 0.2, 0.26);
  vein1.rotation.z = 0.7;
  const vein2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.04), mat(0xff1e1e, { emissive: 0xff0000, emissiveIntensity: 0.4 }));
  vein2.position.set(0.15, 0.2, 0.26);
  vein2.rotation.z = -0.7;
  angryGroup.add(vein1, vein2);
  angryGroup.visible = false;
  headGroup.add(angryGroup);

  // Hair
  if (cfg.hairStyle === 'baldTop') {
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.42), hairMat);
    sideL.position.set(-0.27, 0.06, -0.02);
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.42), hairMat);
    sideR.position.set(0.27, 0.06, -0.02);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.22, 0.1), hairMat);
    back.position.set(0, 0.06, -0.25);
    // Shiny bald dome highlight
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mat(0xffe7cf, { roughness: 0.15 }));
    dome.position.set(0, 0.24, 0);
    dome.scale.set(1.2, 0.55, 1.1);
    headGroup.add(sideL, sideR, back, dome);
  } else if (cfg.hairStyle === 'bob') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.2, 0.56), hairMat);
    top.position.set(0, 0.23, -0.02);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.46), hairMat);
    sideL.position.set(-0.28, -0.02, -0.04);
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.46), hairMat);
    sideR.position.set(0.28, -0.02, -0.04);
    headGroup.add(top, sideL, sideR);
  } else {
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.54), hairMat);
    top.position.set(0, 0.24, -0.01);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.32, 0.12), hairMat);
    back.position.set(0, 0.08, -0.24);
    headGroup.add(top, back);
  }

  // Glasses
  if (cfg.glasses) {
    const frameMat = mat(cfg.glassesColor ?? 0x1a1a1a);
    const gL = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.05), frameMat);
    gL.position.set(-0.12, 0.04, 0.26);
    const gR = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.05), frameMat);
    gR.position.set(0.12, 0.04, 0.26);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.05), frameMat);
    bridge.position.set(0, 0.05, 0.26);
    headGroup.add(gL, gR, bridge);
  }

  // Arms
  const armGeo = new THREE.BoxGeometry(0.2, 0.66, 0.2);
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46, 1.42, 0);
  const lArmMesh = new THREE.Mesh(armGeo, torsoMat);
  lArmMesh.position.y = -0.28;
  const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), skin);
  lHand.position.y = -0.64;
  leftArm.add(lArmMesh, lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.46, 1.42, 0);
  const rArmMesh = new THREE.Mesh(armGeo, torsoMat);
  rArmMesh.position.y = -0.28;
  const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), skin);
  rHand.position.y = -0.64;
  rightArm.add(rArmMesh, rHand);

  const weaponMount = new THREE.Group();
  weaponMount.position.set(0, -0.64, 0.12);
  weaponMount.rotation.x = Math.PI * 0.42;
  rightArm.add(weaponMount);

  bodyPivot.add(leftLeg, rightLeg, torso, headGroup, leftArm, rightArm);

  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  root.userData.parts = {
    bodyPivot,
    headGroup,
    angryGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    weaponMount,
    torso
  };
  return root;
}

export function createTeacherModel(weaponLevel = 1) {
  const teacher = buildHumanoidBase({
    shirt: 0x1e4d3a,
    pants: 0x262930,
    hair: 0x201812,
    tie: 0xd93829,
    glasses: true
  });
  // Teacher lanyard badge
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.04), mat(0xfbf5e6));
  badge.position.set(0.15, 1.15, 0.21);
  teacher.userData.parts.bodyPivot.add(badge);

  // Overdrive flame ring (hidden unless snapped)
  const aura = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.08, 8, 20),
    new THREE.MeshBasicMaterial({ color: 0xff3b00, transparent: true, opacity: 0.78 })
  );
  aura.rotation.x = Math.PI / 2;
  aura.position.y = 0.15;
  aura.visible = false;
  teacher.add(aura);
  teacher.userData.aura = aura;

  const weapon = createWeaponMesh(weaponLevel);
  teacher.userData.parts.weaponMount.add(weapon);
  teacher.userData.weaponMesh = weapon;
  teacher.scale.setScalar(0.74);
  return teacher;
}

export function createCharacterModel(type) {
  if (type === 'bureauChief') {
    return createBureauChiefModel();
  }
  if (type === 'monolith') {
    return createFinalBossMonolith();
  }

  const presets = {
    student: { shirt: 0xf4f4f0, pants: 0x233b6e, hair: 0x2b1d12, tie: 0x2563eb },
    studentMinion: { shirt: 0xf4f4f0, pants: 0x2a457a, hair: 0x3b2a1a, tie: 0x3b82f6 },
    colleague: { shirt: 0x14b8a6, pants: 0x374151, hair: 0x452c1e, glasses: true, glassesColor: 0x111111 },
    parent: { shirt: 0xdb2777, pants: 0x312e45, hair: 0x5c2e1c, hairStyle: 'bob', glasses: true, glassesColor: 0x701a75 },
    director: { shirt: 0x5b21b6, pants: 0x1f2937, hair: 0x262626, tie: 0xfacc15, glasses: true },
    adminMinion: { shirt: 0x6366f1, pants: 0x1e293b, hair: 0x1f1f1f, tie: 0xe2e8f0 },
    principal: { shirt: 0x1e293b, pants: 0x111827, hair: 0x8b8b8b, hairStyle: 'baldTop', tie: 0xf59e0b, glasses: true, glassesColor: 0xd97706 }
  };

  const cfg = presets[type] || presets.student;
  const char = buildHumanoidBase(cfg);
  const { headGroup, leftArm, rightArm, bodyPivot } = char.userData.parts;

  // Signature accessories per role
  if (type === 'student' || type === 'studentMinion') {
    // Backwards cap
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.56), mat(type === 'student' ? 0xe63946 : 0x2563eb));
    cap.position.set(0, 0.28, 0);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.26), mat(type === 'student' ? 0xc1121f : 0x1d4ed8));
    brim.position.set(0, 0.24, -0.34);
    headGroup.add(cap, brim);
    // Backpack
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.28), mat(0x1d3557));
    pack.position.set(0, 1.12, -0.32);
    bodyPivot.add(pack);
  } else if (type === 'colleague') {
    // Coffee cup in left hand + travel tag
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.24, 8), mat(0xffffff));
    cup.position.set(0, -0.64, 0.15);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.082, 0.1, 8), mat(0x9c6644));
    sleeve.position.set(0, -0.64, 0.15);
    leftArm.add(cup, sleeve);
    // Paperwork stack in right hand
    const papers = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.42), mat(0xfef9ef));
    papers.position.set(0, -0.64, 0.22);
    rightArm.add(papers);
  } else if (type === 'parent') {
    // Oversized glowing smartphone in right hand
    const phone = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.48, 0.06),
      mat(0x111111)
    );
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.42, 0.02),
      mat(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.75 })
    );
    screen.position.z = 0.035;
    phone.add(screen);
    phone.position.set(0, -0.62, 0.22);
    rightArm.add(phone);

    // Designer handbag in left hand
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.22), mat(0xd97706, { metalness: 0.25 }));
    bag.position.set(0, -0.78, 0.1);
    leftArm.add(bag);
  } else if (type === 'director' || type === 'adminMinion') {
    // Megaphone in right hand
    const mega = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 10), mat(0xef4444));
    mega.rotation.x = Math.PI / 2;
    mega.position.set(0, -0.62, 0.3);
    rightArm.add(mega);
    // Thick evaluation binder in left hand
    const binder = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.18), mat(0x1d4ed8));
    binder.position.set(0, -0.62, 0.18);
    leftArm.add(binder);
  } else if (type === 'principal') {
    // Mustache
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.05), mat(0x737373));
    stache.position.set(0, -0.1, 0.26);
    headGroup.add(stache);
    // Big Golden Trophy in right hand
    const goldMat = mat(0xfbbf24, { metalness: 0.65, roughness: 0.22, emissive: 0xb45309, emissiveIntensity: 0.2 });
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.42, 10), goldMat);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.26), mat(0x451a03));
    base.position.y = -0.26;
    const trophy = new THREE.Group();
    trophy.add(cup, base);
    trophy.position.set(0, -0.6, 0.28);
    trophy.rotation.x = Math.PI * 0.32;
    rightArm.add(trophy);
  }

  return char;
}

// Hidden Final Boss: Education Bureau Chief (教育局局長)
function createBureauChiefModel() {
  const chief = buildHumanoidBase({
    shirt: 0x0f172a, // Deep authoritative navy-black coat
    pants: 0x090d16,
    hair: 0x9ca3af,  // Distinguished silver-gray hair
    tie: 0xdc2626,   // Crimson tie
    glasses: true,
    glassesColor: 0x111111
  });

  const { bodyPivot, headGroup, rightArm, leftArm } = chief.userData.parts;
  const goldMat = mat(0xfbbf24, { metalness: 0.7, roughness: 0.22, emissive: 0xb45309, emissiveIntensity: 0.35 });
  const redSealMat = mat(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.65 });
  const sashMat = mat(0xdc2626, { metalness: 0.2, roughness: 0.4 });

  // Ceremonial golden shoulder epaulets & executive lapel sash
  const epL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.42), goldMat);
  epL.position.set(-0.42, 1.5, 0);
  const epR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.42), goldMat);
  epR.position.set(0.42, 1.5, 0);
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.92, 0.41), sashMat);
  sash.position.set(0, 1.1, 0);
  sash.rotation.z = 0.48;
  // Executive cape fluttering behind
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.15, 0.08), mat(0x1e293b, { roughness: 0.7 }));
  cape.position.set(0, 0.96, -0.25);
  cape.rotation.x = 0.15;
  bodyPivot.add(epL, epR, sash, cape);

  // Dark commanding sunglasses + stern mustache
  const shades = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.13, 0.08), mat(0x09090b, { metalness: 0.85, roughness: 0.12 }));
  shades.position.set(0, 0.05, 0.26);
  const stache = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.055, 0.05), mat(0x6b7280));
  stache.position.set(0, -0.1, 0.26);
  headGroup.add(shades, stache);

  // Right hand: Giant Official Seal Scepter (最高教育官印權杖)
  const scepter = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.25, 8), goldMat);
  pole.position.y = 0.45;
  const sealBlock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.42), redSealMat);
  sealBlock.position.y = 1.15;
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.26, 4), goldMat);
  crown.position.y = 1.46;
  scepter.add(pole, sealBlock, crown);
  scepter.position.set(0, -0.62, 0.25);
  scepter.rotation.x = Math.PI * 0.35;
  rightArm.add(scepter);

  // Left hand: Glowing Golden Evaluation Decree
  const decree = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.14), goldMat);
  decree.position.set(0, -0.62, 0.2);
  leftArm.add(decree);

  // Orbiting halo of red official seals & golden forms behind the Bureau Chief!
  const orbitRing = new THREE.Group();
  orbitRing.position.set(0, 1.45, -0.15);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const tablet = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.42, 0.06),
      i % 2 === 0 ? goldMat : redSealMat
    );
    tablet.position.set(Math.cos(angle) * 1.15, Math.sin(angle) * 0.55, Math.sin(angle) * 0.35);
    orbitRing.add(tablet);
  }
  bodyPivot.add(orbitRing);
  chief.userData.parts.orbitRing = orbitRing;

  chief.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return chief;
}

// Final Boss: Giant floating Evaluation Filing Monolith ("教育評鑑公文巨像")
function createFinalBossMonolith() {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const cabinetMat = mat(0x3b4252, { metalness: 0.35, roughness: 0.45 });
  const drawerMat = mat(0x64748b, { metalness: 0.3 });
  const paperMat = mat(0xfef9e7, { emissive: 0x443311, emissiveIntensity: 0.15 });
  const redGlow = mat(0xff1e1e, { emissive: 0xff0000, emissiveIntensity: 0.9 });

  // Main towering filing cabinet monolith
  const core = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.5, 1.15), cabinetMat);
  core.position.y = 1.95;
  bodyPivot.add(core);

  // Drawers with papers bursting out
  for (let i = 0; i < 3; i++) {
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.56, 0.14), drawerMat);
    drawer.position.set(0, 1.15 + i * 0.72, 0.58);
    const papers = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 0.35), paperMat);
    papers.position.set(0, 1.38 + i * 0.72, 0.66);
    bodyPivot.add(drawer, papers);
  }

  // Glowing angry eyes & stamp mouth
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.1), redGlow);
  eyeL.position.set(-0.36, 2.75, 0.6);
  eyeL.rotation.z = -0.22;
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.1), redGlow);
  eyeR.position.set(0.36, 2.75, 0.6);
  eyeR.rotation.z = 0.22;
  bodyPivot.add(eyeL, eyeR);

  // Orbiting halo of red evaluation stamps & forms
  const orbitRing = new THREE.Group();
  orbitRing.position.y = 2.0;
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const sheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.58, 0.06),
      i % 2 === 0 ? paperMat : mat(0xdc2626, { emissive: 0x991b1b, emissiveIntensity: 0.45 })
    );
    sheet.position.set(Math.cos(angle) * 1.55, Math.sin(angle * 2) * 0.25, Math.sin(angle) * 1.55);
    sheet.lookAt(0, 2.0, 0);
    orbitRing.add(sheet);
  }
  bodyPivot.add(orbitRing);

  // Giant floating arms made of bound report stacks
  const leftArm = new THREE.Group();
  leftArm.position.set(-1.35, 2.1, 0);
  const lStack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.6), mat(0x991b1b));
  leftArm.add(lStack);

  const rightArm = new THREE.Group();
  rightArm.position.set(1.35, 2.1, 0);
  const rStack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.6), mat(0x1d4ed8));
  rightArm.add(rStack);
  bodyPivot.add(leftArm, rightArm);

  root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  root.userData.parts = {
    bodyPivot,
    headGroup: core,
    angryGroup: new THREE.Group(),
    leftArm,
    rightArm,
    leftLeg: new THREE.Group(),
    rightLeg: new THREE.Group(),
    orbitRing,
    torso: core
  };
  return root;
}

// Create projectile meshes for both player and enemies
export function createProjectileMesh(kind) {
  const g = new THREE.Group();
  if (kind === 'chalk') {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 8), mat(0xffffff, { emissive: 0xeeeeee, emissiveIntensity: 0.25 }));
    m.rotation.z = Math.PI / 2;
    g.add(m);
  } else if (kind === 'eraser') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.2), mat(0xf59e0b));
    const felt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.22), mat(0x262626));
    felt.position.y = -0.1;
    g.add(base, felt);
  } else if (kind === 'triangle') {
    const gold = mat(0xffd54f, { metalness: 0.5, emissive: 0xffa000, emissiveIntensity: 0.45 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 6, 3), gold);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  } else if (kind === 'airplane') {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 4), mat(0xfefefe));
    cone.rotation.x = Math.PI / 2;
    g.add(cone);
  } else if (kind === 'exam') {
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.58), mat(0xfffbeb, { emissive: 0x332200, emissiveIntensity: 0.15 }));
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.24), mat(0xef4444));
    g.add(stack, mark);
  } else if (kind === 'screenshot') {
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.62, 0.08),
      mat(0x22c55e, { emissive: 0x16a34a, emissiveIntensity: 0.7 })
    );
    g.add(card);
  } else if (kind === 'trophy') {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.18, 0.58, 10),
      mat(0xfbbf24, { metalness: 0.7, roughness: 0.2, emissive: 0xd97706, emissiveIntensity: 0.45 })
    );
    g.add(cup);
  } else if (kind === 'redStamp') {
    const seal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.22, 12),
      mat(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.7 })
    );
    seal.rotation.x = Math.PI / 2;
    g.add(seal);
  }
  return g;
}
