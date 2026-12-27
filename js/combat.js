import * as THREE from 'three';
import { createCharacterModel, createProjectileMesh, createTeacherModel, createWeaponMesh } from './models.js';
import { WEAPONS, ARENA_HIDDEN_WEAPONS } from './stages.js';
import { sound } from './audio.js';

const BYSTANDER_CHEERS = [
  '打起來了！！',
  '老師帥爆了！',
  '快拍片發朋友圈！',
  '教鞭好痛的感覺…',
  '終於有人敢翻桌了！',
  '哇！桌子飛起來了！'
];

const HIT_WORDS = ['啪！', '扣分！', '罰站！', '退件！', '物理輔導！', '給我坐好！'];

export class CombatSystem {
  constructor(classroom, callbacks) {
    this.classroom = classroom;
    this.scene = classroom.scene;
    this.cb = callbacks; // { spawnFloat, flashScreen, onVictory, onDefeat, onPropDamaged, onParry, onCombo, onHudUpdate }

    this.active = false;
    this.weaponId = 'pointer';
    this.overdrive = false;
    this.firstStrikeBonus = false;

    this.player = null;
    this.enemies = [];
    this.projectiles = [];
    this.hazards = [];
    this.slashRings = [];
    this.weaponPickup = null;

    this.cameraYaw = Math.PI; // Facing into classroom (+Z)
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.hitstop = 0;
    this.slowMoTimer = 0;

    this.comboCount = 0;
    this.comboTimer = 0;
    this.maxComboThisFight = 0;
    this.parryCountThisFight = 0;
    this.propsDamagedThisFight = 0;

    this.stageData = null;
    this.bossEnemy = null;
  }

  setWeapon(weaponId) {
    this.weaponId = WEAPONS[weaponId] ? weaponId : 'pointer';
    if (this.player) {
      const mount = this.player.mesh.userData.parts.weaponMount;
      const leftMount = this.player.mesh.userData.parts.leftWeaponMount;
      while (mount.children.length > 0) mount.remove(mount.children[0]);
      if (leftMount) {
        while (leftMount.children.length > 0) leftMount.remove(leftMount.children[0]);
      }
      const w = createWeaponMesh(this.weaponId);
      mount.add(w);
      this.player.mesh.userData.weaponMesh = w;
      if (WEAPONS[this.weaponId].dualWield && leftMount) {
        const lw = createWeaponMesh(this.weaponId);
        leftMount.add(lw);
        this.player.mesh.userData.leftWeaponMesh = lw;
      }
    }
  }

  _spawnArenaHiddenWeapon() {
    if (this.weaponPickup) {
      this.scene.remove(this.weaponPickup.group);
      this.weaponPickup = null;
    }
    const cfg = ARENA_HIDDEN_WEAPONS[this.classroom.currentArena];
    if (!cfg) return;
    const curTier = WEAPONS[this.weaponId]?.tier ?? 0;
    const nextTier = WEAPONS[cfg.weaponId]?.tier ?? 0;
    if (nextTier <= curTier) return;

    const group = new THREE.Group();
    const [wx, , wz] = cfg.pos;
    group.position.set(wx, 0, wz);

    // Subtle pulsing golden pickup ring on the floor
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.96, 24),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;

