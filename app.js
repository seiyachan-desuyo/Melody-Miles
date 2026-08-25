import * as THREE from "three";
import { OutlineEffect } from "https://unpkg.com/three@0.167.1/examples/jsm/effects/OutlineEffect.js";
import { buildVoxelCharacter, ensureVParams, newVRecipe } from "https://kindergrimm.vercel.app/src/voxel/vrig.js";
import { createVoxelAnimator } from "https://kindergrimm.vercel.app/src/voxel/vanim.js";

THREE.ColorManagement.enabled = true;

const stage = document.querySelector("#stage");
const startPanel = document.querySelector("#start-panel");
const startButton = document.querySelector("#start-button");
const startTitleEl = document.querySelector("#start-title");
const startDifficultyEl = document.querySelector("#start-difficulty");
const soundToggle = document.querySelector("#sound-toggle");
const scoreEl = document.querySelector("#score");
const coinCountEl = document.querySelector("#coin-count");
const itemStatusEl = document.querySelector("#item-status");
const lifeStatusEl = document.querySelector("#life-status");
const lifeIcons = lifeStatusEl?.querySelectorAll("i") || [];
const magnetStatusEl = document.querySelector("#magnet-status");
const magnetTimeEl = document.querySelector("#magnet-time");
const shieldStatusEl = document.querySelector("#shield-status");
const gameTip = document.querySelector("#game-tip");
const resultPanel = document.querySelector("#result-panel");
const resultScore = document.querySelector("#result-score");
const restartButton = document.querySelector("#restart-button");
const replayButton = document.querySelector("#replay-button");
const replayLabel = replayButton?.querySelector("b");
const calibPanel = document.querySelector("#calib-panel");
const calibTitle = document.querySelector("#calib-title");
const calibDesc = document.querySelector("#calib-desc");
const skipCalibBtn = document.querySelector("#skip-calib");
const hintText = document.querySelector("#hint-text");
const biomeNameEl = document.querySelector("#biome-name");
const biomeDescEl = document.querySelector("#biome-desc");
const languageButtons = document.querySelectorAll("[data-lang]");
const trackSelector = document.querySelector("#track-selector");
const trackRail = document.querySelector("#track-rail");
const trackPrev = document.querySelector("#track-prev");
const trackNext = document.querySelector("#track-next");
const trackTitleEl = document.querySelector("#track-title");
const trackSubEl = document.querySelector("#track-sub");
const modeNameEl = document.querySelector("#mode-name");
const vocalToggle = document.querySelector("#vocal-toggle");
const vocalLabel = vocalToggle?.querySelector(".vocal-label");
const lyricBoard = document.querySelector("#lyric-board");
const lyricPrevEl = document.querySelector("#lyric-prev");
const lyricNowEl = document.querySelector("#lyric-now");
const lyricFillEl = document.querySelector("#lyric-fill");
const lyricNextEl = document.querySelector("#lyric-next");
const songProgressEl = document.querySelector("#song-progress");
const songProgressFillEl = document.querySelector("#song-progress-fill");
const songElapsedEl = document.querySelector("#song-elapsed");
const songDurationEl = document.querySelector("#song-duration");
const pitchGuideEl = document.querySelector("#pitch-guide");
const pitchGuideNotesEl = document.querySelector("#pitch-guide-notes");
const pitchGuideVoiceEl = document.querySelector("#pitch-guide-voice");
const difficultyPicker = document.querySelector("#difficulty-picker");
const difficultyButtons = difficultyPicker?.querySelectorAll("[data-difficulty]") || [];
const skinPicker = document.querySelector("#skin-picker");
const skinOptions = document.querySelector("#skin-options");
const skinNameEl = document.querySelector("#skin-name");
const customizeOpen = document.querySelector("#customize-open");
const avatarStudio = document.querySelector("#avatar-studio");
const studioClose = document.querySelector("#studio-close");
const studioTabs = document.querySelector("#studio-tabs");
const studioProgress = document.querySelector("#studio-progress");
const studioOptions = document.querySelector("#studio-options");
const studioUndo = document.querySelector("#studio-undo");
const studioRandomize = document.querySelector("#studio-randomize");
const studioSave = document.querySelector("#studio-save");
const previewDistance=Math.max(0,Number(new URLSearchParams(location.search).get("distance"))||0);

const messages = {
  zh: {
    "meta.title": "Melody Miles / 旋律千里",
    "hud.edition": "旋律千里",
    "hud.distance": "距离",
    "hud.zone": "区域",
    "hud.mic": "麦克风",
    "hud.vocalOn": "原唱开",
    "hud.vocalOff": "原唱关",
    "hud.vocalAria": "开启或关闭原唱",
    "tip.vocalOn": "原唱已开启",
    "tip.vocalOff": "原唱已关闭",
    "lyric.instrumental": "♪ 伴奏段落",
    "tip.lyricOffset": "歌词偏移 {ms}ms（[ / ] 微调）",
    "hud.mode": "模式",
    "selector.label": "选择模式",
    "selector.prev": "上一项",
    "selector.next": "下一项",
    "mode.endless": "无限模式",
    "mode.endlessDesc": "障碍随机生成",
    "mode.songDesc": "持续高音飞翔 · 持续低音降落俯身",
    "difficulty.label": "关卡难度",
    "difficulty.easy": "简单",
    "difficulty.normal": "普通",
    "difficulty.hard": "困难",
    "difficulty.named": "{difficulty}难度",
    "difficulty.random": "随机难度",
    "song.progressAria": "歌曲进度",
    "song.pitchGuideAria": "歌曲音调提示",
    "tip.songStart": "跟着节奏跑",
    "tip.songClear": "歌曲完成",
    "tip.chartMissing": "谱面未就绪，回到无限模式",
    "result.songClear": "歌曲完成距离",
    "hud.micOn": "关闭麦克风",
    "hud.micOff": "开启麦克风",
    "hud.scoreAria": "当前距离 {distance} 米",
    "language.label": "语言",
    "start.index": "声音跑酷",
    "start.title": "以声音开路",
    "start.subtitle": "用爆发声冲散挡路的动物。",
    "controls.label": "操作说明",
    "controls.jump": "升空",
    "controls.duck": "俯身",
    "controls.voice": "发声",
    "skin.label": "角色",
    "skin.aria": "选择角色",
    "skin.postman": "林间邮差",
    "skin.rabbit": "月兔信使",
    "skin.keeper": "萤火守灯人",
    "skin.stargazer": "山巅观星者",
    "skin.custom": "我的角色",
    "skin.edit": "造型",
    "studio.eyebrow": "角色造型",
    "studio.title": "造型台",
    "studio.close": "关闭造型台",
    "studio.undo": "撤销",
    "studio.randomize": "随机生成",
    "studio.save": "保存角色",
    "studio.tabs": "造型分类",
    "studio.progress": "累计 {meters}M · 通关 {clears} · 金币 {coins}",
    "studio.progressAria": "累计里程 {meters} 米，通关 {clears} 次，获得金币 {coins} 枚",
    "unlock.meters": "{value}M 解锁",
    "unlock.clears": "通关 {value} 次",
    "unlock.coins": "{value} 金币",
    "tip.locked": "尚未解锁 · {requirement}",
    "tip.unlocked": "新造型已解锁 ×{count}",
    "actions.start": "开始奔跑",
    "actions.skip": "跳过并开始",
    "actions.restart": "再次奔跑",
    "actions.replay": "回听演唱",
    "actions.stopReplay": "停止回听",
    "actions.processing": "正在生成回听",
    "calib.index": "声音校准",
    "calib.title": "测试你的声音",
    "calib.intro": "持续高音飞翔，持续低音降落并俯身。",
    "calib.highTitle": "高音校准",
    "calib.highPrompt": "请持续发一个明显的高音（飞翔）",
    "calib.lowTitle": "低音校准",
    "calib.lowPrompt": "现在持续发一个明显的低音（降落）",
    "calib.complete": "校准完成",
    "calib.departing": "准备出发…",
    "calib.high": "高音",
    "calib.low": "低音",
    "calib.progressAria": "声音校准进度",
    "result.index": "本次结束",
    "result.distance": "本次距离",
    "footer.ready": "系统就绪",
    "footer.keyboard": "键盘 / 声音双控制",
    "tip.ready": "准备",
    "tip.enableMic": "开启麦克风以体验声控",
    "tip.voiceOn": "声音控制开启",
    "tip.voiceOff": "声音控制关闭",
    "tip.spaceVoice": "空格键模拟发声",
    "tip.micDenied": "无法使用麦克风",
    "tip.rise": "持续高音 · 飞翔",
    "tip.fall": "持续低音 · 降落俯身",
    "tip.clear": "通过",
    "tip.coin": "金币 +1",
    "tip.heart": "生命恢复 · {count}/5",
    "tip.lifeLost": "受到撞击 · 剩余 {count} 条命",
    "tip.magnet": "磁铁启动 · 自动吸取金币",
    "tip.shield": "护盾就绪 · 可抵挡一次碰撞",
    "tip.shieldSave": "护盾抵挡了碰撞",
    "tip.deerClear": "鹿群已散开",
    "tip.cowClear": "牛群已让路",
    "tip.dawn": "森林迎来黎明",
    "hint.deer": "前方鹿群：发出短促爆发声冲散它们",
    "hint.cow": "前方牛群：喊一声让它们跑开",
    "hint.owl": "前方猫头鹰：保持安静，悄悄通过",
    "hint.jump": "前方栅栏：持续高音飞过去",
    "hint.duck": "前方闸门：持续低音落地俯身",
    "hint.branch": "前方树枝：持续低音落地俯身",
    "hud.items": "收集状态",
    "hud.lives": "生命 {count}/{max}",
    "hud.coins": "金币 {count}",
    "hud.magnet": "磁铁剩余 {seconds} 秒",
    "hud.shield": "护盾已就绪",
    "biome.moon.name": "月光公路",
    "biome.moon.desc": "穿过静谧林道",
    "biome.mist.name": "雾中桥谷",
    "biome.mist.desc": "沿着水雾前行",
    "biome.camp.name": "湖畔营地",
    "biome.camp.desc": "篝火在夜色中回应",
    "biome.summit.name": "山巅公路",
    "biome.summit.desc": "向黎明继续奔跑"
  },
  en: {
    "meta.title": "Melody Miles / 旋律千里",
    "hud.edition": "MELODY MILES",
    "hud.distance": "DISTANCE",
    "hud.zone": "ZONE",
    "hud.mic": "MIC",
    "hud.vocalOn": "VOCAL ON",
    "hud.vocalOff": "VOCAL OFF",
    "hud.vocalAria": "Toggle the original vocal track",
    "tip.vocalOn": "ORIGINAL VOCAL ON",
    "tip.vocalOff": "ORIGINAL VOCAL OFF",
    "lyric.instrumental": "♪ INSTRUMENTAL",
    "tip.lyricOffset": "LYRIC OFFSET {ms}ms ([ / ] TO ADJUST)",
    "hud.mode": "MODE",
    "selector.label": "SELECT MODE",
    "selector.prev": "Previous",
    "selector.next": "Next",
    "mode.endless": "ENDLESS",
    "mode.endlessDesc": "Obstacles spawn at random",
    "mode.songDesc": "Hold high notes to fly · hold low notes to descend",
    "difficulty.label": "Difficulty",
    "difficulty.easy": "EASY",
    "difficulty.normal": "NORMAL",
    "difficulty.hard": "HARD",
    "difficulty.named": "{difficulty} DIFFICULTY",
    "difficulty.random": "RANDOM DIFFICULTY",
    "song.progressAria": "Song progress",
    "song.pitchGuideAria": "Song pitch guide",
    "tip.songStart": "RUN WITH THE BEAT",
    "tip.songClear": "SONG COMPLETE",
    "tip.chartMissing": "CHART NOT READY — BACK TO ENDLESS",
    "result.songClear": "SONG COMPLETE DISTANCE",
    "hud.micOn": "Turn microphone off",
    "hud.micOff": "Turn microphone on",
    "hud.scoreAria": "Current distance: {distance} metres",
    "language.label": "Language",
    "start.index": "VOICE RUN",
    "start.title": "MAKE WAY WITH SOUND",
    "start.subtitle": "Use vocal bursts to scatter animals in your path.",
    "controls.label": "Controls",
    "controls.jump": "FLY",
    "controls.duck": "DUCK",
    "controls.voice": "VOICE",
    "skin.label": "RUNNER",
    "skin.aria": "Choose runner",
    "skin.postman": "Forest Courier",
    "skin.rabbit": "Moon Rabbit",
    "skin.keeper": "Firefly Keeper",
    "skin.stargazer": "Stargazer",
    "skin.custom": "My Runner",
    "skin.edit": "STYLE",
    "studio.eyebrow": "RUNNER MAKER",
    "studio.title": "STYLE STUDIO",
    "studio.close": "Close style studio",
    "studio.undo": "Undo",
    "studio.randomize": "RANDOMIZE",
    "studio.save": "SAVE RUNNER",
    "studio.tabs": "Style categories",
    "studio.progress": "{meters}M · {clears} CLEARS · {coins} COINS",
    "studio.progressAria": "{meters} metres, {clears} clears, {coins} coins earned",
    "unlock.meters": "UNLOCK AT {value}M",
    "unlock.clears": "{value} CLEARS",
    "unlock.coins": "{value} COINS",
    "tip.locked": "LOCKED · {requirement}",
    "tip.unlocked": "NEW STYLES UNLOCKED ×{count}",
    "actions.start": "START RUN",
    "actions.skip": "SKIP & RUN",
    "actions.restart": "RUN AGAIN",
    "actions.replay": "PLAY RECORDING",
    "actions.stopReplay": "STOP PLAYBACK",
    "actions.processing": "PREPARING RECORDING",
    "calib.index": "VOICE CALIBRATION",
    "calib.title": "TEST YOUR VOICE",
    "calib.intro": "Hold a high pitch to fly. Hold a low pitch to descend and duck.",
    "calib.highTitle": "HIGH PITCH",
    "calib.highPrompt": "Hold a clear high-pitched sound (fly)",
    "calib.lowTitle": "LOW PITCH",
    "calib.lowPrompt": "Now hold a clear low-pitched sound (descend)",
    "calib.complete": "CALIBRATION COMPLETE",
    "calib.departing": "Preparing to run…",
    "calib.high": "HIGH",
    "calib.low": "LOW",
    "calib.progressAria": "Voice calibration progress",
    "result.index": "RUN ENDED",
    "result.distance": "RUN DISTANCE",
    "footer.ready": "SYSTEM READY",
    "footer.keyboard": "KEYBOARD / VOICE CONTROL",
    "tip.ready": "READY",
    "tip.enableMic": "TURN ON MIC FOR VOICE CONTROL",
    "tip.voiceOn": "VOICE CONTROL ON",
    "tip.voiceOff": "VOICE CONTROL OFF",
    "tip.spaceVoice": "SPACE = VOICE",
    "tip.micDenied": "MIC ACCESS DENIED",
    "tip.rise": "HOLD HIGH · FLY",
    "tip.fall": "HOLD LOW · DESCEND",
    "tip.clear": "CLEAR",
    "tip.coin": "COIN +1",
    "tip.heart": "LIFE RESTORED · {count}/5",
    "tip.lifeLost": "HIT · {count} LIVES LEFT",
    "tip.magnet": "MAGNET ON · COINS ATTRACTED",
    "tip.shield": "SHIELD READY · BLOCKS ONE HIT",
    "tip.shieldSave": "SHIELD BLOCKED THE HIT",
    "tip.deerClear": "DEER CLEARED",
    "tip.cowClear": "COW MOVES ASIDE",
    "tip.dawn": "DAWN OVER THE FOREST",
    "hint.deer": "DEER AHEAD: Make a short vocal burst to scatter them",
    "hint.cow": "COWS AHEAD: Shout once to make them run",
    "hint.owl": "OWL AHEAD: Stay quiet and pass unnoticed",
    "hint.jump": "BARRIER AHEAD: Hold a high pitch and fly over",
    "hint.duck": "GATE AHEAD: Hold a low pitch to land and duck",
    "hint.branch": "BRANCH AHEAD: Hold a low pitch to land and duck",
    "hud.items": "Collection status",
    "hud.lives": "Lives: {count}/{max}",
    "hud.coins": "{count} coins",
    "hud.magnet": "Magnet: {seconds} seconds",
    "hud.shield": "Shield ready",
    "biome.moon.name": "MOON ROAD",
    "biome.moon.desc": "Through the silent woods",
    "biome.mist.name": "MIST BRIDGE",
    "biome.mist.desc": "Follow the water through fog",
    "biome.camp.name": "LAKESIDE CAMP",
    "biome.camp.desc": "Firelight answers the night",
    "biome.summit.name": "SUMMIT ROAD",
    "biome.summit.desc": "Keep running toward dawn"
  }
};

function getSavedLanguage() {
  try {
    const saved = localStorage.getItem("animal_language");
    if (saved === "zh" || saved === "en") return saved;
  } catch {}
  return "zh";
}

