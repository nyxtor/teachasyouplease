import * as THREE from 'three';
import { ClassroomScene } from './scene.js';
import { createCharacterModel } from './models.js';
import { CombatSystem } from './combat.js';
import { RANDOM_EVENTS, MAIN_STORY_WAVES, WEAPON_TIERS } from './stages.js';
import { sound } from './audio.js';

// ===== DOM References =====
const canvas = document.getElementById('game-canvas');
const bloodVignette = document.getElementById('blood-vignette');
const flashOverlay = document.getElementById('flash-overlay');
const floatingLayer = document.getElementById('floating-texts');

const topHud = document.getElementById('top-hud');
const stageBadge = document.getElementById('stage-badge');
const weaponBadge = document.getElementById('weapon-badge');
const bpValueEl = document.getElementById('bp-value');
const bpBarFill = document.getElementById('bp-bar-fill');
const bpHintEl = document.getElementById('bp-hint');
const btnSound = document.getElementById('btn-sound');
const btnHelp = document.getElementById('btn-help');

const titleScreen = document.getElementById('title-screen');
const btnStart = document.getElementById('btn-start');
const titleStageSelect = document.getElementById('title-stage-select');

const deskUi = document.getElementById('desk-ui');
const speakerRole = document.getElementById('speaker-role');
const speakerName = document.getElementById('speaker-name');
const dialogueText = document.getElementById('dialogue-text');
const requestMeta = document.getElementById('request-meta');
const deskStampBar = document.getElementById('desk-stamp-bar');
const storyEngageBar = document.getElementById('story-engage-bar');
const btnStoryFight = document.getElementById('btn-story-fight');
const storyFightSub = document.getElementById('story-fight-sub');
const acceptCostLabel = document.getElementById('accept-cost-label');
const refuseCostLabel = document.getElementById('refuse-cost-label');
const btnAccept = document.getElementById('btn-accept');
const btnRefuse = document.getElementById('btn-refuse');
const btnFlip = document.getElementById('btn-flip');
const btnDossier = document.getElementById('btn-dossier');

const dossierModal = document.getElementById('dossier-modal');
const dossierContent = document.getElementById('dossier-content');
const dossierTip = document.getElementById('dossier-tip');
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
  phase: 'RANDOM', // RANDOM | MAIN_STORY
  mode: 'TITLE',   // TITLE | DESK | STORY_INTRO | TRANSITION | BRAWL | NEWSPAPER | DEFEAT | ENDING
  dayCount: 0,
  storyWaveIdx: 0,
  currentRandomEvent: null,
  eventDeck: [],
  bp: 0,           // Blood Pressure 0..100+ (Slow buildup in RANDOM; >=100 triggers MAIN_STORY!)
  weaponLevel: 1,
  brawlsWon: 0,
  acceptsCount: 0,
  refusesCount: 0,
  totalPropsDamaged: 0,
  totalParries: 0,
  bestCombo: 0,
  lastResolution: 'refuse', // accept | refuse | mainWave
  lastFightFirstStrike: false,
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

function showCutin(sub, main, durationMs = 1200) {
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

// ===== Shuffled Random Event Deck (No immediate repeats!) =====
function drawNextRandomEvent() {
  if (state.eventDeck.length === 0) {
    state.eventDeck = [...RANDOM_EVENTS];
    for (let i = state.eventDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.eventDeck[i], state.eventDeck[j]] = [state.eventDeck[j], state.eventDeck[i]];
    }
    // Avoid immediate repeat across deck refill
    if (state.currentRandomEvent && state.eventDeck[state.eventDeck.length - 1].id === state.currentRandomEvent.id) {
      state.eventDeck.unshift(state.eventDeck.pop());
    }
  }
  return state.eventDeck.pop();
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
    enemyCountRow.textContent = `剩餘對手：${hud.aliveCount} 人`;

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

    // Check weapon awakening!
    const nextWeaponLevel = computeWeaponLevel();
    if (nextWeaponLevel > state.weaponLevel) {
      state.weaponLevel = nextWeaponLevel;
      updateTopHud();
      sound.playUpgrade();
      const tier = WEAPON_TIERS[state.weaponLevel - 1];
      await showCutin('教鞭覺醒！！', `解鎖【${tier.name}】！`, 1450);
    }

    if (state.phase === 'MAIN_STORY') {
      showMainStoryNewspaper(stats);
    } else {
      showRandomNewspaper('refuse', stats);
    }
  },
  onDefeat: () => {
    state.mode = 'DEFEAT';
    sound.stopBgm();
    if (state.phase === 'MAIN_STORY') {
      const wave = MAIN_STORY_WAVES[state.storyWaveIdx];
      defeatQuote.textContent = wave.defeatQuote;
    } else {
      defeatQuote.textContent = `「你在與 ${state.currentRandomEvent.name} 的交鋒中體力耗盡，被迫多接了十堂代課……」`;
    }
    defeatModal.classList.remove('hidden');
  }
});

