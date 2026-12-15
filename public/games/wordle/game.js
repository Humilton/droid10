const $ = function (id) { return document.getElementById(id); };
const boardEl = $('board'), kbEl = $('keyboard'), scoreEl = $('score'), statusEl = $('status');
const startBtn = $('startBtn'), restartBtn = $('restartBtn'), helpBtn = $('helpBtn'), helpEl = $('help'), gotBtn = $('gotBtn');
const endEl = $('endCard'), newBtn = $('newBtn'), closeBtn = $('closeBtn'), confettiEl = $('confetti');
const bestEl = $('best'), infoTxt = $('infoTxt'), fireEl = $('fire'), heartEl = $('wdHeart');
const levelScreen = $('levelScreen'), gameScreen = $('gameScreen');
const pauseBtn = $('pauseBtn'), pauseMenu = $('pauseMenu'), muteBtn = $('muteBtn');
const resumeBtn = $('resumeBtn'), pauseRestartBtn = $('pauseRestartBtn'), pauseLevelsBtn = $('pauseLevelsBtn');
const nextBtn = $('nextBtn'), replayBtn = $('replayBtn'), levelsBtn = $('levelsBtn');
const clearPanel = $('clearPanel'), clearText = $('clearText'), endlessBtn = $('endlessBtn');
const guessesLeft = $('guessesLeft'), levelName = $('levelName');
const ROWS = 6, COLS = 5;
const WORDS = ['APPLE','BRAVE','CRANE','DREAM','EAGLE','FLAME','GRAPE','HOUSE','IVORY','JUICE','KNIFE','LEMON','MANGO','NIGHT','OCEAN','PIANO','QUEEN','RIVER','STONE','TIGER','UMBRA','VIVID','WATER','YOUTH','ZEBRA','ABOUT','ABOVE','ABUSE','ACTOR','ACUTE','ADMIT','ADOPT','ADULT','AFTER','AGAIN','AGENT','AGREE','AHEAD','ALARM','ALBUM','ALERT','ALIKE','ALIVE','ALLOW','ALONE','ALONG','ALOUD','ALPHA','ALTER','AMAZE','AMONG','AMUSE','ANGER','ANGLE','ANGRY','ANKLE','APART','APRIL','ARGUE','ARISE','ARMOR','ARROW','ASIDE','ASSET','ATLAS','ATMOS','AUDIO','AUDIT','AVOID','AWAKE','AWARD','AWARE','AWFUL','AXIOM','AZURE','BACON','BADGE','BAGEL','BAKER','BASIC','BEACH','BEARD','BEAST','BEGAN','BEGIN','BEING','BELOW','BENCH','BERRY','BIBLE','BIRTH','BLACK','BLADE','BLAME','BLANK','BLAST','BLAZE','BLESS','BLIND','BLOCK','BLOOD','BLOOM','BLUSH','BOARD','BOAST','BONUS','BOOST','BOOTH','BRAND','BRASS','BREAD','BREAK','BRICK','BRIEF','BRING','BRISK','BROAD','BROKE','BROOK','BROOM','BROWN','BRUSH','BUDDY','BUILD','BUNCH','BURST','CABIN','CABLE','CANAL','CANDY','CANOE','CARGO','CARRY','CATCH','CAUSE','CHAIR','CHALK','CHAOS','CHASE','CHEAP','CHECK','CHEST','CHIEF','CHILD','CHUNK','CHURN','CIGAR','CIVIL','CLAIM','CLASH','CLASP','CLASS','CLEAN','CLEAR','CLERK','CLICK','CLIFF','CLIMB','CLOCK','CLOSE','CLOTH','CLOUD','CLOWN','CLUMP','COACH','COAST','COLOR','COMIC','COUCH','COURT','COVER','CRACK','CRAFT','CRASH','CRAWL','CRAZY','CREAM','CREEK','CRIME','CRISP','CROSS','CROWD','CRUEL','CRUSH','CURVE','CYCLE','DANCE','DELAY','DEPTH','DIARY','DITCH','DIZZY','DONOR','DOUGH','DOUBT','DRAFT','DRAIN','DRAMA','DRESS','DRIFT','DRILL','DRINK','DRIVE','DUTCH','DWARF','EAGER','EARLY','EARTH','EBONY','EIGHT','ELBOW','ELDER','ELITE','ELUDE','EMAIL','EMPTY','ENACT','ENEMY','ENJOY','ENTER','ENTRY','EQUAL','EQUIP','ERASE','ERODE','ERROR','ERUPT','ESSAY','ETHIC','ETHOS','ETUDE','EVENT','EVERY','EVOKE','EXACT','EXILE','EXIST','EXTRA','FABLE','FAINT','FAITH','FALSE','FANCY','FAULT','FAVOR','FEAST','FENCE','FETCH','FEVER','FIBER','FIELD','FINAL','FIRST','FLASH','FLOAT','FLOCK','FLOOD','FLOOR','FLORA','FLUID','FLUSH','FOCUS','FORCE','FORUM','FOUND','FRAME','FRESH','FRONT','FROST','FROWN','FRUIT','FUNNY','GAUGE','GENRE','GHOST','GIANT','GLARE','GLASS','GLIDE','GLOBE','GLOOM','GLORY','GLOVE','GOOSE','GRACE','GRAIN','GRAND','GRANT','GRASS','GRASP','GRAVE','GRAZE','GREAT','GREEN','GREET','GRIEF','GRILL','GROUP','GRUNT','GUARD','GUESS','GUIDE','GUILT','HABIT','HAPPY','HARSH','HEARD','HEART','HEAVY','HEDGE','HELLO','HOBBY','HONEY','HONOR','HORSE','HOTEL','HOVER','HUMAN','HUMOR','HURRY','IMAGE','INDEX','INNER','INPUT','ISSUE','JEANS','JELLY','JEWEL','JOINT','JUDGE','KNOCK','LABEL','LABOR','LARGE','LASER','LATER','LATIN','LAUGH','LAYER','LEARN','LEAVE','LEGAL','LEVEL','LEVER','LIGHT','LILAC','LIMIT','LOCAL','LOGIC','LOYAL','LUCKY','LUNAR','LUNCH','LUNGS','MAGIC','MAJOR','MAPLE','MARCH','MATCH','MEDAL','MEDIA','MERCY','MERGE','MERIT','MERRY','METAL','MIGHT','MIMIC','MINOR','MIXED','MODEL','MONTH','MOOSE','MORAL','MOTOR','MOUSE','MOVIE','MUSIC','NASTY','NERVE','NEVER','NOBLE','NOISE','NORTH','NOVEL','NURSE','OCCUR','OFFER','OFTEN','OLIVE','ONION','OPERA','ORBIT','ORDER','ORGAN','OTHER','OTTER','OWNER','OXIDE','OZONE','PANDA','PANEL','PANIC','PAPER','PARTY','PATCH','PAUSE','PEACE','PEACH','PHONE','PHOTO','PIECE','PILOT','PITCH','PIZZA','PLACE','PLANE','PLANT','PLATE','PLUCK','POINT','POLAR','POWER','PRESS','PRICE','PRIDE','PRINT','PRIZE','PROOF','PROUD','PULSE','PUNCH','PUPIL','PUPPY','PURSE','QUICK','QUOTE','RADAR','RADIO','RAISE','RANCH','RANGE','RAPID','RAVEN','RAZOR','READY','REBEL','RELAX','RENEW','REPLY','RIDGE','RIFLE','RIGHT','RIGID','RIVAL','ROAST','ROBOT','ROUGH','ROUND','ROUTE','ROYAL','RURAL','SALAD','SALON','SAUCE','SCALE','SCARE','SCENE','SCOUT','SCRAP','SCRUB','SENSE','SETUP','SEVEN','SHAFT','SHARE','SHELL','SHIFT','SHINE','SHOCK','SHOOT','SHORT','SHOVE','SHRUG','SIEGE','SIGHT','SILLY','SINCE','SIREN','SKATE','SKILL','SKIRT','SKULL','SLEEP','SLICE','SLIDE','SLING','SLUSH','SMALL','SMART','SMASH','SMEAR','SMELL','SMELT','SMILE','SMOKE','SNACK','SNAKE','SNIFF','SOLAR','SOLID','SOLVE','SORRY','SOUND','SOUTH','SPACE','SPARE','SPAWN','SPEAK','SPEED','SPELL','SPEND','SPICE','SPIKE','SPLIT','SPOIL','SPOON','SPORT','SPRAY','STAFF','STAGE','STAMP','STAND','START','STATE','STEAK','STEAL','STEAM','STEEL','STEEP','STEER','STICK','STILL','STING','STOCK','STOOL','STORY','STOVE','STUDY','STUFF','STYLE','SUGAR','SUNNY','SUPER','SURGE','SWAMP','SWARM','SWEAR','SWEAT','SWEEP','SWEET','SWING','SWORD','SYRUP','TABLE','TASTE','TEACH','TEDDY','TEETH','TEMPO','THANK','THEME','THERE','THING','THINK','THIRD','THOSE','THREE','THROW','THUMB','THYME','TITLE','TOAST','TODAY','TOKEN','TOOTH','TOPIC','TORCH','TOTAL','TOWER','TRACK','TRADE','TRAIN','TRASH','TREAT','TREND','TRIAL','TRIBE','TRICK','TRUCK','TRULY','TRUST','TRUTH','TWICE','TWIST','ULTRA','UNCLE','UNDER','UNION','UNITY','UNTIL','UPPER','UPSET','URBAN','USAGE','USUAL','VAGUE','VALID','VALVE','VAPOR','VAULT','VENUE','VIDEO','VIRUS','VISIT','VITAL','VOCAL','VOICE','WAGON','WASTE','WATCH','WEIRD','WHALE','WHEAT','WHEEL','WHERE','WIDTH','WOMAN','WORLD','WORRY','WORTH','WRECK','WRIST','WRITE','WRONG','YOUNG'];

