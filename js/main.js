import * as THREE from 'three';
import { ClassroomScene } from './scene.js';
import { createCharacterModel } from './models.js';
import { CombatSystem } from './combat.js';
import {
  RANDOM_EVENTS,
  RANDOM_TWISTS,
  ESCALATION_WAVES,
  PRINCIPAL_DESK_EVENT,
  DESK_CATEGORY_ORDER,
  CATEGORY_ARENA,
  WEAPONS,
  DESK_WHISPERS,
  getAngerStage,
  calcAcceptBP,
  calcRefuseBP,
  calcRefuseAnger
} from './stages.js';
import { sound } from './audio.js';

// ===== DOM References =====
const canvas = document.getElementById('game-canvas');
const bloodVignette = document.getElementById('blood-vignette');
const flashOverlay = document.getElementById('flash-overlay');
const floatingLayer = document.getElementById('floating-texts');

const topHud = document.getElementById('top-hud');
const stageBadge = document.getElementById('stage-badge');
const weaponBadge = document.getElementById('weapon-badge');
const bpPanelEl = document.querySelector('.bp-panel');
const bpValueEl = document.getElementById('bp-value');
const bpBarFill = document.getElementById('bp-bar-fill');
const angerStageLabel = document.getElementById('anger-stage-label');
const angerValueEl = document.getElementById('anger-value');
const angerBarFill = document.getElementById('anger-bar-fill');
const btnSound = document.getElementById('btn-sound');
const btnHelp = document.getElementById('btn-help');

const titleScreen = document.getElementById('title-screen');
const btnStart = document.getElementById('btn-start');

const deskUi = document.getElementById('desk-ui');
const speakerRole = document.getElementById('speaker-role');
const speakerName = document.getElementById('speaker-name');
const dialogueText = document.getElementById('dialogue-text');
const deskStampBar = document.getElementById('desk-stamp-bar');
const replyContinueBar = document.getElementById('reply-continue-bar');
const btnReplyContinue = document.getElementById('btn-reply-continue');
const replyContinueSub = document.getElementById('reply-continue-sub');
const storyEngageBar = document.getElementById('story-engage-bar');
const btnStoryFight = document.getElementById('btn-story-fight');
const storyFightSub = document.getElementById('story-fight-sub');
const btnAccept = document.getElementById('btn-accept');
const btnRefuse = document.getElementById('btn-refuse');
const btnDossier = document.getElementById('btn-dossier');

const dossierModal = document.getElementById('dossier-modal');
const dossierContent = document.getElementById('dossier-content');
const btnCloseDossier = document.getElementById('btn-close-dossier');

const helpModal = document.getElementById('help-modal');
const btnCloseHelp = document.getElementById('btn-close-help');

const cutinBanner = document.getElementById('cutin-banner');
const cutinSub = document.getElementById('cutin-sub');
const cutinMain = document.getElementById('cutin-main');

const combatHud = document.getElementById('combat-hud');
const bossNameEl = document.getElementById('boss-name');
const bossStatusTag = document.getElementById('boss-status-tag');
const bossHpFill = document.getElementById('boss-hp-fill');
const enemyCountRow = document.getElementById('enemy-count-row');
const comboBox = document.getElementById('combo-box');
const comboNum = document.getElementById('combo-num');
const playerHpText = document.getElementById('player-hp-text');
const playerHpFill = document.getElementById('player-hp-fill');
const pillDodge = document.getElementById('pill-dodge');
const cdDodge = document.getElementById('cd-dodge');
const pillThrow = document.getElementById('pill-throw');
const cdThrow = document.getElementById('cd-throw');
const pillOverdrive = document.getElementById('pill-overdrive');

const defeatModal = document.getElementById('defeat-modal');
const defeatQuote = document.getElementById('defeat-quote');
const btnRetryFight = document.getElementById('btn-retry-fight');
const btnRetryDesk = document.getElementById('btn-retry-desk');

const newspaperModal = document.getElementById('newspaper-modal');
const newsIssue = document.getElementById('news-issue');
const newsStamp = document.getElementById('news-stamp');
const newsHeadline = document.getElementById('news-headline');
const newsBody = document.getElementById('news-body');
const pollRefuse = document.getElementById('poll-refuse');
const pollAccept = document.getElementById('poll-accept');
const newsStatsGrid = document.getElementById('news-stats-grid');
const statProps = document.getElementById('stat-props');
const statCombo = document.getElementById('stat-combo');
const statParry = document.getElementById('stat-parry');
const statBp = document.getElementById('stat-bp');
const btnNextStage = document.getElementById('btn-next-stage');

const endingScreen = document.getElementById('ending-screen');
const endingTitle = document.getElementById('ending-title');
const endingDesc = document.getElementById('ending-desc');
const endingStats = document.getElementById('ending-stats');
const btnPlayAgain = document.getElementById('btn-play-again');
const btnBackTitle = document.getElementById('btn-back-title');

// Mobile controls
const joystickZone = document.getElementById('joystick-zone');
const joystickKnob = document.getElementById('joystick-knob');
const mBtnLock = document.getElementById('m-btn-lock');
const mBtnAttack = document.getElementById('m-btn-attack');
const mBtnDodge = document.getElementById('m-btn-dodge');
const mBtnThrow = document.getElementById('m-btn-throw');
const mCdDodge = document.getElementById('m-cd-dodge');
const mCdThrow = document.getElementById('m-cd-throw');

// ===== Game State =====
const classroom = new ClassroomScene(canvas);
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

const state = {
  phase: 'DAILY', // DAILY | ESCALATION
  mode: 'TITLE',  // TITLE | DESK | STORY_INTRO | TRANSITION | BRAWL | NEWSPAPER | DEFEAT | ENDING
  screenEnteredAt: performance.now(),
  hasFoughtOnce: false, // Keeps combat secret until the player discovers it!
  dayCount: 0,
  deskStepIdx: 0,
  waveIdx: 0,
  currentRandomEvent: null,
  usedEventIds: new Set(),
  factionAnger: { student: 0, colleague: 0, parent: 0, director: 0, principal: 0 },
  factionAccepted: { student: 0, colleague: 0, parent: 0, director: 0, principal: 0 },
  factionRefusedNames: { student: [], colleague: [], parent: [], director: [], principal: [] },
  lastRefusedName: '',
  campusAnger: 0, // 0..100 Dual gauge: Campus Public Anger!
  climaxTrigger: 'bp', // 'bp' (Teacher Overwork Snap) | 'anger' (Campus Uprising Siege)
  deskWhisperTimer: 3.5,
  currentWaveConfig: null,
  pendingReplyAction: null,
  currentTypingFullText: '',
  bp: 0,
  weaponId: 'pointer',
  weaponsCollected: new Set(['pointer']),
  brawlsWon: 0,
  acceptsCount: 0,
  refusesCount: 0,
  totalPropsDamaged: 0,
  totalParries: 0,
  bestCombo: 0,
  lastResolution: 'refuse',
  lastFightFirstStrike: false,
  lastFightOverdrive: false,
  pendingEscalation: false,
  visitorMesh: null,
  visitorAngry: false,
  typingTimer: null,
  deskLocked: false
};

