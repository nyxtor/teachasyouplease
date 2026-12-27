import * as THREE from 'three';

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.58,
    metalness: opts.metalness ?? 0.08,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0
  });
}

// Cache painted expressive face textures for performance
const faceTexCache = new Map();

function getFaceTexture(skinHex, mood = 'normal', style = 'default') {
  const key = `${skinHex}_${mood}_${style}`;
  if (faceTexCache.has(key)) return faceTexCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Skin base
  ctx.fillStyle = `#${skinHex.toString(16).padStart(6, '0')}`;
  ctx.fillRect(0, 0, 256, 256);

  // Soft cheeks
  const cheekColor = mood === 'angry' ? 'rgba(255, 65, 65, 0.52)' : 'rgba(255, 130, 145, 0.4)';
  [74, 182].forEach((cx) => {
    const grad = ctx.createRadialGradient(cx, 152, 4, cx, 152, 26);
    grad.addColorStop(0, cheekColor);
    grad.addColorStop(1, 'rgba(255, 130, 145, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, 152, 26, 0, Math.PI * 2);
    ctx.fill();
  });

  // Expressive eyes
  [88, 168].forEach((ex) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, 122, 17, mood === 'angry' ? 14 : (style === 'fem' ? 20 : 18), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = style === 'stern' ? '#1f2937' : '#261b18';
    ctx.beginPath();
    ctx.ellipse(ex, 123, 11.5, mood === 'angry' ? 11 : 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 4, 116, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + 4, 128, 2.0, 0, Math.PI * 2);
    ctx.fill();

    // Eyelashes (fuller for female faces)
    ctx.strokeStyle = '#1b1411';
    ctx.lineWidth = style === 'fem' ? 6 : 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(ex, 122, 17, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  });

  // Cute subtle nose
  ctx.strokeStyle = 'rgba(130, 78, 52, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 145, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Eyebrows
  ctx.strokeStyle = '#2b1e17';
  ctx.lineWidth = style === 'stern' ? 8 : (style === 'fem' ? 4.8 : 6.2);
  ctx.lineCap = 'round';
  if (mood === 'angry') {
    ctx.beginPath();
    ctx.moveTo(64, 88);
    ctx.lineTo(106, 105);
    ctx.moveTo(192, 88);
    ctx.lineTo(150, 105);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(68, 95);
    ctx.quadraticCurveTo(88, 86, 106, 94);
    ctx.moveTo(150, 94);
    ctx.quadraticCurveTo(168, 86, 188, 95);
    ctx.stroke();
  }

  // Mouth + comic forehead anger vein (clean, no weird spheres!)
  if (mood === 'angry') {
    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#2b1414';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(128, 176, 22, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(111, 163, 34, 7);

    // Classic anime anger vein on forehead
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(176, 54);
    ctx.quadraticCurveTo(186, 66, 198, 62);
    ctx.moveTo(176, 78);
    ctx.quadraticCurveTo(186, 66, 198, 72);
    ctx.moveTo(166, 64);
    ctx.quadraticCurveTo(176, 66, 172, 78);
    ctx.stroke();
  } else if (style === 'smug') {
    ctx.strokeStyle = '#3b211a';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(110, 173);
    ctx.quadraticCurveTo(132, 182, 150, 167);
    ctx.stroke();
  } else {
    ctx.strokeStyle = style === 'fem' ? '#e11d48' : '#3b211a';
    ctx.lineWidth = style === 'fem' ? 5.5 : 4.5;
    ctx.beginPath();
    ctx.arc(128, 166, 15, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  faceTexCache.set(key, tex);
  return tex;
}

function createFolioCoverTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  // Rich commemorative crimson-gold Teachers' Day postal folio!
  ctx.fillStyle = '#8b0000';
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 12;
  ctx.strokeRect(14, 14, 228, 292);

  // Inner commemorative postage stamp with perforated white border
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(46, 46, 164, 130);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 5;
  ctx.strokeRect(56, 56, 144, 110);

  ctx.fillStyle = '#b91c1c';
  ctx.font = '900 32px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('教師節', 128, 108);
  ctx.fillStyle = '#92400e';
  ctx.font = '900 22px "Noto Sans TC", sans-serif';
  ctx.fillText('紀念郵品', 128, 146);

  ctx.fillStyle = '#fde047';
  ctx.font = '900 26px "Noto Sans TC", sans-serif';
  ctx.fillText('謹致 辛勤園丁', 128, 232);
  ctx.font = 'bold 18px "Noto Sans TC", sans-serif';
  ctx.fillText('（加薪？明年再說）', 128, 270);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 6 Bespoke Stylized 3D Weapons (Starter + 5 Hidden Satirical Campus Weapons!)
export function createWeaponMesh(weaponId = 'pointer') {
  const group = new THREE.Group();

  if (weaponId === 'pointer' || weaponId === 1) {
    // 木頭教鞭
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 0.36, 10), mat(0x5c361a, { roughness: 0.5 }));
    handle.position.y = 0.18;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 14), mat(0xfbbf24, { metalness: 0.6 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.36;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.036, 1.38, 10), mat(0xdca86e, { roughness: 0.4 }));
    shaft.position.y = 1.04;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), mat(0xe11d48, { roughness: 0.3 }));
    tip.position.y = 1.74;
    group.add(handle, ring, shaft, tip);
  } else if (weaponId === 'slapHand' || weaponId === 2) {
    // 1) 巨型愛的小手
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.35, 10), mat(0xef233c));
    grip.position.y = 0.18;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 1.15, 10), mat(0xf8fafc, { roughness: 0.35 }));
    rod.position.y = 0.9;
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 10), mat(0xf43f5e, { roughness: 0.28 }));
    palm.scale.set(1.0, 0.95, 0.32);
    palm.position.y = 1.56;
    group.add(grip, rod, palm);
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 6, 8), mat(0xf43f5e, { roughness: 0.28 }));
      f.position.set(-0.15 + i * 0.1, 1.85 + (i === 1 || i === 2 ? 0.04 : 0), 0);
      group.add(f);
    }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.14, 6, 8), mat(0xf43f5e, { roughness: 0.28 }));
    thumb.position.set(0.26, 1.54, 0);
    thumb.rotation.z = -0.85;
    group.add(thumb);
  } else if (weaponId === 'triangle' || weaponId === 3) {
    // 2) 巨型三角板
    const woodYellow = mat(0xf59e0b, { roughness: 0.32, metalness: 0.18, emissive: 0x92400e, emissiveIntensity: 0.18 });
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.45, 10), mat(0x78350f));
    grip.position.y = 0.22;
    const beamA = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.75, 0.08), woodYellow);
    beamA.position.set(-0.24, 1.24, 0);
    const beamB = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 0.08), woodYellow);
    beamB.position.set(0.26, 0.42, 0);
    const beamC = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.02, 0.08), woodYellow);
    beamC.position.set(0.26, 1.24, 0);
    beamC.rotation.z = 0.52;
    // Ruler tick markings
    for (let i = 0; i < 6; i++) {
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.095), mat(0x1f2937));
      tick.position.set(-0.21, 0.62 + i * 0.24, 0);
      group.add(tick);
    }
    group.add(grip, beamA, beamB, beamC);
  } else if (weaponId === 'trafficBatons') {
    // 3) 發光交通指揮棒 (Used in BOTH hands for dual-wielding!)
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.42, 10), mat(0x18181b, { roughness: 0.45 }));
    handle.position.y = 0.2;
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.06, 10), mat(0xe2e8f0, { metalness: 0.5 }));
    guard.position.y = 0.42;
    const glowTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.052, 1.28, 12),
      mat(0xff1e2d, { roughness: 0.2, emissive: 0xff0019, emissiveIntensity: 0.85 })
    );
    glowTube.position.y = 1.08;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 8), mat(0xffffff, { emissive: 0xffaaaa, emissiveIntensity: 0.5 }));
    cap.position.y = 1.72;
    group.add(handle, guard, glowTube, cap);
  } else if (weaponId === 'crystalAward') {
    // 4) 「十年奉獻」超重透明水晶獎座
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.28), mat(0x1e293b, { metalness: 0.35, roughness: 0.3 }));
    base.position.y = 0.24;
    const goldPlate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.04), mat(0xfbbf24, { metalness: 0.85, roughness: 0.2 }));
    goldPlate.position.set(0, 0.24, 0.145);
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.4,
      roughness: 0.08,
      metalness: 0.25,
      transparent: true,
      opacity: 0.86
    });
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 1.25, 6), crystalMat);
    pillar.position.y = 1.0;
    const gemTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), crystalMat);
    gemTop.position.y = 1.8;
    group.add(base, goldPlate, pillar, gemTop);
  } else if (weaponId === 'stampFolio') {
    // 5) 傳說級「教師節紀念郵品冊」!
    const goldMat = mat(0xfbbf24, { metalness: 0.72, roughness: 0.2, emissive: 0xb45309, emissiveIntensity: 0.3 });
    const coverTex = createFolioCoverTexture();
    const coverMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.32 });
    const pageMat = mat(0xfef9e7);
    const spineMat = mat(0x7f1d1d);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.42, 10), goldMat);
    handle.position.y = 0.2;
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.38, 0.22),
      [pageMat, spineMat, pageMat, pageMat, coverMat, coverMat]
    );
    book.position.y = 1.08;
    // Golden ribbon bookmark & glowing aura rim
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.43, 0.06), goldMat);
    trim.position.y = 1.08;
    group.add(handle, trim, book);
  }

  group.traverse((obj) => {
    if (obj.isMesh) obj.castShadow = true;
  });
  return group;
}