const LEVEL_WORDS = ['BREAD','HOUSE','WATER','TABLE','LIGHT','GRAPE','MUSIC','PLANT','STONE','DREAM','HELLO','SLEEP','GREEN','HAPPY','GLASS','BERRY','FLOOR','CLASS','CROSS','PUPPY','OCEAN','PIANO','RIVER','TIGER','CLOUD','IVORY','JUICE','MANGO','YOUTH','FROST','QUEEN','JELLY','PIZZA','OZONE','ZEBRA','VIVID','MOOSE','AZURE','VAPOR','QUICK','KNIFE','GHOST','WRIST','THUMB','PHONE','OXIDE','QUOTE','EXACT','DIZZY','MIMIC'];
const LEVEL_NAMES = {
  en: ['First Word','Warm-Up Word','Easy Letters','Gentle Start','Opening Guess','Common Words','Daily Words','Quick Guess','Word Play','Steady Guessing','Double Letters','Echo Words','Twin Letters','Repeated Sounds','Pair Up','Tricky Twins','Double Trouble','Letter Pairs','Echo Chamber','Mirror Words','Less Common','Word Hunt','New Vocabulary','Word Garden','Fresh Words','Rare Finds','Hidden Words','Word Explorer','Beyond Common','Word Quest','Rare Letters','J and Q','Alphabet Edge','Unusual Letters','Letter Rarities','Double Vision','Vivid Words','Shadow Letters','Deep Words','Word Maze','Hard Words','Silent Letters','Word Puzzle','Tough Guessing','Mind Bender','Final Words','Grand Words','Word Master','Last Guess','Word Triumph'],
  zh: ['第一个词','热身词','简单字母','轻松开局','首次猜测','常见词','日常词','快速猜','文字游戏','稳步猜词','双字母','回声词','成对字母','重复音','配对','狡猾双生','双重麻烦','字母对','回音室','镜像词','不太常见','寻词','新词汇','词语花园','新鲜词','稀有发现','隐藏词','词语探险','超越常见','寻词之旅','稀有字母','J 与 Q','字母边缘','罕见字母','稀有字母','双重视野','生动的词','影子字母','深奥词','词语迷宫','难词','沉默字母','词语谜题','艰难猜测','烧脑词','最后的词','终极词','猜词大师','最后猜测','猜词凯旋']
};
const TIERS = {
  en: ['First Words','Everyday Words','Double Letters','Twin Trouble','Wider Words','Rare Finds','Rare Letters','Deep Words','Hard Words','Master Words'],
  zh: ['初试猜词','日常词汇','双字母','双生难题','更广词汇','稀有发现','稀有字母','深奥词汇','难词挑战','大师词汇']
};