const input = {
  keys: new Set(),
  joyX: 0,
  joyZ: 0,
  moveX: 0,
  moveZ: 0,
  draggingCamera: false,
  lastPointerX: 0
};

function setMode(nextMode) {
  state.mode = nextMode;
  state.screenEnteredAt = performance.now();
}

function revealCombatSecrets() {
  if (state.hasFoughtOnce) return;
  state.hasFoughtOnce = true;
  weaponBadge.classList.remove('hidden');
  newsStatsGrid.classList.remove('hidden');
  document.querySelectorAll('.combat-help-item').forEach((el) => el.classList.remove('hidden'));
}

// ===== Floating Text & Flash Helpers =====
function spawnFloat(worldPos, text, variant = '') {
  const proj = classroom.projectToScreen(worldPos);
  if (!proj.visible) return;
  const el = document.createElement('div');
  el.className = `float-text ${variant}`;
  el.textContent = text;
  el.style.left = `${Math.max(40, Math.min(window.innerWidth - 40, proj.x))}px`;
  el.style.top = `${Math.max(50, Math.min(window.innerHeight - 50, proj.y))}px`;
  floatingLayer.appendChild(el);
  window.setTimeout(() => el.remove(), variant === 'speech' ? 1650 : 920);
}

function flashScreen(color = 'rgba(255,255,255,0.45)') {
  flashOverlay.style.background = color;
  flashOverlay.style.opacity = '1';
  window.setTimeout(() => {
    flashOverlay.style.opacity = '0';
  }, 110);
}

function showCutin(sub, main, durationMs = 1150) {
  return new Promise((resolve) => {
    cutinSub.textContent = sub;
    cutinMain.textContent = main;
    cutinBanner.classList.remove('hidden');
    window.setTimeout(() => {
      cutinBanner.classList.add('hidden');
      resolve();
    }, durationMs);
  });
}

// ===== Ordered-by-Tier Random Visitor Picker (Students -> Parents -> Directors -> Principal, with Teachers interspersed!) =====
function drawNextDeskVisitor() {
  const cat = DESK_CATEGORY_ORDER[state.deskStepIdx] || 'director';
  state.deskStepIdx++;

  if (cat === 'principal') {
    return { ...PRINCIPAL_DESK_EVENT };
  }

  let pool = RANDOM_EVENTS.filter((e) => e.category === cat && !state.usedEventIds.has(e.id));
  if (pool.length === 0) {
    pool = RANDOM_EVENTS.filter((e) => e.category === cat);
  }
  const base = pool[Math.floor(Math.random() * pool.length)];
  state.usedEventIds.add(base.id);

  const catTwists = RANDOM_TWISTS[base.category];
  const twists = catTwists ? (catTwists[base.gender] || catTwists.male) : null;
  const enemyClone = {
    ...base.enemy,
    hp: Math.round(base.enemy.hp * (0.94 + Math.random() * 0.16)),
    backup: base.enemy.backup
      ? {
          ...base.enemy.backup,
          count: Math.max(1, base.enemy.backup.count + (Math.random() < 0.35 ? 1 : 0))
        }
      : null
  };

  let dialogue = base.dialogue;
  if (twists && Math.random() < 0.65) {
    const ps = twists.postscripts[Math.floor(Math.random() * twists.postscripts.length)];
    dialogue = `${dialogue} ${ps}`;
  }

  let dossier = base.dossier;
  if (twists && Math.random() < 0.72) {
    const note = twists.extraNotes[Math.floor(Math.random() * twists.extraNotes.length)];
    dossier = `${dossier}\n\n${note}`;
  }

  return {
    ...base,
    dialogue,
    dossier,
    enemy: enemyClone
  };
}

// ===== Combat System Instance =====
const combat = new CombatSystem(classroom, {
  spawnFloat,
  flashScreen,
  onPropDamaged: () => {
    state.totalPropsDamaged++;
  },
  onParry: () => {
    state.totalParries++;
  },
  onWeaponPickup: (weaponId) => {
    state.weaponId = weaponId;
    state.weaponsCollected.add(weaponId);
    updateTopHud();
  },
  onEnemyKO: (enemy) => {
    // Knocking out enemies relieves a bit of Blood Pressure during daily mode!
    if (state.phase === 'DAILY' && !state.pendingEscalation) {
      const relief = enemy.isMain ? 6 : 3;
      state.bp = Math.max(0, state.bp - relief);
      updateTopHud();
      const pos = enemy.mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0));
      spawnFloat(pos, '舒壓！血壓下降', 'parry');
    }
  },
  onCombo: (count) => {
    if (count > state.bestCombo) state.bestCombo = count;
    if (count >= 2) {
      comboBox.classList.remove('hidden');
      comboNum.textContent = String(count);
      comboBox.style.animation = 'none';
      void comboBox.offsetWidth;
      comboBox.style.animation = '';
    } else {
      comboBox.classList.add('hidden');
    }
  },
  onHudUpdate: (hud) => {
    const hpPct = Math.max(0, (hud.playerHp / hud.playerMaxHp) * 100);
    playerHpFill.style.width = `${hpPct}%`;
    playerHpText.textContent = `${Math.ceil(hud.playerHp)} / ${hud.playerMaxHp}`;

    bossNameEl.textContent = hud.targetName;
    bossHpFill.style.width = `${Math.max(0, (hud.targetHp / hud.targetMaxHp) * 100)}%`;
    enemyCountRow.textContent = `剩餘人數：${hud.aliveCount} 人`;

    if (hud.dodgeCd > 0) {
      pillDodge.classList.add('cooling');
      cdDodge.textContent = `${hud.dodgeCd.toFixed(1)}s`;
      mBtnDodge.classList.add('cooling');
      mCdDodge.textContent = `${hud.dodgeCd.toFixed(1)}s`;
    } else {
      pillDodge.classList.remove('cooling');
      cdDodge.textContent = '就緒';
      mBtnDodge.classList.remove('cooling');
      mCdDodge.textContent = '閃避';
    }

    if (hud.throwCd > 0) {
      pillThrow.classList.add('cooling');
      cdThrow.textContent = `${hud.throwCd.toFixed(1)}s`;
      mBtnThrow.classList.add('cooling');
      mCdThrow.textContent = `${hud.throwCd.toFixed(1)}s`;
    } else {
      pillThrow.classList.remove('cooling');
      cdThrow.textContent = '就緒';
      mBtnThrow.classList.remove('cooling');
      mCdThrow.textContent = '丟道具';
    }

    pillOverdrive.classList.toggle('hidden', !hud.overdrive);
  },
  onVictory: async (stats) => {
    state.brawlsWon++;
    combatHud.classList.add('hidden');
    comboBox.classList.add('hidden');
    sound.stopBgm();

    if (state.phase === 'ESCALATION') {
      showEscalationNewspaper(stats);
    } else {
      showDailyNewspaper('refuse', stats);
    }
  },
  onDefeat: () => {
    setMode('DEFEAT');
    sound.stopBgm();
    if (state.phase === 'ESCALATION') {
      const wave = ESCALATION_WAVES[state.waveIdx];
      defeatQuote.textContent = wave.defeatQuote;
    } else {
      defeatQuote.textContent = `你在與 ${state.currentRandomEvent.name} 的交鋒中體力耗盡，被迫多接了十堂代課……`;
    }
    defeatModal.classList.remove('hidden');
  }
});