// Sculpted Stylized Low-Poly Humanoid Builder with explicit Male / Female silhouettes
function buildHumanoidBase(cfg) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const isFemale = cfg.gender === 'female';
  const skinHex = cfg.skin ?? (isFemale ? 0xffe3cc : 0xffd7b5);
  const skin = mat(skinHex, { roughness: 0.62 });
  const jacketMat = mat(cfg.jacket ?? cfg.shirt ?? 0x2d6a4f, { roughness: 0.56 });
  const pantsMat = mat(cfg.pants ?? (isFemale ? skinHex : 0x2b303a), { roughness: 0.72 });
  const hairMat = mat(cfg.hair ?? 0x2b1e16, { roughness: 0.52 });
  const shoeMat = mat(cfg.shoe ?? 0x242426, { roughness: 0.45 });

  // ----- Legs -----
  const makeLeg = (xOff) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(xOff, 0.64, 0);
    const legMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFemale ? 0.092 : 0.108, 0.38, 6, 10),
      cfg.skirt ? skin : pantsMat
    );
    legMesh.position.y = -0.28;
    // Knee socks for female students
    if (cfg.socks) {
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.095, 0.26, 10), mat(cfg.socks));
      sock.position.y = -0.44;
      legGroup.add(sock);
    }
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.11 : 0.125, 10, 8), shoeMat);
    shoe.scale.set(0.95, 0.65, 1.42);
    shoe.position.set(0, -0.56, 0.06);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(isFemale ? 0.19 : 0.22, 0.045, 0.32), mat(0xf1f5f9));
    sole.position.set(0, -0.62, 0.06);
    legGroup.add(legMesh, shoe, sole);
    return legGroup;
  };
  const leftLeg = makeLeg(isFemale ? -0.14 : -0.17);
  const rightLeg = makeLeg(isFemale ? 0.14 : 0.17);

  // ----- Sculpted Torso (Broad shoulders for male; slimmer waist + optional skirt for female) -----
  const topR = isFemale ? 0.24 : 0.3;
  const botR = isFemale ? 0.28 : 0.33;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(topR, botR, 0.78, 12), jacketMat);
  torso.scale.set(isFemale ? 1.05 : 1.15, 1.0, 0.72);
  torso.position.y = 1.04;

  const innerShirt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.5, 10), mat(cfg.innerShirt ?? 0xf8fafc));
  innerShirt.position.set(0, 1.15, 0.13);
  innerShirt.scale.set(1.0, 1.0, 0.55);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.042, 8, 14), mat(0xf8fafc));
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.42, 0.02);

  bodyPivot.add(torso, innerShirt, collar);

  if (cfg.skirt) {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.43, 0.36, 14), mat(cfg.skirt));
    skirt.scale.set(1.04, 1.0, 0.82);
    skirt.position.y = 0.58;
    bodyPivot.add(skirt);
  } else {
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(botR + 0.008, botR + 0.008, 0.09, 12), mat(0x1f1916));
    belt.scale.set(isFemale ? 1.05 : 1.15, 1.0, 0.74);
    belt.position.y = 0.69;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.05), mat(0xfbbf24, { metalness: 0.6 }));
    buckle.position.set(0, 0.69, 0.25);
    bodyPivot.add(belt, buckle);
  }

  // Tie (male) or Bow Ribbon (female)
  if (cfg.bow) {
    const bowMat = mat(cfg.bow);
    const bCenter = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), bowMat);
    bCenter.position.set(0, 1.35, 0.22);
    const bL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.13, 4), bowMat);
    bL.rotation.z = -Math.PI / 2;
    bL.position.set(-0.07, 1.35, 0.22);
    const bR = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.13, 4), bowMat);
    bR.rotation.z = Math.PI / 2;
    bR.position.set(0.07, 1.35, 0.22);
    bodyPivot.add(bCenter, bL, bR);
  } else if (cfg.tie) {
    const tieKnot = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), mat(cfg.tie));
    tieKnot.position.set(0, 1.36, 0.23);
    const tieBlade = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.38, 4), mat(cfg.tie));
    tieBlade.rotation.x = Math.PI;
    tieBlade.scale.set(1.0, 1.0, 0.35);
    tieBlade.position.set(0, 1.14, 0.23);
    bodyPivot.add(tieKnot, tieBlade);
  }

  // ----- Expressive Sculpted Head -----
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.77, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.16, 10), skin);
  neck.position.y = -0.28;
  headGroup.add(neck);

  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), skin);
  headSphere.scale.set(1.02, 0.98, 0.96);
  headGroup.add(headSphere);

  const earGeo = new THREE.SphereGeometry(0.07, 8, 8);
  const earL = new THREE.Mesh(earGeo, skin);
  earL.position.set(-0.31, -0.02, -0.02);
  const earR = new THREE.Mesh(earGeo, skin);
  earR.position.set(0.31, -0.02, -0.02);
  headGroup.add(earL, earR);

  // Curved front face plate (swaps normal <-> angry cleanly, NO red spheres!)
  const faceStyle = cfg.faceStyle || (isFemale ? 'fem' : 'default');
  const normalFaceMat = new THREE.MeshStandardMaterial({
    map: getFaceTexture(skinHex, 'normal', faceStyle),
    roughness: 0.62
  });
  const angryFaceMat = new THREE.MeshStandardMaterial({
    map: getFaceTexture(skinHex, 'angry', faceStyle),
    roughness: 0.62
  });

  const facePatch = new THREE.Mesh(
    new THREE.SphereGeometry(0.326, 16, 14, -Math.PI * 0.34, Math.PI * 0.68, Math.PI * 0.24, Math.PI * 0.56),
    normalFaceMat
  );
  facePatch.rotation.y = Math.PI / 2;
  facePatch.scale.set(1.02, 0.98, 0.96);
  headGroup.add(facePatch);

  // Clean expression controller (NO awkward floating bun spheres!)
  const angryGroup = new THREE.Group();
  let isAngryVisible = false;
  Object.defineProperty(angryGroup, 'visible', {
    get() { return isAngryVisible; },
    set(val) {
      isAngryVisible = Boolean(val);
      facePatch.material = isAngryVisible ? angryFaceMat : normalFaceMat;
    }
  });
  headGroup.add(angryGroup);

  // ----- Sculpted Gender-Specific Hairstyles -----
  if (cfg.hairStyle === 'baldTop') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mat(0xffebd6, { roughness: 0.12, metalness: 0.08 }));
    dome.position.set(0, 0.14, 0);
    dome.scale.set(1.0, 0.72, 1.0);
    const tuftL = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 6, 8), hairMat);
    tuftL.position.set(-0.29, 0.04, -0.05);
    tuftL.rotation.x = Math.PI / 2;
    const tuftR = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.16, 6, 8), hairMat);
    tuftR.position.set(0.29, 0.04, -0.05);
    tuftR.rotation.x = Math.PI / 2;
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.31, 12, 10, 0, Math.PI * 2, Math.PI * 0.4, Math.PI * 0.4), hairMat);
    backHair.position.set(0, -0.02, -0.08);
    headGroup.add(dome, tuftL, tuftR, backHair);
  } else if (cfg.hairStyle === 'bob') {
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.355, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    crown.position.set(0, 0.04, -0.03);
    const sideL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 6, 8), hairMat);
    sideL.position.set(-0.28, -0.05, -0.04);
    const sideR = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 6, 8), hairMat);
    sideR.position.set(0.28, -0.05, -0.04);
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), hairMat);
    back.position.set(0, -0.02, -0.1);
    back.scale.set(1.02, 1.05, 0.75);
    const bang = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), hairMat);
    bang.position.set(0.08, 0.22, 0.19);
    bang.scale.set(1.3, 0.55, 0.65);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.05), mat(0xfbbf24, { metalness: 0.7 }));
    clip.position.set(-0.22, 0.16, 0.22);
    clip.rotation.z = 0.3;
    headGroup.add(crown, sideL, sideR, back, bang, clip);
  } else if (cfg.hairStyle === 'longGirl') {
    // Long flowing hair + cute side ribbon (Female students & female colleagues!)
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.355, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
    crown.position.set(0, 0.04, -0.03);
    const backFlow = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.42, 8, 10), hairMat);
    backFlow.position.set(0, -0.22, -0.18);
    backFlow.scale.set(1.22, 1.0, 0.65);
    const sideL = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 6, 8), hairMat);
    sideL.position.set(-0.29, -0.1, 0.03);
    const sideR = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 6, 8), hairMat);
    sideR.position.set(0.29, -0.1, 0.03);
    const bang = new THREE.Mesh(new THREE.SphereGeometry(0.23, 10, 8), hairMat);
    bang.position.set(0, 0.22, 0.19);
    bang.scale.set(1.35, 0.5, 0.62);
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.06), mat(cfg.ribbonColor ?? 0xf43f5e));
    ribbon.position.set(-0.24, 0.2, 0.18);
    ribbon.rotation.z = 0.4;
    headGroup.add(crown, backFlow, sideL, sideR, bang, ribbon);
  } else if (cfg.hairStyle === 'spiky') {
    const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.345, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    capDome.position.set(0, 0.04, -0.03);
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), hairMat);
    back.position.set(0, 0.01, -0.08);
    headGroup.add(capDome, back);
    for (let i = -2; i <= 2; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 6), hairMat);
      spike.position.set(i * 0.1, 0.27 - Math.abs(i) * 0.025, 0.18);
      spike.rotation.x = 0.65;
      spike.rotation.z = -i * 0.22;
      headGroup.add(spike);
    }
  } else {
    // Neat male swept hair with side part
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    crown.position.set(0, 0.04, -0.03);
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 10), hairMat);
    back.position.set(0, 0.0, -0.09);
    back.scale.set(1.0, 0.96, 0.8);
    const bangL = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.14, 6, 8), hairMat);
    bangL.position.set(-0.12, 0.21, 0.23);
    bangL.rotation.z = 0.55;
    const bangR = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.18, 6, 8), hairMat);
    bangR.position.set(0.11, 0.22, 0.23);
    bangR.rotation.z = -0.42;
    headGroup.add(crown, back, bangL, bangR);
  }

  // Stylish Round Glasses
  if (cfg.glasses) {
    const rimMat = mat(cfg.glassesColor ?? 0x1e293b, { metalness: 0.45, roughness: 0.3 });
    const gL = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 8, 16), rimMat);
    gL.position.set(-0.115, 0.01, 0.315);
    const gR = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 8, 16), rimMat);
    gR.position.set(0.115, 0.01, 0.315);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.018, 0.018), rimMat);
    bridge.position.set(0, 0.015, 0.32);
    headGroup.add(gL, gR, bridge);
  }

  // ----- Arms -----
  const makeArm = (xOff) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(xOff, 1.35, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.1 : 0.115, 8, 8), jacketMat);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(isFemale ? 0.082 : 0.094, 0.36, 6, 10), jacketMat);
    sleeve.position.y = -0.25;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(isFemale ? 0.085 : 0.096, isFemale ? 0.085 : 0.096, 0.06, 10), mat(0xf8fafc));
    cuff.position.y = -0.46;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.086 : 0.096, 10, 8), skin);
    hand.position.y = -0.56;
    armGroup.add(shoulder, sleeve, cuff, hand);
    return armGroup;
  };
  const armOffset = isFemale ? 0.36 : 0.42;
  const leftArm = makeArm(-armOffset);
  const rightArm = makeArm(armOffset);

  const weaponMount = new THREE.Group();
  weaponMount.position.set(0, -0.56, 0.1);
  weaponMount.rotation.x = Math.PI * 0.42;
  rightArm.add(weaponMount);

  const leftWeaponMount = new THREE.Group();
  leftWeaponMount.position.set(0, -0.56, 0.1);
  leftWeaponMount.rotation.x = Math.PI * 0.42;
  leftArm.add(leftWeaponMount);

  bodyPivot.add(leftLeg, rightLeg, headGroup, leftArm, rightArm);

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
    leftWeaponMount,
    torso
  };
  return root;
}