const I18N = {
  en: {
    back: '‹ All games', title: 'Wordle',
    intro: 'Guess the hidden five-letter word in six tries. Green means right letter, right place; yellow means right letter, wrong place; grey means the letter is not in the word.',
    endless: 'Endless', endlessLock: 'Clear Level 50 to unlock', endlessToast: 'Clear Level 50 first to unlock Endless mode.',
    tierG: '{n} guesses', bestG: 'Best {n}', sumTxt: '{s}/150 stars · {c} coins',
    lvName: 'Level {l} · Guess {n}/{a}', lvEndless: 'Endless · Guess {n}/{a}', left: 'Guesses left {n}',
    best: 'Best streak', info: 'Wins {w} · Streak {s}',
    start: 'Start', restart: 'Restart', help: 'Help', pause: 'Pause', mute: 'Sound on/off', aboard: 'Wordle board', akb: 'On-screen keyboard',
    paused: 'Paused', resume: 'Resume', restartL: 'Restart', toLevels: 'Back to Levels', music: 'Music', sound: 'Sound',
    helpTitle: 'How to play',
    h1: 'You have {n} tries on this level.',
    hLv: 'Levels 1–20 give 6 tries, 21–40 give 5, 41–50 give 4. 50 levels plus Endless mode.',
    h2: 'Guess a hidden 5-letter English word.',
    hStar: 'Stars: 1–3 per level by guesses used — 3 stars within 3 guesses on 6-try levels, within 2 on 5- and 4-try levels.',
    hProg: 'Stars and fewest guesses are saved per level; your old wins and streaks were carried over.',
    h3: 'Green = right letter, right place.', h4: 'Yellow = letter is in the word, but in the wrong place.',
    h5: 'Grey = letter is not in the word.', h6: 'Tap the on-screen keys or type on your keyboard.',
    h7: 'Enter submits your guess.', h8: 'Backspace erases a letter.',
    hCoin: 'Coins: +10 for clearing a level, +5 for each star earned the first time, +10 per Endless win.',
    gotIt: 'Got it', enter: 'ENTER', erase: 'Backspace',
    pressStart: 'Press Start', playing: 'Playing — guess the 5-letter word!',
    notEnough: 'Not enough letters — type 5 letters first.', next: 'Guess {n} of {a} — keep going!',
    win: 'You got it! The word was {w} — solved in {n} {g}.',
    lose: 'Out of guesses — the word was {w}.',
    guessOne: 'guess', guessMany: 'guesses',
    winTitle: 'You got it!', loseTitle: 'Out of guesses', winTries: 'Solved in {n} of {a} guesses', loseTries: 'Used all {a} guesses',
    coinClear: 'Level clear +{n}', coinWin: 'Round won +{n}', coinStars: 'New stars +{n}', coinNone: 'Coins this round: 0',
    endStats: 'Wins {w} · Streak {s} · Best streak {b}', newBest: 'New best streak!', newRound: 'New round', close: 'Close',
    nextLevel: 'Next level', nextRound: 'Next round', toEndless: 'Play Endless', replay: 'Replay', unlockEndless: 'Endless mode unlocked!'
  },
  zh: {
    back: '‹ 全部游戏', title: '猜词',
    intro: '在有限的次数内猜出隐藏的单词，每次猜测都会给出颜色提示。',
    endless: '无尽', endlessLock: '打通第 50 关解锁', endlessToast: '先打通第 50 关，才能解锁无尽模式。',
    tierG: '{n} 次机会', bestG: '最少 {n}', sumTxt: '{s}/150 颗星 · {c} 金币',
    lvName: '第 {l} 关 · 第 {n} 次/共 {a} 次', lvEndless: '无尽 · 第 {n} 次/共 {a} 次', left: '剩余猜测 {n}',
    best: '最好连赢', info: '胜场 {w} · 连赢 {s}',
    start: '开始', restart: '重开', help: '帮助', pause: '暂停', mute: '声音开关', aboard: '猜词棋盘', akb: '屏幕键盘',
    paused: '已暂停', resume: '继续', restartL: '重新开始', toLevels: '返回关卡', music: '音乐', sound: '音效',
    helpTitle: '玩法',
    h1: '本关共有 {n} 次机会。',
    hLv: '第 1–20 关 6 次，21–40 关 5 次，41–50 关 4 次。共 50 关 + 无尽模式。',
    h2: '猜一个隐藏的 5 字母英文单词。',
    hStar: '星星：按所用次数每关得 1–3 颗——6 次关 3 次内 3 星，5 次关与 4 次关 2 次内 3 星。',
    hProg: '每关的星星与最少猜测次数分开记录；旧版胜场、连赢已迁入新进度。',
    h3: '绿色 = 字母和位置都对。', h4: '黄色 = 字母在词里，但位置不对。',
    h5: '灰色 = 字母不在词里。', h6: '点屏幕键盘或用物理键盘输入。',
    h7: '按 Enter 提交猜测。', h8: '按退格删除一个字母。',
    hCoin: '金币：过关 +10，每颗星首次获得 +5，无尽每赢一局 +10。',
    gotIt: '知道了', enter: '回车', erase: '退格',
    pressStart: '点击开始', playing: '游戏中 — 猜出这个 5 字母单词！',
    notEnough: '字母不够 — 请先输入 5 个字母。', next: '第 {n} 次，共 {a} 次 — 继续加油！',
    win: '猜中了！单词是 {w}，用了 {n} 次猜测。',
    lose: '次数用完了 — 单词是 {w}。',
    guessOne: '', guessMany: '',
    winTitle: '猜中了！', loseTitle: '次数用完了', winTries: '用 {n} 次猜中（共 {a} 次）', loseTries: '{a} 次全部用完',
    coinClear: '过关 +{n}', coinWin: '本局获胜 +{n}', coinStars: '新得星星 +{n}', coinNone: '本局金币：0',
    endStats: '胜场 {w} · 连赢 {s} · 最好连赢 {b}', newBest: '新的最好连赢！', newRound: '新局', close: '关闭',
    nextLevel: '下一关', nextRound: '下一局', toEndless: '玩无尽模式', replay: '重玩', unlockEndless: '无尽模式已解锁！'
  }
};
const AUTH = { en: 'Log in', zh: '登录' };