function updateTopHud() {
  if (state.phase === 'ESCALATION') {
    const wave = ESCALATION_WAVES[state.waveIdx] || ESCALATION_WAVES[0];
    stageBadge.textContent = wave.stageLabel;
  } else {
    const arenaLabels = {
      classroom: '🏫 教室',
      teachersOffice: '🏢 教師辦公室',
      schoolGate: '🏟️ 校門操場',
      principalOffice: '🏛️ 校長室',
      bureauOffice: '⚡ 教育局局長室'
    };
    const loc = arenaLabels[classroom.currentArena] || '🏫 教室';
    stageBadge.textContent = `${loc}｜第 ${state.dayCount} 位`;
  }

  const w = WEAPONS[state.weaponId] || WEAPONS.pointer;
  weaponBadge.textContent = w.tier > 0
    ? `武器 Lv.${w.tier}｜${w.name}（攻 ${w.damage}）`
    : `道具｜${w.name}（攻 ${w.damage}）`;

  const clampedBp = Math.min(100, Math.round(state.bp));
  const stackCount = classroom.paperStacks.length;
  const stackText = stackCount > 0 ? ` 📄${stackCount}` : '';
  bpValueEl.textContent = state.phase === 'ESCALATION' && state.climaxTrigger === 'bp'
    ? `MAX!${stackText}`
    : `${clampedBp}%${stackText}`;
  bpBarFill.style.width = `${state.phase === 'ESCALATION' && state.climaxTrigger === 'bp' ? 100 : clampedBp}%`;

  const clampedAnger = Math.min(100, Math.round(state.campusAnger));
  const angerStage = getAngerStage(state.phase === 'ESCALATION' && state.climaxTrigger === 'anger' ? 100 : clampedAnger);
  angerStageLabel.textContent = angerStage.label;
  angerValueEl.textContent = state.phase === 'ESCALATION' && state.climaxTrigger === 'anger' ? 'MAX!' : `${clampedAnger}%`;
  angerBarFill.style.width = `${state.phase === 'ESCALATION' && state.climaxTrigger === 'anger' ? 100 : clampedAnger}%`;

  if (bpPanelEl) {
    bpPanelEl.classList.toggle('anger-critical', clampedAnger >= 70 || state.phase === 'ESCALATION');
  }

  bloodVignette.classList.remove('warn', 'critical');
  if (state.phase === 'ESCALATION' || state.bp >= 80 || state.campusAnger >= 80) {
    bloodVignette.classList.add('critical');
  } else if (state.bp >= 50 || state.campusAnger >= 45) {
    bloodVignette.classList.add('warn');
  }
}

// ===== Visitor & Desk Stage Flow =====
function removeVisitor() {
  if (state.visitorMesh) {
    classroom.scene.remove(state.visitorMesh);
    state.visitorMesh = null;
  }
}

function typeDialogue(fullText, pitch) {
  if (state.typingTimer) clearInterval(state.typingTimer);
  // Strip outer speaking quotes 「」 so dialogue renders clean without quote marks
  const cleanText = String(fullText || '').replace(/^「+|」+$/g, '');
  state.currentTypingFullText = cleanText;
  dialogueText.textContent = '';
  let idx = 0;
  state.typingTimer = window.setInterval(() => {
    idx++;
    dialogueText.textContent = cleanText.slice(0, idx);
    if (idx % 3 === 1 && idx < cleanText.length) {
      sound.playVoiceBlip(pitch);
    }
    if (idx >= cleanText.length) {
      clearInterval(state.typingTimer);
      state.typingTimer = null;
    }
  }, 22);
}

function finishTypingNow() {
  if (!state.typingTimer) return false;
  clearInterval(state.typingTimer);
  state.typingTimer = null;
  dialogueText.textContent = state.currentTypingFullText;
  return true;
}

function waitForReplyContinue(text, pitch, subLabel, onContinue) {
  setMode('DESK_REPLY');
  state.pendingReplyAction = onContinue;
  deskStampBar.classList.add('hidden');
  storyEngageBar.classList.add('hidden');
  btnDossier.classList.add('hidden');
  replyContinueSub.textContent = subLabel || '按空白鍵或點擊繼續';
  replyContinueBar.classList.remove('hidden');
  typeDialogue(text, pitch);
}

function proceedFromDeskReply() {
  if (state.mode !== 'DESK_REPLY') return;
  // First press finishes typewriter if still typing; next press advances!
  if (finishTypingNow()) return;
  const fn = state.pendingReplyAction;
  state.pendingReplyAction = null;
  replyContinueBar.classList.add('hidden');
  if (fn) fn();
}

function resetRunStats() {
  state.dayCount = 0;
  state.deskStepIdx = 0;
  state.waveIdx = 0;
  state.currentRandomEvent = null;
  state.usedEventIds = new Set();
  state.factionAnger = { student: 0, colleague: 0, parent: 0, director: 0, principal: 0 };
  state.factionAccepted = { student: 0, colleague: 0, parent: 0, director: 0, principal: 0 };
  state.factionRefusedNames = { student: [], colleague: [], parent: [], director: [], principal: [] };
  state.lastRefusedName = '';
  state.campusAnger = 0;
  state.climaxTrigger = 'bp';
  state.currentWaveConfig = null;
  state.pendingReplyAction = null;
  state.bp = 0;
  state.weaponId = 'pointer';
  state.weaponsCollected = new Set(['pointer']);
  state.brawlsWon = 0;
  state.acceptsCount = 0;
  state.refusesCount = 0;
  state.totalPropsDamaged = 0;
  state.totalParries = 0;
  state.bestCombo = 0;
  state.pendingEscalation = false;
  state.lastFightOverdrive = false;
  classroom.clearPaperworkStacks();
}

function startRandomMode() {
  sound.ensureContext();
  resetRunStats();
  state.phase = 'DAILY';
  titleScreen.classList.add('hidden');
  endingScreen.classList.add('hidden');
  topHud.classList.remove('hidden');
  enterNextRandomVisitor();
}