function computeWeaponLevel() {
  if (state.phase === 'MAIN_STORY') {
    if (state.storyWaveIdx >= 3) return 3;
    if (state.storyWaveIdx >= 1) return 2;
  }
  if (state.brawlsWon >= 4) return 3;
  if (state.brawlsWon >= 2) return 2;
  return 1;
}

function updateTopHud() {
  if (state.phase === 'MAIN_STORY') {
    const wave = MAIN_STORY_WAVES[state.storyWaveIdx] || MAIN_STORY_WAVES[0];
    stageBadge.textContent = wave.stageLabel;
  } else {
    stageBadge.textContent = `🎲 隨機日常｜第 ${state.dayCount} 位訪客`;
  }

  const tier = WEAPON_TIERS[state.weaponLevel - 1];
  weaponBadge.textContent = `武器 Lv.${tier.level}｜${tier.name}`;

  const clampedBp = Math.min(100, Math.round(state.bp));
  bpValueEl.textContent = state.phase === 'MAIN_STORY' ? 'MAX 暴走!' : `${clampedBp}%`;
  bpBarFill.style.width = `${state.phase === 'MAIN_STORY' ? 100 : clampedBp}%`;

  bloodVignette.classList.remove('warn', 'critical');
  if (state.phase === 'MAIN_STORY') {
    bloodVignette.classList.add('critical');
    bpHintEl.textContent = '🔥 主線暴走連戰中！（攻 +35%｜全校鎮壓模式）';
  } else if (state.bp >= 75) {
    bloodVignette.classList.add('critical');
    bpHintEl.textContent = '⚠️ 血壓快爆表了！達 100% 立刻引爆【全校大暴走主線】！';
  } else if (state.bp >= 45) {
    bloodVignette.classList.add('warn');
    bpHintEl.textContent = '血壓持續累積中… 達 100% 將觸發主線連戰！';
  } else {
    bpHintEl.textContent = '血壓達 100% 將進入主線（學生→教師→主任→家長→校長→局長）';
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
  dialogueText.textContent = '';
  let idx = 0;
  state.typingTimer = window.setInterval(() => {
    idx++;
    dialogueText.textContent = fullText.slice(0, idx);
    if (idx % 3 === 1 && idx < fullText.length) {
      sound.playVoiceBlip(pitch);
    }
    if (idx >= fullText.length) {
      clearInterval(state.typingTimer);
      state.typingTimer = null;
    }
  }, 22);
}

function resetRunStats() {
  state.dayCount = 0;
  state.storyWaveIdx = 0;
  state.currentRandomEvent = null;
  state.eventDeck = [];
  state.bp = 0;
  state.weaponLevel = 1;
  state.brawlsWon = 0;
  state.acceptsCount = 0;
  state.refusesCount = 0;
  state.totalPropsDamaged = 0;
  state.totalParries = 0;
  state.bestCombo = 0;
  classroom.clearPaperworkStacks();
}

function startRandomMode() {
  sound.ensureContext();
  resetRunStats();
  state.phase = 'RANDOM';
  titleScreen.classList.add('hidden');
  endingScreen.classList.add('hidden');
  topHud.classList.remove('hidden');
  enterNextRandomVisitor();
}

function startDirectMainStory(waveIdx = 0) {
  sound.ensureContext();
  resetRunStats();
  state.phase = 'MAIN_STORY';
  state.bp = 100;
  state.storyWaveIdx = waveIdx;
  state.weaponLevel = waveIdx >= 4 ? 3 : waveIdx >= 1 ? 2 : 1;
  titleScreen.classList.add('hidden');
  endingScreen.classList.add('hidden');
  topHud.classList.remove('hidden');
  enterMainStoryInterlude(waveIdx);
}

function enterNextRandomVisitor() {
  state.phase = 'RANDOM';
  state.mode = 'DESK';
  state.deskLocked = false;
  state.visitorAngry = false;
  state.dayCount++;

  combat.cleanup();
  removeVisitor();
  classroom.resetFurniture();
  classroom.setAtmosphere('normal');

  const ev = drawNextRandomEvent();
  state.currentRandomEvent = ev;
  updateTopHud();

  // Spawn visitor right in front of the podium
  const visitor = createCharacterModel(ev.modelType);
  visitor.scale.setScalar(0.86); // Clear expressive size at podium
  visitor.position.set(0, 0, classroom.podiumZ + 2.55);
  visitor.rotation.y = Math.PI;
  classroom.scene.add(visitor);
  state.visitorMesh = visitor;

  // Populate desk UI
  speakerRole.textContent = ev.role;
  speakerRole.style.background = ev.roleColor;
  speakerName.textContent = ev.name;
  requestMeta.textContent = ev.requestMeta;
  btnDossier.classList.remove('hidden');
  deskStampBar.classList.remove('hidden');
  storyEngageBar.classList.add('hidden');

  const afterAcceptBp = Math.round(state.bp + ev.acceptBP);
  acceptCostLabel.textContent = afterAcceptBp >= 100
    ? `血壓 +${ev.acceptBP}%（⚠️ 破百觸發主線！）`
    : `好的收到（血壓 +${ev.acceptBP}%）`;

  const afterRefuseBp = Math.round(state.bp + ev.refuseBP);
  refuseCostLabel.textContent = afterRefuseBp >= 100
    ? `當場開打（⚠️ 血壓破百進主線！）`
    : `當場開打（血壓 +${ev.refuseBP}%）`;

  dossierContent.textContent = ev.dossier;
  dossierTip.textContent = ev.dossierTip;

  deskUi.classList.remove('hidden');
  combatHud.classList.add('hidden');
  newspaperModal.classList.add('hidden');
  defeatModal.classList.add('hidden');
  dossierModal.classList.add('hidden');

  typeDialogue(ev.dialogue, ev.voicePitch);
  sound.startBgm('desk');
}

async function triggerMainStoryExplosion() {
  state.phase = 'MAIN_STORY';
  state.storyWaveIdx = 0;
  state.mode = 'TRANSITION';
  updateTopHud();

  sound.playSnapAlarm();
  flashScreen('rgba(255, 20, 20, 0.65)');
  classroom.setAtmosphere('overdrive');
  deskUi.classList.add('hidden');
  newspaperModal.classList.add('hidden');

  await showCutin('🔥 過勞血壓超標 100%！！', '理智斷線！進入全校主線連戰！！', 1600);
  enterMainStoryInterlude(0);
}

async function handleDeskDecision(action) {
  if (state.mode !== 'DESK' || state.deskLocked) return;
  state.deskLocked = true;
  dossierModal.classList.add('hidden');

  const ev = state.currentRandomEvent;
  classroom.animateDeskStamp(action);

  if (action === 'accept') {
    sound.playStamp(false);
    classroom.addPaperworkStack();
    setTimeout(() => sound.playPaperThud(), 160);

    state.bp += ev.acceptBP;
    state.acceptsCount++;
    updateTopHud();

    // Check Blood Pressure Overflow -> Enter Main Story!
    if (state.bp >= 100) {
      await triggerMainStoryExplosion();
      return;
    }

    // Peaceful (but exhausting) accept -> short reaction -> Newspaper
    state.mode = 'TRANSITION';
    state.lastResolution = 'accept';
    typeDialogue(ev.acceptReply, ev.voicePitch + 40);
    await new Promise((r) => setTimeout(r, 1250));
    deskUi.classList.add('hidden');
    sound.stopBgm();
    showRandomNewspaper('accept', { maxCombo: 0, parries: 0, propsDamaged: 0 });
  } else if (action === 'refuse' || action === 'flip') {
    const bpAdd = action === 'flip' ? ev.refuseBP + 2 : ev.refuseBP;
    state.bp += bpAdd;
    state.refusesCount++;
    updateTopHud();

    sound.playStamp(true);
    if (action === 'flip') sound.playCrash();

    // If this pushed BP >= 100, erupt straight into the Main Storyline!
    if (state.bp >= 100) {
      await triggerMainStoryExplosion();
      return;
    }

    state.mode = 'TRANSITION';
    state.lastResolution = 'refuse';
    flashScreen(action === 'flip' ? 'rgba(255, 195, 0, 0.35)' : 'rgba(255, 60, 40, 0.32)');

    if (state.visitorMesh) {
      state.visitorAngry = true;
      if (state.visitorMesh.userData.parts.angryGroup) {
        state.visitorMesh.userData.parts.angryGroup.visible = true;
      }
      classroom.spawnParticles(new THREE.Vector3(0, 2.0, classroom.podiumZ + 2.55), 0xff3b30, 14, 5);
    }

    if (action === 'refuse') {
      typeDialogue(ev.refuseReply, ev.voicePitch - 40);
      await new Promise((r) => setTimeout(r, 900));
      await showCutin(`${ev.role}怒不可遏！`, '拒絕成功・當場開打！！', 1000);
    } else {
      await showCutin('懶得聽你廢話！', '直接翻桌！先手開扁！！', 900);
    }

    launchRandomBrawl(action === 'flip');
  }
}

function launchRandomBrawl(firstStrikeBonus) {
  state.mode = 'BRAWL';
  state.lastFightFirstStrike = firstStrikeBonus;

  const ev = state.currentRandomEvent;
  removeVisitor();
  deskUi.classList.add('hidden');
  defeatModal.classList.add('hidden');
  combatHud.classList.remove('hidden');

  classroom.setAtmosphere('normal');
  bossStatusTag.textContent = '單挑物理溝通';

  combat.startFight(ev, {
    weaponLevel: state.weaponLevel,
    overdrive: false,
    firstStrikeBonus
  });
  sound.startBgm('brawl');
}

// ===== Main Storyline 6-Wave Flow =====
function enterMainStoryInterlude(waveIdx) {
  state.phase = 'MAIN_STORY';
  state.storyWaveIdx = waveIdx;
  state.mode = 'STORY_INTRO';
  state.visitorAngry = true;

  combat.cleanup();
  removeVisitor();
  classroom.resetFurniture();

  const wave = MAIN_STORY_WAVES[waveIdx];

  // Auto-upgrade weapon for major Main Story milestones
  if (waveIdx >= 4 && state.weaponLevel < 3) state.weaponLevel = 3;
  else if (waveIdx >= 1 && state.weaponLevel < 2) state.weaponLevel = 2;

  classroom.setAtmosphere(waveIdx === 5 ? 'finalBoss' : 'overdrive');
  updateTopHud();

  // Spawn wave leader in front of podium for story dialogue
  const leader = createCharacterModel(wave.modelType);
  leader.scale.setScalar(waveIdx >= 4 ? 1.0 : 0.88);
  leader.position.set(0, 0, classroom.podiumZ + 2.6);
  leader.rotation.y = Math.PI;
  if (leader.userData.parts.angryGroup) leader.userData.parts.angryGroup.visible = true;
  classroom.scene.add(leader);
  state.visitorMesh = leader;

  speakerRole.textContent = wave.role;
  speakerRole.style.background = wave.roleColor;
  speakerName.textContent = wave.speakerName;
  requestMeta.textContent = wave.storyMeta;
  storyFightSub.textContent = `${wave.cutinMain}`;

  btnDossier.classList.add('hidden');
  deskStampBar.classList.add('hidden');
  storyEngageBar.classList.remove('hidden');

  deskUi.classList.remove('hidden');
  combatHud.classList.add('hidden');
  newspaperModal.classList.add('hidden');
  defeatModal.classList.add('hidden');

  typeDialogue(wave.storyDialogue, wave.voicePitch);
  sound.startBgm('boss');
}

async function launchMainStoryWave() {
  if (state.mode !== 'STORY_INTRO') return;
  state.mode = 'TRANSITION';
  const wave = MAIN_STORY_WAVES[state.storyWaveIdx];

  deskUi.classList.add('hidden');
  await showCutin(wave.cutinSub, wave.cutinMain, 1150);

  state.mode = 'BRAWL';
  removeVisitor();
  defeatModal.classList.add('hidden');
  combatHud.classList.remove('hidden');

  bossStatusTag.textContent = wave.isBoss ? '主線 BOSS 戰' : `主線連戰 ${state.storyWaveIdx + 1}/6`;

  combat.startFight(wave, {
    weaponLevel: state.weaponLevel,
    overdrive: true,
    firstStrikeBonus: true,
    spawns: wave.spawns,
    waveTitle: wave.speakerName
  });
  sound.startBgm(wave.isBoss ? 'boss' : 'brawl');
}

// ===== Newspapers & Ending =====
function showRandomNewspaper(resolution, fightStats) {
  state.mode = 'NEWSPAPER';
  const ev = state.currentRandomEvent;
  const entry = ev.news[resolution] || ev.news.refuse;

  newsIssue.textContent = `日常第 ${state.dayCount} 號`;
  newsStamp.textContent = entry.stamp;
  newsHeadline.textContent = entry.headline;
  newsBody.textContent = entry.body;

  const refusePct = 80 + ((state.dayCount * 7) % 16);
  const acceptPct = 100 - refusePct;
  pollRefuse.style.width = `${refusePct}%`;
  pollRefuse.textContent = `拒絕開打 ${refusePct}%`;
  pollAccept.style.width = `${acceptPct}%`;
  pollAccept.textContent = `${acceptPct}%`;

  statProps.textContent = `${fightStats.propsDamaged} 件`;
  statCombo.textContent = `${fightStats.maxCombo}`;
  statParry.textContent = `${fightStats.parries} 次`;
  statBp.textContent = `${Math.min(100, Math.round(state.bp))}%`;

  btnNextStage.textContent = '下一位隨機訪客 →';
  newspaperModal.classList.remove('hidden');
}

function showMainStoryNewspaper(fightStats) {
  state.mode = 'NEWSPAPER';
  const wave = MAIN_STORY_WAVES[state.storyWaveIdx];
  const entry = wave.news;

  newsIssue.textContent = `主線第 ${state.storyWaveIdx + 1} 戰號外`;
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
  statBp.textContent = 'MAX 暴走';

  if (state.storyWaveIdx >= MAIN_STORY_WAVES.length - 1) {
    btnNextStage.textContent = '🏆 擊敗教育局局長！查看傳奇稱號 →';
  } else {
    const nextWave = MAIN_STORY_WAVES[state.storyWaveIdx + 1];
    btnNextStage.textContent = `前進下一戰：${nextWave.role} →`;
  }
  newspaperModal.classList.remove('hidden');
}

function showEnding() {
  state.mode = 'ENDING';
  newspaperModal.classList.add('hidden');
  topHud.classList.add('hidden');
  bloodVignette.classList.remove('warn', 'critical');
  combat.cleanup();
  removeVisitor();
  classroom.setAtmosphere('normal');
  sound.playSchoolBell();

  let title = '改寫教育史的・無雙物理教育宗師';
  let desc =
    '歷經無數荒謬日常後血壓大暴走，你一路橫掃學生團、甩鍋教師群、評鑑雙主任、恐龍家長大軍、畫大餅校長，最終連親臨視導的教育局局長都遭你一棒退件！全國教師正式迎來準時下班的新紀元。';

  if (state.totalParries >= 6) {
    title = '萬物皆可彈反・神級教鞭劍聖';
    desc =
      '從紙飛機、代課考卷、投訴截圖、黃金獎盃到教育局局長的最高退件官印，全都在你的教鞭下精準原路奉還！';
  } else if (state.totalPropsDamaged >= 45) {
    title = '總務處最恐懼的・大禮堂拆遷導師';
    desc =
      '你在寬闊教室內展現驚天破壞力，成功物理改革了整個教育體制——唯一的小代價是學校得重買整批課桌椅。';
  } else if (state.dayCount >= 7) {
    title = '忍耐到極限才爆發的・傳奇導師';
    desc =
      '你在日常裡接下了大量荒謬訪客的洗禮，直到血壓衝破 100% 才徹底解放戰力，連局長都擋不住你的積怨！';
  }

  endingTitle.textContent = title;
  endingDesc.textContent = desc;
  endingStats.innerHTML = `
    <div class="ending-stat-item"><span>日常撐過訪客</span><strong>${state.dayCount} 位</strong></div>
    <div class="ending-stat-item"><span>總物理勝場</span><strong>${state.brawlsWon} 場</strong></div>
    <div class="ending-stat-item"><span>最大連擊數</span><strong>${state.bestCombo} HIT</strong></div>
    <div class="ending-stat-item"><span>神級彈反次數</span><strong>${state.totalParries} 次</strong></div>
    <div class="ending-stat-item"><span>損毀課桌椅</span><strong>${state.totalPropsDamaged} 件</strong></div>
    <div class="ending-stat-item"><span>擊敗隱藏魔王</span><strong>教育局局長</strong></div>
  `;

  endingScreen.classList.remove('hidden');
}

// ===== UI Button Events =====
btnStart.addEventListener('click', () => startRandomMode());

titleStageSelect.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-wave]');
  if (!btn) return;
  const waveIdx = parseInt(btn.dataset.wave, 10);
  startDirectMainStory(waveIdx);
});