let answer, current, row, started, over, P;
let level = 1, endless = false, allowed = 6;
let paused = false, busy = false, recordBroken = false, lastWon = false, endShown = false, clearShown = false;
let gen = 0, anim = {}, kbChanged = {}, lastStatus = { key: 'pressStart', vars: {} };
let inputGuard = 0, popGuard = 0, holdCoins = false, lastClear = null, gestured = false;
const keyState = {};
const KB_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const BACK_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><line x1="18" y1="9" x2="12" y2="15"/><line x1="12" y1="9" x2="18" y2="15"/></svg>';
const IMG = 'images/ui/';
function icon(name, fb, cls) { return '<img src="' + IMG + name + '.webp" alt="" data-fb="' + fb + '"' + (cls ? ' class="' + cls + '"' : '') + '>'; }

/* ---------- language ---------- */
function lang() {
  let v = 'en';
  try { v = localStorage.getItem('playmini_lang') || 'en'; } catch (e) {}
  return String(v).toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
}
function t(key, vars) {
  let s = (I18N[lang()][key] !== undefined ? I18N[lang()][key] : I18N.en[key]) || '';
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}
function setStatus(key, vars) { lastStatus = { key: key, vars: vars || {} }; statusEl.textContent = t(key, vars); }
function applyAuth() {
  const L = lang();
  document.querySelectorAll('.auth-area button, .auth-area a').forEach(function (el) {
    const txt = el.textContent.trim();
    if ((txt === AUTH.en || txt === AUTH.zh) && txt !== AUTH[L]) el.textContent = AUTH[L];
  });
}
function applyLang() {
  document.documentElement.lang = lang() === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
  document.title = t('title') + ' — PlayMini';
  const v = lastStatus.vars;
  if (lastStatus.key === 'win') v.g = row === 1 ? t('guessOne') : t('guessMany');
  statusEl.textContent = t(lastStatus.key, v);
  fillHelp(); renderLevels(); renderAudio(); renderScore(); renderKeyboard();
  if (endShown) fillEnd();
  if (clearShown) fillClear(false);
  applyAuth();
}

/* ---------- progress ---------- */
function loadProgress() {
  P = { coins: 0, stars: {}, best: {}, wins: 0, streak: 0, bestStreak: 0, unlocked: 1 };
  try {
    const s = JSON.parse(localStorage.getItem('wordle-progress-v1') || 'null');
    if (s && typeof s === 'object') {
      P.coins = +s.coins || 0;
      P.stars = (s.stars && typeof s.stars === 'object') ? s.stars : {};
      P.best = (s.best && typeof s.best === 'object') ? s.best : {};
      P.wins = +s.wins || 0; P.streak = +s.streak || 0; P.bestStreak = +s.bestStreak || 0;
      P.unlocked = Math.max(1, +s.unlocked || 1);
    }
  } catch (e) {}
  migrateOldKeys();
}
function migrateOldKeys() {
  let changed = false;
  try {
    [['wordle-wins', 'wins'], ['wordle-streak', 'streak'], ['wordle-best-streak', 'bestStreak']].forEach(function (m) {
      const v = localStorage.getItem(m[0]);
      if (v !== null) {
        const n = parseInt(v, 10) || 0;
        if (n > P[m[1]]) P[m[1]] = n;
        localStorage.removeItem(m[0]); changed = true;
      }
    });
  } catch (e) {}
  if (changed) saveProgress();
}
function saveProgress() {
  try { localStorage.setItem('wordle-progress-v1', JSON.stringify(P)); } catch (e) {}
}
function saveStats() { saveProgress(); }
function awardCoins(n) { P.coins += n; holdCoins = true; saveProgress(); }
function renderCoins() {
  if (holdCoins) return;
  document.querySelectorAll('.wd-coinval').forEach(function (el) { el.textContent = P.coins; });
}
function allowedGuesses(lv) { return (lv >= 1 && lv <= 20) ? 6 : (lv <= 40 ? 5 : (lv <= 50 ? 4 : 6)); }
function starsFor(used, al) { return used <= Math.max(2, Math.floor(al / 2)) ? 3 : (used <= al - 1 ? 2 : 1); }
function levelWord(l) { return LEVEL_WORDS[l - 1]; }
function totalStars() { let n = 0; for (let i = 1; i <= 50; i++) n += P.stars[i] || 0; return n; }