export function createTeacherModel(weaponId = 'pointer') {
  const teacher = buildHumanoidBase({
    gender: 'male',
    jacket: 0x1b4d3e,
    innerShirt: 0xffffff,
    pants: 0x262b33,
    hair: 0x241a14,
    tie: 0xdc2626,
    glasses: true,
    glassesColor: 0x1f2937
  });

  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.03), mat(0xfef9e7));
  badge.position.set(0.15, 1.08, 0.24);
  const badgeBand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.035), mat(0x2563eb));
  badgeBand.position.set(0.15, 1.15, 0.24);
  teacher.userData.parts.bodyPivot.add(badge, badgeBand);

  const aura = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.08, 8, 22),
    new THREE.MeshBasicMaterial({ color: 0xff3b00, transparent: true, opacity: 0.78 })
  );
  aura.rotation.x = Math.PI / 2;
  aura.position.y = 0.14;
  aura.visible = false;
  teacher.add(aura);
  teacher.userData.aura = aura;

  const weapon = createWeaponMesh(weaponId);
  teacher.userData.parts.weaponMount.add(weapon);
  teacher.userData.weaponMesh = weapon;
  if (weaponId === 'trafficBatons') {
    const leftW = createWeaponMesh('trafficBatons');
    teacher.userData.parts.leftWeaponMount.add(leftW);
    teacher.userData.leftWeaponMesh = leftW;
  }
  teacher.scale.setScalar(0.74);
  return teacher;
}