btnAccept.addEventListener('click', () => handleDeskDecision('accept'));
btnRefuse.addEventListener('click', () => handleDeskDecision('refuse'));
btnFlip.addEventListener('click', () => handleDeskDecision('flip'));
btnStoryFight.addEventListener('click', () => launchMainStoryWave());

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

btnNextStage.addEventListener('click', () => {
  newspaperModal.classList.add('hidden');
  if (state.phase === 'MAIN_STORY') {
    if (state.storyWaveIdx >= MAIN_STORY_WAVES.length - 1) {
      showEnding();
    } else {
      enterMainStoryInterlude(state.storyWaveIdx + 1);
    }
  } else {
    enterNextRandomVisitor();
  }
});

btnRetryFight.addEventListener('click', () => {
  defeatModal.classList.add('hidden');
  if (state.phase === 'MAIN_STORY') {
    state.mode = 'STORY_INTRO';
    launchMainStoryWave();
  } else {
    launchRandomBrawl(state.lastFightFirstStrike);
  }
});

btnRetryDesk.addEventListener('click', () => {
  defeatModal.classList.add('hidden');
  if (state.phase === 'MAIN_STORY') {
    enterMainStoryInterlude(state.storyWaveIdx);
  } else {
    enterNextRandomVisitor();
  }
});