let currentLanguage = getSavedLanguage();
let activeTipKey = "tip.ready";
let activeHintKey = "";
function hasMessage(key) {
  return Boolean(messages[currentLanguage][key] ?? messages.zh[key]);
}
function t(key, vars = {}) {
  const template = messages[currentLanguage][key] ?? messages.zh[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`));
}
function applyStaticTranslations() {
  document.documentElement.lang = currentLanguage === "zh" ? "zh-CN" : "en";
  document.title = t("meta.title");
  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;
    if (hasMessage(key)) element.textContent = t(key);
  });
  document.querySelector(".lang-switch")?.setAttribute("aria-label", t("language.label"));
  document.querySelector(".control-list")?.setAttribute("aria-label", t("controls.label"));
  document.querySelector(".calib-progress")?.setAttribute("aria-label", t("calib.progressAria"));
  difficultyPicker?.setAttribute("aria-label", t("difficulty.label"));
  songProgressEl?.setAttribute("aria-label", t("song.progressAria"));
  pitchGuideEl?.setAttribute("aria-label", t("song.pitchGuideAria"));
  difficultyButtons.forEach(button => { button.textContent = t(`difficulty.${button.dataset.difficulty}`); });
  languageButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.lang === currentLanguage)));
}
function setLanguage(language, persist = true) {
  if (language !== "zh" && language !== "en") return;
  currentLanguage = language;
  if (persist) {
    try { localStorage.setItem("animal_language", language); } catch {}
  }
  applyStaticTranslations();
  refreshLocalizedState();
  renderSkinPicker();
  if (!avatarStudio.hidden) renderAvatarStudio();
}
languageButtons.forEach(button => button.addEventListener("click", () => setLanguage(button.dataset.lang)));
applyStaticTranslations();

/* ============================================================================
 * 模式 / 歌曲选择器 + 谱面（chart）接口
 * ----------------------------------------------------------------------------
 * 谱面 JSON 约定（放在 charts/<歌名>.json，由谱面生成任务产出）：
 * {
 *   "title":    "夏天的风",          // 中文歌名（必填）
 *   "titleEn":  "Summer Wind",      // 英文歌名（可选，缺省回落 title）
 *   "bpm":      88,                  // 速度，仅用于展示 / 后续节奏特效（可选）
 *   "duration": 42,                  // 歌曲总时长（秒，必填）；播放到此即结算
 *   "placeholder": true,             // 占位谱面标记；真实谱面请去掉或置 false
 *   "audio": { "vocal": "music/夏天的风/夏天的风_人声.m4a",
 *              "inst":  "music/夏天的风/夏天的风_伴奏.m4a" },  // 相对项目根路径
 *   "notes": [                       // 按 time 升序排列
 *     { "time": 4.0,                 // 该障碍需要被“通过”的时刻（秒，音频时间轴）
 *       "type": "jump",              // jump | duck | branch | deer | cow | owl
 *       "pitch": 72 }                // MIDI 音高，可选；缺 type 时用于推导
 *                                    //   pitch >= PITCH_SPLIT -> jump，否则 duck
 *   ]
 * }
 * 运行时：loadChart() 只做校验与兜底（缺 type 用 pitch 推导、按 time 排序），
 * 因此谱面任务只要产出上面的结构，替换 charts/ 下的同名文件即可直接生效。
 * ==========================================================================*/
const PITCH_SPLIT = 64;              // 音高分界：>= 视为高音（跳跃），< 视为低音（俯身）
const CHART_TYPES = new Set(["jump","duck","branch","deer","cow","owl"]);
const SONG_SPAWN_Z = -46;            // 歌曲模式障碍出生点 z
const SONG_LEAD = (Math.abs(SONG_SPAWN_Z) + 1.5) / 7.5; // 从出生点跑到玩家所需秒数
const DIFFICULTIES = new Set(["easy", "normal", "hard"]);

// 第一项固定为无限模式（随机障碍），后续为歌曲模式（按谱面生成障碍）
const tracks = [
  { id:"endless", mode:"endless", cover:"music/无限关卡/封面.jpg", audio:"music/无限关卡/音乐.m4a", nameKey:"mode.endless", descKey:"mode.endlessDesc" },
  { id:"夏天的风", mode:"song", biome:0, cover:"music/夏天的风/夏天的风.png", chart:"charts/夏天的风.json",
    name:{ zh:"夏天的风", en:"Summer Wind" }, descKey:"mode.songDesc" },
  { id:"棠梨煎雪", mode:"song", biome:1, cover:"music/棠梨煎雪/封面.jpg", chart:"charts/棠梨煎雪.json",
    name:{ zh:"棠梨煎雪", en:"Snow Pear Brew" }, descKey:"mode.songDesc" },
  { id:"走建國路回家但後座少为泥", mode:"song", biome:2, cover:"music/走建國路回家但後座少为泥/封面.png", chart:"charts/走建國路回家但後座少为泥.json",
    name:{ zh:"走建國路回家但後座少为泥", en:"Riding Home on Jianguo Road" }, descKey:"mode.songDesc" },
];
function trackName(track) {
  if (track.nameKey) return t(track.nameKey);
  return (currentLanguage === "en" ? track.name?.en : track.name?.zh) || track.id;
}
function getSavedTrack() {
  try {
    const saved = localStorage.getItem("animal_track");
    const index = tracks.findIndex(track => track.id === saved);
    if (index >= 0) return index;
  } catch {}
  return 0;
}
function getSavedDifficulty(trackId) {
  try {
    const value = localStorage.getItem(`animal_difficulty_${trackId}`);
    return DIFFICULTIES.has(value) ? value : "normal";
  } catch { return "normal"; }
}
let trackIndex = getSavedTrack();
let runMode = tracks[trackIndex].mode;           // 本次奔跑的模式：endless | song
const trackCards = tracks.map((track, index) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "track-card";
  const cover = document.createElement("img");
  cover.className = "cover";
  cover.src = encodeURI(track.cover);
  cover.alt = "";
  card.append(cover);
  card.addEventListener("click", () => selectTrack(index));
  trackRail.append(card);
  return card;
});
function renderTrackSelector() {
  trackCards.forEach((card, index) => {
    const offset = Math.abs(index - trackIndex);
    card.classList.toggle("active", index === trackIndex);
    card.classList.toggle("far", offset > 1);
    card.setAttribute("aria-pressed", String(index === trackIndex));
    card.setAttribute("aria-label", trackName(tracks[index]));
  });
  const track = tracks[trackIndex];
  const difficulty = getSavedDifficulty(track.id);
  startTitleEl.textContent = trackName(track);
  startDifficultyEl.textContent = track.mode === "song"
    ? t("difficulty.named", { difficulty: t(`difficulty.${difficulty}`) })
    : t("difficulty.random");
  trackTitleEl.textContent = trackName(track);
  const cachedChart = chartCache.get(track.id);
  trackSubEl.textContent = track.mode === "song" && cachedChart
    ? `${t(`difficulty.${difficulty}`)} · ${formatSongTime(cachedChart.duration)} · ${cachedChart.bpm} BPM`
    : t(track.descKey);
  difficultyPicker.hidden = track.mode !== "song";
  difficultyButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.difficulty === difficulty));
  });
  modeNameEl.textContent = trackName(track);
  trackSelector.setAttribute("aria-label", t("selector.label"));
  trackPrev.setAttribute("aria-label", t("selector.prev"));
  trackNext.setAttribute("aria-label", t("selector.next"));
}
function selectTrack(index) {
  trackIndex = (index + tracks.length) % tracks.length;
  try { localStorage.setItem("animal_track", tracks[trackIndex].id); } catch {}
  renderTrackSelector();
  const track = tracks[trackIndex];
  if (!running) setBiome(getRunBiome(track, previewDistance), false);
  if (track.mode === "song") loadChart(track).then(renderTrackSelector).catch(() => {});
}
trackPrev.addEventListener("click", () => selectTrack(trackIndex - 1));
trackNext.addEventListener("click", () => selectTrack(trackIndex + 1));
difficultyButtons.forEach(button => button.addEventListener("click", () => {
  const track = tracks[trackIndex];
  const difficulty = button.dataset.difficulty;
  if (track.mode !== "song" || !DIFFICULTIES.has(difficulty)) return;
  try { localStorage.setItem(`animal_difficulty_${track.id}`, difficulty); } catch {}
  renderTrackSelector();
}));
function setSelectorVisible(visible) {
  trackSelector.hidden = !visible;
}

// ---- 谱面加载与歌曲播放 ----
const chartCache = new Map();
let activeChart = null;            // 当前生效的谱面（歌曲模式）
let songAudio = null;              // 伴奏 HTMLAudioElement
let defaultAudio = null;           // 无关卡音频时的循环配乐，与歌曲录音音轨隔离
let songTime = 0;                  // 歌曲时间轴（秒）
let songNoteCursor = 0;            // 下一个待生成的 note 下标
let songFinished = false;
function normalizeNotes(raw) {
  return (Array.isArray(raw) ? raw : [])
    .map(note => {
      const type = CHART_TYPES.has(note.type)
        ? note.type
        : (Number(note.pitch) || 0) >= PITCH_SPLIT ? "jump" : "duck";
      return {
        time: Number(note.time) || 0,
        type,
        pitch: Number(note.pitch) || 0,
        hold: Math.max(0, Number(note.hold) || 0),
      };
    })
    .sort((a, b) => a.time - b.time);
}
async function loadChart(track) {
  if (chartCache.has(track.id)) return chartCache.get(track.id);
  const response = await fetch(encodeURI(track.chart));
  if (!response.ok) throw new Error(`chart ${track.chart} ${response.status}`);
  const raw = await response.json();
  const difficulties = Object.fromEntries(
    Object.entries(raw.difficulties || {})
      .filter(([name]) => DIFFICULTIES.has(name))
      .map(([name, difficultyNotes]) => [name, normalizeNotes(difficultyNotes)])
  );
  const notes = normalizeNotes(raw.notes);
  const chart = {
    title: raw.title || track.id,
    titleEn: raw.titleEn || raw.title || track.id,
    bpm: Number(raw.bpm) || 0,
    duration: Number(raw.duration) || (notes.at(-1)?.time ?? 0) + 6,
    audio: raw.audio || {},
    placeholder: Boolean(raw.placeholder),
    lyrics: normalizeLyrics(raw.lyrics),
    sections: Array.isArray(raw.sections) ? raw.sections : [],
    vocalRange: {
      low: Number(raw.vocalRange?.low) || 54,
      median: Number(raw.vocalRange?.median) || 62,
      high: Number(raw.vocalRange?.high) || 72,
    },
    pitchNotes: notes,
    difficulties,
    notes,
  };
  chartCache.set(track.id, chart);
  return chart;
}
// 歌词：谱面里的 lyrics 为 [{ time, end, text }]，time 与音频时间轴一致
function normalizeLyrics(raw) {
  return (Array.isArray(raw) ? raw : [])
    .map(line => ({
      time: Number(line.time) || 0,
      end: Number(line.end) || 0,
      text: String(line.text ?? "").trim(),
    }))
    .filter(line => line.text)
    .sort((a, b) => a.time - b.time)
    .map((line, index, all) => ({
      ...line,
      // 缺 end 时用下一句的起点兜底，保证高亮有一个明确的结束时刻
      end: line.end > line.time ? line.end : Math.min(line.time + 6, all[index + 1]?.time ?? line.time + 6),
    }));
}
let lyricCursor = -1;                // 当前高亮的歌词下标
let lyricRenderKey = "";
let lyricOffset = 0;                 // 当前歌曲歌词偏移（毫秒，正数=歌词更早出现）
function getSavedLyricOffset(trackId) {
  try { return Math.max(-1500, Math.min(1500, Number(localStorage.getItem(`animal_lyric_offset_${trackId}`)) || 0)); }
  catch (error) { return 0; }
}
function nudgeLyricOffset(deltaMs) {
  lyricOffset = Math.max(-1500, Math.min(1500, lyricOffset + deltaMs));
  try { localStorage.setItem(`animal_lyric_offset_${tracks[trackIndex].id}`, String(lyricOffset)); } catch (error) {}
  setTip("tip.lyricOffset", 1200, { ms: lyricOffset });
  if (activeChart?.lyrics?.length) updateLyrics(songTime);
}
let vocalOn = getSavedVocalPref();   // 是否播放原唱人声
let vocalAudio = null;               // 原唱 HTMLAudioElement
let recordingDestination = null;
let recordingMusicSource = null;
let recordingMusicGain = null;
let recordingMicSource = null;
let recordingMicGain = null;
let recordingMicStream = null;
let songRecorder = null;
let recordingChunks = [];
let recordingUrl = "";
let recordingSession = 0;
let recordingState = "idle";
let replayAudio = null;
function getSavedVocalPref() {
  try { return localStorage.getItem("animal_vocal") === "on"; } catch { return false; }
}
function updateVocalLabel() {
  if (!vocalToggle) return;
  vocalToggle.setAttribute("aria-pressed", String(vocalOn));
  vocalToggle.setAttribute("aria-label", t("hud.vocalAria"));
  if (vocalLabel) vocalLabel.textContent = t(vocalOn ? "hud.vocalOn" : "hud.vocalOff");
}
function setVocalVisible(visible) {
  if (vocalToggle) vocalToggle.hidden = !visible;
}
// 原唱与伴奏是两条独立音轨，切换时按伴奏的时间轴重新对齐
function applyVocalState() {
  if (!vocalAudio) return;
  vocalAudio.muted = !vocalOn;
  if (!vocalOn) return;
  if (songAudio && Math.abs(vocalAudio.currentTime - songAudio.currentTime) > .12) {
    vocalAudio.currentTime = songAudio.currentTime;
  }
  if (running && vocalAudio.paused) vocalAudio.play().catch(() => {});
}
function toggleVocal() {
  vocalOn = !vocalOn;
  try { localStorage.setItem("animal_vocal", vocalOn ? "on" : "off"); } catch {}
  updateVocalLabel();
  applyVocalState();
  setTip(vocalOn ? "tip.vocalOn" : "tip.vocalOff", 1200);
}
function updateReplayButton() {
  if (!replayButton || !replayLabel) return;
  replayButton.hidden = recordingState === "idle" || recordingState === "recording";
  replayButton.disabled = recordingState === "processing";
  replayButton.setAttribute("aria-pressed", String(recordingState === "playing"));
  const key = recordingState === "playing"
    ? "actions.stopReplay"
    : recordingState === "processing" ? "actions.processing" : "actions.replay";
  replayLabel.textContent = t(key);
  const icon = replayButton.querySelector("span");
  if (icon) icon.textContent = recordingState === "playing" ? "■" : recordingState === "processing" ? "…" : "▶";
}
function setRecordingState(state) {
  recordingState = state;
  songProgressEl?.classList.toggle("is-recording", state === "recording");
  updateReplayButton();
}
function stopReplay() {
  if (replayAudio) {
    replayAudio.pause();
    replayAudio.currentTime = 0;
    replayAudio = null;
  }
  if (recordingUrl) setRecordingState("ready");
  else setRecordingState("idle");
}
function clearRecordedTake() {
  recordingSession += 1;
  if (songRecorder && songRecorder.state !== "inactive") {
    songRecorder.ondataavailable = null;
    songRecorder.onstop = null;
    songRecorder.stop();
  }
  songRecorder = null;
  recordingChunks = [];
  if (replayAudio) { replayAudio.pause(); replayAudio = null; }
  if (recordingUrl) URL.revokeObjectURL(recordingUrl);
  recordingUrl = "";
  setRecordingState("idle");
}
function supportedRecordingMimeType() {
  if (typeof MediaRecorder === "undefined") return "";
  return ["audio/webm;codecs=opus", "audio/mp4", "audio/webm"]
    .find(type => MediaRecorder.isTypeSupported(type)) || "";
}
function ensureRecordingGraph() {
  if (!micLive || !stream || !songAudio || !audioContext || typeof MediaRecorder === "undefined") return null;
  if (!recordingDestination) recordingDestination = audioContext.createMediaStreamDestination();
  if (!recordingMusicSource) {
    recordingMusicSource = audioContext.createMediaElementSource(songAudio);
    recordingMusicGain = audioContext.createGain();
    recordingMusicGain.gain.value = .88;
    recordingMusicSource.connect(audioContext.destination);
    recordingMusicSource.connect(recordingMusicGain).connect(recordingDestination);
  }
  if (recordingMicStream !== stream) {
    recordingMicSource?.disconnect();
    recordingMicSource = audioContext.createMediaStreamSource(stream);
    recordingMicGain = audioContext.createGain();
    recordingMicGain.gain.value = 1.15;
    recordingMicSource.connect(recordingMicGain).connect(recordingDestination);
    recordingMicStream = stream;
  }
  if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
  return recordingDestination.stream;
}
function beginSongRecording() {
  clearRecordedTake();
  const captureStream = ensureRecordingGraph();
  if (!captureStream) return;
  const session = ++recordingSession;
  const mimeType = supportedRecordingMimeType();
  try {
    songRecorder = new MediaRecorder(captureStream, mimeType ? { mimeType } : undefined);
  } catch (error) {
    console.warn("[recording] unavailable", error);
    return;
  }
  recordingChunks = [];
  songRecorder.ondataavailable = event => {
    if (session === recordingSession && event.data.size) recordingChunks.push(event.data);
  };
  songRecorder.onstop = () => {
    if (session !== recordingSession) return;
    if (!recordingChunks.length) { setRecordingState("idle"); return; }
    const blob = new Blob(recordingChunks, { type: songRecorder.mimeType || mimeType || "audio/webm" });
    recordingUrl = URL.createObjectURL(blob);
    songRecorder = null;
    setRecordingState("ready");
  };
  songRecorder.start(500);
  setRecordingState("recording");
}
function finishSongRecording() {
  if (!songRecorder || songRecorder.state === "inactive") return;
  setRecordingState("processing");
  songRecorder.stop();
}
function toggleReplay() {
  if (!recordingUrl || recordingState === "processing") return;
  if (recordingState === "playing") { stopReplay(); startDefaultAudio(); return; }
  stopReplay();
  stopDefaultAudio();
  replayAudio = new Audio(recordingUrl);
  replayAudio.onended = () => { replayAudio = null; setRecordingState("ready"); startDefaultAudio(); };
  replayAudio.play()
    .then(() => setRecordingState("playing"))
    .catch(() => { replayAudio = null; setRecordingState("ready"); startDefaultAudio(); });
}
function resetLyrics() {
  lyricCursor = -1;
  lyricRenderKey = "";
  if (!lyricBoard) return;
  lyricBoard.hidden = true;
  lyricPrevEl.textContent = "";
  lyricNowEl.dataset.text = "";
  lyricNowEl.firstChild && (lyricNowEl.firstChild.textContent = "");
  lyricFillEl.textContent = "";
  lyricFillEl.style.width = "0%";
  lyricNextEl.textContent = "";
}
function renderLyricLine(index, lines) {
  const line = lines[index];
  lyricPrevEl.textContent = index > 0 ? lines[index - 1].text : "";
  lyricNextEl.textContent = index + 1 < lines.length ? lines[index + 1].text : "";
  lyricNowEl.textContent = line ? line.text : t("lyric.instrumental");
  lyricNowEl.append(lyricFillEl);
  lyricFillEl.textContent = line ? line.text : "";
  lyricFillEl.style.width = "0%";
}
function renderLyricGap(index, lines) {
  lyricPrevEl.textContent = index >= 0 ? lines[index].text : "";
  lyricNextEl.textContent = index + 1 < lines.length ? lines[index + 1].text : "";
  lyricNowEl.textContent = t("lyric.instrumental");
  lyricNowEl.append(lyricFillEl);
  lyricFillEl.textContent = "";
  lyricFillEl.style.width = "0%";
}
// 每帧按音频时钟推进：切换当前句 + 让高亮层横向扫过，形成卡拉OK 效果
function updateLyrics(rawTime) {
  const time = rawTime + lyricOffset / 1000;
  const lines = activeChart?.lyrics;
  if (!lyricBoard) return;
  if (!lines || !lines.length) { lyricBoard.hidden = true; return; }
  lyricBoard.hidden = false;
  let index = lyricCursor;
  while (index + 1 < lines.length && lines[index + 1].time <= time + .12) index += 1;
  while (index >= 0 && lines[index].time > time + .12) index -= 1;
  lyricCursor = index;
  const line = lines[index];
  const lineIsActive = Boolean(line && time <= line.end + .15);
  const renderKey = `${lineIsActive ? "line" : "gap"}:${index}`;
  if (renderKey !== lyricRenderKey) {
    lyricRenderKey = renderKey;
    if (lineIsActive) renderLyricLine(index, lines);
    else renderLyricGap(index, lines);
  }
  if (!lineIsActive) { lyricFillEl.style.width = "0%"; return; }
  const span = Math.max(.4, line.end - line.time);
  const ratio = Math.max(0, Math.min(1, (time - line.time) / span));
  lyricFillEl.style.width = `${(ratio * 100).toFixed(1)}%`;
}
// 元数据还没就绪时直接写 currentTime 会被忽略，等 loadedmetadata 再归零
function rewind(audio) {
  if (audio.readyState >= 1) { audio.currentTime = 0; return; }
  audio.addEventListener("loadedmetadata", () => { audio.currentTime = 0; }, { once: true });
}
function startDefaultAudio() {
  if (running || recordingState === "playing") return;
  if (!defaultAudio) {
    defaultAudio = new Audio(encodeURI(tracks[0].audio));
    defaultAudio.preload = "auto";
    defaultAudio.loop = true;
    defaultAudio.volume = .32;
  }
  if (defaultAudio.paused) defaultAudio.play().catch(() => {});
}
function stopDefaultAudio() {
  if (!defaultAudio) return;
  defaultAudio.pause();
  defaultAudio.currentTime = 0;
}
function stopSongAudio() {
  if (vocalAudio) { vocalAudio.pause(); vocalAudio.currentTime = 0; }
  if (!songAudio) return;
  songAudio.pause();
  songAudio.currentTime = 0;
}
function formatSongTime(value) {
  const seconds = Math.max(0, Math.floor(Number(value) || 0));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
function updateSongProgress(current = 0, duration = activeChart?.duration || 0) {
  if (!songProgressEl) return;
  const ratio = duration > 0 ? Math.max(0, Math.min(1, current / duration)) : 0;
  songProgressEl.hidden = runMode !== "song" || !running;
  songProgressFillEl.style.width = `${(ratio * 100).toFixed(2)}%`;
  songElapsedEl.textContent = formatSongTime(current);
  songDurationEl.textContent = formatSongTime(duration);
}
const PITCH_GUIDE_BEHIND = 1.35;
const PITCH_GUIDE_AHEAD = 7.5;
let pitchGuideNotes = [];
let livePitchMidi = 0;
let livePitchAt = -Infinity;
function resetPitchGuide() {
  pitchGuideEl.hidden = true;
  pitchGuideNotesEl.replaceChildren();
  pitchGuideNotes = [];
  pitchGuideVoiceEl.classList.remove("visible");
}
function preparePitchGuide(chart) {
  resetPitchGuide();
  const notes = chart?.pitchNotes?.length ? chart.pitchNotes : chart?.notes;
  if (!notes?.length) return;
  const pitches = notes.map(note => note.pitch).filter(Boolean);
  const range = chart.vocalRange || {};
  const low = Math.min(Number(range.low) || 54, ...pitches) - 2;
  const high = Math.max(Number(range.high) || 72, ...pitches) + 2;
  const span = Math.max(8, high - low);
  pitchGuideNotes = notes
    .filter(note => note.pitch > 0)
    .map(note => {
      const element = document.createElement("i");
      element.className = "pitch-guide-note";
      element.style.top = `${Math.max(3, Math.min(94, (high - note.pitch) / span * 100)).toFixed(2)}%`;
      element.style.width = `${Math.max(3.2, (Math.max(.42, note.hold) / (PITCH_GUIDE_BEHIND + PITCH_GUIDE_AHEAD)) * 100).toFixed(2)}%`;
      pitchGuideNotesEl.append(element);
      return { element, time: note.time, end: note.time + Math.max(.42, note.hold), low, high };
    });
  pitchGuideEl.hidden = false;
}
function updatePitchGuide(current = songTime) {
  if (pitchGuideEl.hidden || !pitchGuideNotes.length) return;
  const windowDuration = PITCH_GUIDE_BEHIND + PITCH_GUIDE_AHEAD;
  pitchGuideNotes.forEach(note => {
    const x = (note.time - current + PITCH_GUIDE_BEHIND) / windowDuration * 100;
    const visible = x > -12 && x < 104;
    note.element.hidden = !visible;
    if (!visible) return;
    note.element.style.left = `${x.toFixed(2)}%`;
    note.element.classList.toggle("active", current >= note.time && current <= note.end);
    note.element.classList.toggle("past", current > note.end);
  });
  const { low, high } = pitchGuideNotes[0];
  const voiceVisible = micLive && performance.now() - livePitchAt < 180;
  pitchGuideVoiceEl.classList.toggle("visible", voiceVisible);
  if (voiceVisible) {
    const ratio = Math.max(0, Math.min(1, (high - livePitchMidi) / (high - low)));
    pitchGuideVoiceEl.style.top = `${(ratio * 100).toFixed(2)}%`;
  }
}
function startSongAudio(chart) {
  const source = chart.audio?.inst || chart.audio?.vocal;
  if (!source) return;
  if (!songAudio) { songAudio = new Audio(); songAudio.preload = "auto"; songAudio.volume = .68; }
  songAudio.loop = false;
  songAudio.volume = .68;
  const url = encodeURI(source);
  if (!songAudio.src.endsWith(url)) { songAudio.src = url; songAudio.load(); }
  rewind(songAudio);
  preparePitchGuide(chart);
  beginSongRecording();
  songAudio.play().catch(() => {});   // 自动播放被拦截时退回内部计时器
  startVocalAudio(chart);
}
function startEndlessAudio(track) {
  if (!track.audio) return;
  if (!songAudio) { songAudio = new Audio(); songAudio.preload = "auto"; }
  const url = encodeURI(track.audio);
  if (!songAudio.src.endsWith(url)) { songAudio.src = url; songAudio.load(); }
  songAudio.loop = true;
  songAudio.volume = .58;
  rewind(songAudio);
  songAudio.play().catch(() => {});
}
function startVocalAudio(chart) {
  const source = chart.audio?.vocal;
  setVocalVisible(Boolean(source));
  if (!source) return;
  if (!vocalAudio) { vocalAudio = new Audio(); vocalAudio.preload = "auto"; vocalAudio.volume = .72; }
  const url = encodeURI(source);
  if (!vocalAudio.src.endsWith(url)) { vocalAudio.src = url; vocalAudio.load(); }
  rewind(vocalAudio);
  vocalAudio.muted = !vocalOn;
  // 始终播放但按需静音，这样开关原唱不会打断与伴奏的同步
  vocalAudio.play().catch(() => {});
}


let gameAudio,gameMaster,ambienceSource,ambienceFilter,ambienceGain,lastCrackleAt=0,sfxMaskUntil=0;
function ensureGameAudio(){
  if(!gameAudio){
    gameAudio=new AudioContext();
    gameMaster=gameAudio.createGain();gameMaster.gain.value=.32;gameMaster.connect(gameAudio.destination);
    const buffer=gameAudio.createBuffer(1,gameAudio.sampleRate*6,gameAudio.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    ambienceSource=gameAudio.createBufferSource();ambienceSource.buffer=buffer;ambienceSource.loop=true;
    ambienceFilter=gameAudio.createBiquadFilter();ambienceFilter.type="lowpass";ambienceFilter.frequency.value=1100;
    ambienceGain=gameAudio.createGain();ambienceGain.gain.value=0;
    ambienceSource.connect(ambienceFilter).connect(ambienceGain).connect(gameMaster);ambienceSource.start();
  }
  if(gameAudio.state==="suspended")gameAudio.resume();
  return gameAudio;
}
function tone(frequency,duration,{type="sine",gain=.15,end=frequency,delay=0,mask=true}={}){
  const ctx=ensureGameAudio(),start=ctx.currentTime+delay;
  if(mask)sfxMaskUntil=Math.max(sfxMaskUntil,performance.now()+(delay+duration)*1000);
  const oscillator=ctx.createOscillator(),volume=ctx.createGain();
  oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,start);oscillator.frequency.exponentialRampToValueAtTime(Math.max(20,end),start+duration);
  volume.gain.setValueAtTime(.0001,start);volume.gain.exponentialRampToValueAtTime(gain,start+.025);volume.gain.exponentialRampToValueAtTime(.0001,start+duration);
  oscillator.connect(volume).connect(gameMaster);oscillator.start(start);oscillator.stop(start+duration+.02);
}
function noiseBurst(duration=.18,{gain=.1,frequency=900,delay=0}={}){
  const ctx=ensureGameAudio(),buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),data=buffer.getChannelData(0);
  sfxMaskUntil=Math.max(sfxMaskUntil,performance.now()+(delay+duration)*1000);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volume=ctx.createGain(),start=ctx.currentTime+delay;
  source.buffer=buffer;filter.type="bandpass";filter.frequency.value=frequency;filter.Q.value=1.4;
  volume.gain.setValueAtTime(gain,start);volume.gain.exponentialRampToValueAtTime(.0001,start+duration);
  source.connect(filter).connect(volume).connect(gameMaster);source.start(start);
}
function playAnimalCue(kind){
  if(kind==="deer"){noiseBurst(.2,{gain:.12,frequency:1150});tone(430,.22,{type:"triangle",gain:.08,end:260});}
  if(kind==="cow"){tone(118,.72,{type:"sawtooth",gain:.13,end:82});tone(176,.68,{type:"triangle",gain:.07,end:124,delay:.04});}
  if(kind==="owl"){tone(510,.32,{gain:.11,end:360});tone(450,.38,{gain:.09,end:315,delay:.38});}
}
function playAnimalSuccess(kind){
  if(kind==="deer"){noiseBurst(.12,{gain:.08,frequency:620});tone(280,.12,{type:"triangle",gain:.07,end:390});}
  if(kind==="cow"){tone(92,.38,{type:"triangle",gain:.1,end:72});noiseBurst(.09,{gain:.05,frequency:280,delay:.24});}
  if(kind==="owl"){tone(620,.18,{gain:.08,end:760});tone(760,.24,{gain:.07,end:920,delay:.16});}
}
function playImpact(){noiseBurst(.3,{gain:.2,frequency:150});tone(74,.28,{type:"square",gain:.08,end:42});}
function setAmbience(index){
  if(!gameAudio)return;
  const profiles=[
    {type:"lowpass",frequency:1350,gain:.055},
    {type:"bandpass",frequency:620,gain:.075},
    {type:"lowpass",frequency:920,gain:.045},
    {type:"bandpass",frequency:760,gain:.085},
  ];
  const profile=profiles[index],now=gameAudio.currentTime;
  ambienceFilter.type=profile.type;ambienceFilter.frequency.exponentialRampToValueAtTime(profile.frequency,now+.8);
  ambienceGain.gain.cancelScheduledValues(now);ambienceGain.gain.linearRampToValueAtTime(profile.gain,now+.8);
}

const skyCanvas=document.createElement("canvas");
const skyContext=skyCanvas.getContext("2d");
const reduceSkyMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
function paintSkyTexture(){
  const ratio=Math.min(devicePixelRatio,2);
  const nextWidth=Math.min(1536,Math.max(1024,Math.round(innerWidth*ratio)));
  const nextHeight=Math.min(1152,Math.max(768,Math.round(innerHeight*ratio)));
  if(skyCanvas.width!==nextWidth||skyCanvas.height!==nextHeight){
    skyCanvas.width=nextWidth;
    skyCanvas.height=nextHeight;
  }
  const width=skyCanvas.width,height=skyCanvas.height;
  const sky=skyContext.createLinearGradient(0,0,0,height);
  sky.addColorStop(0,"#4f9fd4");
  sky.addColorStop(.38,"#78b8dd");
  sky.addColorStop(.7,"#acd2e6");
  sky.addColorStop(1,"#e7ece5");
  skyContext.fillStyle=sky;
  skyContext.fillRect(0,0,width,height);

  const sunlight=skyContext.createRadialGradient(width*.73,height*.11,0,width*.73,height*.11,width*.29);
  sunlight.addColorStop(0,"rgba(255,248,220,.42)");
  sunlight.addColorStop(.18,"rgba(255,243,207,.2)");
  sunlight.addColorStop(1,"rgba(255,242,205,0)");
  skyContext.fillStyle=sunlight;
  skyContext.fillRect(0,0,width,height*.66);

  const horizon=skyContext.createLinearGradient(0,height*.58,0,height);
  horizon.addColorStop(0,"rgba(232,242,241,0)");
  horizon.addColorStop(1,"rgba(238,238,224,.28)");
  skyContext.fillStyle=horizon;
  skyContext.fillRect(0,height*.58,width,height*.42);
}
paintSkyTexture();
const skyTexture=new THREE.CanvasTexture(skyCanvas);
skyTexture.colorSpace=THREE.SRGBColorSpace;
skyTexture.minFilter=skyTexture.magFilter=THREE.LinearFilter;
skyTexture.needsUpdate=true;

const scene = new THREE.Scene();
scene.background = skyTexture;
scene.fog = new THREE.Fog(0xd7e5e6, 20, 54);
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, .1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.24;
stage.append(renderer.domElement);
const outlineEffect = new OutlineEffect(renderer, {
  defaultThickness: .0045,
  defaultColor: [0.075, 0.11, 0.105],
  defaultAlpha: .72,
  defaultKeepAlive: true,
});

const skyLight = new THREE.HemisphereLight(0xdff5ed, 0x557b72, 1.08); scene.add(skyLight);
const sun = new THREE.DirectionalLight(0xfff0cf, 1.08);
sun.position.set(-4.5,8,6);sun.target.position.set(0,0,-10);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-11,right:11,top:9,bottom:-5,near:1,far:48});
sun.shadow.bias=-.0007;sun.shadow.normalBias=.055;scene.add(sun,sun.target);
const coolFill = new THREE.DirectionalLight(0x87b9c6, .26); coolFill.position.set(7,3,-7); scene.add(coolFill);
const world = new THREE.Group(); scene.add(world);
const materials = new Map();
const scenery = [];
const voiceResponders = [];
const toonRamp = new THREE.DataTexture(new Uint8Array([
  66,66,66,255,
  126,126,126,255,
  198,198,198,255,
  255,255,255,255,
]),4,1,THREE.RGBAFormat);
toonRamp.minFilter=toonRamp.magFilter=THREE.NearestFilter;
toonRamp.generateMipmaps=false;
toonRamp.needsUpdate=true;
const mat = color => {
  if (!materials.has(color)) materials.set(color,new THREE.MeshToonMaterial({color,gradientMap:toonRamp}));
  return materials.get(color);
};
function cube(color, x, y, z, sx, sy, sz, parent = world) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat(color));
  mesh.position.set(x,y,z); mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function trackScenery(group, kind = "wild", speed = .72) {
  group.userData.scenery = { kind, speed };
  scenery.push(group);
  return group;
}

const skyWorld=new THREE.Group();
scene.add(skyWorld);
function skyMaterial(color,{fog=true,outline=.28}={}){
  const material=new THREE.MeshToonMaterial({color,gradientMap:toonRamp,fog});
  material.userData.outlineParameters={
    thickness:.003,
    color:[.23,.34,.37],
    alpha:outline,
  };
  return material;
}

const mountainMaterials=[
  skyMaterial(0x789baa,{fog:false,outline:.34}),
  skyMaterial(0x678b9d,{fog:false,outline:.38}),
  skyMaterial(0x55798e,{fog:false,outline:.42}),
];
const snowMaterial=skyMaterial(0xeaf0e9,{fog:false,outline:.24});
const horizonBands=[];
function makeHillBand(z,baseY,height,color,phase,parallax){
  const geometry=new THREE.BufferGeometry();
  const positions=[],colors=[],indices=[];
  const segments=24,width=54,tint=new THREE.Color(color);
  for(let i=0;i<=segments;i++){
    const ratio=i/segments,x=(ratio-.5)*width;
    const ridge=baseY+height*(.45+.3*Math.sin(ratio*Math.PI*3.2+phase)+.18*Math.sin(ratio*Math.PI*7.1+phase*.7));
    positions.push(x,baseY-5,0,x,ridge,0);
    const shade=.82+(i%4)*.035;
    colors.push(tint.r*.72,tint.g*.72,tint.b*.72,tint.r*shade,tint.g*shade,tint.b*shade);
    if(i<segments){
      const offset=i*2;
      indices.push(offset,offset+2,offset+3,offset,offset+3,offset+1);
    }
  }
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshToonMaterial({color:0xffffff,vertexColors:true,gradientMap:toonRamp,fog:false,side:THREE.DoubleSide}));
  mesh.position.set(0,0,z);
  mesh.userData={baseX:0,parallax};
  skyWorld.add(mesh);horizonBands.push(mesh);
  return mesh;
}
makeHillBand(-57,-1.25,3.7,0x83a79e,.7,.012);
makeHillBand(-65,-1.45,5.2,0x71959a,2.2,.019);
function makeMountain(x,z,height,radius,materialIndex,rotation=.2){
  const group=new THREE.Group();
  const rock=new THREE.Mesh(new THREE.ConeGeometry(radius,height,5,1,false),mountainMaterials[materialIndex]);
  rock.position.y=height*.5-1.4;rock.rotation.y=rotation;
  const capHeight=height*.28;
  const snow=new THREE.Mesh(new THREE.ConeGeometry(radius*.3,capHeight,5,1,false),snowMaterial);
  snow.position.y=height-capHeight*.5-1.4;snow.rotation.y=rotation;
  group.add(rock,snow);
  group.position.set(x,0,z);
  group.scale.z=.72;
  group.userData.baseX=x;
  skyWorld.add(group);
  return group;
}
const mountains=[
  makeMountain(-14,-68,8,6.5,1,.42),
  makeMountain(-5,-78,10,8,0,-.18),
  makeMountain(8,-76,9,7,2,.28),
  makeMountain(17,-66,7,6,1,-.38),
];

const cloudGeometry=new THREE.DodecahedronGeometry(1,0);
const cloudMaterials=[
  skyMaterial(0xf7f8ef,{fog:false,outline:.22}),
  skyMaterial(0xe4eceb,{fog:false,outline:.2}),
  skyMaterial(0xd4e2e5,{fog:false,outline:.18}),
];
const skyClouds=[];
function makeCloud(x,y,z,scale,speed,phase){
  const group=new THREE.Group();
  const puffs=[
    [-1.45,-.08,0,1.15,.58,.72,2],
    [-.72,.24,.08,.98,.82,.86,1],
    [0,.52,0,1.12,1.02,.96,0],
    [.86,.32,.06,1.02,.78,.82,1],
    [1.55,-.03,0,.92,.52,.68,2],
    [.15,-.12,.12,1.72,.52,.78,1],
  ];
  puffs.forEach(([px,py,pz,sx,sy,sz,materialIndex],index)=>{
    const puff=new THREE.Mesh(cloudGeometry,cloudMaterials[materialIndex]);
    puff.position.set(px,py,pz);
    puff.scale.set(sx,sy,sz);
    puff.rotation.set(index*.13,index*.29,index*.08);
    group.add(puff);
  });
  group.position.set(x,y,z);
  group.scale.setScalar(scale);
  group.userData={baseY:y,speed,phase};
  skyWorld.add(group);
  skyClouds.push(group);
  return group;
}
makeCloud(-15,5.6,-34,1.6,.56,.2);
makeCloud(-5.5,7.2,-51,2.1,.38,1.2);
makeCloud(5.5,5.8,-42,1.45,.48,2.1);
makeCloud(15.5,6.8,-54,1.85,.43,3.7);
makeCloud(11.5,4.6,-29,.82,.72,4.5);
makeCloud(-2,4.2,-27,.72,.88,5.1);

const birdMaterial=skyMaterial(0x365866,{fog:false,outline:.14});
const skyBirds=[];
function makeBird(x,y,z,scale,speed,phase){
  const group=new THREE.Group();
  const leftWing=new THREE.Mesh(new THREE.BoxGeometry(.52,.035,.13),birdMaterial);
  const rightWing=leftWing.clone();
  leftWing.position.x=-.24;rightWing.position.x=.24;
  leftWing.rotation.z=.28;rightWing.rotation.z=-.28;
  group.add(leftWing,rightWing);
  group.position.set(x,y,z);group.scale.setScalar(scale);
  group.userData={leftWing,rightWing,baseY:y,speed,phase};
  skyWorld.add(group);skyBirds.push(group);
}
makeBird(-8,4.8,-25,.65,1.05,.2);
makeBird(-7,5.1,-26,.48,1.05,.8);
makeBird(8.5,5.8,-38,.7,.72,2.1);
makeBird(9.5,5.55,-39,.46,.72,2.8);

function makeWingGeometry(side){
  const shape=new THREE.Shape();
  shape.moveTo(0,0);
  shape.lineTo(side*.3,.3);
  shape.lineTo(side*.5,.16);
  shape.lineTo(side*.4,-.08);
  shape.lineTo(side*.2,-.28);
  shape.lineTo(0,-.09);
  shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:false});
  geometry.translate(0,0,-.0175);
  geometry.computeVertexNormals();
  return geometry;
}
const butterflyWingGeometryLeft=makeWingGeometry(-1);
const butterflyWingGeometryRight=makeWingGeometry(1);
const butterflyPalettes=[
  [0xf1a34f,0xffd27c],
  [0x6faed0,0xb7d9e8],
  [0xe7c65d,0xffeaa1],
];
const butterflyWingMaterials=butterflyPalettes.map(([main])=>skyMaterial(main,{fog:true,outline:.48}));
const butterflyAccentMaterials=butterflyPalettes.map(([,accent])=>skyMaterial(accent,{fog:true,outline:.34}));
const butterflyBodyMaterial=skyMaterial(0x3e4a46,{fog:true,outline:.55});
const butterflies=[];
function makeButterfly(x,y,z,scale,paletteIndex,phase){
  const group=new THREE.Group();
  const leftWing=new THREE.Mesh(butterflyWingGeometryLeft,butterflyWingMaterials[paletteIndex]);
  const rightWing=new THREE.Mesh(butterflyWingGeometryRight,butterflyWingMaterials[paletteIndex]);
  const body=new THREE.Mesh(new THREE.BoxGeometry(.07,.34,.08),butterflyBodyMaterial);
  const leftSpot=new THREE.Mesh(new THREE.OctahedronGeometry(.065,0),butterflyAccentMaterials[paletteIndex]);
  const rightSpot=leftSpot.clone();
  leftSpot.position.set(-.29,.05,.035);rightSpot.position.set(.29,.05,.035);
  group.add(leftWing,rightWing,body,leftSpot,rightSpot);
  group.position.set(x,y,z);group.scale.setScalar(scale);
  group.userData={leftWing,rightWing,baseX:x,baseY:y,phase,speed:.46+(phase%3)*.08};
  world.add(group);butterflies.push(group);
}
[
  [-3.1,1.25,-3.5,1.05,0,.2],
  [3.2,1.55,-8,.9,1,1.1],
  [-4,1.8,-14,.82,2,2],
  [3.4,1.1,-21,.95,0,2.8],
  [-4.2,1.35,-29,.78,1,3.7],
  [4.4,1.75,-36,.88,2,4.4],
  [-3.6,.98,-44,1,0,5.2],
  [4,1.45,-51,.84,1,6.1],
].forEach(args=>makeButterfly(...args));

function landscapeNoise(x,z){
  return Math.sin(x*.72+z*.11)*.48+Math.sin(z*.27-x*.19)*.3+Math.sin((x+z)*.83)*.12;
}
function makeLandscapeGeometry(width=24,length=80,xSegments=18,zSegments=64){
  const geometry=new THREE.BufferGeometry(),positions=[],colors=[],indices=[];
  for(let zi=0;zi<=zSegments;zi++){
    const z=10-zi/zSegments*length;
    for(let xi=0;xi<=xSegments;xi++){
      const x=(xi/xSegments-.5)*width;
      const verge=Math.max(0,Math.min(1,(Math.abs(x)-3.1)/(width*.5-3.1)));
      const y=-.105+landscapeNoise(x,z)*(.035+verge*.16)+verge*verge*.2;
      const pigment=.79+(landscapeNoise(x+8,z-13)+1)*.075+(zi%3)*.012;
      positions.push(x,y,z);colors.push(pigment,pigment,pigment);
      if(xi<xSegments&&zi<zSegments){
        const a=zi*(xSegments+1)+xi,b=a+xSegments+1;
        indices.push(a,a+1,b,a+1,b+1,b);
      }
    }
  }
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}
function roadCenterAt(z){return Math.sin((z+8)*.105)*.09+Math.sin((z-4)*.037)*.06;}
function roadHalfWidthAt(z){return 3.2+Math.sin(z*.31)*.08+Math.sin(z*.73+1.4)*.045;}
function makeRibbonGeometry(length=80,segments=72,innerOffset=0,outerOffset=0){
  const geometry=new THREE.BufferGeometry(),positions=[],colors=[],indices=[];
  for(let i=0;i<=segments;i++){
    const z=10-i/segments*length,center=roadCenterAt(z),half=roadHalfWidthAt(z);
    const left=center-half-innerOffset,right=center+half+outerOffset;
    positions.push(left,-.035,z,right,-.035,z);
    const pigment=.88+(Math.sin(z*.89)+Math.sin(z*.23+2))*0.025;
    colors.push(pigment,pigment,pigment,pigment*.97,pigment*.97,pigment*.97);
    if(i<segments){const offset=i*2;indices.push(offset,offset+1,offset+2,offset+1,offset+3,offset+2);}
  }
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}
function makeRoadShoulder(side){
  const geometry=new THREE.BufferGeometry(),positions=[],colors=[],indices=[],segments=72;
  for(let i=0;i<=segments;i++){
    const z=10-i/segments*80,center=roadCenterAt(z),half=roadHalfWidthAt(z);
    const inner=center+side*(half+.03),outer=center+side*(half+.48+Math.sin(z*.51+side)*.08);
    positions.push(inner,-.045,z,outer,-.075,z);
    const pigment=.78+(Math.sin(z*.63+side)+1)*.045;
    colors.push(pigment,pigment,pigment,pigment*.91,pigment*.91,pigment*.91);
    if(i<segments){const offset=i*2;indices.push(offset,offset+1,offset+2,offset+1,offset+3,offset+2);}
  }
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}
const terrainMaterial=new THREE.MeshToonMaterial({color:0x69aa9d,vertexColors:true,gradientMap:toonRamp});
const terrain=new THREE.Mesh(makeLandscapeGeometry(),terrainMaterial);
terrain.receiveShadow=true;world.add(terrain);
const roadMaterial=new THREE.MeshToonMaterial({color:0xd9d0bd,vertexColors:true,gradientMap:toonRamp});
const road=new THREE.Mesh(makeRibbonGeometry(),roadMaterial);
road.receiveShadow=true;world.add(road);
const shoulderMaterial=new THREE.MeshToonMaterial({color:0xb4ad91,vertexColors:true,gradientMap:toonRamp});
const roadShoulders=new THREE.Group();
[-1,1].forEach(side=>{
  const shoulder=new THREE.Mesh(makeRoadShoulder(side),shoulderMaterial);
  shoulder.receiveShadow=true;roadShoulders.add(shoulder);
});
world.add(roadShoulders);
const roadMarks = new THREE.Group(); world.add(roadMarks);
for (let z = 5; z > -62; z -= 1.9) cube(0x71827d, roadCenterAt(z),-.018,z,.09,.018,.48,roadMarks);
const lightPoolCanvas=document.createElement("canvas");lightPoolCanvas.width=lightPoolCanvas.height=128;
const lightPoolContext=lightPoolCanvas.getContext("2d");
const lightPoolGradient=lightPoolContext.createRadialGradient(64,64,3,64,64,62);
lightPoolGradient.addColorStop(0,"rgba(255,247,205,.78)");
lightPoolGradient.addColorStop(.42,"rgba(255,232,174,.28)");
lightPoolGradient.addColorStop(1,"rgba(255,225,160,0)");
lightPoolContext.fillStyle=lightPoolGradient;lightPoolContext.fillRect(0,0,128,128);
const lightPoolTexture=new THREE.CanvasTexture(lightPoolCanvas);lightPoolTexture.colorSpace=THREE.SRGBColorSpace;
const sunPools=[
  [-1.55,-4.5,3.6,1.8,.1],
  [1.35,-16,4.8,2.1,1.7],
  [-.6,-31,3.2,1.5,3.4],
  [1.7,-47,4.2,1.9,5.1],
].map(([x,z,width,depth,phase])=>{
  const material=new THREE.MeshBasicMaterial({map:lightPoolTexture,color:0xffe6b8,transparent:true,opacity:.1,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
  material.userData.outlineParameters={visible:false};
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(1,1),material);
  pool.rotation.x=-Math.PI/2;pool.position.set(x,.012,z);pool.scale.set(width,depth,1);
  pool.userData={baseX:x,phase};world.add(pool);return pool;
});
const treeTrunkGeometry=new THREE.CylinderGeometry(.17,.24,1.5,5);
const treeLeafGeometry=new THREE.DodecahedronGeometry(.72,0);
function tree(x,z,scale,leaf,shape=0) {
  const g = new THREE.Group(); g.position.set(x,0,z);
  const trunk=new THREE.Mesh(treeTrunkGeometry,mat(shape%2?0x6d5545:0x765f4c));
  trunk.position.y=.72*scale;trunk.scale.setScalar(scale);trunk.castShadow=trunk.receiveShadow=true;g.add(trunk);
  const puffs=shape%3===0
    ? [[0,1.55,0,1.08],[-.48,1.35,.08,.74],[.43,1.31,-.13,.8],[.06,1.92,.02,.69]]
    : [[0,1.48,0,1],[-.4,1.7,.04,.7],[.42,1.66,-.1,.72],[0,2.02,0,.58]];
  puffs.forEach(([a,b,c,d],i)=>{
    const m=new THREE.Mesh(treeLeafGeometry,mat(i===puffs.length-1?0xb8d9bc:leaf));
    m.position.set(a*scale,b*scale,c*scale);m.scale.set(d*scale,d*(.82+(shape%2)*.08)*scale,d*scale);
    m.rotation.set(.1*i,.24*i+shape*.13,-.07*i);m.castShadow=m.receiveShadow=true;g.add(m);
  }); world.add(g); trackScenery(g, "wild");
}
for(let z=7,i=0;z>-64;z-=2.65,i++){
  const wave=Math.sin(i*1.73),scale=.7+(i%4)*.085;
  if(i%7!==2)tree(-4.55-wave*.38,z,scale,i%2?0x8ec9a6:0x6fb394,i);
  if(i%6!==3)tree(4.65+Math.sin(i*1.29)*.42,z-.9,.74+(i%3)*.1,i%2?0x84c4a0:0x62a98d,i+1);
  if(i%4===0)tree(-7.1-Math.sin(i)*.7,z-1.25,.62+(i%3)*.07,0x5f9f83,i+2);
  if(i%5===1)tree(7.25+Math.cos(i)*.65,z-1.8,.65+(i%2)*.1,0x74b291,i+3);
}
function grassPatch(x,z,scale=1) {
  const g = new THREE.Group(); g.position.set(x,0,z);
  for(let i=0;i<7;i++) {
    const blade = cube(i%3===0?0x7cb58f:0x5f9e7c,(i-3)*.12,.12+(i%2)*.05,(i%4)*.09,.045,.28*scale,.04,g);
    blade.rotation.z = (i-3)*.09;
  }
  world.add(g); trackScenery(g, "wild");
}
function log(x,z,angle=.2) {
  const g = new THREE.Group(); g.position.set(x,.16,z); g.rotation.y=angle;
  cube(0x513b36,0,0,0,.32,.26,1.15,g); cube(0x9a714d,0,.02,.59,.23,.19,.03,g); world.add(g); trackScenery(g, "wild");
}
const landmarkAnimations=[];
function makeGableRoofGeometry(width,height,depth){
  const w=width*.5,d=depth*.5;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute([
    -w,0,-d, w,0,-d, 0,height,-d,
    -w,0,d, w,0,d, 0,height,d,
  ],3));
  geometry.setIndex([
    0,2,1,3,4,5,
    0,3,5,0,5,2,
    1,2,5,1,5,4,
    0,1,4,0,4,3,
  ]);
  geometry.computeVertexNormals();
  return geometry;
}
function litCube(color,x,y,z,sx,sy,sz,parent,intensity=.7){
  const material=new THREE.MeshToonMaterial({color,emissive:color,emissiveIntensity:intensity,gradientMap:toonRamp});
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);
  mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);
  voiceResponders.push({mesh,base:intensity,gain:.65});
  return mesh;
}
function storybookHouse(parent,x,z,{
  scale=1,wall=0x728d80,roof=0xb86f52,trim=0xe6d5ae,kind="moon",speed=.56,flip=false,sign=false,
}={}){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);
  cube(wall,0,.72,0,2.15,1.42,1.65,g);
  const roofMesh=new THREE.Mesh(makeGableRoofGeometry(2.62,.82,1.98),mat(roof));
  roofMesh.position.y=1.41;roofMesh.castShadow=roofMesh.receiveShadow=true;g.add(roofMesh);
  cube(trim,0,.1,.9,2.38,.16,.18,g);
  const doorX=flip?.52:-.52;
  cube(0x3d3835,doorX,.49,.84,.46,.96,.08,g);
  litCube(0xffd28b,-doorX,.76,.855,.44,.4,.07,g,.48);
  cube(trim,0,1.35,.91,.7,.12,.08,g);
  const chimney=cube(0x685951,flip?-.68:.68,1.92,-.28,.3,.82,.34,g);
  chimney.rotation.z=flip?.025:-.025;
  if(sign){
    cube(0x584a40,flip?-1.32:1.32,1.15,.35,.06,.62,.06,g);
    const board=cube(0xe5b86e,flip?-1.32:1.32,1.38,.35,.72,.38,.1,g);
    board.rotation.z=flip?-.05:.05;
    const mark=litCube(0x5c7f75,flip?-1.32:1.32,1.38,.41,.38,.055,.025,g,.24);
    mark.rotation.z=board.rotation.z;
  }
  parent.add(g);trackScenery(g,kind,speed);
  return g;
}
function cabin(x,z) {
  return storybookHouse(world,x,z,{scale:.94,wall:0x5f7468,roof:0x9b624d,trim:0xd5bd91,kind:"camp",speed:.66,flip:x<0});
}
function roadSign(x,z,labelColor=0xe8d8a6) {
  const g = new THREE.Group(); g.position.set(x,0,z);
  cube(0x6f7d78,0,.72,0,.08,1.44,.08,g); cube(0x4e9a96,0,1.3,0,.9,.48,.11,g);
  const mark = cube(labelColor,0,1.3,-.07,.52,.08,.02,g); mark.material.emissive = new THREE.Color(labelColor); mark.material.emissiveIntensity=.45; voiceResponders.push({mesh:mark,base:.45,gain:1.5}); world.add(g); trackScenery(g, "road");
}
for(let z=4,i=0;z>-64;z-=3.3,i++) { grassPatch(-3.7-(i%2)*.45,z,.7+(i%3)*.16); grassPatch(3.8+(i%3)*.18,z-.65,.75+(i%2)*.18); }
log(-3.28,-9,-.58); log(3.45,-35,.42); cabin(5.3,-23); cabin(-5.15,-49); roadSign(-3.35,-15); roadSign(3.4,-42,0xa8d9dd);

const reflectors = [];
for(let z=3,i=0;z>-64;z-=3.2,i++) {
  [-3.12,3.12].forEach((x,side) => {
    const post = new THREE.Group(); post.position.set(x,0,z-(side ? .7 : 0));
    cube(0x6f7d78,0,.13,0,.07,.26,.07,post);
    const lens = cube(i%3===0?0xf0b264:0xa8d9dd,0,.27,-.045,.1,.08,.025,post);
    lens.material = new THREE.MeshBasicMaterial({color:i%3===0?0xf0b264:0xa8d9dd,toneMapped:false});
    world.add(post); trackScenery(post, "road");
    reflectors.push({post,lens,phase:i*.7+side});
  });
}

function makeRoadsideAnimal(kind,x,z) {
  const g = new THREE.Group(); g.position.set(x,0,z); g.rotation.y=x<0?-Math.PI/2:Math.PI/2;
  const head = new THREE.Group(); g.add(head);
  if(kind==="fox") {
    cube(0xb96845,0,.48,0,.82,.5,.38,g); cube(0xe5c6a0,-.1,.42,-.21,.42,.22,.035,g);
    head.position.set(.49,.71,0); cube(0xb96845,0,0,0,.42,.42,.4,head); cube(0x332e35,.24,-.08,-.22,.14,.13,.04,head);
    [-.13,.13].forEach(zp=>cube(0x7f493c,-.03,.31,zp,.13,.34,.13,head));
    [-.26,.25].forEach(px=>cube(0x332e35,px,.17,-.14,.12,.44,.12,g));
    const tail=new THREE.Group();tail.position.set(-.48,.56,.08);g.add(tail);const t=cube(0xb96845,-.34,.08,.1,.75,.28,.28,tail);t.rotation.z=-.22;
  } else {
    cube(0xb9aa9f,0,.34,0,.5,.42,.4,g); head.position.set(.31,.59,0); cube(0xc9bbb0,0,0,0,.34,.34,.35,head);
    [-.11,.11].forEach(zp=>{const ear=cube(0xc9bbb0,-.02,.36,zp,.11,.5,.1,head);ear.rotation.z=zp>0?.08:-.08;});
    cube(0xf1d5c0,.2,-.03,-.19,.08,.07,.03,head); cube(0xf1eee8,-.31,.38,0,.18,.18,.2,g);
  }
  g.scale.setScalar(kind==="fox"?.82:.68); g.userData.ambientAnimal={kind,head};
  world.add(g); trackScenery(g, "animal", .7); return g;
}
const ambientAnimals=[
  makeRoadsideAnimal("fox",-3.85,-18),
  makeRoadsideAnimal("rabbit",3.65,-29),
  makeRoadsideAnimal("rabbit",-3.6,-53),
];

const valleySet = new THREE.Group(); world.add(valleySet);
for(let z=4;z>-62;z-=2.5) {
  [-3.45,3.45].forEach(x=>{
    cube(0xdcd6c6,x,.42,z,.12,.15,2.15,valleySet);
    cube(0x6f7d78,x,.2,z,.09,.42,.09,valleySet);
  });
}
valleySet.visible=false;

const moonRoadSet = new THREE.Group(); world.add(moonRoadSet);
const creekMaterial=new THREE.MeshPhongMaterial({color:0x9fd4d6,emissive:0xd7ecec,emissiveIntensity:.18,shininess:90,transparent:true,opacity:.82});
const creek=new THREE.Mesh(new THREE.BoxGeometry(2.1,.035,70),creekMaterial);creek.position.set(-6.15,-.08,-23);creek.receiveShadow=true;moonRoadSet.add(creek);
for(let z=4,i=0;z>-62;z-=3.4,i++){
  const glint=cube(i%2?0x95cbe0:0x678fad,-6.15+(i%3-1)*.35,-.045,z,.65,.016,.08,moonRoadSet);
  glint.material=new THREE.MeshBasicMaterial({color:i%2?0x95cbe0:0x678fad,transparent:true,opacity:.48,toneMapped:false});
}
for(let z=-8;z>-58;z-=15){
  const stump=new THREE.Group();stump.position.set(z%2?-3.75:3.72,.18,z);moonRoadSet.add(stump);
  cube(0x5b4037,0,0,0,.42,.38,.4,stump);cube(0xb68862,0,.205,0,.34,.035,.33,stump);
  for(let ring=0;ring<2;ring++)cube(0x6f4d3e,0,.23,0,.14+ring*.08,.012,.13+ring*.08,stump);
  trackScenery(stump,"moon",.7);
}
storybookHouse(moonRoadSet,5.5,-11,{scale:.92,wall:0x668f80,roof:0xc36f50,trim:0xf0d89b,kind:"moon",speed:.55,sign:true});
storybookHouse(moonRoadSet,-5.2,-37,{scale:.82,wall:0x7f8e78,roof:0x6c7380,trim:0xdcc997,kind:"moon",speed:.5,flip:true});
storybookHouse(moonRoadSet,5.8,-56,{scale:.72,wall:0x718f8d,roof:0xb77a57,trim:0xe8d7ac,kind:"moon",speed:.46,sign:true,flip:true});
function watermill(x,z){
  const g=storybookHouse(moonRoadSet,x,z,{scale:.78,wall:0x756b5c,roof:0x526e70,trim:0xd9c28e,kind:"moon",speed:.52,flip:true});
  const wheel=new THREE.Group();wheel.position.set(-1.35,.82,.72);g.add(wheel);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.62,.075,5,12),mat(0x614a3b));
  rim.castShadow=true;wheel.add(rim);
  for(let i=0;i<6;i++){
    const spoke=cube(0x80644b,0,0,0,.075,1.15,.07,wheel);
    spoke.rotation.z=i*Math.PI/3;
  }
  landmarkAnimations.push({type:"wheel",node:wheel,phase:.4});
}
watermill(-5.8,-22);

const seaMaterials=[
  skyMaterial(0x4dabc9,{outline:.16}),
  skyMaterial(0x398ead,{outline:.18}),
];
[-1,1].forEach((side,index)=>{
  const sea=new THREE.Mesh(new THREE.BoxGeometry(13.6,.055,76),seaMaterials[index]);
  sea.position.set(side*10.05,-.075,-23);
  sea.receiveShadow=true;
  valleySet.add(sea);
});
const seaGlints=[];
for(let z=3,i=0;z>-64;z-=2.35,i++){
  [-1,1].forEach((side,sideIndex)=>{
    const lane=i%3;
    const x=side*(4.35+lane*2.15+(i%2)*.45);
    const glint=cube(i%4===0?0xc9eff0:0x8bd4df,x,-.038,z-(sideIndex?.7:0),.75+lane*.3,.012,.055,valleySet);
    glint.material=new THREE.MeshBasicMaterial({color:i%4===0?0xc9eff0:0x8bd4df,transparent:true,opacity:.34,toneMapped:false});
    glint.userData={baseX:x,phase:i*.58+sideIndex};
    seaGlints.push(glint);
  });
}
const sailboats=[];
function sailboat(x,z,scale=1,sailColor=0xf4dfb7,direction=1){
  const boat=new THREE.Group();
  boat.position.set(x,.015,z);
  boat.scale.setScalar(scale);
  const hull=cube(0x8d5c45,0,.12,0,1.25,.24,.48,boat);
  hull.rotation.z=direction*.035;
  const bow=new THREE.Mesh(new THREE.ConeGeometry(.34,.58,4),mat(0xa66d4d));
  bow.position.set(direction*.73,.16,0);
  bow.rotation.z=-direction*Math.PI/2;
  bow.rotation.y=Math.PI/4;
  bow.castShadow=true;
  boat.add(bow);
  cube(0x544f48,0,.88,0,.045,1.45,.045,boat);
  const sailShape=new THREE.Shape();
  sailShape.moveTo(0,.08);
  sailShape.lineTo(0,1.22);
  sailShape.lineTo(direction*.72,.18);
  sailShape.closePath();
  const sail=new THREE.Mesh(new THREE.ShapeGeometry(sailShape),skyMaterial(sailColor,{outline:.42}));
  sail.position.set(direction*.055,.27,-.035);
  sail.castShadow=true;
  boat.add(sail);
  const flag=cube(0xe67f5f,direction*.13,1.55,0,.28,.1,.035,boat);
  flag.position.x+=direction*.08;
  boat.userData.sailboat={baseY:boat.position.y,phase:Math.random()*Math.PI*2,sail,flag,direction};
  valleySet.add(boat);
  trackScenery(boat,"valley",.32+scale*.08);
  sailboats.push(boat);
}
sailboat(-7.2,-10,.82,0xf5d58b,1);
sailboat(7.8,-22,.62,0xe78668,-1);
sailboat(-10.1,-37,.52,0xf2eee0,-1);
sailboat(9.5,-51,.72,0xefd291,1);
for(let z=-5,i=0;z>-61;z-=11,i++){
  const side=i%2?-1:1;
  const buoy=new THREE.Group();
  buoy.position.set(side*(4.5+(i%3)*1.45),0,z);
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.11,.16,.3,6),mat(i%2?0xf2d478:0xe57355));
  body.position.y=.08;
  body.castShadow=true;
  buoy.add(body);
  cube(0xf4efe0,0,.3,0,.04,.2,.04,buoy);
  valleySet.add(buoy);
  trackScenery(buoy,"valley",.58);
}
function windmill(x,z,scale=1) {
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);valleySet.add(g);
  cube(0x2e3543,0,1.4,0,.18,2.8,.18,g);cube(0x697585,0,2.72,0,.32,.32,.28,g);
  const rotor=new THREE.Group();rotor.position.set(0,2.72,-.18);g.add(rotor);
  for(let i=0;i<4;i++){const arm=new THREE.Group();arm.rotation.z=i*Math.PI/2;rotor.add(arm);cube(0xb6c0c3,0,.62,0,.12,1.2,.06,arm);}
  g.userData.rotor=rotor;g.userData.phase=Math.random()*6;trackScenery(g,"valley",.45);
  return g;
}
const windmills=[windmill(-7.5,-34,.85),windmill(8.2,-53,.62)];
function lighthouse(x,z,scale=1){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);valleySet.add(g);
  const tower=new THREE.Mesh(new THREE.CylinderGeometry(.42,.72,3.2,8),mat(0xe7ddc6));
  tower.position.y=1.6;tower.castShadow=tower.receiveShadow=true;g.add(tower);
  [0.65,1.55,2.45].forEach(y=>cube(0xc76c55,0,y,0,1.02,.18,1.02,g));
  const deck=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.16,8),mat(0x526a68));
  deck.position.y=3.22;deck.castShadow=true;g.add(deck);
  litCube(0xffda8c,0,3.52,.02,.72,.55,.72,g,.82);
  const cap=new THREE.Mesh(new THREE.ConeGeometry(.58,.68,8),mat(0x4f6667));
  cap.position.y=4.12;cap.castShadow=true;g.add(cap);
  const beacon=new THREE.Group();beacon.position.y=3.55;g.add(beacon);
  const beamMaterial=new THREE.MeshBasicMaterial({color:0xffe5a8,transparent:true,opacity:.1,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false});
  beamMaterial.userData.outlineParameters={visible:false};
  const beam=new THREE.Mesh(new THREE.ConeGeometry(.72,5.2,10,1,true),beamMaterial);
  beam.rotation.z=-Math.PI/2;beam.position.x=2.6;beacon.add(beam);
  g.userData.phase=Math.random()*6;trackScenery(g,"valley",.42);
  landmarkAnimations.push({type:"beacon",node:beacon,phase:g.userData.phase});
  return g;
}
function harborWorkshop(x,z,flip=false){
  const g=storybookHouse(valleySet,x,z,{scale:.72,wall:0x66858a,roof:0xb96d4d,trim:0xe5d4a9,kind:"valley",speed:.43,flip,sign:true});
  const side=flip?-1:1;
  for(let i=0;i<4;i++){
    cube(0x8c7257,side*(1.3+i*.34),.05,.25, .3,.1,2.2,g);
    cube(0x554a42,side*(1.3+i*.34),-.28,-.45,.09,.65,.09,g);
    cube(0x554a42,side*(1.3+i*.34),-.28,.75,.09,.65,.09,g);
  }
  return g;
}
lighthouse(-8.2,-16,.82);
lighthouse(8.7,-49,.58);
harborWorkshop(7.3,-28,true);
harborWorkshop(-7.6,-56,false);

const campSet = new THREE.Group(); world.add(campSet);
const lake=new THREE.Mesh(new THREE.BoxGeometry(7.5,.035,70),new THREE.MeshPhongMaterial({color:0x93cdd3,emissive:0xd6ebec,emissiveIntensity:.2,shininess:95,transparent:true,opacity:.86}));
lake.position.set(6.8,-.08,-23);campSet.add(lake);
for(let z=4,i=0;z>-62;z-=3.1){
  const reflection=cube(i%2?0xf1bb78:0x7da6b5,6.2+(i%3)*.55,-.045,z,.75,.012,.07,campSet);
  reflection.material=new THREE.MeshBasicMaterial({color:i%2?0xf1bb78:0x7da6b5,transparent:true,opacity:.3,toneMapped:false});
}
function campfire(x,z) {
  const g=new THREE.Group();g.position.set(x,0,z);campSet.add(g);
  [-.2,.2].forEach((offset,index)=>{const wood=cube(0x5a3a31,offset,.1,0,.48,.14,.15,g);wood.rotation.y=index?-.55:.55;});
  const flame=cube(0xffb45f,0,.36,0,.19,.45,.18,g);flame.material=new THREE.MeshBasicMaterial({color:0xffb45f,toneMapped:false});
  const light=new THREE.PointLight(0xffbd8a,2.4,5.5,2);light.position.set(0,.58,0);g.add(light);
  voiceResponders.push({mesh:light,base:2.4,gain:1.4}); g.userData.flame=flame; trackScenery(g,"camp",.68);
}
campfire(-4.25,-13); campfire(4.45,-39); campSet.visible=false;
function tent(x,z,color=0x78926f) {
  const g=new THREE.Group();g.position.set(x,0,z);campSet.add(g);
  cube(color,0,.45,0,1.7,.12,1.35,g).rotation.z=.48;
  cube(color,0,.45,0,1.7,.12,1.35,g).rotation.z=-.48;
  cube(0xe2c797,0,.13,-.7,1.05,.08,.08,g);trackScenery(g,"camp",.67);
}
function pickup(x,z) {
  const g=new THREE.Group();g.position.set(x,0,z);campSet.add(g);
  cube(0x647b75,0,.5,0,2.15,.55,1.05,g);cube(0x92a49b,.58,.95,0,.92,.48,1.02,g);
  cube(0xa9d0d1,.59,1.01,-.53,.58,.28,.035,g);
  [-.68,.68].forEach(px=>[-.48,.48].forEach(pz=>cube(0x252a32,px,.22,pz,.38,.42,.18,g)));
  const lamp=cube(0xffd58a,1.12,.55,-.37,.05,.16,.22,g);lamp.material=new THREE.MeshBasicMaterial({color:0xffd58a,toneMapped:false});
  trackScenery(g,"camp",.65);
}
function clothesline(x,z) {
  const g=new THREE.Group();g.position.set(x,0,z);campSet.add(g);
  [-1,1].forEach(px=>cube(0x554139,px,.85,0,.08,1.7,.08,g));cube(0xd7cab1,0,1.55,0,2,.025,.025,g);
  [[-.62,0x9d6a58],[-.18,0xd0b477],[.3,0x597a7b],[.68,0xa88da3]].forEach(([px,color],i)=>{
    const cloth=cube(color,px,1.27,0,.34,.48,.035,g);cloth.rotation.z=i%2?.06:-.05;
  });trackScenery(g,"camp",.67);
}
function camper(x,z,color) {
  const g=new THREE.Group();g.position.set(x,0,z);campSet.add(g);
  cube(color,0,.66,0,.36,.76,.28,g);cube(0xc99c7d,0,1.18,0,.34,.34,.32,g);
  [-.12,.12].forEach(px=>cube(0x303344,px,.22,0,.12,.5,.15,g));
  const arm=new THREE.Group();arm.position.set(.24,.82,0);g.add(arm);cube(0xc99c7d,.2,0,0,.42,.11,.12,arm);g.userData.arm=arm;
  trackScenery(g,"camp",.67);
  return g;
}
tent(-4.6,-7);tent(4.75,-29,0x9b715f);pickup(-5.2,-44);clothesline(4.8,-17);
const campers=[camper(-3.85,-22,0x9c6e58),camper(3.9,-48,0x557584)];
storybookHouse(campSet,-5.7,-31,{scale:1.08,wall:0x6f8063,roof:0x8f5c48,trim:0xe1c58f,kind:"camp",speed:.54,sign:true});
storybookHouse(campSet,5.6,-57,{scale:.78,wall:0x8a7663,roof:0x66746b,trim:0xe2cca0,kind:"camp",speed:.47,flip:true});
function watchtower(x,z,scale=1){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);campSet.add(g);
  [-.62,.62].forEach(px=>[-.46,.46].forEach(pz=>cube(0x604b3d,px,1.05,pz,.14,2.1,.14,g)));
  cube(0x967958,0,1.85,0,1.65,.18,1.28,g);
  cube(0x718277,0,2.25,0,1.48,.72,1.1,g);
  const roof=new THREE.Mesh(makeGableRoofGeometry(1.9,.58,1.45),mat(0xa86248));
  roof.position.y=2.6;roof.castShadow=true;g.add(roof);
  for(let i=0;i<5;i++)cube(0xc8ad7e,-.72,.35+i*.31,.53,.48,.055,.08,g);
  const vane=new THREE.Group();vane.position.set(0,3.28,0);g.add(vane);
  cube(0x3f5754,0,.22,0,.055,.45,.055,vane);
  cube(0xe3b85f,.28,.34,0,.64,.08,.08,vane);
  cube(0xe3b85f,-.3,.34,0,.28,.22,.07,vane).rotation.z=.7;
  trackScenery(g,"camp",.48);
  landmarkAnimations.push({type:"vane",node:vane,phase:1.8});
  return g;
}
watchtower(5.5,-11,.88);

const summitSet=new THREE.Group();world.add(summitSet);summitSet.visible=false;
for(let i=0;i<54;i++){
  const star=cube(i%9===0?0xffd59a:0xb9d2ee,(Math.random()-.5)*30,3.4+Math.random()*8,-18-Math.random()*52,.035,.035,.035,summitSet);
  star.material=new THREE.MeshBasicMaterial({color:i%9===0?0xffd59a:0xb9d2ee,toneMapped:false});star.userData.phase=Math.random()*6;
}
for(let z=-16,i=0;z>-66;z-=6,i++){
  [-7.5,7.5].forEach((x,side)=>{
    const ridge=new THREE.Group();ridge.position.set(x+(side?1:-1)*(i%2),-.1,z);summitSet.add(ridge);
    cube(0xa6c2c3,0,.7,0,2.8,1.4,2.3,ridge).rotation.z=side?-.12:.12;
    cube(0xbdd4d3,0,1.45,0,1.8,1.5,1.7,ridge);trackScenery(ridge,"summit",.28);
    for(let p=0;p<3;p++){
      const pine=new THREE.Group();pine.position.set((p-1)*1.2,1.5+p*.15,-.5-p*.35);ridge.add(pine);
      cube(0x7a6350,0,.72,0,.12,1.35,.12,pine);
      cube(0x6fb394,0,1.1,0,.65,.65,.65,pine);cube(0x8ec9a6,0,1.55,0,.48,.58,.48,pine);
    }
  });
}
function observatory(x,z,scale=1){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);summitSet.add(g);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.18,1.35,10),mat(0x718b8f));
  base.position.y=.68;base.castShadow=base.receiveShadow=true;g.add(base);
  [0,.52,-.52].forEach(px=>litCube(0xb9e2df,px,.72,1.03,.28,.32,.055,g,.32));
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1.08,12,7,0,Math.PI*2,0,Math.PI*.5),mat(0xc3d4cf));
  dome.position.y=1.34;dome.castShadow=true;g.add(dome);
  cube(0x50666d,0,1.76,1.02,.24,1.18,.08,g).rotation.z=-.46;
  const telescope=new THREE.Group();telescope.position.set(0,2.12,0);telescope.rotation.z=-.32;g.add(telescope);
  const tube=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,1.7,8),mat(0x536d77));
  tube.rotation.z=Math.PI/2;tube.position.x=.65;tube.castShadow=true;telescope.add(tube);
  const lens=litCube(0x9edce5,1.52,0,0,.1,.46,.46,telescope,.55);
  lens.rotation.y=Math.PI/4;
  trackScenery(g,"summit",.34);
  landmarkAnimations.push({type:"scope",node:telescope,phase:.8});
  return g;
}
function summitGate(z){
  const g=new THREE.Group();g.position.set(0,0,z);summitSet.add(g);
  [-3.55,3.55].forEach(x=>{
    cube(0x667a78,x,1.35,0,.28,2.7,.34,g);
    cube(0x9ab0aa,x,2.65,0,.55,.22,.58,g);
    litCube(0xffd48e,x,2.1,.23,.22,.36,.16,g,.52);
  });
  cube(0x526b6c,0,2.78,0,7.7,.28,.42,g);
  cube(0x9eb5ae,0,3.08,0,5.2,.16,.28,g);
  [-1.3,0,1.3].forEach((x,index)=>{
    const ribbon=cube(index===1?0xe7ba6c:0x84a9ae,x,2.48,.18,.16,.56,.08,g);
    ribbon.rotation.z=(index-1)*.08;
  });
  trackScenery(g,"summit",.4);
  return g;
}
observatory(-6.1,-26,.92);
observatory(6.6,-55,.62);
summitGate(-14);
summitGate(-47);
const meteors=[];
for(let i=0;i<9;i++){
  const meteor=new THREE.Group();meteor.position.set(-12+Math.random()*24,5+Math.random()*7,-18-Math.random()*35);summitSet.add(meteor);
  const head=cube(0xffe0a2,0,0,0,.1,.1,.1,meteor);head.material=new THREE.MeshBasicMaterial({color:0xffe0a2,toneMapped:false});
  const tail=cube(0x89b9dc,-.7,.5,0,1.5,.035,.035,meteor);tail.material=new THREE.MeshBasicMaterial({color:0x89b9dc,transparent:true,opacity:.5,toneMapped:false});
  meteor.visible=false;meteor.userData.delay=i*.72;meteors.push(meteor);
}

const leaves=[];
for(let i=0;i<30;i++) {
  const leaf=cube(i%3===0?0xb96d45:i%3===1?0xd99a56:0x71805e,(Math.random()-.5)*11,.4+Math.random()*3,-Math.random()*58,.08,.025,.14);
  leaf.material=leaf.material.clone(); leaf.userData.phase=Math.random()*Math.PI*2; leaves.push(leaf);
}

const biomes=[
  {nameKey:"biome.moon.name",descKey:"biome.moon.desc",fogColor:new THREE.Color(0xd7e5e6),terrainColor:new THREE.Color(0x69aa9d),roadColor:new THREE.Color(0xd9d0bd),shoulderColor:new THREE.Color(0xb4ad91),near:20,far:54,hemi:1.08,sun:1.08,fill:.26,roadScale:1},
  {nameKey:"biome.mist.name",descKey:"biome.mist.desc",fogColor:new THREE.Color(0xd7e3e7),terrainColor:new THREE.Color(0x78aaa0),roadColor:new THREE.Color(0xd7d2c2),shoulderColor:new THREE.Color(0x9ba992),near:15,far:40,hemi:1.12,sun:.84,fill:.2,roadScale:1},
  {nameKey:"biome.camp.name",descKey:"biome.camp.desc",fogColor:new THREE.Color(0xe8ded2),terrainColor:new THREE.Color(0x74956f),roadColor:new THREE.Color(0xcbb898),shoulderColor:new THREE.Color(0x9f8e6e),near:18,far:46,hemi:.96,sun:1.02,fill:.42,roadScale:.86},
  {nameKey:"biome.summit.name",descKey:"biome.summit.desc",fogColor:new THREE.Color(0xcbd9e2),terrainColor:new THREE.Color(0x789799),roadColor:new THREE.Color(0xc4ceca),shoulderColor:new THREE.Color(0x91aaa6),near:23,far:60,hemi:1.02,sun:.92,fill:.3,roadScale:.95},
];
const dawnFogColor=new THREE.Color(0xf0dfca);
let biomeIndex=-1;
let obstaclesReady=false;
function setBiome(index, announce=true) {
  if(index===biomeIndex)return;
  biomeIndex=index;
  moonRoadSet.visible=index===0;
  valleySet.visible=index===1;
  campSet.visible=index===2;
  summitSet.visible=index===3;
  scenery.forEach(item=>{
    const kind=item.userData.scenery?.kind;
    if(kind==="camp")item.visible=index===2;
    if(kind==="moon")item.visible=index===0;
    if(kind==="valley")item.visible=index===1;
    if(kind==="summit")item.visible=index===3;
    if(kind==="wild")item.visible=index===0||index===2;
    if(kind==="animal")item.visible=index===0||index===2;
  });
  if(obstaclesReady&&runMode!=="song")resetObstacles(index);
  setAmbience(index);
  updateBiomeReadout();
  if(announce&&running)setTip(biomes[index].nameKey,1400);
}
function updateBiomeReadout() {
  const biome = biomes[Math.max(0, biomeIndex)];
  biomeNameEl.textContent = t(biome.nameKey);
  biomeDescEl.textContent = t(biome.descKey);
}
function getRunBiome(track, runDistance=distance) {
  return track.mode==="song" ? track.biome : Math.floor(runDistance/200)%biomes.length;
}
setBiome(getRunBiome(tracks[trackIndex],previewDistance),false);
function glowSprite(color, size, opacity = 1) {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 96;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(48,48,1,48,48,47);
  gradient.addColorStop(0, `rgba(255,255,255,${opacity})`);
  gradient.addColorStop(.28, `rgba(255,255,255,${opacity * .34})`);
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient; ctx.fillRect(0,0,96,96);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(canvas), color, transparent:true, depthWrite:false,
    depthTest:false, blending:THREE.AdditiveBlending, toneMapped:false,
  }));
  sprite.scale.set(size,size,1); return sprite;
}
const dawnGlow=glowSprite(0xff9f63,9,.72);dawnGlow.position.set(8,1.7,-35);dawnGlow.material.opacity=0;scene.add(dawnGlow);
const dawnCore=glowSprite(0xffe0a2,3.2,.9);dawnCore.position.copy(dawnGlow.position);dawnCore.material.opacity=0;scene.add(dawnCore);
const rimLight = new THREE.DirectionalLight(0xfffaf0, 1.05); rimLight.position.set(-4.1,5.15,-13); rimLight.castShadow=true;
rimLight.shadow.mapSize.set(2048,2048);
Object.assign(rimLight.shadow.camera,{left:-10,right:10,top:10,bottom:-5,near:1,far:38});
rimLight.shadow.bias=-.0008;rimLight.shadow.normalBias=.06;scene.add(rimLight,rimLight.target);
const sceneLamps=[
  [-2.9,.5,-7,0xffd7ac,2.2,5.4,true],
  [3.25,.65,-18,0xb9e4cd,1.8,4.8,false],
  [-3.4,.8,-31,0xc2dbe6,2,5.2,false],
].map(([x,y,z,color,intensity,range,casts],index)=>{
  const light=new THREE.PointLight(color,intensity,range,2);light.position.set(x,y,z);
  if(casts){light.castShadow=true;light.shadow.mapSize.set(512,512);light.shadow.bias=-.002;light.shadow.normalBias=.06;}
  const bulb=cube(color,x,y,z,.13,.18,.13);bulb.material=new THREE.MeshBasicMaterial({color,toneMapped:false});
  const halo=glowSprite(color,.5,.08);halo.position.set(x,y,z);world.add(light,halo);
  return {light,bulb,halo,base:intensity,phase:index*2.1};
});
const mist = new THREE.Group(); world.add(mist);
const mistCanvas=document.createElement("canvas");mistCanvas.width=mistCanvas.height=128;
const mistContext=mistCanvas.getContext("2d");
const mistGradient=mistContext.createRadialGradient(64,64,6,64,64,63);
mistGradient.addColorStop(0,"rgba(124,191,188,.5)");mistGradient.addColorStop(.55,"rgba(124,191,188,.2)");mistGradient.addColorStop(1,"rgba(124,191,188,0)");
mistContext.fillStyle=mistGradient;mistContext.fillRect(0,0,128,128);
const mistTexture=new THREE.CanvasTexture(mistCanvas);
for(let i=0;i<14;i++){
  const baseOpacity=.025+Math.random()*.035;
  const material=new THREE.SpriteMaterial({map:mistTexture,transparent:true,opacity:baseOpacity,depthWrite:false,toneMapped:false,rotation:Math.random()*Math.PI*2});
  const sprite=new THREE.Sprite(material);const size=2.8+Math.random()*2.8;
  sprite.scale.set(size,size*.42,1);sprite.position.set((Math.random()-.5)*12,.12+Math.random()*.35,-2-Math.random()*55);
  sprite.userData={baseOpacity,speed:.08+Math.random()*.1,phase:Math.random()*6};mist.add(sprite);
}
const fireflies = [];
function makeFirefly(near) {
  const roll = Math.random();
  const color = roll < .48 ? 0xffa14b : roll < .76 ? 0x86ffb0 : 0x7fb0ff;
  const base = new THREE.Vector3((Math.random()-.5)*(near?8:15), .28+Math.random()*(near?2.1:3.5), near ? -2-Math.random()*14 : -13-Math.random()*35);
  const size = near ? .09 : .045;
  const body = new THREE.Mesh(new THREE.BoxGeometry(size,size,size),new THREE.MeshBasicMaterial({color,toneMapped:false}));
  const halo = glowSprite(color,near ? .55 : .2,near ? .2 : .12); body.position.copy(base); halo.position.copy(base); world.add(body,halo);
  const light = near ? new THREE.PointLight(color,.35,2.35,2) : null;
  if(light){light.position.copy(base);world.add(light);}
  fireflies.push({body,halo,light,base,phase:Math.random()*Math.PI*2,speed:.45+Math.random()*.85,near});
}
for(let i=0;i<9;i++) makeFirefly(true);
for(let i=0;i<48;i++) makeFirefly(false);

const PROGRESS_KEY="animal_progress_v1";
function getSavedProgress(){
  try{
    const saved=JSON.parse(localStorage.getItem(PROGRESS_KEY)||"null");
    return {
      version:1,
      meters:Math.max(0,Math.floor(Number(saved?.meters)||0)),
      clears:Math.max(0,Math.floor(Number(saved?.clears)||0)),
      coins:Math.max(0,Math.floor(Number(saved?.coins)||0)),
    };
  }catch{return {version:1,meters:0,clears:0,coins:0};}
}
function saveProgress(){try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(playerProgress));}catch{}}
function meetsUnlock(requirement,progress=playerProgress){
  return !requirement||(Number(progress[requirement.type])||0)>=requirement.value;
}
function unlockText(requirement){return requirement?t(`unlock.${requirement.type}`,{value:requirement.value}):"";}
let playerProgress=getSavedProgress(),runStartDistance=0,progressCommitted=false;

const skinPresets = [
  {
    id:"postman", nameKey:"skin.postman", seed:714, palette:"clay", outfit:"courier", equipment:"postman", accent:"#ef7d4f", swatches:["#637e68","#f4e7ce","#ef7d4f"],
    parts:{
      skull:{shape:"wide",w:8,h:14,d:6}, hair:{style:"mop"}, eyes:{type:"sparkle",w:5,h:6,sep:.76}, mouth:{style:"tiny"},
      hat:{style:"bucket",size:.92,tone:"cloth"}, torso:{shape:"bean",w:3,h:7,d:2,cloth:true,hem:.2,band:true},
      arms:{style:"down",len:.95,thick:1,sleeve:true}, legs:{style:"thick",len:4,w:1,feet:true,trouser:true},
      extras:{freckles:true,blush:true,patch:false},
    },
  },
  {
    id:"rabbit", nameKey:"skin.rabbit", seed:23017, palette:"candy", outfit:"flight", equipment:"rabbit", accent:"#92bde3", swatches:["#f7f0df","#92bde3","#c9a7d8"],
    parts:{
      skull:{shape:"round",w:8,h:13,d:6}, hair:{style:"bob"}, eyes:{type:"crescent",w:5,h:6,sep:.74}, mouth:{style:"wobble"},
      crest:{style:"bunny",len:1.45,tone:"hair"}, hat:{style:"none"},
      torso:{shape:"pear",w:3,h:6,d:2,cloth:true,hem:.18,band:true},
      arms:{style:"stub",len:.9,thick:1.1,sleeve:true}, legs:{style:"stump",len:4,w:1,feet:true,trouser:true},
      extras:{freckles:false,blush:true,patch:false},
    },
  },
  {
    id:"keeper", nameKey:"skin.keeper", seed:88103, palette:"crayon", outfit:"keeper", equipment:"keeper", unlock:{type:"meters",value:600}, accent:"#ffc15c", swatches:["#274f4a","#ffc15c","#d9694c"],
    parts:{
      skull:{shape:"tall",w:8,h:14,d:6}, hair:{style:"tuft"}, eyes:{type:"sparkle",w:5,h:6,sep:.76}, mouth:{style:"grin"},
      crest:{style:"sprout",len:1.25,tone:"hair"}, hat:{style:"none"},
      torso:{shape:"pear",w:3,h:7,d:2,cloth:true,hem:.16,band:true},
      arms:{style:"noodle",len:.9,thick:.95,sleeve:true}, legs:{style:"thick",len:4,w:1,feet:true,trouser:true},
      extras:{freckles:true,blush:true,patch:false},
    },
  },
  {
    id:"stargazer", nameKey:"skin.stargazer", seed:52024, palette:"graphite", outfit:"wanderer", equipment:"stargazer", unlock:{type:"clears",value:2}, accent:"#e8bd62", swatches:["#3d485f","#e7e3d8","#e8bd62"],
    parts:{
      skull:{shape:"box",w:9,h:14,d:6}, hair:{style:"curtain"}, eyes:{type:"ring",w:5,h:6,sep:.78}, mouth:{style:"crook"},
      crest:{style:"none"}, hat:{style:"pointy",size:.72,tone:"accent"},
      torso:{shape:"barrel",w:3,h:7,d:2,cloth:true,hem:.18,band:true},
      arms:{style:"down",len:1,thick:1,sleeve:true}, legs:{style:"noodle",len:5,w:1,feet:true,trouser:true},
      extras:{freckles:false,blush:true,patch:false},
    },
  },
];
function getSavedSkinIndex(){
  try{
    const id=localStorage.getItem("animal_skin");
    if(id==="custom"&&getSavedAvatar())return -1;
    const index=skinPresets.findIndex(skin=>skin.id===id);
    return index<0?1:index;
  }catch{return 1;}
}
function cloneAvatar(config){return JSON.parse(JSON.stringify(config));}
function getSavedAvatar(){
  try{
    const saved=JSON.parse(localStorage.getItem("animal_avatar_v1")||"null");
    return saved?.version===1&&saved.parts&&saved.palette?saved:null;
  }catch{return null;}
}
function makeSkinRecipe(preset){
  const recipe=newVRecipe(preset.seed);recipe.species="human";recipe.palette=preset.palette;ensureVParams(recipe);
  Object.entries(preset.parts).forEach(([part,params])=>Object.assign(recipe.parts[part].params,params));
  return recipe;
}
function accessoryCube(parent,color,x,y,z,sx,sy,sz,glow=false){
  if(!glow)return cube(color,x,y,z,sx,sy,sz,parent);
  const material=new THREE.MeshBasicMaterial({color,toneMapped:false});
  material.userData.outlineParameters={visible:false};
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);
  mesh.position.set(x,y,z);mesh.userData.skinMaterial=true;parent.add(mesh);return mesh;
}
function accessoryGlassCube(parent,color,x,y,z,sx,sy,sz,opacity=.72){
  const material=new THREE.MeshLambertMaterial({color,transparent:true,opacity,depthWrite:false});
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);
  mesh.position.set(x,y,z);mesh.castShadow=false;mesh.userData.skinMaterial=true;parent.add(mesh);return mesh;
}
function buildWings(group,{y,z,color,glass=false}){
  const wings=[];
  [-1,1].forEach(side=>{
    const wing=new THREE.Group();wing.position.set(0,y,z);group.add(wing);
    [
      [.38,.2,.34,.22,-.08],
      [.66,.29,.42,.2,-.14],
      [.91,.19,.42,.18,-.2],
      [.59,-.01,.34,.18,-.12],
      [.82,-.1,.3,.16,-.17],
    ].forEach(([x,yy,w,h,tilt])=>{
      const feather=glass
        ?accessoryGlassCube(wing,color,side*x,yy,0,w,h,.08,.62)
        :accessoryCube(wing,color,side*x,yy,0,w,h,.1);
      feather.rotation.z=side*tilt;
    });
    wing.userData.side=side;wings.push(wing);
  });
  return wings;
}
function buildSkinAccessories(face,preset){
  const group=new THREE.Group();
  const fx={kind:preset.id,group};
  const vx=face.stats.vx,B=face.V.B,H=face.V.head;
  const bodyY=(B.torso.y0+B.torso.y1)*.5*vx;
  const backZ=(B.torso.z0-1)*vx;
  const equipment=preset.equipment||preset.id;
  if(equipment==="postman"){
    accessoryCube(group,0x526c5b,0,bodyY-.02,backZ-.12,.68,.62,.24);
    accessoryCube(group,0xef7d4f,0,bodyY+.22,backZ-.26,.58,.12,.07);
    accessoryCube(group,0xe9d6b6,-.18,bodyY+.05,backZ-.27,.08,.2,.06);
    accessoryCube(group,0xe9d6b6,.02,bodyY+.05,backZ-.27,.08,.2,.06);
    const strap=accessoryCube(group,0x344b43,0,bodyY+.22,backZ-.29,.09,.96,.055);strap.rotation.z=-.48;
    fx.satchel=group;
    fx.scarf=accessoryCube(group,0xef7d4f,.28,B.neckY*vx+.02,backZ-.08,.12,.46,.1);
    fx.scarf.rotation.z=-.22;
  }else if(equipment==="rabbit"){
    const tailY=(B.torso.y0+1)*vx;
    accessoryCube(group,0xf7f0df,0,tailY,backZ-.16,.34,.34,.34);
    fx.wings=buildWings(group,{y:bodyY+.12,z:backZ-.24,color:0xe8f5f2});
    accessoryCube(group,0x91b9df,0,bodyY+.25,backZ-.3,.18,.22,.08);
    const tipY=(H.y1+4)*vx;
    fx.glows=[-.36,.36].map(x=>accessoryCube(group,0xc8e6ff,x,tipY,H.cz*vx,.13,.28,.13,true));
  }else if(equipment==="keeper"){
    fx.wings=buildWings(group,{y:bodyY+.18,z:backZ-.2,color:0x92e2c8,glass:true});
    accessoryCube(group,0x274f4a,0,bodyY,backZ-.12,.5,.62,.2);
    accessoryCube(group,0xd9694c,0,bodyY+.28,backZ-.24,.6,.1,.06);
    accessoryCube(group,0x9c653e,0,bodyY-.22,backZ-.22,.42,.08,.08);
    fx.core=accessoryCube(group,0xffcf68,0,bodyY,backZ-.23,.25,.34,.08,true);
    fx.halo=glowSprite(0xffb84f,.72,.25);fx.halo.position.set(0,bodyY,backZ-.3);group.add(fx.halo);
  }else if(equipment==="stargazer"){
    const cape=0x46516b;
    fx.cape=[];
    fx.cape.push(accessoryCube(group,cape,0,bodyY+.12,backZ-.08,.72,.58,.1));
    fx.cape.push(accessoryCube(group,0x596783,0,bodyY-.25,backZ-.06,.56,.2,.1));
    const guitar=new THREE.Group();guitar.position.set(.08,bodyY+.02,backZ-.34);guitar.rotation.z=-.48;group.add(guitar);
    accessoryCube(guitar,0xa95736,0,-.18,0,.42,.5,.14);
    accessoryCube(guitar,0xcf7045,0,-.38,0,.54,.28,.16);
    accessoryCube(guitar,0x392d32,0,-.2,-.08,.13,.13,.04);
    accessoryCube(guitar,0xd9bd82,0,.42,0,.1,.82,.11);
    accessoryCube(guitar,0x3e3540,0,.88,0,.2,.18,.13);
    accessoryCube(guitar,0xf1d79b,-.04,.28,-.075,.018,1.12,.018,true);
    fx.guitar=guitar;
    fx.star=new THREE.Group();fx.star.position.set(-.26,bodyY+.16,backZ-.18);group.add(fx.star);
    accessoryCube(fx.star,0xf2ca6d,0,0,0,.08,.28,.06,true);
    accessoryCube(fx.star,0xf2ca6d,0,0,0,.28,.08,.06,true);
  }else if(equipment==="butterfly"){
    fx.wings=buildWings(group,{y:bodyY+.16,z:backZ-.23,color:0xf0a9c6,glass:true});
    accessoryCube(group,0xf6cf67,0,bodyY+.18,backZ-.28,.13,.42,.08,true);
  }else if(equipment==="starpack"){
    accessoryCube(group,0x46516b,0,bodyY,backZ-.13,.58,.62,.2);
    fx.star=new THREE.Group();fx.star.position.set(0,bodyY+.04,backZ-.28);group.add(fx.star);
    accessoryCube(fx.star,0xf4d16f,0,0,0,.1,.46,.08,true);
    accessoryCube(fx.star,0xf4d16f,0,0,0,.46,.1,.08,true);
    accessoryCube(fx.star,0xf4d16f,0,0,0,.28,.28,.08,true).rotation.z=Math.PI/4;
  }
  face.group.add(group);
  return fx;
}
function disposeSkinAccessories(fx){
  fx?.group?.traverse(object=>{
    object.geometry?.dispose();
    if(object.userData.skinMaterial)object.material?.dispose();
    if(object.isSprite){object.material?.map?.dispose();object.material?.dispose();}
  });
}
let skinIndex=getSavedSkinIndex();
let legacySkinId="";
try{legacySkinId=localStorage.getItem("animal_skin")||"";}catch{}
const canUsePreset=preset=>meetsUnlock(preset.unlock)||preset.id===legacySkinId;
let activeAvatarConfig=skinIndex<0?(getSavedAvatar()||cloneAvatar(skinPresets[0])):cloneAvatar(skinPresets[skinIndex]);
let voxel=buildVoxelCharacter(makeSkinRecipe(activeAvatarConfig),{lit:true});
voxel.group.scale.setScalar(.92);voxel.group.position.z=-voxel.stats.cz*voxel.stats.vx;
let skinFx=buildSkinAccessories(voxel,activeAvatarConfig);
const player = new THREE.Group(); player.add(voxel.group); player.position.set(.75,0,1.5); player.rotation.y=.4; player.scale.setScalar(.68); world.add(player);
const shieldAura=new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.18,1),
  new THREE.MeshBasicMaterial({color:0x83dce4,transparent:true,opacity:.15,depthWrite:false,toneMapped:false})
);
shieldAura.material.userData.outlineParameters={thickness:.006,color:[.2,.58,.62],alpha:.55};
shieldAura.position.y=.78;shieldAura.scale.set(.78,1,.72);shieldAura.visible=false;player.add(shieldAura);
const skinButtons=skinPresets.map((preset,index)=>{
  const button=document.createElement("button");button.type="button";button.className="skin-option";
  const portrait=document.createElement("span");portrait.className=`skin-portrait skin-portrait-${preset.id}`;
  preset.swatches.forEach((color,swatchIndex)=>portrait.style.setProperty(`--skin-${swatchIndex+1}`,color));
  button.append(portrait);button.addEventListener("click",()=>selectSkin(index));skinOptions?.append(button);return button;
});
function renderSkinPicker(){
  if(!skinNameEl)return;
  skinNameEl.textContent=t(skinIndex<0?"skin.custom":skinPresets[skinIndex].nameKey);
  skinPicker?.setAttribute("aria-label",t("skin.aria"));
  skinButtons.forEach((button,index)=>{
    const preset=skinPresets[index],locked=!canUsePreset(preset);
    const name=t(preset.nameKey),requirement=unlockText(preset.unlock);
    button.disabled=false;button.classList.toggle("locked",locked);
    button.dataset.locked=String(locked);
    button.setAttribute("aria-label",locked?`${name} · ${requirement}`:name);button.title=locked?requirement:name;
    button.setAttribute("aria-pressed",String(index===skinIndex));
  });
  customizeOpen?.setAttribute("aria-pressed",String(skinIndex<0));
}
function applyAvatarConfig(config){
  const next=buildVoxelCharacter(makeSkinRecipe(config),{lit:true});
  next.group.scale.setScalar(.92);next.group.position.z=-next.stats.cz*next.stats.vx;
  const nextFx=buildSkinAccessories(next,config);
  player.remove(voxel.group);disposeSkinAccessories(skinFx);voxel.dispose();
  voxel=next;skinFx=nextFx;activeAvatarConfig=cloneAvatar(config);player.add(voxel.group);
}
function selectSkin(index,persist=true){
  if(index===skinIndex&&voxel)return;
  const preset=skinPresets[index]||skinPresets[0];
  if(!canUsePreset(preset)){setTip("tip.locked",1600,{requirement:unlockText(preset.unlock)});return;}
  applyAvatarConfig(preset);skinIndex=skinPresets.indexOf(preset);
  if(persist){try{localStorage.setItem("animal_skin",preset.id);}catch{}}
  renderSkinPicker();
}
renderSkinPicker();

const studioTabDefs=[
  {id:"face",label:{zh:"脸",en:"FACE"}},
  {id:"hair",label:{zh:"发型",en:"HAIR"}},
  {id:"outfit",label:{zh:"穿搭",en:"OUTFIT"}},
  {id:"back",label:{zh:"背饰",en:"GEAR"}},
  {id:"color",label:{zh:"色彩",en:"COLOR"}},
];
const outfitDefs={
  courier:{label:{zh:"邮差夹克",en:"COURIER"},torso:{shape:"bean",w:3,h:7,d:2,cloth:true,hem:.2,band:true},arms:{style:"down",len:.95,thick:1,sleeve:true},legs:{style:"thick",len:4,w:1,feet:true,trouser:true}},
  flight:{label:{zh:"飞行连衣装",en:"FLIGHT SUIT"},torso:{shape:"round",w:3,h:6,d:2,cloth:true,hem:.15,band:true},arms:{style:"stub",len:.9,thick:1.1,sleeve:true},legs:{style:"stump",len:4,w:1,feet:true,trouser:true}},
  keeper:{label:{zh:"守灯围裙",en:"KEEPER APRON"},unlock:{type:"meters",value:400},torso:{shape:"pear",w:3,h:7,d:2,cloth:true,hem:.16,band:true},arms:{style:"noodle",len:.9,thick:.95,sleeve:true},legs:{style:"thick",len:4,w:1,feet:true,trouser:true}},
  raincoat:{label:{zh:"宽摆雨衣",en:"RAINCOAT"},unlock:{type:"coins",value:40},torso:{shape:"pear",w:4,h:7,d:2,cloth:true,hem:.08,band:false},arms:{style:"stub",len:1.05,thick:1.15,sleeve:true},legs:{style:"stump",len:4,w:1,feet:true,trouser:true}},
  wanderer:{label:{zh:"观星斗篷",en:"STAR CLOAK"},unlock:{type:"clears",value:2},torso:{shape:"barrel",w:3,h:8,d:2,cloth:true,hem:.18,band:true},arms:{style:"down",len:1,thick:1,sleeve:true},legs:{style:"noodle",len:5,w:1,feet:true,trouser:true}},
  sprinter:{label:{zh:"云上运动服",en:"SKY SPRINTER"},unlock:{type:"meters",value:1200},torso:{shape:"tiny",w:3,h:7,d:2,cloth:true,hem:.3,band:true},arms:{style:"up",len:1,thick:.9,sleeve:true},legs:{style:"thick",len:5,w:1,feet:true,trouser:true}},
  royal:{label:{zh:"星冠礼服",en:"STAR REGALIA"},unlock:{type:"clears",value:5},torso:{shape:"pear",w:4,h:8,d:2,cloth:true,hem:.12,band:true},arms:{style:"down",len:1.05,thick:1.1,sleeve:true},legs:{style:"stump",len:4,w:2,feet:true,trouser:true}},
};
const palettePreviews={
  graphite:["#474744","#e4ddd0","#8c7d70"],
  clay:["#9a684d","#e0b88f","#548a82"],
  crayon:["#4d7d72","#f1cf69","#d96b56"],
  candy:["#91bde2","#f2dfec","#dca666"],
  gloom:["#242b3f","#7d8aac","#c86175"],
};
const studioSections={
  face:[
    {label:{zh:"脸型",en:"HEAD"},part:"skull",key:"shape",options:[["round","圆"],["box","方"],["wide","宽"],["tall","长"],["drop","水滴"],["dome","圆顶",{type:"meters",value:300}],["wonky","歪歪",{type:"meters",value:1500}]]},
    {label:{zh:"眼睛",en:"EYES"},part:"eyes",key:"type",options:[["sparkle","闪闪"],["crescent","月牙"],["ring","圆环"],["wink","眨眼"],["sleepy","困困"],["heart","爱心",{type:"coins",value:30}],["spiral","旋涡",{type:"meters",value:900}],["odd","异瞳",{type:"clears",value:3}]]},
    {label:{zh:"嘴巴",en:"MOUTH"},part:"mouth",key:"style",options:[["tiny","小嘴"],["grin","笑脸"],["wobble","软萌"],["crook","歪笑"],["oh","惊讶"],["teeth","小虎牙",{type:"clears",value:1}],["zigzag","闪电嘴",{type:"coins",value:50}]]},
  ],
  hair:[
    {label:{zh:"发型",en:"HAIR"},part:"hair",key:"style",options:[["mop","蓬松"],["bob","短发"],["tuft","呆毛"],["curtain","中分"],["buns","丸子"],["bald","光头"],["pigtails","双马尾",{type:"meters",value:500}],["long","长发",{type:"clears",value:2}],["mohawk","鸡冠头",{type:"coins",value:80}]]},
    {label:{zh:"耳朵",en:"EARS"},part:"crest",key:"style",options:[["none","无"],["bunny","兔耳"],["cat","猫耳"],["sprout","芽苗"],["horns","小角"],["antlers","鹿角",{type:"clears",value:3}],["spikes","背鳍",{type:"coins",value:120}]]},
    {label:{zh:"帽子",en:"HAT"},part:"hat",key:"style",options:[["none","无"],["cap","鸭舌帽"],["bucket","渔夫帽"],["pointy","尖帽"],["bow","蝴蝶结"],["crown","皇冠",{type:"clears",value:5}]]},
  ],
  outfit:[
    {label:{zh:"服装",en:"CLOTHES"},kind:"outfit",options:Object.entries(outfitDefs).map(([value,def])=>[value,def.label,def.unlock])},
  ],
  back:[
    {label:{zh:"背饰",en:"BACK GEAR"},kind:"equipment",options:[
      ["none",{zh:"无",en:"NONE"}],["postman",{zh:"邮差包",en:"SATCHEL"}],["rabbit",{zh:"羽翼",en:"FEATHER WINGS"}],
      ["keeper",{zh:"萤光翼",en:"FIREFLY WINGS"},{type:"meters",value:600}],["stargazer",{zh:"吉他",en:"GUITAR"},{type:"clears",value:2}],
      ["butterfly",{zh:"蝶翼",en:"BUTTERFLY WINGS"},{type:"coins",value:80}],["starpack",{zh:"星星背包",en:"STAR PACK"},{type:"meters",value:2000}],
    ]},
  ],
  color:[
    {label:{zh:"材质色",en:"PALETTE"},kind:"palette",options:[
      ["graphite",{zh:"石墨",en:"GRAPHITE"}],["clay",{zh:"陶土",en:"CLAY"}],
      ["crayon",{zh:"蜡笔",en:"CRAYON"}],["candy",{zh:"糖果",en:"CANDY"}],
      ["gloom",{zh:"夜色",en:"GLOOM"},{type:"clears",value:3}],
    ]},
  ],
};
const studioEnglishLabels={
  "圆":"ROUND","方":"SQUARE","宽":"WIDE","长":"TALL","水滴":"DROP",
  "闪闪":"SPARKLE","月牙":"CRESCENT","圆环":"RING","眨眼":"WINK","困困":"SLEEPY",
  "小嘴":"TINY","笑脸":"GRIN","软萌":"WOBBLE","歪笑":"CROOK","惊讶":"SURPRISED",
  "圆顶":"DOME","歪歪":"WONKY","爱心":"HEART","旋涡":"SPIRAL","异瞳":"ODD",
  "小虎牙":"FANG","闪电嘴":"ZIGZAG","蓬松":"MOP","短发":"BOB","呆毛":"TUFT","中分":"CURTAIN","丸子":"BUNS","光头":"BALD",
  "双马尾":"PIGTAILS","长发":"LONG","鸡冠头":"MOHAWK","无":"NONE","兔耳":"BUNNY","猫耳":"CAT","芽苗":"SPROUT","小角":"HORNS",
  "鹿角":"ANTLERS","背鳍":"SPIKES","鸭舌帽":"CAP","渔夫帽":"BUCKET","尖帽":"POINTED","蝴蝶结":"BOW","皇冠":"CROWN",
};
const localLabel=label=>typeof label==="string"?(currentLanguage==="en"?(studioEnglishLabels[label]||label):label):(label?.[currentLanguage]||label?.zh||"");
function unlockedStyleCount(progress=playerProgress){
  const presetUnlocks=skinPresets.map(preset=>preset.unlock).filter(Boolean);
  const optionUnlocks=Object.values(studioSections).flatMap(sections=>sections.flatMap(section=>section.options.map(option=>option[2]).filter(Boolean)));
  return [...presetUnlocks,...optionUnlocks].filter(requirement=>meetsUnlock(requirement,progress)).length;
}
function commitRunProgress(cleared=false){
  if(progressCommitted)return 0;
  progressCommitted=true;
  const before=unlockedStyleCount();
  playerProgress.meters+=Math.max(0,Math.floor(distance-runStartDistance));
  playerProgress.coins+=coinCount;
  if(cleared)playerProgress.clears++;
  saveProgress();
  renderSkinPicker();
  return Math.max(0,unlockedStyleCount()-before);
}
let studioTab="face",avatarDraft=null,avatarBeforeEdit=null,skinIndexBeforeEdit=0,avatarHistory=[],previewRotation=.4,studioDragging=false,studioDragX=0;
function prepareCustomAvatar(config){
  const draft=cloneAvatar(config);
  draft.id="custom";draft.nameKey="skin.custom";draft.version=1;
  draft.outfit ||= "courier";draft.equipment ||= "none";draft.parts ||= {};
  return draft;
}
function applyOutfit(draft,id){
  const outfit=outfitDefs[id]||outfitDefs.courier;
  draft.outfit=id;
  ["torso","arms","legs"].forEach(part=>draft.parts[part]={...(draft.parts[part]||{}),...outfit[part]});
}
function sectionValue(section){
  if(section.kind==="outfit")return avatarDraft.outfit;
  if(section.kind==="equipment")return avatarDraft.equipment;
  if(section.kind==="palette")return avatarDraft.palette;
  return avatarDraft.parts[section.part]?.[section.key];
}
function setSectionValue(section,value){
  if(section.kind==="outfit"){applyOutfit(avatarDraft,value);return;}
  if(section.kind==="equipment"){avatarDraft.equipment=value;return;}
  if(section.kind==="palette"){avatarDraft.palette=value;return;}
  avatarDraft.parts[section.part]||={};
  avatarDraft.parts[section.part][section.key]=value;
  if(section.part==="crest"&&value!=="none")avatarDraft.parts.hat={...(avatarDraft.parts.hat||{}),style:"none"};
  if(section.part==="hat"&&value!=="none")avatarDraft.parts.crest={...(avatarDraft.parts.crest||{}),style:"none"};
}
function previewDraft(previous=true){
  if(previous){
    avatarHistory.push(cloneAvatar(avatarDraft));
    if(avatarHistory.length>20)avatarHistory.shift();
  }
  avatarDraft.id="custom";avatarDraft.version=1;avatarDraft.nameKey="skin.custom";
  applyAvatarConfig(avatarDraft);skinIndex=-1;renderSkinPicker();renderAvatarStudio();
}
function renderAvatarStudio(){
  if(!avatarDraft||avatarStudio.hidden)return;
  studioProgress.textContent=t("studio.progress",playerProgress);
  studioProgress.setAttribute("aria-label",t("studio.progressAria",playerProgress));
  studioTabs.replaceChildren(...studioTabDefs.map(tab=>{
    const button=document.createElement("button");button.type="button";button.role="tab";
    button.textContent=localLabel(tab.label);button.setAttribute("aria-selected",String(tab.id===studioTab));
    button.addEventListener("click",()=>{studioTab=tab.id;renderAvatarStudio();});return button;
  }));
  studioOptions.replaceChildren(...studioSections[studioTab].map(section=>{
    const field=document.createElement("section");field.className="studio-field";
    const heading=document.createElement("h3");heading.textContent=localLabel(section.label);field.append(heading);
    const options=document.createElement("div");options.className="studio-choice-row";
    section.options.forEach(([value,label,requirement])=>{
      const button=document.createElement("button");button.type="button";button.className="studio-choice";
      const current=sectionValue(section)===value;
      const locked=!meetsUnlock(requirement)&&!current;
      if(section.kind==="palette"){
        button.classList.add("studio-swatch");
        palettePreviews[value].forEach((color,index)=>button.style.setProperty(`--swatch-${index+1}`,color));
      }
      const name=localLabel(label),requirementLabel=unlockText(requirement);
      if(section.kind!=="palette"){
        const nameEl=document.createElement("span");nameEl.textContent=name;button.append(nameEl);
      }
      if(locked){
        const lock=document.createElement("small");lock.textContent=requirementLabel;button.append(lock);
      }
      button.disabled=locked;button.classList.toggle("locked",locked);
      button.setAttribute("aria-label",locked?`${name} · ${requirementLabel}`:name);button.title=locked?requirementLabel:name;
      button.setAttribute("aria-pressed",String(current));
      button.addEventListener("click",()=>{if(locked)return;avatarHistory.push(cloneAvatar(avatarDraft));setSectionValue(section,value);previewDraft(false);});
      options.append(button);
    });
    field.append(options);return field;
  }));
  studioUndo.disabled=!avatarHistory.length;
  studioClose.setAttribute("aria-label",t("studio.close"));
  studioUndo.setAttribute("aria-label",t("studio.undo"));studioUndo.title=t("studio.undo");
  studioTabs.setAttribute("aria-label",t("studio.tabs"));
}
function openAvatarStudio(){
  if(running)return;
  avatarBeforeEdit=cloneAvatar(activeAvatarConfig);skinIndexBeforeEdit=skinIndex;
  avatarDraft=prepareCustomAvatar(activeAvatarConfig);avatarHistory=[];studioTab="face";previewRotation=.4;
  startPanel.hidden=true;resultPanel.hidden=true;calibPanel.hidden=true;setSelectorVisible(false);
  avatarStudio.hidden=false;document.body.dataset.state="customizing";renderAvatarStudio();studioClose.focus();
}
function closeAvatarStudio(save=false){
  if(!save&&avatarBeforeEdit){applyAvatarConfig(avatarBeforeEdit);skinIndex=skinIndexBeforeEdit;}
  avatarStudio.hidden=true;document.body.dataset.state="menu";startPanel.hidden=false;setSelectorVisible(true);renderSkinPicker();
}
function randomizeAvatar(){
  avatarHistory.push(cloneAvatar(avatarDraft));
  avatarDraft.seed=(Math.random()*1e9)|0;
  Object.values(studioSections).flat().forEach(section=>{
    const available=section.options.filter(option=>meetsUnlock(option[2]));
    const [value]=available[(Math.random()*available.length)|0];
    setSectionValue(section,value);
  });
  previewDraft(false);
}
customizeOpen?.addEventListener("click",openAvatarStudio);
studioClose?.addEventListener("click",()=>closeAvatarStudio(false));
studioUndo?.addEventListener("click",()=>{
  const previous=avatarHistory.pop();if(!previous)return;
  avatarDraft=previous;applyAvatarConfig(avatarDraft);skinIndex=-1;renderSkinPicker();renderAvatarStudio();
});
studioRandomize?.addEventListener("click",randomizeAvatar);
studioSave?.addEventListener("click",()=>{
  activeAvatarConfig=cloneAvatar(avatarDraft);skinIndex=-1;
  try{localStorage.setItem("animal_avatar_v1",JSON.stringify(activeAvatarConfig));localStorage.setItem("animal_skin","custom");}catch{}
  closeAvatarStudio(true);
});
stage.addEventListener("pointerdown",event=>{
  if(document.body.dataset.state!=="customizing")return;
  studioDragging=true;studioDragX=event.clientX;stage.setPointerCapture?.(event.pointerId);
});
addEventListener("pointermove",event=>{
  if(!studioDragging)return;
  previewRotation+=(event.clientX-studioDragX)*.012;studioDragX=event.clientX;
});
addEventListener("pointerup",()=>{studioDragging=false;});
const anim = createVoxelAnimator(()=>voxel,{breath:true,sway:true,blink:true,gaze:true,talk:false,phase:3,amp:1.1});
const pickupGroup=new THREE.Group();world.add(pickupGroup);
const pickups=[];
const MAX_LIVES=5;
let coinCount=0,magnetTime=0,shieldActive=false,lives=MAX_LIVES,invulnerableUntil=-Infinity;
const coinMaterial=skyMaterial(0xf4bf3f,{outline:.58});
const coinInsetMaterial=new THREE.MeshBasicMaterial({color:0xffed8a,toneMapped:false});
function makeCoin(x,y,z,phase){
  const group=new THREE.Group();
  const coin=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.09,10),coinMaterial);
  coin.rotation.x=Math.PI/2;coin.castShadow=true;group.add(coin);
  const inset=new THREE.Mesh(new THREE.TorusGeometry(.13,.025,5,10),coinInsetMaterial);
  inset.position.z=-.052;group.add(inset);
  group.position.set(x,y,z);pickupGroup.add(group);
  pickups.push({kind:"coin",group,baseX:x,baseY:y,spawnZ:z,cycle:96,phase,collected:false});
}
function makePowerup(kind,x,y,z,phase){
  const group=new THREE.Group();
  if(kind==="magnet"){
    cube(0xe46455,-.16,0,0,.18,.48,.16,group);
    cube(0x5b91c9,.16,0,0,.18,.48,.16,group);
    cube(0xe9dfc8,0,-.19,0,.5,.12,.16,group);
  }else if(kind==="shield"){
    const gem=new THREE.Mesh(new THREE.IcosahedronGeometry(.34,1),skyMaterial(0x82dce4,{outline:.5}));
    gem.scale.y=1.18;gem.castShadow=true;group.add(gem);
    cube(0xf3fbef,0,0,-.3,.08,.42,.04,group);
    cube(0xf3fbef,0,0,-.32,.34,.08,.04,group);
  }else{
    [[-.18,.18],[.18,.18],[-.36,0],[0,0],[.36,0],[-.18,-.18],[.18,-.18],[0,-.36]].forEach(([px,py])=>{
      const block=cube(0xd95752,px,py,0,.24,.24,.18,group);
      block.material.emissive=new THREE.Color(0x7f201f);block.material.emissiveIntensity=.18;
    });
  }
  const halo=glowSprite(kind==="magnet"?0xff9b75:kind==="heart"?0xff7770:0x7de4ef,.9,.22);
  halo.position.z=.08;group.add(halo);
  group.position.set(x,y,z);pickupGroup.add(group);
  pickups.push({kind,group,baseX:x,baseY:y,spawnZ:z,cycle:126,phase,collected:false});
}
const coinHeights=[.52,.76,1.12,1.58,1.92,1.42,.9,.56];
for(let i=0;i<14;i++)makeCoin((i%3-1)*.42,coinHeights[i%coinHeights.length],-9-i*6.4,i*.64);
makePowerup("magnet",0,.88,-42,.8);
makePowerup("shield",0,1.35,-78,2.4);
makePowerup("heart",0,1.18,-110,4.1);
const obstacleGroup = new THREE.Group(); world.add(obstacleGroup);
const obstacles = [];
function makeObstacle(type, z, note = null) {
  const group = new THREE.Group(); group.position.set(0, 0, z); obstacleGroup.add(group);
  if (type === "jump") {
    cube(0xe1934e, 0, .42, 0, 2.25, .76, .34, group);
    cube(0x8a6f9b, 0, .82, 0, 2.43, .08, .44, group);
    [-.84,.84].forEach(x => cube(0x3d5a56,x,.16,0,.16,.32,.42,group));
  } else if (type === "duck") {
    [-1.03,1.03].forEach(x => cube(0x3d5a56,x,.84,0,.16,1.7,.2,group));
    cube(0xd36d4c, 0, 1.46, 0, 2.28, .33, .25, group);
    cube(0xffd27b, 0, 1.48, -.15, 1.82, .08, .03, group);
  } else if (type === "branch") {
    [-1.08,1.08].forEach(x=>cube(0x49362f,x,.76,0,.18,1.52,.2,group));
    const limb=cube(0x67483a,0,1.42,0,2.55,.28,.3,group);limb.rotation.z=.04;
    [[-.82,.22],[.7,-.18],[.2,.28]].forEach(([x,angle])=>{
      const twig=cube(0x513b34,x,1.58,0,.52,.1,.12,group);twig.rotation.z=angle;
    });
    [-.9,-.35,.35,.92].forEach((x,i)=>{const needles=cube(i%2?0x344d47:0x2b4340,x,1.72,0,.38,.25,.34,group);needles.rotation.z=i%2?.15:-.12;});
  } else if (type === "deer") {
    const coat=0xb77a56, shadow=0x724a3d, cream=0xe5c6a0, antler=0xd8c9ac;
    cube(coat,0,.89,.03,1.52,.58,.62,group); cube(shadow,-.12,.67,.35,1.22,.18,.08,group);
    cube(cream,.12,.94,-.31,.98,.25,.035,group);
    cube(coat,.58,1.3,-.03,.42,.74,.46,group); cube(cream,.66,1.22,-.28,.32,.34,.035,group);
    cube(coat,.84,1.53,-.05,.43,.45,.42,group); cube(shadow,.84,1.42,.22,.32,.23,.03,group);
    cube(cream,.84,1.45,-.28,.18,.18,.04,group);
    [-.49,.45].forEach(x=>[-.2,.23].forEach(zOffset=>{cube(shadow,x,.36,zOffset,.13,.66,.13,group);cube(cream,x,.05,zOffset,.17,.1,.18,group);}));
    cube(coat,.62,1.77,-.03,.15,.35,.12,group); cube(coat,1.05,1.77,-.03,.15,.35,.12,group);
    cube(shadow,.69,1.83,-.03,.07,.12,.05,group); cube(shadow,.98,1.83,-.03,.07,.12,.05,group);
    [-.1,.1].forEach(offset=>{cube(antler,.75+offset,2.04,.02,.055,.45,.055,group);cube(antler,.77+offset,2.23,.02,.27,.05,.05,group);cube(antler,.96+offset,2.16,.02,.18,.05,.05,group);});
    const eye=cube(0xffdc8b,.78,1.56,-.27,.07,.07,.025,group); eye.material.emissive=new THREE.Color(0xffdc8b); eye.material.emissiveIntensity=.8;
    const tail = new THREE.Group(); tail.position.set(-.87,.98,.05); group.add(tail); cube(shadow,0,0,.22,.12,.12,.46,tail);
    group.userData.animal={kind:"deer", tail};
  } else if (type === "cow") {
    const hide=0xe6dfca, patch=0x534544, muzzle=0xc9988f, hoof=0x473d3d;
    cube(hide,-.05,.88,.02,1.88,.96,.7,group); cube(hide,-.05,1.15,.02,1.6,.38,.76,group);
    cube(patch,-.42,1.05,-.36,.52,.44,.035,group); cube(patch,.37,.8,-.37,.42,.28,.035,group); cube(patch,.55,1.2,.23,.48,.32,.04,group);
    cube(hide,.99,1.14,-.02,.55,.65,.52,group); cube(muzzle,1.22,.94,-.29,.34,.25,.035,group);
    cube(patch,.96,1.22,-.29,.1,.1,.025,group); cube(patch,1.28,1.22,-.29,.1,.1,.025,group);
    [-.62,.56].forEach(x=>[-.23,.25].forEach(zOffset=>{cube(hide,x,.38,zOffset,.17,.7,.17,group);cube(hoof,x,.07,zOffset,.21,.12,.21,group);}));
    [-.14,.14].forEach(x=>{cube(0xd6b07a,1.1+x,1.57,-.03,.1,.25,.1,group);cube(0xd6b07a,1.1+x,1.68,-.03,.26,.06,.08,group);});
    const tail = new THREE.Group(); tail.position.set(-1.01,.97,.04); group.add(tail); cube(patch,0,0,.26,.08,.13,.48,tail); cube(patch,-.07,-.15,.26,.08,.08,.12,tail);
    group.userData.animal={kind:"cow", tail};
  } else if (type === "owl") {
    const feather=0x6f6671,light=0xc5b6a0,wing=0x4a4654;
    cube(0x493a35,0,1.82,0,2.7,.16,.2,group);
    cube(feather,0,2.18,-.02,.7,.82,.48,group);cube(light,0,2.14,-.28,.42,.48,.035,group);
    const leftWing=cube(wing,-.47,2.18,0,.42,.75,.32,group);leftWing.rotation.z=-.2;
    const rightWing=cube(wing,.47,2.18,0,.42,.75,.32,group);rightWing.rotation.z=.2;
    [-.17,.17].forEach(x=>cube(feather,x,2.64,0,.25,.32,.3,group));
    const eyes=[-.17,.17].map(x=>{
      const eye=cube(0xffd36b,x,2.42,-.265,.11,.11,.025,group);
      eye.material=new THREE.MeshBasicMaterial({color:0xffd36b,toneMapped:false});return eye;
    });
    cube(0xd0a76b,0,2.28,-.31,.12,.14,.06,group);
    group.userData.owl={leftWing,rightWing,eyes};
  }
  obstacles.push({ type, group, passed: false, progress: 0, leaving: 0, leaveDirection:Math.random()>.5?1:-1, announced: false, note });
}
function resetObstacles(index=biomeIndex) {
  obstacleGroup.clear(); obstacles.length = 0;
  const patterns=[
    ["deer","branch","deer","jump","deer","branch"],
    ["cow","cow","jump","cow","duck","cow"],
    ["deer","cow","duck","deer","jump","cow"],
    ["owl","duck","owl","jump","owl","deer"],
  ];
  patterns[index].forEach((type,obstacleIndex)=>makeObstacle(type,-12-obstacleIndex*10.5));
}
obstaclesReady=true;
resetObstacles(0);

let running=false, gameOver=false, distance=0, speed=7.5, y=0, velocity=0, crouch=0, analyser, stream, audioContext, micAnalysisSource, micLive=false, micWanted=true, lastPitch=0, lastPitchAt=0, lastPitchAnalysisAt=0, tipTimer, voiceLevel=0, keyboardVoice=false, keyboardRise=false, keyboardDuck=false, lastBurstAt=-Infinity, climaxAnnounced=false;
let isCalibrating=false, calibStep=0, calibratedLowPitch=0, calibratedHighPitch=0, calibrationSamples=[], voicePitchBand="mid";
function hzToMidi(frequency){return frequency>0?69+12*Math.log2(frequency/440):0;}
function median(values){const sorted=[...values].sort((a,b)=>a-b);const middle=Math.floor(sorted.length/2);return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;}
const CALIBRATION_SAMPLE_TARGET=8;
function calibrationBar(step=calibStep){return document.querySelector(step===1?"#calib-bar-high":"#calib-bar-low");}
function resetCalibrationSamples(step=calibStep){
  calibrationSamples=[];
  calibrationBar(step)?.style.setProperty("--calib-progress","0%");
}
function addCalibrationSample(pitchMidi,step=calibStep){
  const center=calibrationSamples.length?median(calibrationSamples):pitchMidi;
  if(Math.abs(pitchMidi-center)>4)calibrationSamples=[];
  calibrationSamples.push(pitchMidi);
  if(calibrationSamples.length>CALIBRATION_SAMPLE_TARGET)calibrationSamples.shift();
  calibrationBar(step)?.style.setProperty("--calib-progress",`${Math.min(100,calibrationSamples.length/CALIBRATION_SAMPLE_TARGET*100)}%`);
  return calibrationSamples.length>=CALIBRATION_SAMPLE_TARGET;
}
function savePitchCalibration(){
  try{localStorage.setItem("animal_pitch_range",JSON.stringify({low:calibratedLowPitch,high:calibratedHighPitch}));}catch{}
}
try{
  const saved=JSON.parse(localStorage.getItem("animal_pitch_range")||"null");
  if(saved&&Number(saved.low)&&Number(saved.high)){calibratedLowPitch=Number(saved.low);calibratedHighPitch=Number(saved.high);}
}catch{}
document.body.dataset.state="menu";
const seenObstacleTips=new Set();
const obstacleTips={
  deer:"hint.deer",
  cow:"hint.cow",
  owl:"hint.owl",
  jump:"hint.jump",
  duck:"hint.duck",
  branch:"hint.branch",
};
let activeTipVars = {};
function setTip(key, hold = 720, vars = {}) {
  clearTimeout(tipTimer);
  activeTipKey = key;
  activeTipVars = vars;
  gameTip.textContent = key ? t(key, vars) : "";
  if (hold) tipTimer = setTimeout(() => { activeTipKey = ""; activeTipVars = {}; gameTip.textContent = ""; }, hold);
}
function updateMicLabel() {
  soundToggle.setAttribute("aria-label", t(micLive ? "hud.micOn" : "hud.micOff"));
}
function updateItemHud(){
  coinCountEl.textContent=String(coinCount);
  itemStatusEl.setAttribute("aria-label",t("hud.items"));
  lifeStatusEl.setAttribute("aria-label",t("hud.lives",{count:lives,max:MAX_LIVES}));
  lifeIcons.forEach((icon,index)=>icon.classList.toggle("empty",index>=lives));
  coinCountEl.parentElement.setAttribute("aria-label",t("hud.coins",{count:coinCount}));
  magnetStatusEl.hidden=magnetTime<=0;
  magnetTimeEl.textContent=String(Math.ceil(magnetTime));
  magnetStatusEl.setAttribute("aria-label",t("hud.magnet",{seconds:Math.ceil(magnetTime)}));
  shieldStatusEl.hidden=!shieldActive;
  shieldStatusEl.setAttribute("aria-label",t("hud.shield"));
  shieldAura.visible=shieldActive&&running;
}
function refreshLocalizedState() {
  updateBiomeReadout();
  updateMicLabel();
  updateVocalLabel();
  updateReplayButton();
  renderTrackSelector();
  updateItemHud();
  if (activeChart?.lyrics?.length) {
    lyricRenderKey = "";
    updateLyrics(songTime);
  }
  document.querySelector("#score-wrap")?.setAttribute("aria-label", t("hud.scoreAria", {distance: Math.floor(distance)}));
  if (activeTipKey) gameTip.textContent = t(activeTipKey, activeTipVars);
  if (activeHintKey) hintText.textContent = t(activeHintKey);
  if (isCalibrating) {
    if (calibStep === 1) {
      calibTitle.textContent = t("calib.highTitle");
      calibDesc.textContent = t("calib.highPrompt");
    } else if (calibStep === 2) {
      calibTitle.textContent = t("calib.lowTitle");
      calibDesc.textContent = t("calib.lowPrompt");
    } else {
      calibTitle.textContent = t("calib.complete");
      calibDesc.textContent = t("calib.departing");
    }
  } else {
    calibTitle.textContent = t("calib.title");
    calibDesc.textContent = t("calib.intro");
  }
}
function jump(){if(!running||y>.02||crouch>.3)return;velocity=6.2;anim.hop();setTip("tip.rise");}
function duck(){if(!running||y>.03)return;crouch=1;setTip("tip.fall");}
function updateVerticalControl(dt){
  const pitchedVoice=micLive&&voiceLevel>.035;
  const rising=keyboardRise||(pitchedVoice&&voicePitchBand==="high");
  const falling=keyboardDuck||(pitchedVoice&&voicePitchBand==="low");
  if(rising&&!falling){
    const targetHeight=1.55+Math.min(.45,voiceLevel*.45);
    velocity+=(targetHeight-y)*11*dt;
    velocity*=Math.exp(-3.2*dt);
    crouch=Math.max(0,crouch-dt*5.5);
  }else{
    velocity-=(falling?24:12)*dt;
    const shouldDuck=falling&&y<.18;
    crouch=shouldDuck?Math.min(1,crouch+dt*7):Math.max(0,crouch-dt*3.5);
  }
  y=Math.max(0,Math.min(2.35,y+velocity*dt));
  if(y===0&&velocity<0)velocity=0;
  if(y===2.35&&velocity>0)velocity=0;
}
function resetPickups(){
  coinCount=0;magnetTime=0;shieldActive=false;lives=MAX_LIVES;invulnerableUntil=-Infinity;
  pickups.forEach(item=>{
    item.collected=false;item.group.visible=true;
    item.group.position.set(item.baseX,item.baseY,item.spawnZ);
    item.group.scale.setScalar(1);
  });
  updateItemHud();
}
function playPickup(kind){
  if(kind==="coin"){tone(760,.08,{gain:.055,end:980,mask:false});return;}
  if(kind==="heart"){tone(520,.12,{type:"triangle",gain:.065,end:720,mask:false});tone(720,.18,{gain:.05,end:980,delay:.1,mask:false});return;}
  tone(kind==="magnet"?330:520,.14,{type:"triangle",gain:.07,end:kind==="magnet"?660:900,mask:false});
  tone(kind==="magnet"?660:780,.18,{gain:.045,end:kind==="magnet"?880:1120,delay:.08,mask:false});
}
function collectPickup(item){
  if(item.kind==="heart"&&lives>=MAX_LIVES)return;
  item.collected=true;item.group.visible=false;playPickup(item.kind);
  if(item.kind==="coin"){coinCount++;setTip("tip.coin",420);}
  if(item.kind==="heart"){lives=Math.min(MAX_LIVES,lives+1);setTip("tip.heart",1100,{count:lives});}
  if(item.kind==="magnet"){magnetTime=8;setTip("tip.magnet",1300);}
  if(item.kind==="shield"){shieldActive=true;setTip("tip.shield",1400);}
  updateItemHud();
}
function updatePickups(now,dt){
  if(magnetTime>0){magnetTime=Math.max(0,magnetTime-dt);updateItemHud();}
  const playerCenter=y+.68-crouch*.16;
  pickups.forEach((item,index)=>{
    item.group.position.z+=speed*dt;
    if(item.group.position.z>6){
      item.collected=false;item.group.visible=true;
      item.group.position.z-=item.cycle;
      item.group.position.x=item.baseX;
      if(item.kind==="coin")item.group.position.y=coinHeights[(index+Math.floor(distance/40))%coinHeights.length];
      else item.group.position.y=item.baseY;
    }
    if(item.collected)return;
    const relative=item.group.position.z-player.position.z;
    if(item.kind==="coin"&&magnetTime>0&&relative>-12&&relative<2){
      const attraction=1-Math.exp(-dt*8);
      item.group.position.x+=(player.position.x-item.group.position.x)*attraction;
      item.group.position.y+=(playerCenter-item.group.position.y)*attraction;
      item.group.position.z+=speed*dt*.65;
    }
    item.group.rotation.y+=dt*(item.kind==="coin"?4.8:1.8);
    item.group.rotation.z=Math.sin(now*.0022+item.phase)*.12;
    item.group.position.y+=Math.sin(now*.003+item.phase)*dt*.035;
    if(Math.abs(relative)<.82&&Math.abs(item.group.position.y-playerCenter)<.72)collectPickup(item);
  });
}
function absorbCrash(obstacle){
  if(!shieldActive)return false;
  shieldActive=false;obstacle.passed=true;
  if(obstacle.group.userData.animal)obstacle.leaving=1;
  playPickup("shield");setTip("tip.shieldSave",1100);updateItemHud();
  return true;
}
function takeDamage(obstacle){
  obstacle.passed=true;
  if(obstacle.group.userData.animal)obstacle.leaving=1;
  if(performance.now()<invulnerableUntil)return;
  invulnerableUntil=performance.now()+1200;
  lives=Math.max(0,lives-1);
  playImpact();
  lifeStatusEl.classList.remove("hit");
  void lifeStatusEl.offsetWidth;
  lifeStatusEl.classList.add("hit");
  updateItemHud();
  if(lives<=0){crash(false);return;}
  setTip("tip.lifeLost",1200,{count:lives});
}
let hintTimer;
function showHint(key){clearTimeout(hintTimer);activeHintKey=key;hintText.textContent=t(key);hintText.classList.add("visible");hintTimer=setTimeout(()=>{activeHintKey="";hintText.classList.remove("visible");},4000);}
function finishCalibration(){isCalibrating=false;calibPanel.classList.remove("hearing");calibTitle.textContent=t("calib.complete");calibDesc.textContent=t("calib.departing");setTimeout(()=>reset(),1000);}
async function reset(){
  ensureGameAudio();
  clearRecordedTake();
  stopSongAudio();
  startDefaultAudio();
  if(micWanted&&!micLive)await enableMic();
  if(!micLive)setTip("tip.enableMic",2000);
  if(!isCalibrating && calibStep < 3) {
    startPanel.hidden=true; resultPanel.hidden=true; calibPanel.hidden=false; isCalibrating=true; calibStep=1;
    document.body.dataset.state="calibrating";
    setSelectorVisible(false);
    calibTitle.textContent=t("calib.highTitle"); calibDesc.textContent=t("calib.highPrompt");
    calibPanel.classList.remove("hearing");
    resetCalibrationSamples(1);resetCalibrationSamples(2);lastPitch=0;voicePitchBand="mid";
    document.querySelector("#calib-bar-high").classList.remove("active");
    document.querySelector("#calib-bar-low").classList.remove("active");
    return;
  }
  // 选择器的当前项决定本次奔跑的模式：endless（随机障碍）/ song（按谱面生成）
  const track=tracks[trackIndex];
  runMode=track.mode;activeChart=null;songTime=0;songNoteCursor=0;songFinished=false;
  if(runMode==="song"){
    try{
      activeChart=await loadChart(track);
      const difficulty=getSavedDifficulty(track.id);
      activeChart={...activeChart,notes:activeChart.difficulties[difficulty] || activeChart.notes,difficulty};
      lyricOffset=getSavedLyricOffset(track.id);
    }
    catch(error){console.warn("[chart] load failed",error);runMode="endless";setTip("tip.chartMissing",2400);}
  }
  stopDefaultAudio();
  running=true;gameOver=false;distance=previewDistance;runStartDistance=distance;progressCommitted=false;y=0;velocity=0;crouch=0;voicePitchBand="mid";keyboardRise=false;keyboardDuck=false;climaxAnnounced=false;
  resetPickups();
  seenObstacleTips.clear();
  document.body.dataset.state="running";
  const segment=getRunBiome(track,distance);setBiome(segment,false);setAmbience(segment);
  resetLyrics();
  if(runMode==="song"){obstacleGroup.clear();obstacles.length=0;startSongAudio(activeChart);updateVocalLabel();updateSongProgress();}
  else {resetObstacles(segment);startEndlessAudio(track);setVocalVisible(false);songProgressEl.hidden=true;}
  startPanel.hidden=true;calibPanel.hidden=true;resultPanel.hidden=true;
  setSelectorVisible(false);
  setTip(runMode==="song"?"tip.songStart":(micLive?"tip.voiceOn":"tip.spaceVoice"),runMode==="song"?1600:720);
  scoreEl.textContent=String(Math.floor(distance)).padStart(4,"0");
  renderTrackSelector();
  refreshLocalizedState();
}
// 音频是唯一主时钟：只要伴奏在播就完全跟随它，缓冲期原地等待，
// 只有自动播放被拦截这类音频彻底不可用的情况才退回内部计时器。
function songClock(dt){
  if(songAudio){
    if(!songAudio.paused&&songAudio.readyState>=2)return songAudio.currentTime;
    if(songAudio.readyState<2)return songTime;
    if(songAudio.ended)return activeChart?.duration || songAudio.duration || songTime;
    return songTime;
  }
  return songTime+dt;
}
// 歌曲模式：按谱面时间轴生成障碍，歌曲播完即结算
function updateSong(dt){
  if(!activeChart)return;
  songTime=songClock(dt);
  const notes=activeChart.notes;
  while(songNoteCursor<notes.length&&notes[songNoteCursor].time-SONG_LEAD<=songTime){
    const note=notes[songNoteCursor++];
    const late=Math.max(0,songTime-(note.time-SONG_LEAD));
    makeObstacle(note.type,SONG_SPAWN_Z+late*speed,note);
  }
  updateLyrics(songTime);
  updateSongProgress(songTime,activeChart.duration);
  updatePitchGuide(songTime);
  if(vocalOn)applyVocalState();
  if(!songFinished&&songNoteCursor>=notes.length&&songTime>=activeChart.duration){songFinished=true;finishSong();}
}
function finishSong(){
  if(!running)return;
  const unlocked=commitRunProgress(true);
  running=false;gameOver=true;updateSongProgress(activeChart?.duration,activeChart?.duration);finishSongRecording();stopSongAudio();resetLyrics();resetPitchGuide();
  magnetTime=0;shieldActive=false;updateItemHud();
  document.body.dataset.state="result";
  songProgressEl.hidden=true;
  resultScore.textContent=`${String(Math.floor(distance)).padStart(4,"0")}M`;
  resultPanel.hidden=false;setSelectorVisible(true);setTip(unlocked?"tip.unlocked":"tip.songClear",2600,unlocked?{count:unlocked}:{});
  startDefaultAudio();
}
// 调试钩子（?debug=1）：谱面任务可用它检查 note 生成时机与障碍数量
if(new URLSearchParams(location.search).has("debug")){
  window.__gogogo={
    obstacles,
    player,
    camera,
    renderer,
    skyTexture,
    skyWorld,
    skyClouds,
    mountains,
    butterflies,
    pickups,
    get songTime(){return songTime;},
    get chart(){return activeChart;},
    get notesSpawned(){return songNoteCursor;},
    get pitch(){return lastPitch;},
    get pitchRange(){return {low:calibratedLowPitch,high:calibratedHighPitch};},
    get movement(){return {band:voicePitchBand,height:y,velocity,crouch};},
    get inventory(){return {coins:coinCount,magnetTime,shield:shieldActive,lives,maxLives:MAX_LIVES};},
    get progress(){return {...playerProgress};},
    get defaultAudio(){return defaultAudio?{paused:defaultAudio.paused,currentTime:defaultAudio.currentTime,src:defaultAudio.currentSrc||defaultAudio.src,loop:defaultAudio.loop,volume:defaultAudio.volume}:null;},
    setVoiceBand(band,level=1){voicePitchBand=["high","mid","low"].includes(band)?band:"mid";voiceLevel=Math.max(0,Math.min(1,level));},
    setFlightControl(band){keyboardRise=band==="high";keyboardDuck=band==="low";},
    takeHit(){if(running)takeDamage({passed:false,group:{userData:{}}});},
    collectHeart(){const heart=pickups.find(item=>item.kind==="heart");if(running&&heart){heart.collected=false;collectPickup(heart);}},
    setProgress(values={}){playerProgress={version:1,meters:Math.max(0,Number(values.meters)||0),clears:Math.max(0,Number(values.clears)||0),coins:Math.max(0,Number(values.coins)||0)};saveProgress();renderSkinPicker();if(!avatarStudio.hidden)renderAvatarStudio();},
    get recording(){return {state:recordingState,hasTake:Boolean(recordingUrl),mimeType:songRecorder?.mimeType || ""};},
  };
}
refreshLocalizedState();
if (tracks[trackIndex].mode === "song") {
  loadChart(tracks[trackIndex]).then(renderTrackSelector).catch(() => {});
}
startDefaultAudio();
skipCalibBtn.addEventListener("click",()=>{calibStep=3;isCalibrating=false;reset();});
startButton.addEventListener("click",reset); restartButton.addEventListener("click",reset);
addEventListener("keydown",event=>{
  if(document.body.dataset.state==="customizing"){
    if(event.key==="Escape")closeAvatarStudio(false);
    return;
  }
  if(event.key==="ArrowUp"){event.preventDefault();keyboardRise=true;if(!event.repeat)jump();}
  if(event.key==="ArrowDown"){event.preventDefault();keyboardDuck=true;if(!event.repeat)duck();}
  if(!running&&!trackSelector.hidden){
    if(event.key==="ArrowLeft")selectTrack(trackIndex-1);
    if(event.key==="ArrowRight")selectTrack(trackIndex+1);
  }
  if(event.code==="Space"){event.preventDefault();if(!keyboardVoice)lastBurstAt=performance.now();keyboardVoice=true;}
  if(event.key==="Enter"&&!running&&!event.target.closest?.("button"))reset();
  if(event.key.toLowerCase()==="r"&&gameOver)reset();
  if(event.key.toLowerCase()==="v"&&!vocalToggle?.hidden)toggleVocal();
  if(runMode==="song"&&(event.key==="["||event.key==="]"))nudgeLyricOffset(event.key==="["?-100:100);
});
addEventListener("pointerdown",()=>startDefaultAudio(),{passive:true});
addEventListener("keydown",()=>startDefaultAudio());
addEventListener("keyup",event=>{if(event.code==="Space")keyboardVoice=false;if(event.key==="ArrowUp")keyboardRise=false;if(event.key==="ArrowDown")keyboardDuck=false;});
addEventListener("blur",()=>{keyboardVoice=false;keyboardRise=false;keyboardDuck=false;});

function detectPitch(data,sampleRate){
  let rms=0;
  for(const value of data)rms+=value*value;
  rms=Math.sqrt(rms/data.length);
  if(rms<.006)return 0;
  const minLag=Math.max(2,Math.floor(sampleRate/1000));
  const maxLag=Math.min(data.length-64,Math.ceil(sampleRate/75));
  let bestCorrelation=.52,bestLag=0;
  const correlations=new Float32Array(maxLag+1);
  for(let lag=minLag;lag<=maxLag;lag++){
    let correlation=0,energyA=0,energyB=0;
    for(let index=0;index<data.length-lag;index++){
      const a=data[index],b=data[index+lag];
      correlation+=a*b;energyA+=a*a;energyB+=b*b;
    }
    correlation/=Math.sqrt(energyA*energyB)||1;
    correlations[lag]=correlation;
    if(correlation>bestCorrelation){bestCorrelation=correlation;bestLag=lag;}
  }
  const strongPeak=Math.max(.62,bestCorrelation*.9);
  for(let lag=minLag+1;lag<maxLag;lag++){
    if(correlations[lag]>=strongPeak&&correlations[lag]>=correlations[lag-1]&&correlations[lag]>=correlations[lag+1]){
      bestLag=lag;
      break;
    }
  }
  return bestLag?sampleRate/bestLag:0;
}
async function enableMic(){
  ensureGameAudio();
  if(micLive)return true;
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:true,noiseSuppression:true,echoCancellation:true}});
    if(!audioContext||audioContext.state==="closed")audioContext=new AudioContext();
    if(audioContext.state==="suspended")await audioContext.resume();
    if(!analyser){analyser=audioContext.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=.15;}
    micAnalysisSource=audioContext.createMediaStreamSource(stream);micAnalysisSource.connect(analyser);
    micLive=true;soundToggle.classList.add("live");soundToggle.setAttribute("aria-pressed","true");updateMicLabel();setTip("tip.voiceOn");
    return true;
  }catch(error){
    micWanted=false;
    console.warn("[microphone] unavailable",error);
    updateMicLabel();setTip("tip.micDenied",1300);
    return false;
  }
}
function disableMic(){
  stream?.getTracks().forEach(track=>track.stop());
  micAnalysisSource?.disconnect();
  recordingMicSource?.disconnect();
  recordingMicGain?.disconnect();
  micAnalysisSource=null;recordingMicSource=null;recordingMicGain=null;recordingMicStream=null;stream=null;
  calibPanel.classList.remove("hearing");
  micLive=false;soundToggle.classList.remove("live");soundToggle.setAttribute("aria-pressed","false");soundToggle.style.setProperty("--level",0);updateMicLabel();setTip("tip.voiceOff");
}
async function toggleMic(){
  if(micLive){
    micWanted=false;
    disableMic();
    return;
  }
  micWanted=true;
  await enableMic();
}
soundToggle.addEventListener("click",toggleMic);
vocalToggle?.addEventListener("click",toggleVocal);
replayButton?.addEventListener("click",toggleReplay);
addEventListener("pagehide",()=>{
  clearRecordedTake();
  defaultAudio?.pause();
  micAnalysisSource?.disconnect();
  recordingMicSource?.disconnect();
  recordingMusicSource?.disconnect();
  audioContext?.close().catch(()=>{});
});
function readVoice(now){
  if(!analyser||!micLive)return;
  const values=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(values);
  let level=0;for(const value of values)level+=value*value;level=Math.min(1,Math.sqrt(level/values.length)*7);
  calibPanel.classList.toggle("hearing",isCalibrating&&level>.025);
  if(now<sfxMaskUntil){voiceLevel=0;soundToggle.style.setProperty("--level",0);return;}
  if(level>.55&&voiceLevel<=.55)lastBurstAt=now;
  voiceLevel=level;
  soundToggle.style.setProperty("--level",level);
  if(now-lastPitchAnalysisAt<40)return;
  lastPitchAnalysisAt=now;
  const pitch=detectPitch(values,audioContext.sampleRate);
  if(!pitch){voicePitchBand="mid";return;}
  const pitchMidi=hzToMidi(pitch);
  livePitchMidi=pitchMidi;livePitchAt=now;
  if(isCalibrating){
    if(calibStep===1){
      if(addCalibrationSample(pitchMidi)){
        calibratedHighPitch=median(calibrationSamples);
        document.querySelector("#calib-bar-high").classList.add("active");
        resetCalibrationSamples(2);
        calibStep=2;calibTitle.textContent=t("calib.lowTitle");calibDesc.textContent=t("calib.lowPrompt");
      }
    }else if(calibStep===2){
      if(pitchMidi<calibratedHighPitch-1.5){
        if(!addCalibrationSample(pitchMidi))return;
        calibratedLowPitch=median(calibrationSamples);
        savePitchCalibration();
        document.querySelector("#calib-bar-low").classList.add("active");calibStep=3;finishCalibration();
      }else resetCalibrationSamples(2);
    }
  } else if(calibratedHighPitch>calibratedLowPitch+2){
    const range=calibratedHighPitch-calibratedLowPitch;
    const highBoundary=calibratedLowPitch+range*.62;
    const lowBoundary=calibratedLowPitch+range*.38;
    const nextBand=pitchMidi>=highBoundary?"high":pitchMidi<=lowBoundary?"low":"mid";
    if(nextBand!==voicePitchBand&&now-lastPitchAt>260){
      if(nextBand==="high")setTip("tip.rise");
      if(nextBand==="low")setTip("tip.fall");
      lastPitchAt=now;
    }
    voicePitchBand=nextBand;
  } else if(lastPitch&&now-lastPitchAt>260){
    const delta=pitchMidi-lastPitch;
    if(delta>1.8){voicePitchBand="high";setTip("tip.rise");lastPitchAt=now;}
    else if(delta<-1.8){voicePitchBand="low";setTip("tip.fall");lastPitchAt=now;}
  }
  lastPitch=lastPitch?lastPitch*.7+pitchMidi*.3:pitchMidi;
}
function crash(withImpact=true){
  if(gameOver)return;
  if(withImpact)playImpact();
  const unlocked=commitRunProgress(false);
  finishSongRecording();stopSongAudio();resetLyrics();resetPitchGuide();songProgressEl.hidden=true;
  running=false;gameOver=true;magnetTime=0;shieldActive=false;updateItemHud();document.body.dataset.state="result";
  resultScore.textContent=`${String(Math.floor(distance)).padStart(4,"0")}M`;resultPanel.hidden=false;setSelectorVisible(true);
  setTip(unlocked?"tip.unlocked":"",unlocked?2600:0,unlocked?{count:unlocked}:{});startDefaultAudio();
}
function updateObstacles(dt) {
  for (const obstacle of obstacles) {
    obstacle.group.position.z += speed * dt;
    const relative = obstacle.group.position.z - player.position.z;
    const animal = obstacle.group.userData.animal;
    if (animal) {
      const breath = Math.sin(performance.now() * .0028 + obstacle.group.position.z) * .025;
      obstacle.group.scale.y = 1 + breath;
      animal.tail.rotation.y = Math.sin(performance.now() * .005 + obstacle.group.position.z) * .42;
    }
    const voiceActive = voiceLevel > .15 || keyboardVoice;
    if (!seenObstacleTips.has(obstacle.type) && relative > (obstacle.type === "cow" ? -15 : -18)) {
      seenObstacleTips.add(obstacle.type);
      showHint(obstacleTips[obstacle.type]);
    }
    if (!obstacle.announced && relative > (obstacle.type === "cow" ? -9 : -10)) {
      obstacle.announced=true;
      if(obstacle.type==="deer")playAnimalCue("deer");
      if(obstacle.type==="cow")playAnimalCue("cow");
      if(obstacle.type==="owl")playAnimalCue("owl");
    }
    if (!obstacle.passed && obstacle.type === "deer" && relative > -8 && performance.now()-lastBurstAt < 900) { obstacle.passed=true; obstacle.leaving=1; playAnimalSuccess("deer");setTip("tip.deerClear"); }
    if (!obstacle.passed && obstacle.type === "cow" && relative > -8 && performance.now()-lastBurstAt < 900) { obstacle.passed=true;obstacle.leaving=1;playAnimalSuccess("cow");setTip("tip.cowClear"); }
    if (!obstacle.passed && obstacle.type === "owl" && relative > -9 && relative < 1.1) {
      obstacle.progress=Math.max(0,Math.min(1,obstacle.progress+(voiceActive?-dt*1.8:dt)));
      const alarm=Math.max(0,1-obstacle.progress)*(voiceActive?1:.25);
      obstacle.group.userData.owl.eyes.forEach(eye=>eye.scale.setScalar(1+alarm*.8));
      obstacle.group.userData.owl.leftWing.rotation.z=-.2-alarm*.7;
      obstacle.group.userData.owl.rightWing.rotation.z=.2+alarm*.7;
    }
    if (obstacle.leaving) {
      obstacle.leaving+=dt;
      const side=obstacle.leaveDirection;
      if(obstacle.type==="deer"){obstacle.group.position.x+=side*dt*6.5;obstacle.group.position.y=Math.abs(Math.sin(obstacle.leaving*8))*.42;obstacle.group.rotation.z+=side*dt*.45;}
      if(obstacle.type==="cow"){obstacle.group.position.x+=side*dt*2.2;obstacle.group.rotation.y+=side*dt*.38;}
      if(obstacle.type==="owl"){obstacle.group.position.x+=side*dt*3.4;obstacle.group.position.y+=dt*2.3;obstacle.group.userData.owl.leftWing.rotation.z=-.45-Math.sin(obstacle.leaving*13)*.5;obstacle.group.userData.owl.rightWing.rotation.z=.45+Math.sin(obstacle.leaving*13)*.5;}
    }
    if (!obstacle.passed && relative > -.88 && relative < .58) {
      const airborneClear=y>1.72&&obstacle.type!=="owl";
      const cleared = airborneClear || (obstacle.type === "jump" ? y > .25 : obstacle.type === "duck" || obstacle.type === "branch" ? crouch > .25 : obstacle.type === "owl" ? obstacle.progress >= .72 : false);
      if (cleared) { obstacle.passed = true;if(obstacle.type==="owl"){obstacle.leaving=1;playAnimalSuccess("owl");}setTip("tip.clear"); }
      else if(!absorbCrash(obstacle))takeDamage(obstacle);
    }
    if (obstacle.group.position.z > 5) {
      if (obstacle.note) { obstacleGroup.remove(obstacle.group); obstacle.dead = true; continue; } // 歌曲模式：谱面障碍一次性，跑过即销毁
      obstacle.group.position.z = -52;
      obstacle.group.position.set(0,0,-52);obstacle.group.rotation.set(0,0,0);obstacle.group.scale.set(1,1,1);obstacle.passed=false;obstacle.progress=0;obstacle.leaving=0;obstacle.leaveDirection=Math.random()>.5?1:-1;obstacle.announced=false;
      if(obstacle.type==="owl"){obstacle.group.userData.owl.leftWing.rotation.z=-.2;obstacle.group.userData.owl.rightWing.rotation.z=.2;obstacle.group.userData.owl.eyes.forEach(eye=>eye.scale.setScalar(1));}
    }
  }
  if (obstacles.some(obstacle => obstacle.dead)) {
    for (let i = obstacles.length - 1; i >= 0; i--) if (obstacles[i].dead) obstacles.splice(i, 1);
  }
}
function updateEnvironment(now,dt) {
  const biome=biomes[biomeIndex];
  const cloudShade=.96+Math.sin(now*.00019)*.025+Math.sin(now*.00043+1.7)*.015;
  scene.fog.color.lerp(biome.fogColor,Math.min(1,dt*1.8));
  scene.fog.near+=(biome.near-scene.fog.near)*dt*1.8;
  scene.fog.far+=(biome.far-scene.fog.far)*dt*1.8;
  terrainMaterial.color.lerp(biome.terrainColor,Math.min(1,dt*1.4));
  roadMaterial.color.lerp(biome.roadColor,Math.min(1,dt*1.4));
  shoulderMaterial.color.lerp(biome.shoulderColor,Math.min(1,dt*1.4));
  skyLight.intensity+=(biome.hemi*cloudShade-skyLight.intensity)*dt*1.5;
  sun.intensity+=(biome.sun*cloudShade-sun.intensity)*dt*1.5;
  coolFill.intensity+=(biome.fill-coolFill.intensity)*dt*1.5;
  sun.position.x=-4.5+Math.sin(now*.00007)*1.15;
  sun.position.z=6+Math.cos(now*.00006)*.8;
  rimLight.intensity=.98+Math.sin(now*.00013+2.4)*.07;
  sunPools.forEach((pool,index)=>{
    pool.material.opacity=.055+(Math.sin(now*.0007+pool.userData.phase)+1)*.025;
    pool.position.x=pool.userData.baseX+Math.sin(now*.00032+index)*.7;
    if(running){
      pool.position.z+=speed*dt*.28;
      if(pool.position.z>8)pool.position.z-=62;
    }
  });
  road.scale.x+=(biome.roadScale-road.scale.x)*dt*2;
  roadShoulders.scale.x=road.scale.x;
  const terrainScale=biomeIndex===2?.92:1;
  terrain.scale.x+=(terrainScale-terrain.scale.x)*dt*1.2;
  const terrainY=biomeIndex===1?-.3:0;
  terrain.position.y+=(terrainY-terrain.position.y)*dt*2;

  if(running) {
    for(const item of scenery) {
      item.position.z+=speed*dt*item.userData.scenery.speed;
      if(item.position.z>8) {
        item.position.z-=70;
        if(item.userData.ambientAnimal) {
          const side=Math.random()>.5?1:-1;
          item.position.x=side*(3.55+Math.random()*.55);
          item.rotation.y=side<0?-Math.PI/2:Math.PI/2;
        }
      }
    }
    valleySet.position.z=(valleySet.position.z+speed*dt*.72)%2.5;
  }

  const response=Math.min(1,voiceLevel+(keyboardVoice?1:0));
  if(gameAudio&&running&&biomeIndex===2&&now-lastCrackleAt>720+Math.sin(now*.0017)*220){
    lastCrackleAt=now;
    noiseBurst(.065,{gain:.035,frequency:1850});
    if(Math.random()>.45)tone(780,.055,{type:"square",gain:.018,end:520,delay:.02});
  }
  sceneLamps.forEach((lamp,index)=>{
    const flicker=.92+Math.sin(now*.0023+lamp.phase)*.06+Math.sin(now*.011+index)*.025;
    lamp.light.intensity=lamp.base*(flicker+response*.08);
    lamp.halo.material.opacity=.05+flicker*.03;
  });
  voiceResponders.forEach(({mesh,base,gain})=>{
    if(mesh.isLight)mesh.intensity=base+response*gain;
    else if(mesh.material)mesh.material.emissiveIntensity=base+response*gain;
  });
  reflectors.forEach(({lens,phase})=>{
    const pulse=.82+response*.55+Math.sin(now*.004+phase)*.08;
    lens.scale.setScalar(pulse);
  });
  ambientAnimals.forEach(animal=>{
    const data=animal.userData.ambientAnimal;
    data.head.rotation.y=Math.sin(now*.0014+animal.position.z)*.12+response*.42;
    data.head.rotation.z=Math.sin(now*.0021+animal.position.x)*.035;
  });
  campSet.children.forEach((fire,index)=>{
    if(!fire.userData.flame)return;
    const flicker=.82+Math.sin(now*.014+index)*.18+Math.sin(now*.027)*.08;
    fire.userData.flame.scale.set(.85+response*.3,flicker+response*.22,.85+response*.3);
  });
  seaGlints.forEach((glint,index)=>{
    glint.position.x=glint.userData.baseX+Math.sin(now*.00055+glint.userData.phase)*.38;
    glint.material.opacity=.2+(Math.sin(now*.0012+glint.userData.phase)+1)*.1;
    glint.scale.x=.82+(Math.sin(now*.0008+index)*.18);
  });
  sailboats.forEach((boat,index)=>{
    const data=boat.userData.sailboat;
    const swell=Math.sin(now*.00115+data.phase);
    boat.position.y=data.baseY+swell*.045;
    boat.rotation.z=swell*.025;
    data.sail.rotation.y=Math.sin(now*.0009+data.phase)*.08;
    data.flag.rotation.z=data.direction*(.08+Math.sin(now*.003+index)*.05);
  });
  windmills.forEach((mill,index)=>{mill.userData.rotor.rotation.z=now*.00045+mill.userData.phase+index;});
  landmarkAnimations.forEach(item=>{
    if(item.type==="wheel")item.node.rotation.z=now*.00055+item.phase;
    if(item.type==="beacon")item.node.rotation.y=now*.00038+item.phase;
    if(item.type==="vane")item.node.rotation.y=now*.0002+Math.sin(now*.0007+item.phase)*.45;
    if(item.type==="scope")item.node.rotation.y=Math.sin(now*.00022+item.phase)*.45;
  });
  campers.forEach((person,index)=>{person.userData.arm.rotation.z=Math.sin(now*.0025+index)*.35-response*.3;});
  summitSet.children.forEach(child=>{
    if(child.isMesh&&child.userData.phase!==undefined)child.scale.setScalar(.7+Math.sin(now*.002+child.userData.phase)*.3);
  });

  const summitProgress=biomeIndex===3?Math.max(0,Math.min(1,(distance-270)/105)):0;
  const meteorStrength=Math.max(0,Math.min(1,(summitProgress-.14)*4));
  meteors.forEach((meteor,index)=>{
    const flight=(now*.00042+meteor.userData.delay)%1;
    meteor.visible=biomeIndex===3&&meteorStrength>.05&&flight<.34;
    meteor.position.x=11-flight*42+(index%3)*2.4;
    meteor.position.y=9-flight*16+(index%2);
    meteor.rotation.z=-.58;
  });
  const dawn=Math.max(0,Math.min(1,(summitProgress-.62)*2.65));
  dawnGlow.material.opacity=dawn*.72;
  dawnCore.material.opacity=dawn*.9;
  if(dawn>0){
    scene.fog.color.lerp(dawnFogColor,dawn*dt*1.8);
    coolFill.intensity+=dawn*1.8;
  }
  if(dawn>.18&&!climaxAnnounced){climaxAnnounced=true;setTip("tip.dawn",1800);}

  leaves.forEach((leaf,index)=>{
    const phase=leaf.userData.phase;
    const summitWind=biomeIndex===3?1.8:0;
    leaf.position.x+=Math.sin(now*.0017+phase)*dt*(.25+response*.8+summitWind);
    leaf.position.y+=Math.sin(now*.0024+phase)*dt*.18;
    leaf.position.z+=dt*(running?speed*.75:0)+response*dt*1.8;
    leaf.rotation.x+=dt*(.8+index%3);leaf.rotation.y+=dt*(1.2+response*2);
    if(leaf.position.z>7){leaf.position.z=-58-Math.random()*8;leaf.position.y=.5+Math.random()*3;leaf.position.x=(Math.random()-.5)*11;}
  });
}
function updateSkyWorld(now,dt){
  const motion=reduceSkyMotion?0:1;
  skyClouds.forEach((cloud,index)=>{
    cloud.position.x+=cloud.userData.speed*dt*motion;
    if(cloud.position.x>23)cloud.position.x=-23;
    cloud.position.y=cloud.userData.baseY+Math.sin(now*.00035+cloud.userData.phase)*.16;
    cloud.rotation.y=Math.sin(now*.00012+index)*.045;
  });
  skyBirds.forEach((bird,index)=>{
    bird.position.x+=bird.userData.speed*dt*motion;
    if(bird.position.x>20)bird.position.x=-20;
    bird.position.y=bird.userData.baseY+Math.sin(now*.0009+bird.userData.phase)*.22;
    const flap=.2+Math.sin(now*.0045+bird.userData.phase)*.36;
    bird.userData.leftWing.rotation.z=flap;
    bird.userData.rightWing.rotation.z=-flap;
    bird.rotation.y=Math.sin(now*.00035+index)*.12;
  });
  mountains.forEach((mountain,index)=>{
    mountain.position.x=mountain.userData.baseX-camera.position.x*(.025+index*.006);
  });
  horizonBands.forEach(band=>{
    band.position.x=band.userData.baseX-camera.position.x*band.userData.parallax;
  });
}
function updateButterflies(now,dt){
  const response=Math.min(1,voiceLevel+(keyboardVoice?1:0));
  butterflies.forEach((butterfly,index)=>{
    const data=butterfly.userData;
    const flutter=now*(.011+response*.006)+data.phase;
    butterfly.position.x=data.baseX+Math.sin(now*.00075+data.phase)*(.34+response*.16);
    butterfly.position.y=data.baseY+Math.sin(now*.00115+data.phase)*.24+Math.sin(now*.0027+index)*.08+response*.12;
    if(running){
      butterfly.position.z+=speed*dt*data.speed;
      if(butterfly.position.z>6)butterfly.position.z-=60;
    }
    const wingAngle=.08+Math.abs(Math.sin(flutter))*.72;
    data.leftWing.rotation.y=wingAngle;
    data.rightWing.rotation.y=-wingAngle;
    butterfly.rotation.y=Math.sin(now*.0008+data.phase)*.38;
    butterfly.rotation.z=Math.sin(now*.0014+data.phase)*.12;
  });
}
const cameraGoal=new THREE.Vector3(3.8,3.25,8.2);
const cameraLook=new THREE.Vector3(0,.85,-7);
const desiredCamera=new THREE.Vector3();
const desiredLook=new THREE.Vector3();
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();paintSkyTexture();skyTexture.needsUpdate=true;outlineEffect.setSize(innerWidth,innerHeight);}addEventListener("resize",resize);
function updateSkinFx(now){
  if(!skinFx)return;
  const pulse=.9+Math.sin(now*.004)*.08+voiceLevel*.28;
  shieldAura.rotation.y=now*.0006;
  shieldAura.rotation.z=Math.sin(now*.0012)*.08;
  shieldAura.material.opacity=.12+Math.sin(now*.004)*.035;
  if(skinFx.scarf)skinFx.scarf.rotation.z=-.22-voiceLevel*.3+Math.sin(now*.003)*.035;
  skinFx.wings?.forEach(wing=>{
    const side=wing.userData.side;
    wing.rotation.y=side*(.08+voiceLevel*.2+Math.sin(now*.0035)*.035);
    wing.rotation.z=side*Math.sin(now*.0022)*.025;
  });
  skinFx.glows?.forEach((tip,index)=>tip.scale.setScalar(pulse+Math.sin(now*.005+index)*.04));
  if(skinFx.core)skinFx.core.scale.set(1+voiceLevel*.35,1+voiceLevel*.18,1);
  if(skinFx.halo){
    const size=.72+voiceLevel*.42+Math.sin(now*.004)*.04;
    skinFx.halo.scale.set(size,size,1);skinFx.halo.material.opacity=.16+voiceLevel*.42;
  }
  if(skinFx.star){
    skinFx.star.rotation.z=Math.sin(now*.0022)*.08;
    skinFx.star.scale.setScalar(.95+voiceLevel*.32);
  }
  if(skinFx.guitar)skinFx.guitar.rotation.z=-.48+Math.sin(now*.004)*.025;
  if(skinFx.cape?.[1])skinFx.cape[1].rotation.x=Math.sin(now*.003)*.08;
}
function frame(now){
  const dt=Math.min(.05,Math.max(0,(now-(frame.last||now))/1000));frame.last=now;readVoice(now);
  if(!micLive) { voiceLevel=keyboardVoice?1:0; soundToggle.style.setProperty("--level",voiceLevel); }
  player.visible=!running||now>=invulnerableUntil||Math.floor(now/90)%2===0;
  const customizing=document.body.dataset.state==="customizing";
  if(running){distance+=speed*dt;if(runMode==="song")updateSong(dt);setBiome(getRunBiome(tracks[trackIndex],distance));scoreEl.textContent=String(Math.floor(distance)).padStart(4,"0");updateVerticalControl(dt);
    const stride = now * .001 * 11;
    const bob = Math.abs(Math.sin(stride)) * (y>.15?.025:.075);
    const runScale=.78;
    player.position.set(Math.sin(stride) * .025, y + bob, 1.5 + crouch * .12);
    player.scale.set(runScale,runScale*(1-crouch*.34),runScale);
    player.rotation.set(crouch*.14-Math.min(1,y/1.5)*.08,Math.PI,Math.sin(stride)*.042);
    voxel.group.rotation.x = running ? -.075 - Math.abs(Math.sin(stride)) * .055 : 0;
    voxel.group.rotation.z = running ? Math.sin(stride) * .045 : 0;
    roadMarks.position.z = (roadMarks.position.z + speed * dt * .72) % 1.65;
    updatePickups(now,dt);
    updateObstacles(dt);
    mist.children.forEach((sprite,index)=>{
      const fogBoost=biomeIndex===1?1.8:1;
      sprite.material.opacity=sprite.userData.baseOpacity*fogBoost*(.82+Math.sin(now*.0007+sprite.userData.phase)*.18);
      sprite.position.x+=sprite.userData.speed*dt*(index%2?1:-1);
      sprite.position.z+=speed*dt*.24;
      if(Math.abs(sprite.position.x)>7)sprite.position.x*=-.9;
      if(sprite.position.z>7)sprite.position.z=-58;
    });
  }else if(customizing){
    const compact=camera.aspect<.82;
    player.position.set(compact?.2:-1.15,compact?.62:.18,compact?.55:1.1);
    player.scale.setScalar(compact?.56:.9);
    player.rotation.set(0,previewRotation,0);
  }else{
    const idleBob=Math.sin(now*.0018)*.025;
    const idleCompact=camera.aspect<.82;
    player.position.set(idleCompact?2:.75,idleBob,idleCompact?.9:1.5);
    player.scale.setScalar(idleCompact?.58:.68);
    player.rotation.set(0,.4+Math.sin(now*.0007)*.035,0);
  }
  updateEnvironment(now,dt);
  updateSkyWorld(now,dt);
  updateButterflies(now,dt);
  for (const fly of fireflies) {
    const t = now * .001 * fly.speed + fly.phase;
    const pulse = .16 + Math.pow(Math.max(0,Math.sin(t * 2.3)),5) * .84;
    const x = fly.base.x + Math.sin(t * 1.7) * (fly.near ? .34 : .12);
    const yy = fly.base.y + Math.sin(t * 2.3) * (fly.near ? .24 : .08);
    const z = fly.base.z + Math.cos(t * 1.2) * (fly.near ? .26 : .09);
    fly.body.position.set(x,yy,z); fly.halo.position.set(x,yy,z);
    fly.body.scale.setScalar(.55+pulse*.72+voiceLevel*.2); fly.halo.scale.setScalar(.6+pulse*.7+voiceLevel*.32);
    fly.halo.material.opacity = pulse*.22;
    if(fly.light){fly.light.position.set(x,yy,z);fly.light.intensity=.05+pulse*.26;}
  }
  updateSkinFx(now);
  anim.update(now*.001*(running?2.3:1),dt);
  const compact=camera.aspect<.82;
  const strideSway=running?Math.sin(now*.0038)*.055:0;
  desiredCamera.set(
    running?(compact?.7:1.15):customizing?(compact?2.6:3.6):(compact?3.3:5),
    running?3.08+y*.11:customizing?3.25:3.7,
    running?(compact?8.65:8.4):customizing?(compact?8.7:9.4):10.8
  );
  desiredCamera.x+=player.position.x*.18+strideSway;
  desiredLook.set(running?0:customizing?(compact?.2:-.85):.55,running?.64+y*.13:customizing?1.04:.96,running?-2.6:customizing?.9:1.15);
  const cameraEase=1-Math.exp(-dt*(running?4.8:2.4));
  cameraGoal.lerp(desiredCamera,cameraEase);
  cameraLook.lerp(desiredLook,cameraEase);
  camera.position.copy(cameraGoal);
  camera.lookAt(cameraLook);
  const targetFov=running?(compact?47:40):customizing?(compact?43:39):(compact?41:38);
  if(Math.abs(camera.fov-targetFov)>.01){camera.fov+=(targetFov-camera.fov)*cameraEase;camera.updateProjectionMatrix();}
  outlineEffect.render(scene,camera);
  requestAnimationFrame(frame);
}requestAnimationFrame(frame);