function enterNextRandomVisitor() {
  state.phase = 'DAILY';
  setMode('DESK');
  state.deskLocked = false;
  state.visitorAngry = false;
  state.dayCount++;

  combat.cleanup();
  removeVisitor();

  const ev = drawNextDeskVisitor();
  state.currentRandomEvent = ev;

  // Switch 3D scene dynamically to match the visitor's role (Classroom / Teachers' Office / School Gate / Principal Office)!
  const arenaId = CATEGORY_ARENA[ev.category] || 'classroom';
  classroom.setArena(arenaId);
  classroom.setPodiumVisible(true);
  if (arenaId === 'classroom') {
    classroom.setAtmosphere('normal');
  }
  updateTopHud();

  const visitor = createCharacterModel(ev.modelType, ev.gender);
  visitor.scale.setScalar(ev.category === 'principal' ? 0.96 : 0.86);
  visitor.position.set(0, 0, classroom.podiumZ + 2.55);
  visitor.rotation.y = Math.PI;
  classroom.scene.add(visitor);
  state.visitorMesh = visitor;

  speakerRole.textContent = ev.role;
  speakerRole.style.background = ev.roleColor;
  speakerName.textContent = ev.name;

  // At high Campus Anger (💢 連署抗議), append the intimidating cross-visitor line at the END of their dialogue!
  const angerStage = getAngerStage(state.campusAnger);
  let openingDialogue = ev.dialogue;
  if (angerStage.level >= 3 && state.lastRefusedName && ev.category !== 'principal') {
    const endingTaunt = ev.gender === 'female'
      ? `對了，聽說你剛把 ${state.lastRefusedName} 氣到摔門？人家倒要看看你敢不敢拒絕我！`
      : `對了，聽說你剛把 ${state.lastRefusedName} 氣到摔門？我倒要看看你敢不敢拒絕我！`;
    openingDialogue = `${openingDialogue} ${endingTaunt}`;
    state.visitorAngry = true;
    if (visitor.userData.parts.angryGroup) visitor.userData.parts.angryGroup.visible = true;
  }

  btnDossier.classList.remove('hidden');
  deskStampBar.classList.remove('hidden');
  replyContinueBar.classList.add('hidden');
  storyEngageBar.classList.add('hidden');

  dossierContent.textContent = ev.dossier;

  deskUi.classList.remove('hidden');
  combatHud.classList.add('hidden');
  newspaperModal.classList.add('hidden');
  defeatModal.classList.add('hidden');
  dossierModal.classList.add('hidden');

  typeDialogue(openingDialogue, ev.voicePitch);
  sound.startBgm('desk');
}

async function triggerCampusEscalation() {
  state.pendingEscalation = false;
  state.phase = 'ESCALATION';
  state.waveIdx = 0;
  setMode('TRANSITION');
  revealCombatSecrets();
  updateTopHud();

  sound.playSnapAlarm();
  flashScreen('rgba(255, 20, 20, 0.65)');
  classroom.setAtmosphere('overdrive');
  deskUi.classList.add('hidden');
  newspaperModal.classList.add('hidden');

  if (state.climaxTrigger === 'anger') {
    await showCutin('🤬 全校民怨沸騰 100%！！', '全校衝進教室・全面圍攻老師！！', 1550);
  } else {
    await showCutin('🔥 過勞血壓爆表 100%！！', '老師理智斷線・主動掀翻全校！！', 1550);
  }
  enterEscalationInterlude(0);
}

async function handleDeskDecision(action) {
  if (state.mode !== 'DESK' || state.deskLocked) return;
  state.deskLocked = true;
  dossierModal.classList.add('hidden');

  const ev = state.currentRandomEvent;
  const isPrincipalDesk = ev.category === 'principal';
  classroom.animateDeskStamp(action);

  if (action === 'accept') {
    sound.playStamp(false);
    classroom.addPaperworkStack();
    setTimeout(() => sound.playPaperThud(), 160);

    state.bp += calcAcceptBP(ev.absurdity);
    state.factionAccepted[ev.category] = (state.factionAccepted[ev.category] || 0) + 1;
    // Accepting slightly calms public anger!
    state.campusAnger = Math.max(0, state.campusAnger - 4);
    if (isPrincipalDesk && state.bp < 100 && state.campusAnger < 100) state.bp = 100;
    state.acceptsCount++;
    updateTopHud();

    // Trigger A: Teacher Blood Pressure hits 100% -> Overwork Snap!
    if (state.bp >= 100) {
      state.pendingEscalation = true;
      state.climaxTrigger = 'bp';
      state.lastResolution = 'refuse';
      sound.playSnapAlarm();
      flashScreen('rgba(255, 20, 20, 0.58)');
      classroom.setAtmosphere('overdrive');

      if (state.visitorMesh) {
        state.visitorAngry = true;
        if (state.visitorMesh.userData.parts.angryGroup) {
          state.visitorMesh.userData.parts.angryGroup.visible = true;
        }
        classroom.spawnParticles(new THREE.Vector3(0, 2.0, classroom.podiumZ + 2.55), 0xff3b30, 18, 6);
      }

      if (isPrincipalDesk) {
        waitForReplyContinue(
          '你……你額頭青筋怎麼爆成那樣？！快來人啊！全校學生先給我攔住老師！！',
          ev.voicePitch + 40,
          '按空白鍵繼續',
          () => triggerCampusEscalation()
        );
        return;
      }

      waitForReplyContinue(
        '等、等一下！你不是答應了嗎？怎麼突然抄起講台上的教鞭——別過來啊！！',
        ev.voicePitch + 60,
        '按空白鍵繼續',
        async () => {
          setMode('TRANSITION');
          await showCutin('🔥 血壓爆表 100%！！', '老師理智斷線・忍無可忍！！', 1200);
          launchDailyBrawl({ firstStrikeBonus: true, overdrive: true, playerMaxHp: 100 });
        }
      );
      return;
    }

    state.lastResolution = 'accept';
    waitForReplyContinue(ev.acceptReply, ev.voicePitch + 40, '按空白鍵查看快報', () => {
      deskUi.classList.add('hidden');
      sound.stopBgm();
      showDailyNewspaper('accept', { maxCombo: 0, parries: 0, propsDamaged: 0 });
    });
  } else if (action === 'refuse') {
    sound.playStamp(true);
    state.refusesCount++;
    state.factionAnger[ev.category] = (state.factionAnger[ev.category] || 0) + 1;
    state.factionRefusedNames[ev.category].push(ev.name.split('（')[0]);
    state.lastRefusedName = ev.name.split('（')[0];

    state.campusAnger += calcRefuseAnger(ev.absurdity);
    state.bp += calcRefuseBP(ev.absurdity);
    if (isPrincipalDesk && state.bp < 100 && state.campusAnger < 100) state.campusAnger = 100;
    updateTopHud();

    const newStage = getAngerStage(state.campusAnger);

    if (state.visitorMesh) {
      state.visitorAngry = true;
      if (state.visitorMesh.userData.parts.angryGroup) {
        state.visitorMesh.userData.parts.angryGroup.visible = true;
      }
      const headPos = new THREE.Vector3(0, 2.25, classroom.podiumZ + 2.55);
      classroom.spawnParticles(headPos, 0xff3b30, 16, 5.5);
      spawnFloat(headPos, `${newStage.label}！`, 'crit');
    }

    // Dual Trigger Check: Either Campus Anger >= 100% (Trigger B) OR Teacher BP >= 100% (Trigger A)!
    const angerOverflow = state.campusAnger >= 100;
    const bpOverflow = state.bp >= 100;
    if (angerOverflow || bpOverflow) {
      state.pendingEscalation = true;
      state.climaxTrigger = angerOverflow ? 'anger' : 'bp';
      state.lastResolution = 'refuse';
      sound.playSnapAlarm();
      flashScreen('rgba(255, 20, 20, 0.58)');
      classroom.setAtmosphere('overdrive');

      const snapLine = angerOverflow
        ? '夠了！！全校都受夠你整天拒絕大家了！大家衝進來，今天非要老師給個交代不可！！'
        : ev.refuseReply;

      waitForReplyContinue(snapLine, ev.voicePitch - 30, '按空白鍵繼續', async () => {
        if (isPrincipalDesk) {
          await triggerCampusEscalation();
          return;
        }
        setMode('TRANSITION');
        if (angerOverflow) {
          await showCutin('🤬 全校民怨 100%・民怨沸騰！！', '忍無可忍・衝上講台圍攻老師！！', 1250);
          launchDailyBrawl({ firstStrikeBonus: false, overdrive: false, playerMaxHp: 125 });
        } else {
          await showCutin('🔥 血壓爆表 100%！！', '老師理智斷線・全面開戰！！', 1200);
          launchDailyBrawl({ firstStrikeBonus: true, overdrive: true, playerMaxHp: 100 });
        }
      });
      return;
    }

    // Normal refusal: Keep visitor's angry reply visible until user presses Space / Continue!
    state.lastResolution = 'refuse_calm';
    flashScreen('rgba(255, 60, 40, 0.22)');
    waitForReplyContinue(ev.refuseReply, ev.voicePitch - 35, '按空白鍵查看快報', () => {
      deskUi.classList.add('hidden');
      sound.stopBgm();
      showDailyNewspaper('refuse_calm', { maxCombo: 0, parries: 0, propsDamaged: 0 });
    });
  }
}