    const innerGlow = new THREE.Mesh(
      new THREE.CircleGeometry(0.68, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.25 })
    );
    innerGlow.rotation.x = -Math.PI / 2;
    innerGlow.position.y = 0.04;

    const itemPivot = new THREE.Group();
    itemPivot.position.y = 1.05;
    const wMesh = createWeaponMesh(cfg.weaponId);
    wMesh.scale.setScalar(0.75);
    wMesh.rotation.z = 0.35;
    itemPivot.add(wMesh);

    // If dual traffic batons, display both crossed!
    if (cfg.weaponId === 'trafficBatons') {
      const wMesh2 = createWeaponMesh('trafficBatons');
      wMesh2.scale.setScalar(0.75);
      wMesh2.rotation.z = -0.35;
      wMesh2.position.x = 0.22;
      itemPivot.add(wMesh2);
    }

    group.add(ring, innerGlow, itemPivot);
    this.scene.add(group);
    this.weaponPickup = {
      weaponId: cfg.weaponId,
      group,
      itemPivot,
      ring,
      pos: new THREE.Vector3(wx, 0, wz)
    };
  }

  startFight(stageData, { weaponId = 'pointer', overdrive = false, firstStrikeBonus = false, playerMaxHp = 100, spawns = null, waveTitle = null }) {
    this.cleanup();
    this.active = true;
    this.stageData = stageData;
    this.waveTitle = waveTitle || stageData.name;
    this.weaponId = WEAPONS[weaponId] ? weaponId : 'pointer';
    this.overdrive = overdrive;
    this.firstStrikeBonus = firstStrikeBonus;

    this.comboCount = 0;
    this.comboTimer = 0;
    this.maxComboThisFight = 0;
    this.parryCountThisFight = 0;
    this.propsDamagedThisFight = 0;
    this.hitstop = 0;
    this.slowMoTimer = 0;
    this.cameraYaw = Math.PI;

    // Create Player Teacher in front of podium in the spacious arena
    const teacherMesh = createTeacherModel(this.weaponId);
    teacherMesh.position.set(0, 0, -7.2);
    teacherMesh.rotation.y = 0;
    teacherMesh.userData.aura.visible = overdrive;
    teacherMesh.userData.parts.angryGroup.visible = true;
    this.scene.add(teacherMesh);

    this.player = {
      mesh: teacherMesh,
      hp: playerMaxHp,
      maxHp: playerMaxHp,
      speed: overdrive ? 8.2 : 7.0,
      vel: new THREE.Vector3(),
      facing: 0,
      attackTimer: 0,
      attackCooldown: 0,
      comboStep: 0,
      comboWindow: 0,
      dodgeTimer: 0,
      dodgeCooldown: 0,
      dodgeDir: new THREE.Vector3(0, 0, 1),
      invulnTimer: 0.45,
      throwCooldown: 0,
      empoweredNextHit: firstStrikeBonus,
      walkPhase: 0
    };

    // Spawn either a multi-enemy wave OR a daily visitor (+ optional backup buddies!)
    if (spawns && spawns.length > 0) {
      const count = spawns.length;
      spawns.forEach((sp, i) => {
        // Arrange large groups (up to 10!) in spacious two-row crescent formations
        const row = count > 5 ? Math.floor(i / 5) : 0;
        const rowCount = count > 5 ? (row === 0 ? 5 : count - 5) : count;
        const col = count > 5 ? i % 5 : i;
        const spreadAngle = rowCount === 1 ? 0 : ((col / (rowCount - 1)) - 0.5) * Math.min(2.15, rowCount * 0.44);
        const radius = count === 1 ? 6.4 : 6.4 + row * 3.6 + (col % 2) * 0.9;
        const pos = new THREE.Vector3(
          THREE.MathUtils.clamp(Math.sin(spreadAngle) * radius * 1.25, -14.5, 14.5),
          0,
          THREE.MathUtils.clamp(-5.2 + Math.cos(spreadAngle) * radius, -4.5, 12.2)
        );
        const e = this._spawnEnemy(sp.type, sp.name, sp, pos, Boolean(sp.isMain));
        // Completely randomized initial attack timings (never predictable right-to-left order!)
        e.specialCooldown = 1.3 + Math.random() * (count > 3 ? 4.4 : 2.2);
        e.attackCooldown = 0.45 + Math.random() * 1.5;
        if (sp.isMain || !this.bossEnemy) {
          this.bossEnemy = e;
        }
      });
    } else {
      const mainEnemy = this._spawnEnemy(
        stageData.modelType,
        stageData.name,
        { ...stageData.enemy, gender: stageData.gender },
        new THREE.Vector3(0, 0, -1.2),
        true
      );
      mainEnemy.specialCooldown = 1.5 + Math.random() * 2.0;
      this.bossEnemy = mainEnemy;

      // Spawn backup buddies if configured for this daily encounter
      const bk = stageData.enemy && stageData.enemy.backup;
      if (bk && bk.count > 0) {
        for (let i = 0; i < bk.count; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const offsetX = side * (3.2 + Math.floor(i / 2) * 2.2);
          const offsetZ = 1.6 + Math.floor(i / 2) * 1.8;
          const helper = this._spawnEnemy(
            bk.type,
            bk.name,
            {
              gender: bk.gender || stageData.gender,
              hp: bk.hp ?? 120,
              speed: (stageData.enemy.speed ?? 4.2) * 0.96,
              damage: Math.max(9, Math.round((stageData.enemy.damage ?? 12) * 0.82)),
              scale: Math.max(0.66, (stageData.enemy.scale ?? 0.74) - 0.04),
              ai: stageData.enemy.ai === 'director' ? 'minion' : stageData.enemy.ai
            },
            new THREE.Vector3(offsetX, 0, offsetZ),
            false
          );
          helper.specialCooldown = 1.4 + Math.random() * 3.2;
          helper.attackCooldown = 0.5 + Math.random() * 1.3;
        }
      }
    }

    // Spawn this arena's hidden weapon pickup!
    this._spawnArenaHiddenWeapon();

    // Kick nearby desks slightly if flipped table or snapped!
    if (overdrive || firstStrikeBonus) {
      this.classroom.kickFurniture(new THREE.Vector3(0, 0, -5.5), 6.2, 7.5, () => this._countProp());
      this.addShake(0.35, 0.35);
    }

    this._emitHud();
  }

  _spawnEnemy(modelType, name, cfg, pos, isMain = false) {
    const mesh = createCharacterModel(modelType, cfg.gender || null);
    const scale = cfg.scale ?? 1;
    mesh.scale.setScalar(scale);
    mesh.position.copy(pos);
    mesh.rotation.y = Math.PI;
    if (mesh.userData.parts.angryGroup) {
      mesh.userData.parts.angryGroup.visible = true;
    }
    this.scene.add(mesh);

    const enemy = {
      mesh,
      name,
      isMain,
      ai: cfg.ai || 'minion',
      hp: cfg.hp,
      maxHp: cfg.hp,
      speed: cfg.speed ?? 4.0,
      damage: cfg.damage ?? 10,
      scale,
      vel: new THREE.Vector3(),
      state: 'chase',
      stateTimer: 0.7 + Math.random() * 0.5,
      attackCooldown: 1.1 + Math.random() * 0.6,
      specialCooldown: 3.4,
      staggerTimer: 0,
      hitFlash: 0,
      summonedHalf: false,
      summonCfg: cfg.summonAtHalf || null,
      summonPhases: cfg.summonPhases ? cfg.summonPhases.map((p) => ({ ...p, triggered: false })) : null,
      walkPhase: Math.random() * 6,
      dead: false,
      deathTimer: 0,
      radius: 0.65 * scale
    };
    this.enemies.push(enemy);
    return enemy;
  }

  cleanup() {
    this.active = false;
    if (this.player) {
      this.scene.remove(this.player.mesh);
      this.player = null;
    }
    for (const e of this.enemies) this.scene.remove(e.mesh);
    this.enemies = [];

    for (const p of this.projectiles) this.scene.remove(p.mesh);
    this.projectiles = [];

    for (const h of this.hazards) {
      this.scene.remove(h.ring);
      if (h.fill) this.scene.remove(h.fill);
      if (h.fallingMesh) this.scene.remove(h.fallingMesh);
    }
    this.hazards = [];

    for (const s of this.slashRings) this.scene.remove(s.mesh);
    this.slashRings = [];

    if (this.weaponPickup) {
      this.scene.remove(this.weaponPickup.group);
      this.weaponPickup = null;
    }
  }

  addShake(intensity = 0.2, duration = 0.18) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  rotateCamera(deltaYaw) {
    this.cameraYaw += deltaYaw;
  }

  snapCameraToNearestEnemy() {
    if (!this.active || !this.player) return;
    const target = this._getNearestEnemy(this.player.mesh.position);
    if (!target) return;
    const dx = target.mesh.position.x - this.player.mesh.position.x;
    const dz = target.mesh.position.z - this.player.mesh.position.z;
    // Camera sits behind teacher looking toward target
    const angleToEnemy = Math.atan2(dx, dz);
    this.cameraYaw = angleToEnemy + Math.PI;
    this.player.facing = angleToEnemy;
  }

  triggerAttack() {
    if (!this.active || !this.player || this.player.attackCooldown > 0 || this.player.dodgeTimer > 0) return;
    const p = this.player;
    const tier = WEAPONS[this.weaponId] || WEAPONS.pointer;
    const spdMul = tier.speedMul || 1.0;

    // Committed attack recovery frames scaled by weapon speed!
    p.comboStep = p.comboWindow > 0 ? (p.comboStep % 3) + 1 : 1;
    p.comboWindow = 0.88;
    p.attackTimer = (p.comboStep === 3 ? 0.48 : 0.34) / spdMul;
    p.attackCooldown = (p.comboStep === 3 ? 0.54 : 0.36) / spdMul;

    // Soft-lock onto closest alive enemy within 4.8m
    let closest = null;
    let closestDist = 4.8;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = e.mesh.position.distanceTo(p.mesh.position);
      if (d < closestDist) {
        closestDist = d;
        closest = e;
      }
    }
    if (closest) {
      const dx = closest.mesh.position.x - p.mesh.position.x;
      const dz = closest.mesh.position.z - p.mesh.position.z;
      p.facing = Math.atan2(dx, dz);
      if (closestDist > 1.35) {
        p.vel.x += Math.sin(p.facing) * 6.5;
        p.vel.z += Math.cos(p.facing) * 6.5;
      }
    }

    sound.playSwing(this.weaponId === 'pointer' ? 1 : this.weaponId === 'slapHand' ? 2 : 3);

    // Visual slash arc tailored to each weapon!
    const slashColor = p.empoweredNextHit
      ? 0xffe047
      : this.weaponId === 'stampFolio'
        ? 0xfbbf24
        : this.weaponId === 'crystalAward'
          ? 0x7dd3fc
          : this.weaponId === 'trafficBatons'
            ? 0xff1e2d
            : this.weaponId === 'triangle'
              ? 0xf59e0b
              : this.weaponId === 'slapHand'
                ? 0xff5252
                : 0xffffff;
    this._spawnSlashVisual(p.mesh.position, p.facing, tier.range, slashColor, p.comboStep === 3);

    // Check DEFLECT on nearby enemy projectiles!
    let deflectedAny = false;
    for (const proj of this.projectiles) {
      if (proj.fromPlayer || !proj.deflectable) continue;
      const dist = proj.mesh.position.distanceTo(new THREE.Vector3(p.mesh.position.x, 1.1, p.mesh.position.z));
      if (dist < tier.range + 0.85) {
        proj.fromPlayer = true;
        proj.deflected = true;
        proj.damage = Math.round((proj.damage + tier.damage) * 2.1);
        proj.life = 2.6;
        // Aim back at boss or sender
        const target = (proj.owner && !proj.owner.dead) ? proj.owner : this._getNearestEnemy(p.mesh.position);
        if (target) {
          const dir = new THREE.Vector3(
            target.mesh.position.x - proj.mesh.position.x,
            0,
            target.mesh.position.z - proj.mesh.position.z
          ).normalize();
          proj.vel.copy(dir).multiplyScalar(22);
        } else {
          proj.vel.negate().multiplyScalar(2.0);
        }
        deflectedAny = true;
        this.parryCountThisFight++;
        this.hitstop = 0.065;
        this.addShake(0.32, 0.22);
        sound.playParry();
        this.cb.flashScreen('rgba(94, 242, 255, 0.35)');
        this.cb.spawnFloat(proj.mesh.position, '彈反！！', 'parry');
        this.classroom.spawnParticles(proj.mesh.position, 0x5ef2ff, 16, 7);
        if (this.cb.onParry) this.cb.onParry();
      }
    }

    // Melee hit check against enemies
    const forward = new THREE.Vector3(Math.sin(p.facing), 0, Math.cos(p.facing));
    const heavy = p.comboStep === 3;
    const baseDmg = tier.damage * (heavy ? 1.45 : 1.0) * (this.overdrive ? 1.35 : 1.0) * (p.empoweredNextHit ? 1.45 : 1.0);
    let hitSomething = deflectedAny;

    for (const e of this.enemies) {
      if (e.dead) continue;
      const toE = new THREE.Vector3(e.mesh.position.x - p.mesh.position.x, 0, e.mesh.position.z - p.mesh.position.z);
      const dist = toE.length();
      if (dist <= tier.range + e.radius) {
        const dir = dist > 0.01 ? toE.clone().normalize() : forward.clone();
        const dot = dir.dot(forward);
        if (heavy || dot > Math.cos(tier.arc * 0.55) || dist < 1.35) {
          this._damageEnemy(e, Math.round(baseDmg), dir, heavy ? tier.knockback * 1.4 : tier.knockback, heavy);
          hitSomething = true;
        }
      }
    }

    // Check bystanders for comedy scatter (only in classroom arena)
    if (this.classroom.currentArena === 'classroom') {
      for (const b of this.classroom.bystanders) {
        const dist = b.mesh.position.distanceTo(p.mesh.position);
        if (dist < tier.range + 0.5) {
          const dir = new THREE.Vector3(b.mesh.position.x - p.mesh.position.x, 0, b.mesh.position.z - p.mesh.position.z).normalize();
          b.vel.set(dir.x * 11, 4.5, dir.z * 11);
          b.panicking = true;
          b.panicTimer = 4.0;
          sound.playHit(false, 2);
          this.cb.spawnFloat(
            b.mesh.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
            '老師連我也打？！',
            'speech'
          );
        }
      }
    }

    // Smash nearby desks & chairs!
    const swingCenter = p.mesh.position.clone().addScaledVector(forward, 1.45);
    this.classroom.kickFurniture(swingCenter, tier.range * 0.72, heavy ? 11.5 : 7.2, () => {
      this._countProp();
      sound.playCrash();
    });

    if (hitSomething) {
      p.empoweredNextHit = false;
    }
  }

  triggerDodge(moveDir) {
    if (!this.active || !this.player || this.player.dodgeCooldown > 0) return;
    const p = this.player;
    // Brief commitment lock during the active hit frame; can dodge-cancel in recovery tail
    if (p.attackTimer > 0.24) return;
    p.attackTimer = 0;
    p.dodgeTimer = 0.28;
    p.dodgeCooldown = 0.92;
    p.invulnTimer = 0.42;

    if (moveDir && moveDir.lengthSq() > 0.01) {
      p.dodgeDir.copy(moveDir).normalize();
      p.facing = Math.atan2(p.dodgeDir.x, p.dodgeDir.z);
    } else {
      p.dodgeDir.set(Math.sin(p.facing), 0, Math.cos(p.facing));
    }

    // Check if this is a PERFECT DODGE (near a threat!)
    let perfect = false;
    for (const proj of this.projectiles) {
      if (!proj.fromPlayer && proj.mesh.position.distanceTo(p.mesh.position) < 3.1) {
        perfect = true;
        break;
      }
    }
    if (!perfect) {
      for (const h of this.hazards) {
        const d = Math.hypot(h.pos.x - p.mesh.position.x, h.pos.z - p.mesh.position.z);
        if (d < h.radius + 0.6 && h.elapsed / h.duration > 0.55) {
          perfect = true;
          break;
        }
      }
    }
    if (!perfect) {
      for (const e of this.enemies) {
        if (!e.dead && e.state === 'windup' && e.mesh.position.distanceTo(p.mesh.position) < 3.4) {
          perfect = true;
          break;
        }
      }
    }

    sound.playDodge(perfect);
    this.classroom.spawnParticles(p.mesh.position.clone().add(new THREE.Vector3(0, 0.5, 0)), perfect ? 0xffe047 : 0xe2e8f0, 10, 4);

    if (perfect) {
      this.slowMoTimer = 0.34;
      p.empoweredNextHit = true;
      p.hp = Math.min(p.maxHp, p.hp + 8);
      this.cb.flashScreen('rgba(255, 224, 71, 0.28)');
      this.cb.spawnFloat(p.mesh.position.clone().add(new THREE.Vector3(0, 2.3, 0)), '極限閃避！下擊強化！', 'crit');
    }
  }

  triggerThrow() {
    if (!this.active || !this.player || this.player.throwCooldown > 0) return;
    const p = this.player;
    const tier = WEAPONS[this.weaponId] || WEAPONS.pointer;
    p.throwCooldown = tier.dualWield ? 1.05 : 1.25;

    const target = this._getNearestEnemy(p.mesh.position);
    let dir = new THREE.Vector3(Math.sin(p.facing), 0, Math.cos(p.facing));
    if (target) {
      dir.set(target.mesh.position.x - p.mesh.position.x, 0, target.mesh.position.z - p.mesh.position.z).normalize();
      p.facing = Math.atan2(dir.x, dir.z);
    }

    const kind = tier.throwKind || 'chalk';
    const mesh = createProjectileMesh(kind);
    mesh.position.set(p.mesh.position.x, 1.3, p.mesh.position.z);
    this.scene.add(mesh);

    this.projectiles.push({
      mesh,
      vel: dir.multiplyScalar(17.5),
      fromPlayer: true,
      deflectable: false,
      kind,
      damage: Math.round(tier.throwDamage * (this.overdrive ? 1.35 : 1)),
      life: 2.1,
      bouncesLeft: tier.throwBounces || 0,
      radius: tier.throwBounces > 0 ? 0.65 : 0.44
    });

    sound.playThrow();
    this.cb.spawnFloat(p.mesh.position.clone().add(new THREE.Vector3(0, 2.1, 0)), `吃我的${tier.throwName}！`, 'speech');
  }

  _damageEnemy(e, dmg, knockDir, knockForce, heavy = false) {
    e.hp = Math.max(0, e.hp - dmg);
    e.hitFlash = 0.16;
    e.staggerTimer = Math.max(e.staggerTimer, heavy ? 0.42 : 0.2);
    const resist = e.isMain && this.stageData.isHeavy ? 0.45 : 0.85;
    e.vel.x += knockDir.x * knockForce * resist;
    e.vel.z += knockDir.z * knockForce * resist;

    this.comboCount++;
    this.comboTimer = 2.6;
    if (this.comboCount > this.maxComboThisFight) {
      this.maxComboThisFight = this.comboCount;
    }
    if (this.cb.onCombo) this.cb.onCombo(this.comboCount);

    sound.playHit(heavy, this.comboCount);
    this.hitstop = heavy ? 0.05 : 0.022;
    this.addShake(heavy ? 0.26 : 0.12, heavy ? 0.18 : 0.1);

    const hitPos = e.mesh.position.clone().add(new THREE.Vector3(0, 1.5 * e.scale, 0));
    this.classroom.spawnParticles(hitPos, heavy ? 0xffe047 : 0xffffff, heavy ? 14 : 7, heavy ? 7 : 4.5);

    const word = heavy ? HIT_WORDS[Math.floor(Math.random() * HIT_WORDS.length)] : '';
    this.cb.spawnFloat(hitPos, `${word} -${dmg}`, heavy ? 'crit' : '');

    // Check multi-phase boss summons (Principal summons Teachers; Bureau Chief summons Inspectors!)
    // Strictly enforces max 2 summoned allies alive on the field at once!
    if (e.summonPhases && e.hp > 0) {
      for (const ph of e.summonPhases) {
        if (!ph.triggered && e.hp <= e.maxHp * ph.threshold) {
          ph.triggered = true;
          const aliveHelpers = this.enemies.filter((x) => !x.dead && !x.isMain).length;
          const maxCap = ph.maxAlive ?? 2;
          const toSpawn = Math.max(0, Math.min(ph.count, maxCap - aliveHelpers));
          if (toSpawn <= 0) continue;

          this.cb.spawnFloat(hitPos.clone().add(new THREE.Vector3(0, 0.85, 0)), ph.shout, 'speech');
          sound.playBossWarn();
          const b = this.classroom.bounds;
          for (let i = 0; i < toSpawn; i++) {
            const randAngle = Math.random() * Math.PI * 2;
            const distR = 3.5 + Math.random() * 2.5;
            const sp = new THREE.Vector3(
              THREE.MathUtils.clamp(e.mesh.position.x + Math.sin(randAngle) * distR, b.minX + 1.5, b.maxX - 1.5),
              0,
              THREE.MathUtils.clamp(e.mesh.position.z + Math.cos(randAngle) * distR, b.minZ + 2, b.maxZ - 1.5)
            );
            const helper = this._spawnEnemy(
              ph.type,
              ph.name,
              {
                gender: ph.gender || (i % 2 === 0 ? 'male' : 'female'),
                hp: ph.hp ?? 155,
                speed: ph.type === 'inspector' ? 4.1 : 4.2,
                damage: ph.type === 'inspector' ? 13 : 12,
                scale: ph.type === 'inspector' ? 0.8 : 0.75,
                ai: ph.ai || 'minion'
              },
              sp,
              false
            );
            helper.specialCooldown = 2.0 + Math.random() * 2.6;
            helper.attackCooldown = 0.7 + Math.random() * 1.1;
            this.classroom.spawnParticles(sp.clone().add(new THREE.Vector3(0, 1, 0)), 0xff5252, 12, 5);
          }
        }
      }
    }

    // Legacy single-phase summon fallback
    if (e.summonCfg && !e.summonedHalf && e.hp > 0 && e.hp <= e.maxHp * 0.58) {
      e.summonedHalf = true;
      this.cb.spawnFloat(hitPos.clone().add(new THREE.Vector3(0, 0.8, 0)), e.summonCfg.shout, 'speech');
      sound.playBossWarn();
      for (let i = 0; i < e.summonCfg.count; i++) {
        const randAngle = Math.random() * Math.PI * 2;
        const b = this.classroom.bounds;
        const sp = new THREE.Vector3(
          THREE.MathUtils.clamp(e.mesh.position.x + Math.sin(randAngle) * 4.2, b.minX + 1.5, b.maxX - 1.5),
          0,
          THREE.MathUtils.clamp(e.mesh.position.z + Math.cos(randAngle) * 3.4, b.minZ + 2, b.maxZ - 1.5)
        );
        const h = this._spawnEnemy(
          e.summonCfg.type,
          e.summonCfg.name,
          { hp: e.summonCfg.hp ?? 140, speed: 4.5, damage: 13, scale: 0.74, ai: 'minion' },
          sp,
          false
        );
        h.specialCooldown = 1.5 + Math.random() * 2.8;
        this.classroom.spawnParticles(sp.clone().add(new THREE.Vector3(0, 1, 0)), 0xff5252, 12, 5);
      }
    }

    if (e.hp <= 0 && !e.dead) {
      e.dead = true;
      e.deathTimer = 0.95;
      // Knock backward onto the floor (no spinning!)
      e.vel.set(knockDir.x * 8.5, 2.8, knockDir.z * 8.5);
      e.mesh.rotation.y = Math.atan2(-knockDir.x, -knockDir.z);
      this.cb.spawnFloat(hitPos, 'KO！！', 'crit');
      this.addShake(0.32, 0.25);
      this.classroom.spawnParticles(hitPos, 0xffca28, 18, 7);
      if (this.cb.onEnemyKO) this.cb.onEnemyKO(e);
    }
  }

  _damagePlayer(dmg, knockDir) {
    const p = this.player;
    if (!p || p.invulnTimer > 0) return;
    p.hp = Math.max(0, p.hp - dmg);
    p.invulnTimer = 0.72;
    p.vel.x += knockDir.x * 7.5;
    p.vel.z += knockDir.z * 7.5;
    this.comboCount = 0;
    if (this.cb.onCombo) this.cb.onCombo(0);

    sound.playPlayerHurt();
    this.addShake(0.28, 0.24);
    this.cb.flashScreen('rgba(255, 30, 30, 0.38)');
    this.cb.spawnFloat(p.mesh.position.clone().add(new THREE.Vector3(0, 2.0, 0)), `-${dmg}`, 'crit');

    if (p.hp <= 0) {
      this.active = false;
      this.cb.onDefeat();
    }
  }

  _spawnSlashVisual(pos, yaw, range, color, heavy) {
    const geo = new THREE.RingGeometry(range * 0.42, range * 0.96, 18, 1, -1.0, 2.0);
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: heavy ? 0.9 : 0.7
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos.x, 1.15, pos.z);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = yaw - Math.PI / 2;
    this.scene.add(mesh);
    this.slashRings.push({ mesh, life: 0.16, maxLife: 0.16 });
  }

  _spawnHazard(pos, radius, duration, damage, label, fallingColor = null) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.12, radius, 28),
      new THREE.MeshBasicMaterial({ color: 0xff2222, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, 0.06, pos.z);

    const fill = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 28),
      new THREE.MeshBasicMaterial({ color: 0xff3b30, side: THREE.DoubleSide, transparent: true, opacity: 0.22 })
    );
    fill.rotation.x = -Math.PI / 2;
    fill.position.set(pos.x, 0.04, pos.z);
    fill.scale.setScalar(0.05);

    this.scene.add(ring, fill);

    let fallingMesh = null;
    if (fallingColor !== null) {
      fallingMesh = new THREE.Mesh(
        new THREE.BoxGeometry(radius * 0.85, 0.9, radius * 0.85),
        new THREE.MeshStandardMaterial({ color: fallingColor })
      );
      fallingMesh.position.set(pos.x, 11, pos.z);
      this.scene.add(fallingMesh);
    }

    this.hazards.push({
      pos: pos.clone(),
      radius,
      elapsed: 0,
      duration,
      damage,
      label,
      ring,
      fill,
      fallingMesh
    });
  }

  _spawnEnemyProjectile(owner, kind, speed, damage, deflectable = true) {
    const p = this.player;
    if (!p) return;
    const start = owner.mesh.position.clone().add(new THREE.Vector3(0, 1.25 * owner.scale, 0));
    const dir = new THREE.Vector3(p.mesh.position.x - start.x, 0, p.mesh.position.z - start.z).normalize();
    const mesh = createProjectileMesh(kind);
    mesh.position.copy(start);
    this.scene.add(mesh);

    this.projectiles.push({
      mesh,
      vel: dir.multiplyScalar(speed),
      fromPlayer: false,
      deflectable,
      owner,
      kind,
      damage,
      life: 3.4,
      radius: kind === 'trophy' || kind === 'redStamp' ? 0.65 : 0.45
    });
  }

  _getNearestEnemy(pos, exclude = null) {
    let best = null;
    let bestD = Infinity;
    for (const e of this.enemies) {
      if (e.dead || e === exclude) continue;
      const d = e.mesh.position.distanceTo(pos);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  _countProp() {
    this.propsDamagedThisFight++;
    if (this.cb.onPropDamaged) this.cb.onPropDamaged();
  }

  update(rawDt, input, time) {
    if (!this.active || !this.player) return;

    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - rawDt);
      this._updateCamera(rawDt);
      return;
    }

    let dt = rawDt;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - rawDt);
      dt = rawDt * 0.32;
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
        if (this.cb.onCombo) this.cb.onCombo(0);
      }
    }

    this._updatePlayer(dt, input, time);
    this._updateWeaponPickup(dt, time);
    this._updateEnemies(dt, time);
    this._updateProjectiles(dt);
    this._updateHazards(dt);
    this._updateSlashRings(dt);
    this._updateBystanders(dt, time);
    this._updateCamera(rawDt);
    this._emitHud();

    // Check victory when all enemies are dead and death animation finishes
    const aliveCount = this.enemies.filter((e) => !e.dead).length;
    if (aliveCount === 0 && this.enemies.every((e) => e.deathTimer <= 0)) {
      this.active = false;
      sound.playSchoolBell();
      this.cb.onVictory({
        maxCombo: this.maxComboThisFight,
        parries: this.parryCountThisFight,
        propsDamaged: this.propsDamagedThisFight
      });
    }
  }

  _updatePlayer(dt, input, time) {
    const p = this.player;
    p.attackTimer = Math.max(0, p.attackTimer - dt);
    p.attackCooldown = Math.max(0, p.attackCooldown - dt);
    p.comboWindow = Math.max(0, p.comboWindow - dt);
    p.dodgeTimer = Math.max(0, p.dodgeTimer - dt);
    p.dodgeCooldown = Math.max(0, p.dodgeCooldown - dt);
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    p.throwCooldown = Math.max(0, p.throwCooldown - dt);

    // Compute camera-relative movement vector
    const moveX = input.moveX;
    const moveZ = input.moveZ;
    const camForward = new THREE.Vector3(-Math.sin(this.cameraYaw), 0, -Math.cos(this.cameraYaw));
    const camRight = new THREE.Vector3(Math.cos(this.cameraYaw), 0, -Math.sin(this.cameraYaw));
    const moveDir = new THREE.Vector3()
      .addScaledVector(camForward, -moveZ)
      .addScaledVector(camRight, moveX);

    if (p.dodgeTimer > 0) {
      p.mesh.position.addScaledVector(p.dodgeDir, 13.8 * dt);
      p.mesh.userData.parts.bodyPivot.rotation.x = 0.55;
    } else {
      p.mesh.userData.parts.bodyPivot.rotation.x = THREE.MathUtils.lerp(p.mesh.userData.parts.bodyPivot.rotation.x, 0, 0.25);
      if (moveDir.lengthSq() > 0.001) {
        moveDir.normalize();
        // Committed attack recovery slows movement significantly so swings have weight
        const spd = p.attackTimer > 0 ? p.speed * 0.2 : p.speed;
        p.mesh.position.addScaledVector(moveDir, spd * dt);
        if (p.attackTimer <= 0) {
          p.facing = Math.atan2(moveDir.x, moveDir.z);
        }
        p.walkPhase += dt * (p.attackTimer > 0 ? 4 : 13);
      }
    }

    // Apply velocity impulse & damping
    p.mesh.position.addScaledVector(p.vel, dt);
    p.vel.multiplyScalar(Math.pow(0.06, dt));

    // Clamp to arena walls & keep out of podium solid box when in classroom
    const b = this.classroom.bounds;
    const pz = this.classroom.podiumZ ?? -10.8;
    p.mesh.position.x = THREE.MathUtils.clamp(p.mesh.position.x, b.minX, b.maxX);
    p.mesh.position.z = THREE.MathUtils.clamp(p.mesh.position.z, b.minZ, b.maxZ);
    if (this.classroom.currentArena === 'classroom' && Math.abs(p.mesh.position.x) < 1.75 && p.mesh.position.z < pz + 0.9 && p.mesh.position.z > pz - 0.9) {
      if (p.mesh.position.z > pz) p.mesh.position.z = pz + 0.9;
      else p.mesh.position.z = pz - 0.9;
    }
    p.mesh.rotation.y = p.facing;

    // Animate limbs & weapon swing
    const parts = p.mesh.userData.parts;
    const moving = moveDir.lengthSq() > 0.01 && p.dodgeTimer <= 0;
    parts.leftLeg.rotation.x = moving ? Math.sin(p.walkPhase) * 0.65 : 0;
    parts.rightLeg.rotation.x = moving ? -Math.sin(p.walkPhase) * 0.65 : 0;
    parts.leftArm.rotation.x = moving ? -Math.sin(p.walkPhase) * 0.5 : 0;

    if (p.attackTimer > 0) {
      const tier = WEAPONS[this.weaponId] || WEAPONS.pointer;
      const dur = (p.comboStep === 3 ? 0.48 : 0.34) / (tier.speedMul || 1);
      const progress = Math.min(1, (1 - p.attackTimer / dur) * 1.35);
      if (tier.dualWield) {
        // Dual-wielding glowing traffic batons: alternating flurry + X-cross finisher!
        if (p.comboStep === 1) {
          parts.rightArm.rotation.x = -1.7 + progress * 2.5;
          parts.leftArm.rotation.x = -0.5;
        } else if (p.comboStep === 2) {
          parts.leftArm.rotation.x = -1.7 + progress * 2.5;
          parts.rightArm.rotation.x = -0.5;
        } else {
          parts.rightArm.rotation.x = -2.4 + progress * 3.1;
          parts.leftArm.rotation.x = -2.4 + progress * 3.1;
        }
      } else if (p.comboStep === 1) {
        parts.rightArm.rotation.x = -1.6 + progress * 2.4;
        parts.rightArm.rotation.z = -0.6 + progress * 1.4;
      } else if (p.comboStep === 2) {
        parts.rightArm.rotation.x = -1.2 + progress * 1.6;
        parts.rightArm.rotation.z = 1.1 - progress * 2.2;
      } else {
        parts.rightArm.rotation.x = -2.6 + progress * 3.4;
        parts.rightArm.rotation.z = 0;
      }
    } else {
      parts.rightArm.rotation.x = THREE.MathUtils.lerp(parts.rightArm.rotation.x, -0.35, 0.2);
      parts.rightArm.rotation.z = THREE.MathUtils.lerp(parts.rightArm.rotation.z, 0, 0.2);
    }

    // Blink during invulnerability
    p.mesh.visible = p.invulnTimer <= 0 || Math.floor(time * 24) % 2 === 0;
    if (p.mesh.userData.aura.visible) {
      p.mesh.userData.aura.rotation.z = time * 5;
      const s = 1 + Math.sin(time * 12) * 0.1;
      p.mesh.userData.aura.scale.set(s, s, 1);
    }
  }

  _updateWeaponPickup(dt, time) {
    if (!this.weaponPickup || !this.player) return;
    const wp = this.weaponPickup;
    wp.itemPivot.rotation.y += dt * 2.2;
    wp.itemPivot.position.y = 1.05 + Math.sin(time * 4.2) * 0.16;
    const pulse = 1 + Math.sin(time * 5.5) * 0.12;
    wp.ring.scale.set(pulse, pulse, 1);

    const dist = Math.hypot(
      this.player.mesh.position.x - wp.pos.x,
      this.player.mesh.position.z - wp.pos.z
    );
    if (dist < 1.85) {
      const pickedId = wp.weaponId;
      const wData = WEAPONS[pickedId];
      this.setWeapon(pickedId);
      this.scene.remove(wp.group);
      this.weaponPickup = null;

      sound.playUpgrade();
      this.cb.flashScreen('rgba(253, 224, 71, 0.4)');
      this.classroom.spawnParticles(this.player.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0)), 0xfbbf24, 24, 7.5);
      this.cb.spawnFloat(
        this.player.mesh.position.clone().add(new THREE.Vector3(0, 2.35, 0)),
        `✨ Lv.${wData.tier}【${wData.name}】攻 ${wData.damage}！`,
        'crit'
      );
      if (this.cb.onWeaponPickup) this.cb.onWeaponPickup(pickedId);
    }
  }

  _updateEnemies(dt, time) {
    const p = this.player;
    const b = this.classroom.bounds;

    for (const e of this.enemies) {
      if (e.dead) {
        // Knocked out: fall cleanly and lie flat on the floor without spinning!
        e.deathTimer = Math.max(0, e.deathTimer - dt);
        if (e.mesh.position.y > 0.22 || e.vel.y > 0) {
          e.vel.y -= 20 * dt;
          e.mesh.position.addScaledVector(e.vel, dt);
        } else {
          e.mesh.position.x += e.vel.x * dt;
          e.mesh.position.z += e.vel.z * dt;
          e.vel.x *= Math.pow(0.015, dt);
          e.vel.z *= Math.pow(0.015, dt);
        }
        if (e.mesh.position.y <= 0.22) {
          e.mesh.position.y = 0.22;
          e.vel.y = 0;
        }
        // Smoothly fall flat onto back (rotation.x -> -PI/2, rotation.z -> 0)
        e.mesh.rotation.x = THREE.MathUtils.lerp(e.mesh.rotation.x, -Math.PI / 2, Math.min(1, dt * 11));
        e.mesh.rotation.z = THREE.MathUtils.lerp(e.mesh.rotation.z, 0, Math.min(1, dt * 11));
        e.mesh.position.x = THREE.MathUtils.clamp(e.mesh.position.x, b.minX, b.maxX);
        e.mesh.position.z = THREE.MathUtils.clamp(e.mesh.position.z, b.minZ, b.maxZ);
        continue;
      }

      // Hit flash feedback
      if (e.hitFlash > 0) {
        e.hitFlash -= dt;
        e.mesh.scale.setScalar(e.scale * (1 + Math.sin(e.hitFlash * 35) * 0.1));
      } else {
        e.mesh.scale.setScalar(e.scale);
      }

      // Boss orbiting halo animation (Monolith & Education Bureau Chief)
      if (e.mesh.userData.parts.orbitRing) {
        e.mesh.userData.parts.orbitRing.rotation.y += dt * (e.ai === 'bureauChief' ? 2.8 : 2.2);
        if (e.ai === 'monolith') {
          e.mesh.userData.parts.bodyPivot.position.y = Math.sin(time * 3) * 0.22;
        }
      }

      e.vel.multiplyScalar(Math.pow(0.05, dt));
      e.mesh.position.addScaledVector(e.vel, dt);

      if (e.staggerTimer > 0) {
        e.staggerTimer -= dt;
        e.mesh.position.x = THREE.MathUtils.clamp(e.mesh.position.x, b.minX, b.maxX);
        e.mesh.position.z = THREE.MathUtils.clamp(e.mesh.position.z, b.minZ, b.maxZ);
        continue;
      }

      const toP = new THREE.Vector3(p.mesh.position.x - e.mesh.position.x, 0, p.mesh.position.z - e.mesh.position.z);
      const dist = toP.length();
      const dir = dist > 0.01 ? toP.clone().normalize() : new THREE.Vector3(0, 0, 1);
      e.mesh.rotation.y = Math.atan2(dir.x, dir.z);

      e.attackCooldown -= dt;
      e.specialCooldown -= dt;

      if (e.state === 'windup') {
        e.stateTimer -= dt;
        // Raise arm telegraph!
        e.mesh.userData.parts.rightArm.rotation.x = -2.2;
        if (e.stateTimer <= 0) {
          // Execute melee lunge!
          e.vel.addScaledVector(dir, 10.5);
          e.mesh.userData.parts.rightArm.rotation.x = 0.6;
          if (dist < 2.25 + e.radius) {
            this._damagePlayer(e.damage, dir);
          }
          e.state = 'chase';
          e.attackCooldown = 0.78 + Math.random() * 0.65;
        }
      } else {
        // Movement per AI style (colleagues stay within engaging distance instead of endlessly kiting!)
        let desiredDist = 1.6;
        if (e.ai === 'colleague') desiredDist = 2.6;
        if (e.ai === 'monolith') desiredDist = 4.6;

        if (dist > desiredDist + 0.35) {
          e.mesh.position.addScaledVector(dir, e.speed * dt);
          e.walkPhase += dt * 10;
        } else if (e.ai === 'colleague' && dist < 1.9) {
          // Gentle sidestep instead of infinite backpedaling
          const sideSign = (e.walkPhase % 2 > 1) ? 1 : -1;
          e.mesh.position.x += -dir.z * sideSign * e.speed * 0.42 * dt;
          e.mesh.position.z += dir.x * sideSign * e.speed * 0.42 * dt;
          e.walkPhase += dt * 7;
        }

        // Leg/arm walk cycle
        if (e.ai !== 'monolith') {
          e.mesh.userData.parts.leftLeg.rotation.x = Math.sin(e.walkPhase) * 0.5;
          e.mesh.userData.parts.rightLeg.rotation.x = -Math.sin(e.walkPhase) * 0.5;
          e.mesh.userData.parts.rightArm.rotation.x = THREE.MathUtils.lerp(e.mesh.userData.parts.rightArm.rotation.x, -0.3, 0.15);
        }

        // Trigger melee attack when close (randomized windup jitter!)
        if (dist < 2.1 + e.radius && e.attackCooldown <= 0) {
          e.state = 'windup';
          e.stateTimer = 0.28 + Math.random() * 0.14;
        }

        // Signature special attacks per character!
        if (e.specialCooldown <= 0) {
          this._doEnemySpecial(e, p, dist);
        }
      }

      // Soft separation between enemies
      for (const other of this.enemies) {
        if (other === e || other.dead) continue;
        const dx = e.mesh.position.x - other.mesh.position.x;
        const dz = e.mesh.position.z - other.mesh.position.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.01 && d < 1.25) {
          e.mesh.position.x += (dx / d) * dt * 2.5;
          e.mesh.position.z += (dz / d) * dt * 2.5;
        }
      }

      e.mesh.position.x = THREE.MathUtils.clamp(e.mesh.position.x, b.minX, b.maxX);
      e.mesh.position.z = THREE.MathUtils.clamp(e.mesh.position.z, b.minZ, b.maxZ);
    }
  }

  _doEnemySpecial(e, p, dist) {
    const floatPos = e.mesh.position.clone().add(new THREE.Vector3(0, 2.2 * e.scale, 0));
    const aliveCount = this.enemies.filter((x) => !x.dead).length;
    const crowdFactor = aliveCount > 2 ? 1.55 : 1.0;
    const b = this.classroom.bounds;

    if (e.ai === 'student') {
      this._spawnEnemyProjectile(e, 'airplane', 11.5, 9, true);
      if (Math.random() < 0.5) this.cb.spawnFloat(floatPos, '接我的超音速紙飛機！', 'speech');
      e.specialCooldown = (3.3 + Math.random() * 1.2) * crowdFactor;
    } else if (e.ai === 'colleague') {
      this._spawnEnemyProjectile(e, 'exam', 10.6, 10, true);
      if (Math.random() < 0.45) this.cb.spawnFloat(floatPos, '這疊考卷順便幫我改！', 'speech');
      e.specialCooldown = (3.4 + Math.random() * 1.4) * crowdFactor;
    } else if (e.ai === 'parent') {
      if (Math.random() < 0.42 && dist < 5.5) {
        this._spawnHazard(e.mesh.position, 2.9, 1.15, 13, 'WeChat 語音轟炸！');
        this.cb.spawnFloat(floatPos, 'WeChat 家長群語音轟炸！！', 'speech');
        sound.playBossWarn();
      } else {
        this._spawnEnemyProjectile(e, 'screenshot', 11.2, 12, true);
        if (Math.random() < 0.5) this.cb.spawnFloat(floatPos, '我已經截圖發群組了！', 'speech');
      }
      e.specialCooldown = (3.4 + Math.random() * 1.2) * crowdFactor;
    } else if (e.ai === 'director') {
      if (Math.random() < 0.62) {
        this.cb.spawnFloat(floatPos, '天降 50 頁評鑑公文山！', 'speech');
        sound.playBossWarn();
        const drops = aliveCount > 1 ? 2 : 3;
        for (let i = 0; i < drops; i++) {
          const offset = i === 0
            ? new THREE.Vector3(0, 0, 0)
            : new THREE.Vector3((Math.random() - 0.5) * 4.8, 0, (Math.random() - 0.5) * 4.8);
          const target = p.mesh.position.clone().add(offset);
          target.x = THREE.MathUtils.clamp(target.x, b.minX + 1.5, b.maxX - 1.5);
          target.z = THREE.MathUtils.clamp(target.z, b.minZ + 1.5, b.maxZ - 1.5);
          this._spawnHazard(target, 1.65, 1.2, 15, '公文壓頂！', 0xfef3c7);
        }
      } else {
        this._spawnEnemyProjectile(e, 'exam', 12.2, 14, true);
        this.cb.spawnFloat(floatPos, '簽核公文飛鏢！', 'speech');
      }
      e.specialCooldown = (3.3 + Math.random() * 0.8) * (aliveCount > 1 ? 1.3 : 1.0);
    } else if (e.ai === 'principal') {
      // Balanced Principal boss: tighter fair AoE radius & damage, clear deflect window!
      const roll = Math.random();
      if (roll < 0.42) {
        this.cb.spawnFloat(floatPos, '接招！黃金標竿獎盃！（可彈反！）', 'speech');
        sound.playBossWarn();
        this._spawnEnemyProjectile(e, 'trophy', 11.6, 16, true);
      } else if (roll < 0.72) {
        this.cb.spawnFloat(floatPos, '三小時朝會致詞光環！！', 'speech');
        sound.playBossWarn();
        this._spawnHazard(e.mesh.position, 3.5, 1.35, 16, '朝會昏迷！');
      } else {
        this.cb.spawnFloat(floatPos, '共體時艱・空頭支票雨！', 'speech');
        sound.playBossWarn();
        for (let i = 0; i < 3; i++) {
          const offset = i === 0
            ? new THREE.Vector3(0, 0, 0)
            : new THREE.Vector3((Math.random() - 0.5) * 6.2, 0, (Math.random() - 0.5) * 6.2);
          const target = p.mesh.position.clone().add(offset);
          target.x = THREE.MathUtils.clamp(target.x, b.minX + 1.5, b.maxX - 1.5);
          target.z = THREE.MathUtils.clamp(target.z, b.minZ + 1.5, b.maxZ - 1.5);
          this._spawnHazard(target, 1.45, 1.25, 14, '空頭支票！', 0xfbbf24);
        }
      }
      e.specialCooldown = 3.2 + Math.random() * 0.7;
    } else if (e.ai === 'bureauChief') {
      // Balanced Bureau Chief boss: fair smaller AoE radius & tuned damage, rewarding deflects & dodges!
      const roll = Math.random();
      if (roll < 0.45) {
        this.cb.spawnFloat(floatPos, '【最高退件官印】（快揮教鞭彈反！）', 'speech');
        sound.playBossWarn();
        this._spawnEnemyProjectile(e, 'redStamp', 11.8, 17, true);
        if (e.hp < e.maxHp * 0.6) {
          setTimeout(() => {
            if (this.active && !e.dead) this._spawnEnemyProjectile(e, 'redStamp', 12.4, 17, true);
          }, 460);
        }
      } else if (roll < 0.78) {
        this.cb.spawnFloat(floatPos, '【全國評鑑・紅印隕石雨】！', 'speech');
        sound.playBossWarn();
        for (let i = 0; i < 4; i++) {
          const target = i === 0
            ? p.mesh.position.clone()
            : p.mesh.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 8.5, 0, (Math.random() - 0.5) * 8.5));
          target.x = THREE.MathUtils.clamp(target.x, b.minX + 1.8, b.maxX - 1.8);
          target.z = THREE.MathUtils.clamp(target.z, b.minZ + 1.8, b.maxZ - 1.8);
          this._spawnHazard(target, 1.55, 1.3, 16, '全國視導！', 0xef4444);
        }
      } else {
        this.cb.spawnFloat(floatPos, '【考績丙等衝擊波】！！', 'speech');
        sound.playBossWarn();
        const dashDir = new THREE.Vector3(p.mesh.position.x - e.mesh.position.x, 0, p.mesh.position.z - e.mesh.position.z).normalize();
        e.vel.addScaledVector(dashDir, 13.5);
        this._spawnHazard(p.mesh.position.clone(), 3.0, 1.2, 17, '考績丙等！');
      }
      e.specialCooldown = 3.1 + Math.random() * 0.7;
    } else if (e.ai === 'monolith') {
      const roll = Math.random();
      if (roll < 0.45) {
        this.cb.spawnFloat(floatPos, '【退件紅印連發】（快用教鞭彈反！）', 'speech');
        sound.playBossWarn();
        this._spawnEnemyProjectile(e, 'redStamp', 11.5, 24, true);
      } else {
        this.cb.spawnFloat(floatPos, '【9,999 頁佐證資料隕石雨】！', 'speech');
        sound.playBossWarn();
        for (let i = 0; i < 5; i++) {
          const target = i === 0
            ? p.mesh.position.clone()
            : new THREE.Vector3((Math.random() - 0.5) * 18, 0, (Math.random() - 0.5) * 14);
          this._spawnHazard(target, 2.05, 1.2, 22, '補件轟炸！', 0xef4444);
        }
      }
      e.specialCooldown = 2.75;
    } else {
      e.specialCooldown = 4.0;
    }
  }

  _updateProjectiles(dt) {
    const p = this.player;
    const b = this.classroom.bounds;

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.life -= dt;
      proj.mesh.position.addScaledVector(proj.vel, dt);
      proj.mesh.rotation.y += 11 * dt;
      proj.mesh.rotation.x += 5 * dt;

      let remove = proj.life <= 0 ||
        proj.mesh.position.x < b.minX - 1 || proj.mesh.position.x > b.maxX + 1 ||
        proj.mesh.position.z < b.minZ - 1 || proj.mesh.position.z > b.maxZ + 1;

      if (!remove && proj.fromPlayer) {
        for (const e of this.enemies) {
          if (e.dead) continue;
          const d = Math.hypot(e.mesh.position.x - proj.mesh.position.x, e.mesh.position.z - proj.mesh.position.z);
          if (d < e.radius + proj.radius) {
            const dir = proj.vel.clone().setY(0).normalize();
            this._damageEnemy(e, proj.damage, dir, proj.deflected ? 13 : 6.5, proj.deflected || proj.kind === 'triangle');
            if (proj.kind === 'eraser') {
              // Chalk dust explosion
              this.classroom.spawnParticles(proj.mesh.position, 0xffffff, 18, 6.5);
            }
            if (proj.bouncesLeft > 0) {
              proj.bouncesLeft--;
              const next = this._getNearestEnemy(proj.mesh.position, e);
              if (next) {
                const nd = new THREE.Vector3(next.mesh.position.x - proj.mesh.position.x, 0, next.mesh.position.z - proj.mesh.position.z).normalize();
                proj.vel.copy(nd).multiplyScalar(17);
              } else {
                remove = true;
              }
            } else {
              remove = true;
            }
            break;
          }
        }
      } else if (!remove && !proj.fromPlayer) {
        const d = Math.hypot(p.mesh.position.x - proj.mesh.position.x, p.mesh.position.z - proj.mesh.position.z);
        if (d < 0.72 + proj.radius) {
          const dir = proj.vel.clone().setY(0).normalize();
          this._damagePlayer(proj.damage, dir);
          remove = true;
        }
      }

      if (remove) {
        this.scene.remove(proj.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  _updateHazards(dt) {
    const p = this.player;
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const h = this.hazards[i];
      h.elapsed += dt;
      const ratio = Math.min(1, h.elapsed / h.duration);
      h.fill.scale.setScalar(Math.max(0.05, ratio));
      h.fill.material.opacity = 0.16 + ratio * 0.42;

      if (h.fallingMesh) {
        h.fallingMesh.position.y = THREE.MathUtils.lerp(11, 0.5, Math.pow(ratio, 2.2));
        h.fallingMesh.rotation.y += dt * 4;
      }

      if (h.elapsed >= h.duration) {
        // Trigger explosion!
        sound.playCrash();
        this.addShake(0.24, 0.16);
        this.classroom.spawnParticles(h.pos.clone().add(new THREE.Vector3(0, 0.5, 0)), 0xff5252, 16, 7);
        this.classroom.kickFurniture(h.pos, h.radius, 8.5, () => this._countProp());

        const d = Math.hypot(p.mesh.position.x - h.pos.x, p.mesh.position.z - h.pos.z);
        if (d < h.radius + 0.3) {
          const dir = new THREE.Vector3(p.mesh.position.x - h.pos.x, 0, p.mesh.position.z - h.pos.z).normalize();
          this._damagePlayer(h.damage, dir);
        }

        this.scene.remove(h.ring, h.fill);
        if (h.fallingMesh) this.scene.remove(h.fallingMesh);
        this.hazards.splice(i, 1);
      }
    }
  }

  _updateSlashRings(dt) {
    for (let i = this.slashRings.length - 1; i >= 0; i--) {
      const s = this.slashRings[i];
      s.life -= dt;
      const t = Math.max(0, s.life / s.maxLife);
      s.mesh.material.opacity = t * 0.85;
      s.mesh.scale.setScalar(1 + (1 - t) * 0.25);
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        this.slashRings.splice(i, 1);
      }
    }
  }

  _updateBystanders(dt, time) {
    if (this.classroom.currentArena !== 'classroom') return;
    const b = this.classroom.bounds;
    for (const by of this.classroom.bystanders) {
      if (by.panicking) {
        by.panicTimer -= dt;
        by.vel.y -= 18 * dt;
        by.mesh.position.addScaledVector(by.vel, dt);
        if (by.mesh.position.y < 0) {
          by.mesh.position.y = 0;
          by.vel.y = 0;
          by.vel.x *= 0.86;
          by.vel.z *= 0.86;
        }
        by.mesh.position.x = THREE.MathUtils.clamp(by.mesh.position.x, b.minX, b.maxX);
        by.mesh.position.z = THREE.MathUtils.clamp(by.mesh.position.z, b.minZ, b.maxZ);
        by.mesh.rotation.y += dt * 7;
        if (by.panicTimer <= 0) by.panicking = false;
      } else {
        // Cheer and watch the player!
        by.mesh.position.y = Math.abs(Math.sin(time * 5 + by.homePos.x)) * 0.14;
        if (this.player) {
          const dx = this.player.mesh.position.x - by.mesh.position.x;
          const dz = this.player.mesh.position.z - by.mesh.position.z;
          by.mesh.rotation.y = Math.atan2(dx, dz);
        }
        by.shoutCooldown -= dt;
        if (by.shoutCooldown <= 0) {
          by.shoutCooldown = 6.5 + Math.random() * 6;
          const line = BYSTANDER_CHEERS[Math.floor(Math.random() * BYSTANDER_CHEERS.length)];
          this.cb.spawnFloat(by.mesh.position.clone().add(new THREE.Vector3(0, 2.2, 0)), line, 'speech');
        }
      }
    }
  }

  _updateCamera(dt) {
    const p = this.player;
    if (!p) return;

    const dist = 8.6;
    const height = 5.8;
    const targetCamPos = new THREE.Vector3(
      p.mesh.position.x + Math.sin(this.cameraYaw) * dist,
      p.mesh.position.y + height,
      p.mesh.position.z + Math.cos(this.cameraYaw) * dist
    );
    // Keep camera inside spacious classroom walls
    const b = this.classroom.bounds;
    targetCamPos.x = THREE.MathUtils.clamp(targetCamPos.x, b.minX - 0.4, b.maxX + 0.4);
    targetCamPos.z = THREE.MathUtils.clamp(targetCamPos.z, b.minZ - 1.2, b.maxZ + 0.6);

    this.classroom.camera.position.lerp(targetCamPos, Math.min(1, dt * 8.5));

    const lookAt = new THREE.Vector3(p.mesh.position.x, p.mesh.position.y + 1.0, p.mesh.position.z);
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const s = this.shakeIntensity * (this.shakeTime / 0.25);
      lookAt.x += (Math.random() - 0.5) * s * 2;
      lookAt.y += (Math.random() - 0.5) * s * 2;
    }
    this.classroom.camera.lookAt(lookAt);
  }

  _emitHud() {
    if (!this.cb.onHudUpdate || !this.player) return;
    const alive = this.enemies.filter((e) => !e.dead);
    const totalHp = this.enemies.reduce((sum, e) => sum + e.hp, 0);
    const totalMaxHp = this.enemies.reduce((sum, e) => sum + e.maxHp, 0) || 1;
    this.cb.onHudUpdate({
      playerHp: this.player.hp,
      playerMaxHp: this.player.maxHp,
      dodgeCd: this.player.dodgeCooldown,
      throwCd: this.player.throwCooldown,
      overdrive: this.overdrive,
      targetName: this.waveTitle || (this.bossEnemy ? this.bossEnemy.name : ''),
      targetHp: totalHp,
      targetMaxHp: totalMaxHp,
      aliveCount: alive.length
    });
  }
}