export function createCharacterModel(type, gender = null) {
  if (type === 'bureauChief' || type === 'monolith') return createBureauChiefModel();

  // Default gender if omitted
  const g = gender || (type === 'parent' ? 'female' : 'male');

  let cfg;
  if (type === 'student' || type === 'studentMinion') {
    cfg = g === 'female'
      ? { gender: 'female', jacket: 0xf8fafc, innerShirt: 0xffffff, skirt: 0x1e3a6d, socks: 0xffffff, hair: 0x3b2416, bow: 0xe11d48, hairStyle: 'longGirl', ribbonColor: 0xf43f5e, faceStyle: 'fem', shoe: 0x3b2316 }
      : { gender: 'male', jacket: 0xf8fafc, innerShirt: 0xffffff, pants: 0x1e3a6d, hair: 0x302016, tie: 0x2563eb, hairStyle: 'spiky', faceStyle: 'smug', shoe: 0xdc2626 };
  } else if (type === 'colleague') {
    cfg = g === 'female'
      ? { gender: 'female', jacket: 0x0d9488, innerShirt: 0xfefce8, skirt: 0x334155, hair: 0x4b2e1e, bow: 0xf59e0b, hairStyle: 'longGirl', ribbonColor: 0xf59e0b, glasses: true, glassesColor: 0x7c2d12, faceStyle: 'fem', shoe: 0x475569 }
      : { gender: 'male', jacket: 0x0f766e, innerShirt: 0xfefce8, pants: 0x334155, hair: 0x362218, tie: 0x0284c7, glasses: true, glassesColor: 0x334155, faceStyle: 'smug' };
  } else if (type === 'parent') {
    cfg = g === 'male'
      ? { gender: 'male', jacket: 0x334155, innerShirt: 0xe2e8f0, pants: 0x1e293b, hair: 0x291d16, tie: 0x991b1b, glasses: true, glassesColor: 0x1e293b, faceStyle: 'stern', shoe: 0x1c1917 }
      : { gender: 'female', jacket: 0xdb2777, innerShirt: 0xfff1f2, skirt: 0x9d174d, hair: 0x5c2e1c, hairStyle: 'bob', faceStyle: 'fem', glasses: true, glassesColor: 0x86198f, shoe: 0xbe185d };
  } else if (type === 'director') {
    cfg = g === 'female'
      ? { gender: 'female', jacket: 0x6d28d9, innerShirt: 0xffffff, skirt: 0x1e293b, hair: 0x262626, hairStyle: 'bob', glasses: true, glassesColor: 0x111111, faceStyle: 'fem' }
      : { gender: 'male', jacket: 0x5b21b6, innerShirt: 0xffffff, pants: 0x1e293b, hair: 0x222222, tie: 0xfacc15, glasses: true, glassesColor: 0x111111, faceStyle: 'stern' };
  } else if (type === 'inspector') {
    cfg = { gender: 'male', jacket: 0x1e293b, innerShirt: 0xffffff, pants: 0x0f172a, hair: 0x1c1c1c, tie: 0xdc2626, glasses: true, glassesColor: 0x09090b, faceStyle: 'stern' };
  } else if (type === 'principal') {
    cfg = { gender: 'male', jacket: 0x1e293b, innerShirt: 0xffffff, pants: 0x111827, hair: 0x9ca3af, hairStyle: 'baldTop', tie: 0xf59e0b, glasses: true, glassesColor: 0xd97706, faceStyle: 'smug' };
  } else {
    cfg = { gender: g, jacket: 0x4f46e5, innerShirt: 0xffffff, pants: 0x1e293b, hair: 0x262626, tie: 0xe2e8f0 };
  }

  const char = buildHumanoidBase(cfg);
  const { headGroup, leftArm, rightArm, bodyPivot } = char.userData.parts;

  if (type === 'student' || type === 'studentMinion') {
    if (g === 'male') {
      const capColor = type === 'student' ? 0xe11d48 : 0x2563eb;
      const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.355, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), mat(capColor));
      capDome.position.set(0, 0.08, 0);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.035, 12), mat(type === 'student' ? 0x9f1239 : 0x1d4ed8));
      brim.scale.set(0.95, 1, 0.72);
      brim.position.set(0, 0.14, -0.32);
      headGroup.add(capDome, brim);
    }
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.54, 0.22), mat(g === 'female' ? 0xe11d48 : 0x1d3557));
    pack.position.set(0, 1.06, -0.28);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.08), mat(g === 'female' ? 0xfda4af : 0x457b9d));
    pocket.position.set(0, 0.94, -0.4);
    bodyPivot.add(pack, pocket);
  } else if (type === 'colleague') {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.062, 0.24, 12), mat(0xffffff));
    cup.position.set(0, -0.56, 0.15);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.078, 0.09, 12), mat(0xb07d50));
    sleeve.position.set(0, -0.56, 0.15);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.03, 12), mat(0x222222));
    lid.position.set(0, -0.43, 0.15);
    leftArm.add(cup, sleeve, lid);

    const papers = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.4), mat(0xfef9ef));
    papers.position.set(0, -0.56, 0.22);
    rightArm.add(papers);
  } else if (type === 'parent') {
    // Glowing smartphone for both moms & dads
    const phone = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.05), mat(0x18181b));
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.38, 0.02), mat(0x4ade80, { emissive: 0x22c55e, emissiveIntensity: 0.8 }));
    screen.position.z = 0.03;
    phone.add(screen);
    phone.position.set(0, -0.55, 0.22);
    rightArm.add(phone);

    if (g === 'female') {
      // Mom: Pearl necklace + designer handbag
      for (let i = -3; i <= 3; i++) {
        const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), mat(0xfefce8, { roughness: 0.2 }));
        const a = i * 0.26;
        pearl.position.set(Math.sin(a) * 0.19, 1.37 - Math.cos(a) * 0.04, Math.cos(a) * 0.2);
        bodyPivot.add(pearl);
      }
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.3, 0.18), mat(0xd97706, { metalness: 0.25, roughness: 0.4 }));
      bag.position.set(0, -0.74, 0.1);
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), mat(0xfde047, { metalness: 0.8 }));
      clasp.position.set(0, -0.7, 0.2);
      leftArm.add(bag, clasp);
    } else {
      // Dad: Leather briefcase + subtle mustache
      const brief = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.14), mat(0x451a03, { roughness: 0.42 }));
      brief.position.set(0, -0.76, 0.08);
      const latch = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.04), mat(0xfbbf24, { metalness: 0.7 }));
      latch.position.set(0, -0.64, 0.16);
      leftArm.add(brief, latch);
    }
  } else if (type === 'director' || type === 'adminMinion' || type === 'inspector') {
    if (type === 'inspector') {
      const stamp = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.32, 12), mat(0xdc2626, { emissive: 0x7f1d1d, emissiveIntensity: 0.4 }));
      stamp.position.set(0, -0.56, 0.24);
      stamp.rotation.x = Math.PI / 2;
      rightArm.add(stamp);
      const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), mat(0xfbbf24, { metalness: 0.75, roughness: 0.2 }));
      badge.position.set(0.18, 1.2, 0.24);
      bodyPivot.add(badge);
    } else {
      const mega = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.44, 12), mat(0xef4444));
      mega.rotation.x = Math.PI / 2;
      mega.position.set(0, -0.56, 0.28);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 14), mat(0xffffff));
      rim.position.set(0, -0.56, 0.5);
      rightArm.add(mega, rim);
    }
    const binder = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.14), mat(type === 'inspector' ? 0x991b1b : 0x1d4ed8));
    binder.position.set(0, -0.56, 0.18);
    leftArm.add(binder);
  } else if (type === 'principal') {
    const mL = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.1, 6, 8), mat(0x9ca3af));
    mL.position.set(-0.07, -0.11, 0.32);
    mL.rotation.z = 1.25;
    const mR = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.1, 6, 8), mat(0x9ca3af));
    mR.position.set(0.07, -0.11, 0.32);
    mR.rotation.z = -1.25;
    headGroup.add(mL, mR);

    const sq = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.04), mat(0xfbbf24));
    sq.position.set(0.18, 1.22, 0.23);
    bodyPivot.add(sq);

    const goldMat = mat(0xfbbf24, { metalness: 0.72, roughness: 0.2, emissive: 0xb45309, emissiveIntensity: 0.22 });
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.11, 0.38, 14), goldMat);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.16, 10), goldMat);
    stem.position.y = -0.24;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.12, 12), mat(0x451a03));
    base.position.y = -0.35;
    const hL = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 6, 12), goldMat);
    hL.position.set(-0.2, 0.02, 0);
    const hR = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 6, 12), goldMat);
    hR.position.set(0.2, 0.02, 0);
    const trophy = new THREE.Group();
    trophy.add(cup, stem, base, hL, hR);
    trophy.position.set(0, -0.54, 0.28);
    trophy.rotation.x = Math.PI * 0.32;
    rightArm.add(trophy);
  }

  return char;
}