btnPlayAgain.addEventListener('click', () => startRandomMode());
btnBackTitle.addEventListener('click', () => {
  endingScreen.classList.add('hidden');
  titleScreen.classList.remove('hidden');
  state.mode = 'TITLE';
});

// ===== Keyboard & Mouse Controls =====
window.addEventListener('keydown', (e) => {
  const code = e.code;
  input.keys.add(code);

  if (state.mode === 'DESK') {
    if (code === 'Digit1') handleDeskDecision('accept');
    else if (code === 'Digit2') handleDeskDecision('refuse');
    else if (code === 'Digit3') handleDeskDecision('flip');
    else if (code === 'Tab') {
      e.preventDefault();
      dossierModal.classList.toggle('hidden');
    } else if (code === 'Escape') {
      dossierModal.classList.add('hidden');
      helpModal.classList.add('hidden');
    }
  } else if (state.mode === 'STORY_INTRO') {
    if (code === 'Space' || code === 'Enter') {
      e.preventDefault();
      launchMainStoryWave();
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

// Pointer controls for desktop mouse (touch camera handled separately below for true multi-touch!)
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
  } else if (state.mode === 'DESK' || state.mode === 'STORY_INTRO' || state.mode === 'TRANSITION') {
    // First-person over-the-podium camera (anchored dynamically to podiumZ)
    const pz = classroom.podiumZ;
    const targetPos = new THREE.Vector3(
      Math.sin(elapsed * 0.7) * 0.08,
      2.5,
      pz - 1.88
    );
    classroom.camera.position.lerp(targetPos, 0.14);
    classroom.camera.lookAt(0, 1.25, pz + 1.85);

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
  } else {
    // Scenic slow classroom pan on Title / Newspaper / Ending
    const angle = elapsed * 0.2;
    classroom.camera.position.set(Math.sin(angle) * 12.5, 6.4, Math.cos(angle) * 11.5);
    classroom.camera.lookAt(0, 1.6, -2.5);
  }

  classroom.updateEnvironment(dt, elapsed);
  classroom.render();
}

animate();