/* ---------- audio (shared library) ---------- */
const SND = {};
let bgm = null, audioCfg = { music: true, sound: true };
try {
  ['ui_tap', 'ui_back', 'tile_select', 'match_success', 'match_fail', 'combo', 'settle'].forEach(function (n) {
    const a = new Audio('/shared/audio/' + n + '.mp3'); a.preload = 'auto'; SND[n] = a;
  });
  bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.35;
} catch (e) {}
try { const a = JSON.parse(localStorage.getItem('wordle-audio') || 'null'); if (a) audioCfg = { music: a.music !== false, sound: a.sound !== false }; } catch (e) {}
function sfx(n) {
  if (!audioCfg.sound || !SND[n]) return;
  try { const a = SND[n].cloneNode(); a.volume = 0.7; const p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
}
function syncMusic() {
  if (!bgm) return;
  try {
    if (audioCfg.music && gestured) { const p = bgm.play(); if (p && p.catch) p.catch(function () {}); } else bgm.pause();
  } catch (e) {}
}
function saveAudio() { try { localStorage.setItem('wordle-audio', JSON.stringify(audioCfg)); } catch (e) {} }
function renderAudio() {
  const muted = !audioCfg.music && !audioCfg.sound;
  $('musicTog').setAttribute('aria-pressed', String(audioCfg.music));
  $('soundTog').setAttribute('aria-pressed', String(audioCfg.sound));
  muteBtn.innerHTML = icon(muted ? 'sound-off' : 'sound-on', muted ? '×' : '♪');
  muteBtn.setAttribute('aria-label', t('mute'));
}
['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
  document.addEventListener(ev, function () { if (!gestured) { gestured = true; syncMusic(); } }, { passive: true });
});