function launchDailyBrawl({ firstStrikeBonus = false, overdrive = false, playerMaxHp = 100 } = {}) {
  revealCombatSecrets();
  setMode('BRAWL');
  state.lastFightFirstStrike = firstStrikeBonus;
  state.lastFightOverdrive = overdrive;
  state.lastFightMaxHp = playerMaxHp;

  const ev = state.currentRandomEvent;
  removeVisitor();
  deskUi.classList.add('hidden');
  defeatModal.classList.add('hidden');
  combatHud.classList.remove('hidden');

  const fightArena = CATEGORY_ARENA[ev.category] || 'classroom';
  classroom.setArena(fightArena);
  classroom.setPodiumVisible(fightArena === 'classroom');
  if (fightArena === 'classroom') {
    classroom.setAtmosphere(overdrive ? 'overdrive' : 'normal');
  }
  bossStatusTag.textContent = state.climaxTrigger === 'anger' ? '🤬 全校圍攻' : '🔥 過勞暴走';

  combat.startFight(ev, {
    weaponId: state.weaponId,
    overdrive,
    firstStrikeBonus,
    playerMaxHp
  });
  sound.startBgm('boss');
}

// ===== Direction 2: Build Wave Scaled by That Faction's Anger OR Guilt! =====
function buildScaledWave(wave) {
  const cat = wave.category;
  const fAnger = state.factionAnger[cat] || 0;
  const fAccepted = state.factionAccepted[cat] || 0;
  const refusedNames = state.factionRefusedNames[cat] || [];
  let spawns = wave.spawns.map((s) => ({ ...s }));
  let dialogue = wave.storyDialogue;
  let moodTag = '';

  if (spawns.length > 1) {
    if (fAnger === 0 && fAccepted > 0) {
      // You swallowed all their outrageous requests and now YOU snapped at them!
      // They're guilty & panicked trying to hold you back (NOT "going easy on you"!)
      const reducedCount = Math.max(2, Math.round(spawns.length * 0.72));
      spawns = spawns.slice(0, reducedCount).map((s) => ({
        ...s,
        hp: Math.round(s.hp * 0.88)
      }));
      dialogue = wave.guiltyDialogue || wave.storyDialogue;
      moodTag = '（😱 心虛慌亂・連忙阻攔）';
    } else if (fAnger >= 2) {
      // You refused them repeatedly -> furious reinforcements (capped cleanly for colleagues/directors!)
      const extraCount = (cat === 'director' || cat === 'colleague') ? 1 : 2;
      const template = spawns[spawns.length - 1];
      for (let i = 0; i < extraCount; i++) {
        spawns.push({
          ...template,
          name: `暴怒增援${i + 1}`,
          isMain: false
        });
      }
      spawns = spawns.map((s) => ({
        ...s,
        hp: Math.round(s.hp * 1.12),
        speed: s.speed * 1.04,
        damage: Math.round(s.damage * 1.08)
      }));
      const namesStr = refusedNames.length > 0 ? `連 ${refusedNames.join('、')} 都被你氣走！` : '';
      dialogue = `${namesStr}${wave.furiousDialogue || wave.storyDialogue}`;
      moodTag = '（🤬 怨氣爆表・增援加碼！）';
    } else if (refusedNames.length > 0) {
      dialogue = `你剛剛居然敢拒絕 ${refusedNames[0]}！${wave.storyDialogue}`;
      moodTag = '（😠 心懷怨氣）';
    }
  } else if (cat === 'principal' || cat === 'bureauChief') {
    if (state.campusAnger >= 100) {
      spawns[0].hp = Math.round(spawns[0].hp * 1.08);
      moodTag = '（🤬 全校民怨加持）';
    }
  }

  return {
    ...wave,
    spawns,
    dialogue,
    displayTitle: `${wave.speakerName}（${spawns.length} 人）${moodTag}`
  };
}

// ===== Campus Crisis Escalation Flow (Zero "主線" labels!) =====
function enterEscalationInterlude(waveIdx) {
  state.phase = 'ESCALATION';
  state.waveIdx = waveIdx;
  setMode('STORY_INTRO');
  state.visitorAngry = true;

  combat.cleanup();
  removeVisitor();

  const rawWave = ESCALATION_WAVES[waveIdx];
  const scaled = buildScaledWave(rawWave);
  state.currentWaveConfig = scaled;

  // Switch into each wave's dedicated 3D arena (Classroom / Teachers' Office / School Gate Field / Principal Office / Bureau HQ!)
  const waveArena = scaled.arena || 'classroom';
  classroom.setArena(waveArena);
  classroom.setPodiumVisible(waveArena === 'classroom');
  if (waveArena === 'classroom') {
    classroom.setAtmosphere('overdrive');
  }
  updateTopHud();

  const leader = createCharacterModel(scaled.modelType, scaled.gender);
  leader.scale.setScalar(waveIdx >= 4 ? 1.0 : 0.88);
  const leaderZ = (scaled.arena || 'classroom') === 'classroom' ? classroom.podiumZ + 2.6 : -4.8;
  leader.position.set(0, 0, leaderZ);
  leader.rotation.y = Math.PI;
  if (leader.userData.parts.angryGroup) leader.userData.parts.angryGroup.visible = true;
  classroom.scene.add(leader);
  state.visitorMesh = leader;

  speakerRole.textContent = scaled.role;
  speakerRole.style.background = scaled.roleColor;
  speakerName.textContent = scaled.displayTitle;
  storyFightSub.textContent = '按空白鍵開始';

  btnDossier.classList.add('hidden');
  deskStampBar.classList.add('hidden');
  replyContinueBar.classList.add('hidden');
  storyEngageBar.classList.remove('hidden');

  deskUi.classList.remove('hidden');
  combatHud.classList.add('hidden');
  newspaperModal.classList.add('hidden');
  defeatModal.classList.add('hidden');

  typeDialogue(scaled.dialogue, scaled.voicePitch);
  sound.startBgm('boss');
}