// Hidden Climax Boss: Education Bureau Chief (教育局局長)
function createBureauChiefModel() {
  const chief = buildHumanoidBase({
    gender: 'male',
    jacket: 0x0f172a,
    innerShirt: 0xffffff,
    pants: 0x090d16,
    hair: 0xcbd5e1,
    tie: 0xdc2626,
    faceStyle: 'stern',
    glasses: false
  });

  const { bodyPivot, headGroup, rightArm, leftArm } = chief.userData.parts;
  const goldMat = mat(0xfbbf24, { metalness: 0.75, roughness: 0.2, emissive: 0xb45309, emissiveIntensity: 0.35 });
  const redSealMat = mat(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.65 });
  const sashMat = mat(0xdc2626, { roughness: 0.38 });

  const epL = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.2, 6, 8), goldMat);
  epL.rotation.x = Math.PI / 2;
  epL.position.set(-0.4, 1.44, 0);
  const epR = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.2, 6, 8), goldMat);
  epR.rotation.x = Math.PI / 2;
  epR.position.set(0.4, 1.44, 0);

  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.9, 0.44), sashMat);
  sash.position.set(0, 1.06, 0);
  sash.rotation.z = 0.48;

  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.18, 0.06), mat(0x1e293b, { roughness: 0.65 }));
  cape.position.set(0, 0.94, -0.26);
  cape.rotation.x = 0.16;
  const capeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.09, 0.07), goldMat);
  capeTrim.position.set(0, 0.38, -0.35);
  bodyPivot.add(epL, epR, sash, cape, capeTrim);

  const shades = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.06), mat(0x09090b, { metalness: 0.9, roughness: 0.1 }));
  shades.position.set(0, 0.02, 0.31);
  const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.16, 6, 8), mat(0x94a3b8));
  stache.rotation.z = Math.PI / 2;
  stache.position.set(0, -0.1, 0.32);
  headGroup.add(shades, stache);

  const scepter = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.25, 10), goldMat);
  pole.position.y = 0.45;
  const sealBlock = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.34, 0.4), redSealMat);
  sealBlock.position.y = 1.12;
  const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), goldMat);
  crown.position.y = 1.44;
  scepter.add(pole, sealBlock, crown);
  scepter.position.set(0, -0.56, 0.25);
  scepter.rotation.x = Math.PI * 0.35;
  rightArm.add(scepter);

  const decree = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.12), goldMat);
  decree.position.set(0, -0.56, 0.2);
  leftArm.add(decree);

  const orbitRing = new THREE.Group();
  orbitRing.position.set(0, 1.45, -0.15);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const tablet = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.4, 0.055),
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