/* ---------- screens ---------- */
function showScreen(name) {
  levelScreen.hidden = name !== 'level';
  gameScreen.hidden = name !== 'game';
  window.scrollTo(0, 0);
  if (name === 'level') renderLevels();
  renderCoins();
}
function toast(msg) {
  const el = $('wdToast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toast.tm); toast.tm = setTimeout(function () { el.hidden = true; }, 1900);
}
function renderLevels() {
  const L = lang(), g = $('levelGrid'); let h = '';
  for (let i = 1; i <= 50; i++) {
    if ((i - 1) % 5 === 0) {
      const ti = (i - 1) / 5;
      h += '<div class="wd-tier">' + (ti + 1) + ' · ' + TIERS[L][ti] + '<span>' + t('tierG', { n: allowedGuesses(i) }) + '</span></div>';
    }
    const locked = i > P.unlocked, st = P.stars[i] || 0, bs = P.best[i];
    const cls = 'wd-lv ' + (i <= 10 ? 'g' : i <= 25 ? 'y' : i <= 40 ? 'o' : 'r') + (locked ? ' lock' : '');
    h += '<button type="button" class="' + cls + '" data-lv="' + i + '"' + (locked ? ' disabled' : '') + '>';
    h += '<span class="wd-lvn">' + i + '</span><span class="wd-lvname">' + LEVEL_NAMES[L][i - 1] + '</span>';
    if (locked) h += '<span class="wd-lvs">' + icon('lock', '×') + '</span><span class="wd-lvb">—</span>';
    else {
      h += '<span class="wd-lvs">';
      for (let k = 0; k < 3; k++) h += k < st ? icon('star', '★') : icon('star-empty', '☆');
      h += '</span><span class="wd-lvb">' + (bs ? t('bestG', { n: bs }) : '—') + '</span>';
    }
    h += '</button>';
  }
  g.innerHTML = h;
  const unl = P.unlocked >= 51;
  endlessBtn.classList.toggle('lock', !unl);
  endlessBtn.innerHTML = unl ? t('endless') : icon('lock', '×') + '<span>' + t('endlessLock') + '</span>';
  $('levelSum').innerHTML = icon('star', '★') + '<span>' + t('sumTxt', { s: totalStars(), c: P.coins }).split(' · ')[0] + '</span>' + icon('coin', '¢') + '<span>' + t('sumTxt', { s: totalStars(), c: P.coins }).split(' · ')[1] + '</span>';
  holdCoins = false; renderCoins();
}
function selectLevel(lv) {
  if (lv > P.unlocked || lv < 1 || lv > 50) return;
  level = lv; endless = false; allowed = allowedGuesses(level);
  inputGuard = Date.now() + 250;
  showScreen('game'); reset(false);
}
function startEndless() {
  if (P.unlocked < 51) { toast(t('endlessToast')); return; }
  level = 51; endless = true; allowed = allowedGuesses(level);
  inputGuard = Date.now() + 250;
  showScreen('game'); reset(false);
}

/* ---------- game core ---------- */
function pickWord() { return WORDS[Math.floor(Math.random() * WORDS.length)]; }
function renderScore() {
  scoreEl.textContent = row + '/' + allowed;
  guessesLeft.textContent = t('left', { n: Math.max(0, allowed - row) });
  bestEl.textContent = P.bestStreak;
  infoTxt.textContent = t('info', { w: P.wins, s: P.streak });
  fireEl.hidden = P.streak < 3; heartEl.hidden = P.streak < 3;
  const n = over ? row : Math.min(row + 1, allowed);
  levelName.textContent = endless ? t('lvEndless', { n: n, a: allowed }) : t('lvName', { l: level, n: n, a: allowed });
}
function renderBoard() {
  boardEl.innerHTML = '';
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      let letter = '';
      if (r < row) letter = current.guesses[r][c];
      else if (r === row) letter = current.letters[c] || '';
      tile.textContent = letter;
      if (r >= allowed) tile.classList.add('dead');
      if (r < row) {
        tile.classList.add(current.colors[r][c]);
        if (anim.flip === r) { tile.classList.add('flip'); tile.style.animationDelay = (c * 100) + 'ms'; }
      } else if (letter) {
        tile.classList.add('filled');
        if (anim.pop === c && r === row) tile.classList.add('pop');
      }
      if (anim.shake === r) tile.classList.add('shake');
      if (r === row && c === current.letters.length && started && !over) tile.classList.add('current');
      boardEl.appendChild(tile);
    }
  }
  anim = {};
}
function renderKeyboard() {
  kbEl.innerHTML = '';
  kbEl.classList.toggle('off', !started);
  KB_ROWS.forEach(function (rowStr, ri) {
    const div = document.createElement('div');
    div.className = 'kb-row' + (ri === 1 ? ' r2' : '');
    if (ri === 2) {
      const enter = document.createElement('button');
      enter.className = 'wide'; enter.textContent = t('enter'); enter.disabled = !started || over;
      enter.addEventListener('click', submitGuess); div.appendChild(enter);
    }
    for (const ch of rowStr) {
      const b = document.createElement('button');
      b.textContent = ch; b.disabled = !started || over;
      if (keyState[ch]) b.classList.add(keyState[ch]);
      if (kbChanged[ch]) b.classList.add('kpop');
      b.addEventListener('click', function () { addLetter(ch); });
      div.appendChild(b);
    }
    if (ri === 2) {
      const back = document.createElement('button');
      back.className = 'wide'; back.innerHTML = BACK_SVG; back.setAttribute('aria-label', t('erase')); back.disabled = !started || over;
      back.addEventListener('click', eraseLetter); div.appendChild(back);
    }
    kbEl.appendChild(div);
  });
  kbChanged = {};
}
function render() { renderBoard(); renderKeyboard(); renderScore(); startBtn.hidden = started; }
function reset(begin) {
  gen++;
  confettiEl.innerHTML = '';
  busy = false; recordBroken = false; lastWon = false; endShown = false; clearShown = false;
  endEl.hidden = true; clearPanel.hidden = true; holdCoins = false; renderCoins();
  allowed = allowedGuesses(level);
  current = { guesses: [], colors: [], letters: [] };
  row = 0; over = false; anim = {}; kbChanged = {};
  for (const k in keyState) delete keyState[k];
  if (begin) {
    answer = endless ? pickWord() : levelWord(level);
    started = true; setStatus('playing');
  } else {
    answer = undefined; started = false; setStatus('pressStart');
  }
  render();
}
function startGame() { reset(true); }
function addLetter(ch) {
  if (!started || over || paused || busy || Date.now() < inputGuard) return;
  if (current.letters.length < COLS) { current.letters.push(ch); anim.pop = current.letters.length - 1; sfx('tile_select'); renderBoard(); }
}
function eraseLetter() {
  if (!started || over || paused || busy || Date.now() < inputGuard) return;
  current.letters.pop(); renderBoard();
}
function evaluate(guess) {
  const colors = ['grey', 'grey', 'grey', 'grey', 'grey'];
  const counts = {};
  for (const ch of answer) counts[ch] = (counts[ch] || 0) + 1;
  for (let i = 0; i < COLS; i++) {
    if (guess[i] === answer[i]) { colors[i] = 'green'; counts[guess[i]]--; }
  }
  for (let i = 0; i < COLS; i++) {
    if (colors[i] === 'green') continue;
    if (counts[guess[i]] > 0) { colors[i] = 'yellow'; counts[guess[i]]--; }
  }
  return colors;
}
function bounceRow(r) {
  for (let c = 0; c < COLS; c++) {
    const tile = boardEl.children[r * COLS + c];
    if (!tile) continue;
    tile.classList.remove('flip');
    tile.style.animationDelay = (c * 90) + 'ms';
    tile.classList.add('bounce');
  }
}
function confetti() {
  const cols = ['#15803d', '#ca8a04', '#ffd24a', '#ff7a45', '#5fae63', '#5a3d0a'];
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('i');
    p.className = 'cf';
    p.style.left = (Math.random() * 100) + '%';
    p.style.background = cols[i % cols.length];
    p.style.setProperty('--dy', (200 + Math.random() * 160) + 'px');
    p.style.animationDelay = (Math.random() * 300) + 'ms';
    confettiEl.appendChild(p);
  }
  const g = gen;
  setTimeout(function () { if (g === gen) confettiEl.innerHTML = ''; }, 2400);
}
function coinLine(key, n) { return '<div class="wd-es">' + icon('coin', '¢') + '<span>' + t(key, { n: n }) + '</span></div>'; }
function fillClear(animate) {
  const r = lastClear; if (!r) return;
  let h = '<div class="wd-et">' + t('winTitle') + '</div><div class="wd-ea">' + r.word + '</div>';
  h += '<div class="wd-es">' + t('winTries', { n: r.used, a: r.allowed }) + '</div>';
  if (!r.endless) {
    h += '<div class="wd-stars">';
    for (let i = 0; i < 3; i++) {
      const lit = i < r.stars, now = !animate || i < r.prev;
      h += '<span class="wd-st">' + icon('star-empty', '☆') + (lit ? icon('star', '★', 'on' + (now ? ' lit' : '')) : '') + '</span>';
    }
    h += '</div>';
    h += coinLine('coinClear', r.coinsLvl);
    if (r.coinsStar > 0) h += coinLine('coinStars', r.coinsStar);
  } else h += coinLine('coinWin', r.coinsLvl);
  h += '<div class="wd-es">' + t('endStats', { w: P.wins, s: P.streak, b: P.bestStreak }) + '</div>';
  if (r.record) h += '<div class="wd-nb">' + t('newBest') + '</div>';
  if (!r.endless && r.level === 50) h += '<div class="wd-nb">' + t('unlockEndless') + '</div>';
  clearText.innerHTML = h;
  nextBtn.textContent = r.endless ? t('nextRound') : (r.level >= 50 ? t('toEndless') : t('nextLevel'));
  if (animate && !r.endless) {
    const g = gen;
    for (let i = r.prev; i < r.stars; i++) {
      (function (idx) {
        setTimeout(function () {
          if (g !== gen) return;
          const el = clearText.querySelectorAll('.wd-st')[idx];
          const on = el && el.querySelector('.on'); if (on) on.classList.add('lit');
        }, [500, 900, 1300][idx]);
      })(i);
    }
  }
}
function showClear() {
  clearShown = true; popGuard = Date.now() + 250; holdCoins = false; renderCoins();
  fillClear(true); clearPanel.hidden = false;
}
function fillEnd() {
  $('endTitle').textContent = t('loseTitle');
  $('endAnswer').textContent = answer;
  $('endTries').textContent = t('loseTries', { a: allowed });
  $('endCoin').textContent = t('coinNone');
  $('endStats').textContent = t('endStats', { w: P.wins, s: P.streak, b: P.bestStreak });
  $('endBest').hidden = true;
}
function showEnd() { endShown = true; popGuard = Date.now() + 250; holdCoins = false; renderCoins(); fillEnd(); endEl.hidden = false; }
function settleWin(used) {
  const r = { word: answer, used: used, allowed: allowed, endless: endless, level: level, prev: 0, stars: 0, coinsLvl: 10, coinsStar: 0, record: recordBroken };
  if (!endless) {
    const prev = P.stars[level] || 0, s = starsFor(used, allowed);
    r.prev = prev; r.stars = Math.max(prev, s); r.coinsStar = 5 * Math.max(0, s - prev);
    P.stars[level] = r.stars;
    if (!P.best[level] || used < P.best[level]) P.best[level] = used;
    P.unlocked = Math.max(P.unlocked, level + 1);
    if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('wordle', level);
  }
  awardCoins(r.coinsLvl + r.coinsStar);
  lastClear = r; saveProgress();
}
function submitGuess() {
  if (!started || over || paused || busy || Date.now() < inputGuard) return;
  if (current.letters.length < COLS) { sfx('match_fail'); setStatus('notEnough'); anim.shake = row; renderBoard(); return; }
  sfx('match_success');
  const guess = current.letters.join('');
  const colors = evaluate(guess);
  current.guesses.push(guess); current.colors.push(colors);
  for (let i = 0; i < COLS; i++) {
    const ch = guess[i], col = colors[i], old = keyState[ch];
    if (keyState[ch] === 'green') continue;
    if (col === 'green') keyState[ch] = 'green';
    else if (col === 'yellow' && keyState[ch] !== 'green') keyState[ch] = 'yellow';
    else if (!keyState[ch]) keyState[ch] = 'grey';
    if (keyState[ch] !== old) kbChanged[ch] = 1;
  }
  row++;
  current.letters = [];
  const won = guess === answer;
  let recordNow = false;
  if (won) {
    over = true; P.wins++; P.streak++;
    if (P.streak > P.bestStreak) { P.bestStreak = P.streak; recordNow = true; }
    recordBroken = recordNow;
    settleWin(row);
  } else if (row >= allowed) {
    over = true; P.streak = 0; saveProgress();
  }
  lastWon = won;
  busy = true;
  anim.flip = row - 1;
  renderBoard();
  const g = gen;
  setTimeout(function () {
    if (g !== gen) return;
    busy = false;
    renderKeyboard(); renderScore();
    if (won) {
      setStatus('win', { w: answer, n: row, g: row === 1 ? t('guessOne') : t('guessMany') });
      sfx('settle'); bounceRow(row - 1); confetti();
      if (recordNow || P.streak >= 3) setTimeout(function () { if (g === gen) sfx('combo'); }, 350);
    } else if (over) { sfx('match_fail'); setStatus('lose', { w: answer }); }
    else setStatus('next', { n: row + 1, a: allowed });
    if (over) setTimeout(function () { if (g === gen) { if (won) showClear(); else showEnd(); } }, won ? 800 : 300);
  }, 950);
}