async function launchEscalationWave() {
  if (state.mode !== 'STORY_INTRO') return;
  setMode('TRANSITION');
  const wave = state.currentWaveConfig || buildScaledWave(ESCALATION_WAVES[state.waveIdx]);

  deskUi.classList.add('hidden');
  await showCutin(wave.cutinSub, wave.cutinMain, 1100);

  setMode('BRAWL');
  removeVisitor();
  defeatModal.classList.add('hidden');
  combatHud.classList.remove('hidden');

  const isBpSnap = state.climaxTrigger === 'bp';
  bossStatusTag.textContent = wave.isHeavy ? '高度警戒' : (isBpSnap ? '🔥 過勞暴走' : '🤬 圍攻防守');

  combat.startFight(wave, {
    weaponId: state.weaponId,
    overdrive: isBpSnap,
    firstStrikeBonus: isBpSnap,
    playerMaxHp: isBpSnap ? 100 : 125,
    spawns: wave.spawns,
    waveTitle: wave.displayTitle
  });
  sound.startBgm(wave.isHeavy ? 'boss' : 'brawl');
}

// ===== Newspapers & Ending =====
function showDailyNewspaper(resolution, fightStats) {
  setMode('NEWSPAPER');
  const ev = state.currentRandomEvent;

  newsIssue.textContent = `第 ${state.dayCount} 號`;
  if (resolution === 'refuse_calm') {
    const angerStage = getAngerStage(state.campusAnger);
    newsStamp.textContent = angerStage.label.replace(/^[^\s]+\s/, '');
    newsHeadline.textContent = `【校內傳聞】${ev.name}遭老師一口回絕 氣沖沖摔門離去`;
    newsBody.textContent = `面對離譜要求，當事教師果斷蓋下拒絕章。目前校園氛圍已進入「${angerStage.label}」，${ev.role}私下正在群組裡瘋狂抱怨……`;
  } else {
    const entry = ev.news[resolution] || ev.news.refuse;
    newsStamp.textContent = entry.stamp;
    newsHeadline.textContent = entry.headline;
    newsBody.textContent = entry.body;
  }

  const refusePct = 76 + ((state.dayCount * 7) % 18);
  const acceptPct = 100 - refusePct;
  pollRefuse.style.width = `${refusePct}%`;
  pollRefuse.textContent = `拒絕 ${refusePct}%`;
  pollAccept.style.width = `${acceptPct}%`;
  pollAccept.textContent = `答應 ${acceptPct}%`;

  statProps.textContent = `${fightStats.propsDamaged} 件`;
  statCombo.textContent = `${fightStats.maxCombo}`;
  statParry.textContent = `${fightStats.parries} 次`;
  statBp.textContent = state.pendingEscalation ? '100%!' : `${Math.min(100, Math.round(state.bp))}%`;

  if (state.pendingEscalation) {
    newsStamp.textContent = '全校失控';
    btnNextStage.textContent = '下一關（Space）→';
  } else {
    btnNextStage.textContent = '下一位（Space）→';
  }
  newspaperModal.classList.remove('hidden');
}

function showEscalationNewspaper(fightStats) {
  setMode('NEWSPAPER');
  const wave = ESCALATION_WAVES[state.waveIdx];
  const entry = wave.news;

  newsIssue.textContent = `特報第 ${state.waveIdx + 1} 號`;
  newsStamp.textContent = entry.stamp;
  newsHeadline.textContent = entry.headline;
  newsBody.textContent = entry.body;

  const refusePct = entry.pollRefusePct;
  const acceptPct = 100 - refusePct;
  pollRefuse.style.width = `${refusePct}%`;
  pollRefuse.textContent = `力挺老師 ${refusePct}%`;
  pollAccept.style.width = `${acceptPct}%`;
  pollAccept.textContent = acceptPct > 0 ? `${acceptPct}%` : '';

  statProps.textContent = `${fightStats.propsDamaged} 件`;
  statCombo.textContent = `${fightStats.maxCombo}`;
  statParry.textContent = `${fightStats.parries} 次`;
  statBp.textContent = 'MAX';

  if (state.waveIdx >= ESCALATION_WAVES.length - 1) {
    btnNextStage.textContent = '🏆 查看學期總結（Space）→';
  } else {
    btnNextStage.textContent = '下一關（Space）→';
  }
  newspaperModal.classList.remove('hidden');
}

function showEnding() {
  setMode('ENDING');
  newspaperModal.classList.add('hidden');
  topHud.classList.add('hidden');
  bloodVignette.classList.remove('warn', 'critical');
  combat.cleanup();
  removeVisitor();
  classroom.setArena('classroom');
  classroom.setPodiumVisible(true);
  classroom.setAtmosphere('normal');
  sound.playSchoolBell();

  const hiddenFound = Math.max(0, state.weaponsCollected.size - 1);
  let title = '改寫教育史的・隨心所欲大宗師';
  let desc =
    '歷經無數荒謬日常後徹底爆發，你一路放倒學生團、甩鍋同事、行政主任、家長會大軍、畫大餅校長，最終連教育局局長都遭你用教師節郵品退件！全城老師正式迎來準時放工的新紀元。';

  if (hiddenFound >= 5) {
    title = '五大神器制霸・傳說級收藏家老師';
    desc =
      '從愛的小手、巨型三角板、雙持交通指揮棒、十年奉獻水晶獎座到教師節紀念郵品冊全數收入囊中，你的教育哲學已臻化境！';
  } else if (state.totalParries >= 6) {
    title = '萬物皆可彈反・神級教鞭劍聖';
    desc =
      '從紙飛機、代課考卷、投訴截圖、黃金獎盃到教育局局長的最高退件官印，全都在你的揮擊下精準原路奉還！';
  } else if (state.totalPropsDamaged >= 45) {
    title = '校務處最恐懼的・拆遷系導師';
    desc =
      '你在各大場地展現驚天破壞力，成功改革了整個教育體制——唯一的小代價是學校得重買整批桌椅和影印機。';
  } else if (state.dayCount >= 7) {
    title = '忍耐到極限才爆發的・傳奇導師';
    desc =
      '你在日常裡接下了大量荒謬訪客的洗禮，直到徹底爆發才解放實力，連局長都擋不住你的積怨！';
  }

  endingTitle.textContent = title;
  endingDesc.textContent = desc;
  endingStats.innerHTML = `
    <div class="ending-stat-item"><span>接待訪客</span><strong>${state.dayCount} 位</strong></div>
    <div class="ending-stat-item"><span>勝場總計</span><strong>${state.brawlsWon} 場</strong></div>
    <div class="ending-stat-item"><span>最大連擊</span><strong>${state.bestCombo} HIT</strong></div>
    <div class="ending-stat-item"><span>成功彈反</span><strong>${state.totalParries} 次</strong></div>
    <div class="ending-stat-item"><span>損毀公物</span><strong>${state.totalPropsDamaged} 件</strong></div>
    <div class="ending-stat-item"><span>隱藏道具</span><strong>${hiddenFound} / 5</strong></div>
  `;

  endingScreen.classList.remove('hidden');
}

function handleNextStageClick() {
  if (state.mode !== 'NEWSPAPER') return;
  newspaperModal.classList.add('hidden');
  if (state.phase === 'ESCALATION') {
    if (state.waveIdx >= ESCALATION_WAVES.length - 1) {
      showEnding();
    } else {
      enterEscalationInterlude(state.waveIdx + 1);
    }
  } else if (state.pendingEscalation) {
    triggerCampusEscalation();
  } else {
    enterNextRandomVisitor();
  }
}