export function createProjectileMesh(kind) {
  const g = new THREE.Group();
  if (kind === 'chalk') {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 10), mat(0xffffff, { emissive: 0xeeeeee, emissiveIntensity: 0.25 }));
    m.rotation.z = Math.PI / 2;
    g.add(m);
  } else if (kind === 'eraser') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.2), mat(0xf59e0b));
    const felt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.22), mat(0x262626));
    felt.position.y = -0.1;
    g.add(base, felt);
  } else if (kind === 'triangle') {
    const gold = mat(0xf59e0b, { metalness: 0.4, emissive: 0xb45309, emissiveIntensity: 0.35 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 8, 3), gold);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  } else if (kind === 'baton') {
    const glow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.85, 10),
      mat(0xff1e2d, { emissive: 0xff0019, emissiveIntensity: 0.9 })
    );
    glow.rotation.z = Math.PI / 2;
    g.add(glow);
  } else if (kind === 'crystal') {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.38, 0),
      mat(0x7dd3fc, { emissive: 0x38bdf8, emissiveIntensity: 0.65, roughness: 0.1 })
    );
    g.add(gem);
  } else if (kind === 'stampPack') {
    const env = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.08, 0.44),
      mat(0xfffbeb, { emissive: 0xfbbf24, emissiveIntensity: 0.35 })
    );
    const stamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.1, 0.22),
      mat(0xdc2626, { emissive: 0xef4444, emissiveIntensity: 0.6 })
    );
    stamp.position.set(0.14, 0, -0.06);
    g.add(env, stamp);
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
      new THREE.CylinderGeometry(0.32, 0.18, 0.58, 12),
      mat(0xfbbf24, { metalness: 0.75, roughness: 0.2, emissive: 0xd97706, emissiveIntensity: 0.45 })
    );
    g.add(cup);
  } else if (kind === 'redStamp') {
    const seal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.22, 14),
      mat(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.75 })
    );
    seal.rotation.x = Math.PI / 2;
    g.add(seal);
  }
  return g;
}