/* ---------- pause / help ---------- */
function fillHelp() {
  $('helpTitle').textContent = t('helpTitle');
  $('helpList').innerHTML = ['h1', 'hLv', 'h2', 'hStar', 'hProg', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8', 'hCoin'].map(function (k) { return '<li>' + t(k, { n: allowed }) + '</li>'; }).join('');
}
function openHelp() { fillHelp(); popGuard = Date.now() + 250; helpEl.hidden = false; paused = true; }
function closeHelp() { helpEl.hidden = true; paused = !pauseMenu.hidden; }
function openPause() { if (!pauseMenu.hidden || gameScreen.hidden) return; popGuard = Date.now() + 250; pauseMenu.hidden = false; paused = true; }
function closePause() { pauseMenu.hidden = true; paused = !helpEl.hidden; }
function pg(fn) { return function (e) { if (Date.now() < popGuard) return; fn(e); }; }

/* ---------- wiring ---------- */
loadProgress();
// 跨设备同步：服务端最高关与本地取大值解锁（不阻塞启动；未登录/失败时只用本地进度）
if (window.PlayMiniProgress) {
  PlayMiniProgress.getLevel('wordle').then(function (r) {
    if (r && r.ok && r.max_level) {
      var m = Math.min(51, Math.max(P.unlocked, r.max_level + 1));
      if (m > P.unlocked) { P.unlocked = m; saveProgress(); renderLevels(); }
    }
  }).catch(function () {});
}
current = { guesses: [], colors: [], letters: [] };
row = 0; started = false; over = false;
render();
setStatus('pressStart');
showScreen('level');
applyLang();

$('levelGrid').addEventListener('click', function (e) {
  const b = e.target.closest ? e.target.closest('.wd-lv') : null;
  if (!b || b.disabled) return;
  sfx('tile_select'); selectLevel(parseInt(b.getAttribute('data-lv'), 10));
});
endlessBtn.addEventListener('click', function () { sfx('ui_tap'); startEndless(); });
startBtn.addEventListener('click', function () { inputGuard = Date.now() + 250; sfx('ui_tap'); startGame(); });
restartBtn.addEventListener('click', function () { sfx('ui_tap'); reset(false); });
helpBtn.addEventListener('click', function () { sfx('ui_tap'); openHelp(); });
gotBtn.addEventListener('click', pg(function () { sfx('ui_tap'); closeHelp(); }));
pauseBtn.addEventListener('click', function () { sfx('ui_tap'); openPause(); });
resumeBtn.addEventListener('click', pg(function () { sfx('ui_tap'); closePause(); }));
pauseRestartBtn.addEventListener('click', pg(function () { sfx('ui_tap'); closePause(); reset(false); }));
function toLevels() { sfx('ui_back'); pauseMenu.hidden = true; paused = false; reset(false); showScreen('level'); }
pauseLevelsBtn.addEventListener('click', pg(toLevels));
levelsBtn.addEventListener('click', pg(toLevels));
$('musicTog').addEventListener('click', pg(function () { audioCfg.music = !audioCfg.music; saveAudio(); syncMusic(); renderAudio(); sfx('ui_tap'); }));
$('soundTog').addEventListener('click', pg(function () { audioCfg.sound = !audioCfg.sound; saveAudio(); renderAudio(); sfx('ui_tap'); }));
muteBtn.addEventListener('click', function () {
  const on = audioCfg.music || audioCfg.sound;
  audioCfg.music = !on; audioCfg.sound = !on; saveAudio(); syncMusic(); renderAudio(); sfx('ui_tap');
});
newBtn.addEventListener('click', pg(function () { inputGuard = Date.now() + 250; sfx('ui_tap'); startGame(); }));
closeBtn.addEventListener('click', pg(function () { sfx('ui_tap'); endEl.hidden = true; endShown = false; }));
nextBtn.addEventListener('click', pg(function () {
  sfx('ui_tap');
  if (endless) startEndless(); else if (level >= 50) startEndless(); else selectLevel(level + 1);
}));
replayBtn.addEventListener('click', pg(function () { sfx('ui_tap'); reset(false); }));
document.addEventListener('click', function (e) {
  const b = e.target.closest ? e.target.closest('button') : null;
  if (b) setTimeout(function () { try { b.blur(); } catch (er) {} }, 0);
});
document.addEventListener('keydown', function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (gameScreen.hidden) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    if (!helpEl.hidden) closeHelp(); else if (!pauseMenu.hidden) closePause(); else openPause();
    return;
  }
  const ae = document.activeElement;
  if (ae && ae.tagName === 'BUTTON') ae.blur();
  if ((e.key === 'p' || e.key === 'P') && (!pauseMenu.hidden || !started || over)) {
    e.preventDefault();
    if (!helpEl.hidden) return;
    if (!pauseMenu.hidden) closePause(); else openPause();
    return;
  }
  if (paused) return;
  if ((e.key === 'r' || e.key === 'R') && (!started || over)) { reset(false); e.preventDefault(); return; }
  if (!started || over) return;
  if (e.key === 'Enter') { submitGuess(); e.preventDefault(); }
  else if (e.key === 'Backspace') { eraseLetter(); e.preventDefault(); }
  else if (/^[a-zA-Z]$/.test(e.key)) addLetter(e.key.toUpperCase());
});
window.addEventListener('storage', function (e) { if (e.key === 'playmini_lang') applyLang(); });
/* image fallback: icons fall back to text, background falls back to the cream CSS colour */
document.addEventListener('error', function (e) {
  const el = e.target;
  if (el && el.tagName === 'IMG' && el.getAttribute('data-fb') !== null) {
    const s = document.createElement('span'); s.className = 'wd-fb'; s.textContent = el.getAttribute('data-fb'); el.replaceWith(s);
  }
}, true);
window.addEventListener('load', function () {
  document.querySelectorAll('img[data-fb]').forEach(function (el) {
    if (el.complete && el.naturalWidth === 0) { const s = document.createElement('span'); s.className = 'wd-fb'; s.textContent = el.getAttribute('data-fb'); el.replaceWith(s); }
  });
});
const authArea = document.querySelector('.auth-area');
if (authArea) new MutationObserver(applyAuth).observe(authArea, { childList: true, subtree: true, characterData: true });
applyAuth();