function retryCurrentFight() {
  defeatModal.classList.add('hidden');
  if (state.phase === 'ESCALATION') {
    setMode('STORY_INTRO');
    launchEscalationWave();
  } else {
    launchDailyBrawl({
      firstStrikeBonus: state.lastFightFirstStrike,
      overdrive: state.lastFightOverdrive,
      playerMaxHp: state.lastFightMaxHp || 100
    });
  }
}

// ===== UI Button Events =====
btnStart.addEventListener('click', () => startRandomMode());
btnAccept.addEventListener('click', () => handleDeskDecision('accept'));
btnRefuse.addEventListener('click', () => handleDeskDecision('refuse'));
btnReplyContinue.addEventListener('click', () => proceedFromDeskReply());
btnStoryFight.addEventListener('click', () => launchEscalationWave());

btnDossier.addEventListener('click', () => {
  sound.ensureContext();
  dossierModal.classList.toggle('hidden');
});
btnCloseDossier.addEventListener('click', () => dossierModal.classList.add('hidden'));

btnHelp.addEventListener('click', () => helpModal.classList.toggle('hidden'));
btnCloseHelp.addEventListener('click', () => helpModal.classList.add('hidden'));

btnSound.addEventListener('click', () => {
  const on = sound.toggle();
  btnSound.textContent = on ? '🔊 音效' : '🔇 靜音';
});

btnNextStage.addEventListener('click', () => handleNextStageClick());
btnRetryFight.addEventListener('click', () => retryCurrentFight());

btnRetryDesk.addEventListener('click', () => {
  defeatModal.classList.add('hidden');
  if (state.phase === 'ESCALATION') {
    enterEscalationInterlude(state.waveIdx);
  } else {
    if (state.pendingEscalation) {
      state.pendingEscalation = false;
      state.bp = Math.min(state.bp, 88);
      state.campusAnger = Math.min(state.campusAnger, 88);
    }
    enterNextRandomVisitor();
  }
});

btnPlayAgain.addEventListener('click', () => startRandomMode());
btnBackTitle.addEventListener('click', () => {
  endingScreen.classList.add('hidden');
  titleScreen.classList.remove('hidden');
  setMode('TITLE');
});

// ===== Keyboard & Mouse Controls =====
window.addEventListener('keydown', (e) => {
  const code = e.code;
  input.keys.add(code);

  // Guard against accidental Space skip right after a fight ends (280ms debounce)
  const canSpaceAdvance = performance.now() - state.screenEnteredAt > 280;

  if (state.mode === 'TITLE') {
    if ((code === 'Space' || code === 'Enter') && canSpaceAdvance) {
      e.preventDefault();
      startRandomMode();
    }
  } else if (state.mode === 'NEWSPAPER') {
    if ((code === 'Space' || code === 'Enter') && canSpaceAdvance) {
      e.preventDefault();
      handleNextStageClick();
    }
  } else if (state.mode === 'DEFEAT') {
    if ((code === 'Space' || code === 'Enter') && canSpaceAdvance) {
      e.preventDefault();
      retryCurrentFight();
    }
  } else if (state.mode === 'ENDING') {
    if ((code === 'Space' || code === 'Enter') && canSpaceAdvance) {
      e.preventDefault();
      startRandomMode();
    }
  } else if (state.mode === 'DESK_REPLY') {
    if ((code === 'Space' || code === 'Enter') && canSpaceAdvance) {
      e.preventDefault();
      proceedFromDeskReply();
    }
  } else if (state.mode === 'DESK') {
    if (code === 'Digit1') handleDeskDecision('accept');
    else if (code === 'Digit2') handleDeskDecision('refuse');
    else if (code === 'Tab') {
      e.preventDefault();
      dossierModal.classList.toggle('hidden');
    } else if (code === 'Escape') {
      dossierModal.classList.add('hidden');
      helpModal.classList.add('hidden');
    }
  } else if (state.mode === 'STORY_INTRO') {
    if ((code === 'Space' || code === 'Enter') && canSpaceAdvance) {
      e.preventDefault();
      launchEscalationWave();
    }
  } else if (state.mode === 'BRAWL') {
    if (code === 'Space') {
      e.preventDefault();
      combat.triggerAttack();
    } else if (code === 'KeyQ' || code === 'ShiftLeft') {
      e.preventDefault();
      combat.triggerDodge(getCurrentMoveWorldDir());
    } else if (code === 'KeyE') {
      e.preventDefault();
      combat.triggerThrow();
    }
  }
});

window.addEventListener('keyup', (e) => {
  input.keys.delete(e.code);
});

function getCurrentMoveWorldDir() {
  const camForward = new THREE.Vector3(-Math.sin(combat.cameraYaw), 0, -Math.cos(combat.cameraYaw));
  const camRight = new THREE.Vector3(Math.cos(combat.cameraYaw), 0, -Math.sin(combat.cameraYaw));
  return new THREE.Vector3()
    .addScaledVector(camForward, -input.moveZ)
    .addScaledVector(camRight, input.moveX);
}

let pointerDownPos = { x: 0, y: 0 };
let pointerMoved = false;

canvas.addEventListener('pointerdown', (e) => {
  sound.ensureContext();
  if (e.pointerType === 'touch') {
    document.body.classList.add('touch-device');
    if (state.mode === 'DESK') {
      pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, classroom.camera);
      const hits = raycaster.intersectObjects(classroom.deskDiscs, false);
      if (hits.length > 0 && hits[0].object.userData.deskAction) {
        handleDeskDecision(hits[0].object.userData.deskAction);
      }
    }
    return;
  }

  pointerDownPos = { x: e.clientX, y: e.clientY };
  pointerMoved = false;

  if (state.mode === 'DESK') {
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, classroom.camera);
    const hits = raycaster.intersectObjects(classroom.deskDiscs, false);
    if (hits.length > 0 && hits[0].object.userData.deskAction) {
      handleDeskDecision(hits[0].object.userData.deskAction);
      return;
    }
  }

  if (state.mode === 'BRAWL') {
    input.draggingCamera = true;
    input.lastPointerX = e.clientX;
  }
});

window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  if (state.mode === 'DESK') {
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, classroom.camera);
    const hits = raycaster.intersectObjects(classroom.deskDiscs, false);
    const hitObj = hits.length > 0 ? hits[0].object : null;
    for (const d of classroom.deskDiscs) {
      d.userData.hovered = d === hitObj;
    }
    canvas.style.cursor = hitObj ? 'pointer' : 'default';
    return;
  }

  if (state.mode === 'BRAWL' && input.draggingCamera) {
    const dx = e.clientX - input.lastPointerX;
    input.lastPointerX = e.clientX;
    if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 8) {
      pointerMoved = true;
    }
    combat.rotateCamera(-dx * 0.0065);
  }
});

window.addEventListener('pointerup', (e) => {
  if (e.pointerType === 'touch') return;
  if (state.mode === 'BRAWL' && input.draggingCamera) {
    input.draggingCamera = false;
    if (!pointerMoved && e.button === 0 && e.target === canvas) {
      combat.triggerAttack();
    }
  }
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ===== Mobile Multi-Touch: Virtual Joystick + Screen Swipe Camera + Action Buttons =====
window.addEventListener('touchstart', () => {
  document.body.classList.add('touch-device');
}, { once: true, passive: true });

let joyTouchId = null;
let camTouchId = null;
let camTouchLastX = 0;

canvas.addEventListener('touchstart', (e) => {
  if (state.mode !== 'BRAWL') return;
  for (const t of e.changedTouches) {
    if (t.identifier !== joyTouchId && camTouchId === null) {
      camTouchId = t.identifier;
      camTouchLastX = t.clientX;
      break;
    }
  }
}, { passive: true });

canvas.addEventListener('touchmove', (e) => {
  if (state.mode !== 'BRAWL' || camTouchId === null) return;
  for (const t of e.changedTouches) {
    if (t.identifier === camTouchId) {
      e.preventDefault();
      const dx = t.clientX - camTouchLastX;
      camTouchLastX = t.clientX;
      combat.rotateCamera(-dx * 0.0085);
      break;
    }
  }
}, { passive: false });

const clearCamTouch = (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === camTouchId) camTouchId = null;
  }
};
canvas.addEventListener('touchend', clearCamTouch, { passive: true });
canvas.addEventListener('touchcancel', clearCamTouch, { passive: true });

joystickZone.addEventListener('touchstart', (e) => {
  e.preventDefault();
  const t = e.changedTouches[0];
  joyTouchId = t.identifier;
  updateJoystick(t);
}, { passive: false });

joystickZone.addEventListener('touchmove', (e) => {
  e.preventDefault();
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) updateJoystick(t);
  }
}, { passive: false });

const resetJoystick = (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      joyTouchId = null;
      input.joyX = 0;
      input.joyZ = 0;
      joystickKnob.style.transform = 'translate(-50%, -50%)';
    }
  }
};
joystickZone.addEventListener('touchend', resetJoystick);
joystickZone.addEventListener('touchcancel', resetJoystick);

function updateJoystick(touch) {
  const rect = joystickZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = rect.width * 0.38;
  let dx = touch.clientX - cx;
  let dy = touch.clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  input.joyX = dx / maxR;
  input.joyZ = dy / maxR;
  joystickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
}

mBtnLock.addEventListener('touchstart', (e) => {
  e.preventDefault();
  sound.ensureContext();
  combat.snapCameraToNearestEnemy();
}, { passive: false });

mBtnAttack.addEventListener('touchstart', (e) => {
  e.preventDefault();
  sound.ensureContext();
  combat.triggerAttack();
}, { passive: false });

mBtnDodge.addEventListener('touchstart', (e) => {
  e.preventDefault();
  sound.ensureContext();
  combat.triggerDodge(getCurrentMoveWorldDir());
}, { passive: false });

mBtnThrow.addEventListener('touchstart', (e) => {
  e.preventDefault();
  sound.ensureContext();
  combat.triggerThrow();
}, { passive: false });

// ===== Main Animation Loop =====
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  let mx = input.joyX;
  let mz = input.joyZ;
  if (input.keys.has('KeyA')) mx -= 1;
  if (input.keys.has('KeyD')) mx += 1;
  if (input.keys.has('KeyW')) mz -= 1;
  if (input.keys.has('KeyS')) mz += 1;
  input.moveX = mx;
  input.moveZ = mz;

  if (state.mode === 'BRAWL') {
    if (input.keys.has('ArrowLeft')) combat.rotateCamera(2.1 * dt);
    if (input.keys.has('ArrowRight')) combat.rotateCamera(-2.1 * dt);
    combat.update(dt, input, elapsed);
  } else if (state.mode === 'DESK' || state.mode === 'DESK_REPLY' || state.mode === 'STORY_INTRO' || state.mode === 'TRANSITION') {
    const isPortrait = window.innerWidth < window.innerHeight;
    if (classroom.currentArena !== 'classroom' && state.mode === 'STORY_INTRO') {
      // Dramatic entrance framing for Teachers' Office / School Gate / Principal Office / Bureau HQ!
      const targetPos = isPortrait
        ? new THREE.Vector3(Math.sin(elapsed * 0.5) * 0.6, 2.8, -10.2)
        : new THREE.Vector3(Math.sin(elapsed * 0.5) * 0.8, 2.5, -9.4);
      const lookTarget = new THREE.Vector3(0, 1.35, -3.5);
      classroom.camera.position.lerp(targetPos, 0.12);
      classroom.camera.lookAt(lookTarget);
    } else {
      const pz = classroom.podiumZ;
      const targetPos = isPortrait
        ? new THREE.Vector3(Math.sin(elapsed * 0.7) * 0.05, 3.05, pz - 2.75)
        : new THREE.Vector3(Math.sin(elapsed * 0.7) * 0.08, 2.55, pz - 2.05);
      const lookTarget = isPortrait
        ? new THREE.Vector3(0, 0.94, pz + 0.95)
        : new THREE.Vector3(0, 1.24, pz + 1.55);
      classroom.camera.position.lerp(targetPos, 0.14);
      classroom.camera.lookAt(lookTarget);
    }

    if (state.visitorMesh) {
      if (state.visitorAngry) {
        state.visitorMesh.position.y = Math.abs(Math.sin(elapsed * 16)) * 0.25;
        state.visitorMesh.rotation.z = Math.sin(elapsed * 28) * 0.06;
      } else {
        state.visitorMesh.position.y = Math.abs(Math.sin(elapsed * 3.5)) * 0.05;
        state.visitorMesh.rotation.z = 0;
      }
      if (state.visitorMesh.userData.parts.orbitRing) {
        state.visitorMesh.userData.parts.orbitRing.rotation.y += dt * 2.2;
      }
    }

    // Direction 3: Classroom bystanders visibly react & whisper as Campus Anger rises!
    if (state.mode === 'DESK' && classroom.currentArena === 'classroom') {
      const aStage = getAngerStage(state.campusAnger);
      if (aStage.level >= 2) {
        const bounceSpeed = aStage.level >= 3 ? 11 : 6;
        const bounceAmp = aStage.level >= 3 ? 0.16 : 0.08;
        for (const by of classroom.bystanders) {
          by.mesh.position.y = Math.abs(Math.sin(elapsed * bounceSpeed + by.homePos.x)) * bounceAmp;
          if (by.mesh.userData.parts && by.mesh.userData.parts.angryGroup) {
            by.mesh.userData.parts.angryGroup.visible = aStage.level >= 3;
          }
        }
        state.deskWhisperTimer -= dt;
        if (state.deskWhisperTimer <= 0) {
          state.deskWhisperTimer = aStage.level >= 3 ? 3.2 : 4.8;
          const lines = DESK_WHISPERS[aStage.level >= 3 ? 3 : 2];
          const by = classroom.bystanders[Math.floor(Math.random() * classroom.bystanders.length)];
          if (by && lines) {
            const line = lines[Math.floor(Math.random() * lines.length)];
            spawnFloat(by.mesh.position.clone().add(new THREE.Vector3(0, 2.0, 0)), line, 'speech');
          }
        }
      }
    }
  } else {
    const angle = elapsed * 0.2;
    classroom.camera.position.set(Math.sin(angle) * 12.5, 6.4, Math.cos(angle) * 11.5);
    classroom.camera.lookAt(0, 1.6, -2.5);
  }

  classroom.updateEnvironment(dt, elapsed);
  classroom.render();
}

animate();
