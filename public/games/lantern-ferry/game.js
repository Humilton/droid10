(function(){
'use strict';
/* ================= ENGINE (pure, no DOM) ================= */
// Cell codes: o orange target, c cyan target, k cream decoy, a anchor, . empty water
const FREEZE_TAPS = 3;
function isTarget(ch){ return ch === 'o' || ch === 'c'; }
function neighbours(def, i){
  const n = def.n, r = (i / n) | 0, c = i % n, out = [i];
  const add = (rr, cc) => { if (rr >= 0 && rr < n && cc >= 0 && cc < n && def.cells[rr * n + cc] !== '.') out.push(rr * n + cc); };
  add(r - 1, c); add(r + 1, c); add(r, c - 1); add(r, c + 1);
  return out;
}
function newState(def){
  return { lit: def.start.split('').map(Number), fz: def.cells.split('').map(() => 0), moves: 0 };
}
// One tap. Returns null (empty cell), {moved:false,frozen:true} or {moved:true,flipped,lit}
function applyTap(def, st, i){
  const ch = def.cells[i];
  if (ch === '.' || ch === undefined) return null;
  if (ch === 'a' && st.fz[i] > 0) return { moved: false, frozen: true, flipped: [], lit: [] };
  const flipped = [], newly = [];
  for (const j of neighbours(def, i)){
    if (def.cells[j] === 'a' && st.fz[j] > 0) continue;       // frozen anchor does not flip
    st.lit[j] ^= 1; flipped.push(j);
    if (def.cells[j] === 'a' && st.lit[j]) newly.push(j);
  }
  for (let j = 0; j < st.fz.length; j++){
    if (st.fz[j] > 0 && !newly.includes(j)) st.fz[j]--;
  }
  for (const j of newly) st.fz[j] = FREEZE_TAPS;
  st.moves++;
  return { moved: true, frozen: false, flipped, lit: flipped.filter(j => st.lit[j]) };
}
function isWon(def, st){
  let any = false;
  for (let i = 0; i < def.cells.length; i++){
    if (isTarget(def.cells[i])){ any = true; if (!st.lit[i]) return false; }
  }
  return any;
}
function quotaOf(def, st){ // {o:[lit,total], c:[lit,total]}
  const q = { o: [0, 0], c: [0, 0] };
  for (let i = 0; i < def.cells.length; i++){
    const ch = def.cells[i];
    if (ch === 'o' || ch === 'c'){ q[ch][1]++; if (st ? st.lit[i] : 0) q[ch][0]++; }
  }
  return q;
}
function starsFor(moves, opt){ return moves <= opt ? 3 : moves <= opt + 2 ? 2 : 1; }
// Simulate a tap list from the level's start state with the real toggle+freeze rules.
function simulateSolution(def, sol){
  const st = newState(def); let won = false, wonAt = -1, bad = null;
  for (let k = 0; k < sol.length; k++){
    const r = applyTap(def, st, sol[k]);
    if (!r || !r.moved){ bad = 'tap ' + k + ' (cell ' + sol[k] + ') was not a valid move'; break; }
    if (isWon(def, st)){ won = true; wonAt = st.moves; break; }
  }
  return { won, moves: st.moves, wonAt, error: bad, state: st };
}
// ---- BFS solver over board states (small boards; handles anchors' freeze counters) ----
function solveBFS(def, maxDepth, cur){
  const N = def.n * def.n, cells = def.cells;
  const nb = [], ai = [], anchors = [];
  for (let i = 0; i < N; i++){
    nb.push(cells[i] === '.' ? [] : neighbours(def, i));
    if (cells[i] === 'a'){ ai.push(anchors.length); anchors.push(i); } else ai.push(-1);
  }
  const A = anchors.length, M = (1 << N) - 1;
  let tmask = 0, startLit = 0;
  for (let i = 0; i < N; i++){ if (isTarget(cells[i])) tmask |= 1 << i; if (cur ? cur.lit[i] : def.start[i] === '1') startLit |= 1 << i; }
  const bits = N + 2 * A;
  if (bits > 24) return null;
  const size = 1 << bits;
  const par = new Int32Array(size).fill(-2), via = new Int8Array(size);
  let s0 = startLit; if (cur) anchors.forEach((ai0, k) => { s0 |= ((cur.fz[ai0] || 0) & 3) << (N + 2 * k); }); par[s0] = -1;
  let frontier = [s0], depth = 0;
  const limit = maxDepth || 99;
  if ((s0 & tmask) === tmask) return [];
  while (frontier.length && depth < limit){
    const next = []; depth++;
    for (const s of frontier){
      for (let i = 0; i < N; i++){
        if (!nb[i].length) continue;
        let lit = s & M; const f = [(s >> N) & 3, (s >> (N + 2)) & 3];
        if (ai[i] >= 0 && f[ai[i]] > 0) continue;
        const nw = [0, 0];
        for (const j of nb[i]){
          const a = ai[j];
          if (a >= 0 && f[a] > 0) continue;
          lit ^= 1 << j;
          if (a >= 0 && ((lit >> j) & 1)) nw[a] = 1;
        }
        for (let a = 0; a < A; a++){ if (nw[a]) f[a] = FREEZE_TAPS; else if (f[a] > 0) f[a]--; }
        const t = lit | (f[0] << N) | (f[1] << (N + 2));
        if (par[t] !== -2) continue;
        par[t] = s; via[t] = i; next.push(t);
        if ((lit & tmask) === tmask){
          const path = []; let cur = t;
          while (par[cur] !== -1){ path.push(via[cur]); cur = par[cur]; }
          return path.reverse();
        }
      }
    }
    frontier = next;
  }
  return null;
}
// ---- Level construction helpers (used by the generator and by endless mode) ----
function mulberry(seed){ let a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffle(arr, rnd){ for (let i = arr.length - 1; i > 0; i--){ const j = (rnd() * (i + 1)) | 0; [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
// Build a level BACKWARDS from the solved state: goal -> apply S -> start.
function buildBackwards(spec, rnd){
  const n = spec.n, N = n * n;
  const lampIdx = [];
  for (let i = 0; i < N; i++) if (spec.mask[i] === '#') lampIdx.push(i);
  const order = shuffle(lampIdx.slice(), rnd);
  const cells = new Array(N).fill('.');
  let p = 0;
  for (const i of lampIdx) cells[i] = 'o';
  const take = (cnt, ch) => { for (let q = 0; q < cnt; q++) cells[order[p++]] = ch; };
  take(spec.anchors || 0, 'a'); take(spec.cyan || 0, 'c'); take(spec.cream || 0, 'k');
  const def = { n, cells: cells.join('') };
  const anchors = []; cells.forEach((c, i) => { if (c === 'a') anchors.push(i); });
  // goal: targets lit, everything else unlit
  const goal = cells.map(c => isTarget(c) ? 1 : 0);
  let sol = shuffle(lampIdx.slice(), rnd).slice(0, spec.k);
  const build = (S) => {
    const start = goal.slice();
    for (const t of S) for (const j of neighbours(def, t)) start[j] ^= 1;
    return start;
  };
  let start = build(sol);
  def.start = start.join('');
  // Where the board is small and anchor-free, replace S by the true minimum (brute force over tap subsets)
  if (!anchors.length && lampIdx.length <= 16){
    const m = lampIdx.length; let best = null;
    const tg = []; for (let i = 0; i < N; i++) if (isTarget(cells[i])) tg.push(i);
    for (let mask = 1; mask < (1 << m); mask++){
      let pc = 0; for (let b = mask; b; b &= b - 1) pc++;
      if (best && pc >= best.length) continue;
      const st = start.slice(); const S = [];
      for (let b = 0; b < m; b++) if (mask & (1 << b)){ S.push(lampIdx[b]); for (const j of neighbours(def, lampIdx[b])) st[j] ^= 1; }
      if (tg.every(i => st[i])) best = S;
    }
    if (best) sol = best;
  }
  def.sol = sol;
  def.opt = sol.length;
  def.anchors = anchors;
  return def;
}
function validLevel(def, minOpt){
  if (def.opt < minOpt) return false;
  const st0 = newState(def);
  if (isWon(def, st0)) return false;
  const r = simulateSolution(def, def.sol);
  return r.won && r.wonAt === def.opt && !r.error && new Set(def.sol).size === def.sol.length;
}
// ---- Endless rounds ----
function endlessSpec(round){
  const big = round > 5, anch = round > 10;
  const n = big ? 4 : 3;
  const mask = new Array(n * n).fill('#');
  return { n, mask, k: big ? 3 + (round > 10 ? 3 : 2) : 2 + (round > 2 ? 1 : 0), cyan: big ? 3 : 0, cream: round > 3 ? 1 + (big ? 1 : 0) : 0, anchors: anch ? (round > 15 ? 2 : 1) : 0 };
}
function makeEndlessLevel(round, rnd){
  rnd = rnd || Math.random;
  for (let tries = 0; tries < 400; tries++){
    const def = buildBackwards(endlessSpec(round), rnd);
    if (!validLevel(def, 2)) continue;
    const path = solveBFS(def);
    if (!path || path.length < 2) continue;
    def.sol = path; def.opt = path.length; def.limit = def.opt + 4;
    const r = simulateSolution(def, def.sol);
    if (r.won && r.wonAt === def.opt) return def;
  }
  throw new Error('endless generation failed');
}

// ---- Hint: next best tap from the CURRENT state (lit + freeze counters) ----
// Small boards: exact BFS (solveBFS). Larger boards (BFS state space too big): GF(2) elimination
// over "tap / no tap" per lamp, minimum-weight solution, then a valid tap order for the freeze rule.
function hintLinear(def, st){
  const N = def.n * def.n, lamps = [], targets = [];
  for (let i = 0; i < N; i++){ if (def.cells[i] !== '.') lamps.push(i); if (isTarget(def.cells[i])) targets.push(i); }
  const frozen = i => def.cells[i] === 'a' && st.fz[i] > 0;
  function solve(allowFrozen){
    const vars = lamps.filter(j => allowFrozen || !frozen(j)), m = vars.length;
    const rows = targets.map(i => { const nb = neighbours(def, i), r = new Uint8Array(m + 1); vars.forEach((v, k) => { if (nb.includes(v)) r[k] = 1; }); r[m] = 1 ^ st.lit[i]; return r; });
    const piv = []; let r = 0;
    for (let c = 0; c < m && r < rows.length; c++){
      let p = -1; for (let q = r; q < rows.length; q++) if (rows[q][c]){ p = q; break; }
      if (p < 0) continue;
      [rows[r], rows[p]] = [rows[p], rows[r]];
      for (let q = 0; q < rows.length; q++) if (q !== r && rows[q][c]) for (let x = c; x <= m; x++) rows[q][x] ^= rows[r][x];
      piv.push(c); r++;
    }
    for (let q = r; q < rows.length; q++) if (rows[q][m]) return null;          // inconsistent
    const free = []; for (let c = 0; c < m; c++) if (!piv.includes(c)) free.push(c);
    const base = new Uint8Array(m); piv.forEach((c, k) => { base[c] = rows[k][m]; });
    const basis = free.map(f => { const v = new Uint8Array(m); v[f] = 1; piv.forEach((c, k) => { v[c] = rows[k][f]; }); return v; });
    let cur = base.slice(), best = base.slice(), bw = best.reduce((a, b) => a + b, 0);
    if (basis.length <= 16){
      for (let g = 1; g < (1 << basis.length); g++){
        const bit = 31 - Math.clz32(g & -g), v = basis[bit];
        for (let x = 0; x < m; x++) cur[x] ^= v[x];
        let w = 0; for (let x = 0; x < m; x++) w += cur[x];
        if (w < bw){ bw = w; best = cur.slice(); }
      }
    }
    const S = []; vars.forEach((v, k) => { if (best[k]) S.push(v); }); return S;
  }
  const S = solve(false) || solve(true);
  if (!S || !S.length) return -1;
  const sim = { lit: st.lit.slice(), fz: st.fz.slice(), moves: 0 }, rem = S.slice(); let first = -1;
  while (rem.length){
    let pick = rem.findIndex(c => def.cells[c] === 'a' && sim.fz[c] === 0);
    if (pick < 0) pick = rem.findIndex(c => def.cells[c] !== 'a');
    if (pick < 0) break;
    const c = rem.splice(pick, 1)[0]; if (first < 0) first = c;
    applyTap(def, sim, c); if (isWon(def, sim)) break;
  }
  return first;
}
function hintFor(def, st){
  if (!def || !st || isWon(def, st)) return -1;
  const N = def.n * def.n, A = def.cells.split('').filter(c => c === 'a').length;
  if (N + 2 * A <= 22){
    const path = solveBFS(def, 60, st);
    if (path && path.length) return path[0];
  }
  return hintLinear(def, st);
}
const LEVELS = [
{"id":1,"n":3,"cells":"...ooo...","start":"000011000","anchors":[],"quota":{"o":3,"c":0},"limit":7,"opt":2,"sol":[4,5]},
{"id":2,"n":3,"cells":"o..o..ooo","start":"100000101","anchors":[],"quota":{"o":5,"c":0},"limit":8,"opt":3,"sol":[0,3,6]},
{"id":3,"n":3,"cells":"ooooooooo","start":"111010100","anchors":[],"quota":{"o":9,"c":0},"limit":8,"opt":3,"sol":[2,4,5]},
{"id":4,"n":4,"cells":"koo..oo..ooo....","start":"0000001001100000","anchors":[],"quota":{"o":7,"c":0},"limit":8,"opt":3,"sol":[2,9,10]},
{"id":5,"n":4,"cells":"ok..ooo..koo..oo","start":"1100101000000011","anchors":[],"quota":{"o":8,"c":0},"limit":9,"opt":4,"sol":[6,10,11,15]},
{"id":6,"n":4,"cells":"ookcoocooocoocok","start":"1110111100001101","anchors":[],"quota":{"o":10,"c":4},"limit":9,"opt":4,"sol":[3,11,12,13]},
{"id":7,"n":4,"cells":"ock.oooccoco.kko","start":"0000100110000000","anchors":[],"quota":{"o":7,"c":4},"limit":10,"opt":5,"sol":[0,8,9,10,14]},
{"id":8,"n":4,"cells":"oockc..ok..ococo","start":"1010000000000001","anchors":[],"quota":{"o":6,"c":4},"limit":10,"opt":5,"sol":[0,1,2,7,13]},
{"id":9,"n":4,"cells":"oocoooookoccaokc","start":"0101101001001001","anchors":[12],"quota":{"o":9,"c":4},"limit":10,"opt":5,"sol":[0,8,7,2,9]},
{"id":10,"n":4,"cells":"cckocko.ao..o...","start":"1011110010000000","anchors":[8],"quota":{"o":4,"c":3},"limit":8,"opt":5,"sol":[4,0,6,12,9]},
{"id":11,"n":4,"cells":".oc.aocockoc.kc.","start":"0010111101000010","anchors":[4],"quota":{"o":4,"c":5},"limit":9,"opt":6,"sol":[13,2,11,6,14,4]},
{"id":12,"n":4,"cells":"akocooackoccooco","start":"1101000101000001","anchors":[0,6],"quota":{"o":7,"c":5},"limit":9,"opt":6,"sol":[2,11,12,4,15,7]},
{"id":13,"n":5,"cells":"..o....a..cococ..k....k..","start":"0000000100111000010000100","anchors":[7],"quota":{"o":3,"c":3},"limit":8,"opt":5,"sol":[22,11,13,10,2]},
{"id":14,"n":5,"cells":"oookoc.o.ococcok.o.ackcoo","start":"1001110101111011010010010","anchors":[19],"quota":{"o":11,"c":6},"limit":10,"opt":7,"sol":[22,2,23,12,21,15,11]},
{"id":15,"n":5,"cells":"ckoco....ckacaok....ooooc","start":"1000100000101101000001110","anchors":[11,13],"quota":{"o":7,"c":5},"limit":10,"opt":7,"sol":[23,12,3,22,20,11,9]},
{"id":16,"n":5,"cells":"ooookk...ca.c.co...cooaoc","start":"0100100000100001000010100","anchors":[10,22],"quota":{"o":8,"c":5},"limit":10,"opt":7,"sol":[5,4,22,1,0,12,19]},
{"id":17,"n":5,"cells":"cocokkocococooaoookckooco","start":"0100000101000110110111111","anchors":[14],"quota":{"o":13,"c":7},"limit":10,"opt":7,"sol":[4,15,11,9,1,0,5]},
{"id":18,"n":5,"cells":".k.a.ckoac.oco.cokoo.c.c.","start":"0000010110001101001101000","anchors":[3,8],"quota":{"o":6,"c":6},"limit":11,"opt":8,"sol":[5,11,19,9,6,1,12,18]},
{"id":19,"n":5,"cells":"aokccoccoacookcoookoocock","start":"1000011111001001100101101","anchors":[0,9],"quota":{"o":11,"c":8},"limit":11,"opt":8,"sol":[5,15,9,2,23,10,17,7]},
{"id":20,"n":5,"cells":"..o...aao.ckock.ccc...k..","start":"0010000000011110101000000","anchors":[6,7],"quota":{"o":3,"c":5},"limit":11,"opt":8,"sol":[7,2,18,8,13,16,11,12]},
{"id":21,"n":6,"cells":"..kk....co..cooakoocccca..cc....ko..","start":"000100001100011100000010001000001100","anchors":[15,23],"quota":{"o":6,"c":8},"limit":12,"opt":9,"sol":[23,20,2,22,8,26,15,13,19]},
{"id":22,"n":6,"cells":"ocoooookaooococckoocoookocokcocckcoo","start":"110000100000101110101001011100111000","anchors":[8],"quota":{"o":20,"c":10},"limit":12,"opt":9,"sol":[35,31,26,11,32,19,22,24,3]},
{"id":23,"n":6,"cells":"ooocoocaaokoocookcocokocokckcococook","start":"000000010110111010011110010001100011","anchors":[7,8],"quota":{"o":18,"c":10},"limit":13,"opt":10,"sol":[28,19,12,32,1,17,35,18,21,4]},
{"id":24,"n":7,"cells":"oococooockcooocokkoockockockocookocackaoocooococo","start":"1011110101110000000001000110010001001011110011100","anchors":[35,38],"quota":{"o":25,"c":14},"limit":14,"opt":11,"sol":[28,42,8,26,14,31,48,34,25,13,22]}
];
/* ================= META: names, groups, i18n ================= */
const NAMES = [['First Lamp','第一盏灯'],['Ripple','涟漪'],['Far Shore','对岸'],['Three Lamps','三盏灯'],['Downstream','顺水'],['Two Colors','两色'],['Lamp Shadows','灯影'],['The Ring','环形'],['Anchor Stone','沉底石'],['Upstream','逆流'],['Crossroads','交叉'],['Backflow','回流'],['Two-Color Ferry','双色渡'],['Hidden Reef','暗礁'],['Long River','长河'],['Ferry Light','渡口灯'],['Nightfall','夜色'],['Star River','星河'],['Misty Crossing','雾渡'],['Sea of Lamps','灯海'],['Seven Stars','七星'],['Homeward Ferry','归渡'],['River of Lights','满河灯'],['Ten Thousand Lamps','万灯渡']];
const GROUPS = [{en:'First Crossing',zh:'初渡',from:1,to:8},{en:'Against the Current',zh:'逆水',from:9,to:16},{en:'Night Crossing',zh:'夜渡',from:17,to:24}];
const I18N = {
 en:{allGames:'All games',title:'Lantern Ferry',sub:'Light the lamps, ferry them across',play:'Play level {n}',endless:'Endless',best:'Best',
  easy:'Easy',medium:'Medium',hard:'Hard',expert:'Expert',lvl:'Level {n}',locked:'Clear the previous level first',
  moves:'Moves left',score:'Score',pause:'Pause',cont:'Continue',restart:'Restart',back:'Back to levels',music:'Music',sound:'Sound',on:'On',off:'Off',
  winT:'Safe crossing!',loseT:'Out of moves',loseS:'The lamps drifted off in the dark. Plan the chain and try again.',next:'Next level',retry:'Try again',levels:'Levels',
  bLamps:'Lamps ferried',bMoves:'Moves left bonus',bCombo:'Combo bonus',bTotal:'Score',coins:'Coins',round:'Round {n}',nextRound:'Next round',overT:'Run over',overS:'You reached round {n}.',newBest:'New best!',
  g2:'The river runs faster here.',g3:'Night falls. The lamps burn brighter.',lamp_o:'Orange lamp',lamp_c:'Cyan lamp',lamp_k:'Cream lamp',lamp_a:'Anchor lamp',hint:'Hint',hintToast:'Try this lamp',keys:'Arrows move · Space/Enter flip · R retry · Esc levels',combo:'Combo +150',ferry:'Ferry',endlessName:'Endless',allDone:'All 24 crossings complete!'},
 zh:{allGames:'全部游戏',title:'纸灯渡',sub:'点亮莲花灯，渡向对岸',play:'开始第 {n} 关',endless:'无尽模式',best:'最高分',
  easy:'简单',medium:'普通',hard:'困难',expert:'专家',lvl:'第 {n} 关',locked:'请先通过上一关',
  moves:'剩余步数',score:'得分',pause:'暂停',cont:'继续',restart:'重新开始',back:'返回关卡',music:'音乐',sound:'音效',on:'开',off:'关',
  winT:'顺利渡河！',loseT:'步数用完',loseS:'灯在夜色里漂走了。想好连锁顺序，再来一次。',next:'下一关',retry:'再试一次',levels:'关卡',
  bLamps:'渡河灯笼',bMoves:'剩余步数奖励',bCombo:'连击奖励',bTotal:'得分',coins:'金币',round:'第 {n} 轮',nextRound:'下一轮',overT:'本轮结束',overS:'你到达了第 {n} 轮。',newBest:'新纪录！',
  g2:'逆水行舟。',g3:'夜渡。',lamp_o:'橙色灯',lamp_c:'青色灯',lamp_k:'奶白灯',lamp_a:'锚灯',hint:'提示',hintToast:'试试这盏灯',keys:'方向键移动 · 空格/回车翻灯 · R 重来 · Esc 返回',combo:'连击 +150',ferry:'渡口',endlessName:'无尽模式',allDone:'二十四渡全部完成！'}
};
let LANG = 'en';
try { const s = localStorage.getItem('playmini_lang'); LANG = (s && String(s).toLowerCase().indexOf('zh') === 0) ? 'zh' : 'en'; } catch (e) {}
function T(k, v){ let s = (I18N[LANG] && I18N[LANG][k]) || I18N.en[k] || k; if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; }
const lname = id => NAMES[id - 1][LANG === 'zh' ? 1 : 0];
const gname = g => g[LANG === 'zh' ? 'zh' : 'en'];
function diffOf(id){ return id <= 8 ? 'easy' : id <= 16 ? 'medium' : id <= 23 ? 'hard' : 'expert'; }

/* ================= PROGRESS ================= */
const PKEY = 'lanternferry.progress.v1';
function defaultProgress(){ return { unlocked: 1, stars: new Array(24).fill(0), best: 0, endlessBest: 0, coins: 0, music: true, sfx: true }; }
function loadProgress(){
  const d = defaultProgress();
  try {
    const p = JSON.parse(localStorage.getItem(PKEY));
    if (p && typeof p === 'object'){
      d.unlocked = Math.max(1, Math.min(24, p.unlocked | 0 || 1));
      if (Array.isArray(p.stars)) for (let i = 0; i < 24; i++) d.stars[i] = Math.max(0, Math.min(3, p.stars[i] | 0));
      d.best = p.best | 0; d.endlessBest = p.endlessBest | 0; d.coins = p.coins | 0;
      d.music = p.music !== false; d.sfx = p.sfx !== false;
    }
  } catch (e) {}
  return d;
}
function saveProgress(){ try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) {} }
function recordWin(p, id, stars, score){
  p.stars[id - 1] = Math.max(p.stars[id - 1], stars);
  if (id === p.unlocked && p.unlocked < 24) p.unlocked++;
  p.best = Math.max(p.best, score);
  return p;
}
let P = loadProgress();
function seenGroup(g){ try { return localStorage.getItem('lanternferry.seen.g' + g) === '1'; } catch (e) { return false; } }
function markGroup(g){ try { localStorage.setItem('lanternferry.seen.g' + g, '1'); } catch (e) {} }
/* Cross-device level sync: server stores the highest CLEARED level, while
   local P.unlocked is the next level to play, so server max_level maps to
   unlocked = min(24, max_level + 1). Async, never blocks startup; anonymous
   or failed requests keep local progress only. */
function syncProgressFromServer(){
  try {
    if (!window.PlayMiniProgress || !PlayMiniProgress.getLevel) return;
    const r = PlayMiniProgress.getLevel('lantern-ferry');
    if (!r || typeof r.then !== 'function') return;
    r.then(function(res){
      if (!res || !res.ok || !(res.max_level > 0)) return;
      const unlocked = Math.min(24, res.max_level + 1);
      if (unlocked > P.unlocked){ P.unlocked = unlocked; saveProgress(); renderMap(); }
    }).catch(function(){});
  } catch (e) {}
}

/* ================= SELFTEST ================= */
function verifyLevels(){
  let pass = 0;
  for (const l of LEVELS){
    let ok = false, why = '';
    try {
      const r = simulateSolution(l, l.sol);
      const q = quotaOf(l, null);
      const anchorsOk = l.anchors.length <= 2 && l.anchors.every(i => l.cells[i] === 'a') && l.cells.split('').filter(c => c === 'a').length === l.anchors.length;
      const limitOk = l.limit === l.opt + (l.id <= 9 ? 5 : 3);
      ok = r.won && r.moves === l.opt && r.wonAt === l.opt && l.sol.length === l.opt && anchorsOk && limitOk && q.o[1] === l.quota.o && q.c[1] === l.quota.c && l.cells.length === l.n * l.n && l.start.length === l.cells.length;
      if (!ok) why = JSON.stringify({ won: r.won, moves: r.moves, err: r.error, anchorsOk, limitOk });
    } catch (e) { why = String(e); }
    if (ok) pass++;
    console.log('SELFTEST L' + l.id + ' ' + (ok ? 'PASS' : 'FAIL' + (why ? ' ' + why : '')));
  }
  console.log('SELFTEST SUMMARY ' + pass + '/' + LEVELS.length + (pass === LEVELS.length ? ' ALL PASS' : ' FAILURES'));
  return pass === LEVELS.length;
}

/* ================= EXPORT FOR NODE ================= */
const API = { hintFor, LEVELS, simulateSolution, verifyLevels, applyTap, newState, isWon, solveBFS, makeEndlessLevel, recordWin, starsFor, defaultProgress };
if (typeof document === 'undefined'){ if (typeof module !== 'undefined') module.exports = API; return; }

/* ================= DOM HELPERS ================= */
const $ = id => document.getElementById(id);
const REDUCED = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const now = () => performance.now();
const IMG = { o: 'images/lotus-orange.webp?v=1', c: 'images/lotus-cyan.webp?v=1', k: 'images/lotus-cream.webp?v=1', a: 'images/lotus-anchor.webp?v=1' };

/* ================= AUDIO ================= */
const SND = { tap: 'ui_tap.mp3', back: 'ui_back.mp3', flip: 'tile_select.mp3', drift: 'match_success.mp3', combo: 'combo.mp3', fail: 'match_fail.mp3', settle: 'settle.mp3' };
const base = {}; let bgm = null, gestured = false;
function play(name, vol){
  if (!P.sfx) return;
  try {
    if (!base[name]) base[name] = new Audio('/shared/audio/' + SND[name]);
    const a = base[name].cloneNode(); a.volume = vol == null ? 0.8 : vol;
    const pr = a.play(); if (pr && pr.catch) pr.catch(() => {});
  } catch (e) {}
}
function syncMusic(){
  try {
    if (!bgm){ bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.35; }
    if (P.music && gestured){ const pr = bgm.play(); if (pr && pr.catch) pr.catch(() => {}); } else bgm.pause();
  } catch (e) {}
}
function firstGesture(){ if (gestured) return; gestured = true; syncMusic(); }
['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, firstGesture, { once: false, passive: true }));
document.addEventListener('visibilitychange', () => { if (bgm){ if (document.hidden) bgm.pause(); else syncMusic(); } });

/* ================= STATE ================= */
const G = { mode: 'level', id: 0, def: null, st: null, score: 0, combos: 0, started: false, won: false, over: false, paused: false, focus: 0, kbd: false, round: 1, runScore: 0, timers: [], lock: 0, tiles: [], screen: 'map' };
function later(fn, ms){ const t = setTimeout(fn, ms); G.timers.push(t); return t; }
function clearTimers(){ G.timers.forEach(clearTimeout); G.timers = []; }
function lockUI(){ G.lock = now(); }
const guarded = () => now() - G.lock < 250;

/* ================= TOAST / MODAL ================= */
let toastT = 0;
function toast(msg){ const t = $('lf-toast'); t.textContent = msg; t.classList.add('lf-show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('lf-show'), 1800); }
let modalEl = null;
function closeModal(){ if (modalEl){ modalEl.remove(); modalEl = null; } }
function openModal(html, onAct){
  closeModal(); lockUI();
  const m = document.createElement('div'); m.className = 'lf-modal'; m.innerHTML = '<div class="lf-sheet" role="dialog" aria-modal="true">' + html + '</div>';
  const t0 = now();
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (now() - t0 < 250) return;                 // touch-through guard
    onAct(b.dataset.act, b);
  });
  $('lf-modal-host').appendChild(m); modalEl = m; return m;
}
const starsHtml = (n, s) => '<span class="lf-stars" style="--s:' + (s || 15) + 'px">' + [0, 1, 2].map(i => '<i class="lf-star' + (i < n ? ' on' : '') + '"></i>').join('') + '</span>';
const switchRow = (act, label, on) => '<button class="lf-row" data-act="' + act + '"><span>' + label + '</span><span class="lf-sw' + (on ? ' on' : '') + '"><i></i></span></button>';

/* ================= SCREENS ================= */
function showScreen(s){
  G.screen = s; lockUI();
  $('lf-map').classList.toggle('lf-hidden', s !== 'map');
  $('lf-game').classList.toggle('lf-hidden', s !== 'game');
  document.body.classList.toggle('lf-ingame', s === 'game');
}
function applyLang(){
  document.documentElement.lang = LANG === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(n => { n.textContent = T(n.dataset.i18n); });
  $('lf-coinpill').title = T('coins'); $('lf-ferryimg').alt = T('ferry'); $('lf-pause').setAttribute('aria-label', T('pause')); $('lf-hint').setAttribute('aria-label', T('hint')); $('lf-mute').setAttribute('aria-label', T('sound'));
  renderMap();
  if (G.screen === 'game'){ refreshHud(); $('lf-lvname').textContent = levelTitle(); }
}
function levelTitle(){ return G.mode === 'endless' ? T('endlessName') + ' · ' + T('round', { n: G.round }) : lname(G.id); }

/* ================= MAP ================= */
function lockSvg(){ return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'; }
function renderMap(){
  $('lf-map-coins').textContent = P.coins;
  const play = $('lf-play'); play.querySelector('span').textContent = T('play', { n: P.unlocked });
  $('lf-endless').querySelector('span').textContent = T('endless') + (P.endlessBest ? ' · ' + T('best') + ' ' + P.endlessBest : '');
  let h = '';
  GROUPS.forEach((g, gi) => {
    h += '<h2 class="lf-sec">' + gname(g) + '</h2><div class="lf-levels">';
    for (let id = g.from; id <= g.to; id++){
      const lock = id > P.unlocked, d = diffOf(id);
      h += '<button class="lf-card lf-d-' + d + (lock ? ' lf-locked' : '') + '" data-lv="' + id + '" aria-label="' + T('lvl', { n: id }) + ' ' + lname(id) + '">' +
        '<b>' + (lock ? lockSvg() : id) + '</b><em>' + lname(id) + '</em>' + starsHtml(P.stars[id - 1], 14) + '<span>' + T(d) + '</span></button>';
    }
    h += '</div>';
  });
  $('lf-groups').innerHTML = h;
}
function openLevel(id){
  if (id > P.unlocked){ toast(T('locked')); return; }
  const g = id >= 17 ? 3 : id >= 9 ? 2 : 1;
  if (g > 1 && id === (g === 2 ? 9 : 17) && !seenGroup(g)){
    markGroup(g); lockUI();
    openModal('<div class="lf-intro"><div class="lf-river"><img class="lf-driftlamp" src="images/lotus-orange.webp?v=1" alt=""></div><p class="lf-introtxt">' + T('g' + g) + '</p><h3>' + gname(GROUPS[g - 1]) + '</h3><button class="lf-btn lf-primary" data-act="go">' + T('cont') + '</button></div>',
      () => { closeModal(); startGame(LEVELS[id - 1], 'level'); });
    return;
  }
  startGame(LEVELS[id - 1], 'level');
}

/* ================= GAME: start / board ================= */
function startGame(def, mode){
  clearTimers(); clearHint(); closeModal(); $('lf-fx').innerHTML = '';
  G.mode = mode; G.def = def; G.id = def.id || 0; G.st = newState(def);
  G.score = mode === 'endless' ? G.runScore : 0; G.combos = 0; G.started = true; G.won = false; G.over = false; G.paused = false; G.kbd = false;
  G.focus = def.cells.split('').findIndex(c => c !== '.');
  showScreen('game'); renderBoard(); layout(); refreshHud();
  $('lf-lvname').textContent = levelTitle(); $('lf-lvdiff').textContent = mode === 'endless' ? '∞' : T(diffOf(def.id));
  $('lf-ferryimg').classList.remove('lf-full');
}
function renderBoard(){
  const d = G.def, b = $('lf-board'); b.innerHTML = ''; G.tiles = [];
  b.style.gridTemplateColumns = 'repeat(' + d.n + ',var(--cs))';
  for (let i = 0; i < d.cells.length; i++){
    const ch = d.cells[i];
    if (ch === '.'){ const h = document.createElement('div'); h.className = 'lf-hole'; b.appendChild(h); G.tiles.push(null); continue; }
    const t = document.createElement('button'); t.type = 'button'; t.tabIndex = -1; t.className = 'lf-tile lf-t-' + ch; t.dataset.i = i;
    t.innerHTML = '<span class="lf-face"><img src="' + IMG[ch] + '" alt="" draggable="false"></span><span class="lf-badge"></span>';
    t.setAttribute('aria-label', T('lamp_' + ch));
    b.appendChild(t); G.tiles.push(t); paintTile(i);
  }
}
function paintTile(i){
  const t = G.tiles[i]; if (!t) return;
  t.classList.toggle('lf-lit', !!G.st.lit[i]);
  const fz = G.st.fz[i]; t.classList.toggle('lf-frozen', fz > 0); t.querySelector('.lf-badge').textContent = fz > 0 ? fz : '';
  t.classList.toggle('lf-focus', G.kbd && G.focus === i);
}
function layout(){
  if (!G.def) return;
  const n = G.def.n, col = Math.min(window.innerWidth, 560), gap = n >= 7 ? 3 : n >= 5 ? 6 : 9;
  const top = 196, availW = col - 32, availH = window.innerHeight - top - 56;
  const cs = Math.max(30, Math.floor(Math.min((availW - gap * (n - 1)) / n, (availH - gap * (n - 1)) / n, n <= 3 ? 108 : n === 4 ? 94 : 84)));
  const b = $('lf-board'); b.style.setProperty('--cs', cs + 'px'); b.style.setProperty('--gap', gap + 'px');
}
function movesLeft(){ return G.def.limit - G.st.moves; }
function refreshHud(){
  if (!G.def) return;
  $('lf-moves').textContent = Math.max(0, movesLeft());
  $('score').textContent = G.score;
  $('lf-hud-coins').textContent = P.coins;
  const q = quotaOf(G.def, G.st); let h = '';
  if (q.o[1]) h += '<span class="lf-chip"><i class="lf-dot lf-dot-o"></i>' + q.o[0] + '/' + q.o[1] + '</span>';
  if (q.c[1]) h += '<span class="lf-chip"><i class="lf-dot lf-dot-c"></i>' + q.c[0] + '/' + q.c[1] + '</span>';
  $('lf-quota').innerHTML = h;
  $('lf-music-ic').classList.toggle('lf-off', !P.music && !P.sfx);
}

/* ================= GAME: tapping ================= */
function canPlay(){ return G.screen === 'game' && G.started && !G.won && !G.over && !G.paused && !modalEl; }
function tapCell(i){
  if (!canPlay()) return null;
  const d = G.def, r = applyTap(d, G.st, i);
  if (!r) return null;
  const tile = G.tiles[i];
  if (r.frozen){ tile.classList.remove('lf-shake'); void tile.offsetWidth; tile.classList.add('lf-shake'); play('tap', 0.4); return r; }
  clearHint();
  const fast = REDUCED();
  r.flipped.forEach((j, k) => {
    const delay = fast ? 0 : k * 40;
    setTimeout(() => {
      const t = G.tiles[j]; if (!t) return;
      if (!fast){ t.classList.remove('lf-flip'); void t.offsetWidth; t.classList.add('lf-flip'); }
      paintTile(j);
    }, delay);
  });
  play('flip', 0.8); if (r.flipped.length > 1) setTimeout(() => play('flip', 0.3), 40);
  // frozen counters on anchors that only ticked down
  d.anchors.forEach(a => paintTile(a));
  if (r.lit.length >= 4){
    G.score += 150; G.combos++; play('combo', 0.7); halo(i); say(T('combo'));
  }
  refreshHud();
  if (isWon(d, G.st)){ G.won = true; later(winSequence, fast ? 200 : 40 * 5 + 160); }
  else if (movesLeft() <= 0){ G.over = true; later(loseSequence, 520); }
  return r;
}
let hintRing = null, hintTimer = 0;
function clearHint(){ clearTimeout(hintTimer); if (hintRing){ hintRing.remove(); hintRing = null; } }
function hintNext(){ return (G.def && G.st && !G.won) ? hintFor(G.def, G.st) : -1; }
function showHint(){
  if (!canPlay()) return;
  const i = hintNext(); if (i < 0 || !G.tiles[i]) return;     // free: no move, no score, no state change
  clearHint();
  const ring = document.createElement('span'); ring.className = 'lf-hintring'; G.tiles[i].appendChild(ring); hintRing = ring;
  hintTimer = setTimeout(clearHint, 1500);
  toast(T('hintToast')); play('tap', 0.4);
}
function halo(i){
  if (REDUCED()) return;
  const t = G.tiles[i], bR = $('lf-board').getBoundingClientRect(), r = t.getBoundingClientRect();
  const h = document.createElement('div'); h.className = 'lf-halo';
  const s = r.width * 2.2;
  h.style.cssText = 'left:' + (r.left - bR.left + r.width / 2 - s / 2) + 'px;top:' + (r.top - bR.top + r.height / 2 - s / 2) + 'px;width:' + s + 'px;height:' + s + 'px';
  $('lf-board').appendChild(h); setTimeout(() => h.remove(), 200);
}
function say(msg){ const s = $('status'); s.textContent = msg; s.classList.remove('lf-pop'); void s.offsetWidth; s.classList.add('lf-pop'); }

/* ================= GAME: win / lose ================= */
function winSequence(){
  const d = G.def, fr = $('lf-ferryimg').getBoundingClientRect(), fx = fr.left + fr.width / 2, fy = fr.top + fr.height / 2;
  const list = [];
  for (let i = 0; i < d.cells.length; i++) if (isTarget(d.cells[i])) list.push(i);
  list.sort((a, b) => { const ra = G.tiles[a].getBoundingClientRect(), rb = G.tiles[b].getBoundingClientRect(); return Math.hypot(ra.left - fx, ra.top - fy) - Math.hypot(rb.left - fx, rb.top - fy); });
  play('drift', 0.8);
  const fast = REDUCED(); let arrived = 0;
  list.forEach((i, k) => {
    const t = G.tiles[i], r = t.getBoundingClientRect(), delay = k * 90, dur = 700;
    const mk = (ghost) => {
      const c = document.createElement('div'); c.className = 'lf-drift' + (ghost ? ' lf-trail' : '') + ' lf-g-' + d.cells[i];
      c.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;background-image:url(' + IMG[d.cells[i]] + ')';
      $('lf-fx').appendChild(c);
      const dx = fx - (r.left + r.width / 2), dy = fy - (r.top + r.height / 2), frames = [];
      if (fast){ frames.push({ opacity: 1 }, { opacity: 0 }); }
      else for (let s = 0; s <= 10; s++){
        const u = s / 10, e = u * u * (3 - 2 * u);
        frames.push({ transform: 'translate(' + (dx * e) + 'px,' + (dy * e + Math.sin(u * Math.PI * 4) * 7 * (1 - u)) + 'px) scale(' + (1 - 0.72 * e) + ')', opacity: u > 0.85 ? (1 - u) / 0.15 : 1, offset: u });
      }
      c.animate(frames, { duration: fast ? 450 : dur, delay: (fast ? 0 : delay) + (ghost ? 80 : 0), easing: 'ease-in-out', fill: 'both' });
    };
    mk(false); if (!fast) mk(true);
    t.style.visibility = 'hidden';
    later(() => {
      arrived++; G.score += 100; refreshHud(); $('lf-ferryimg').classList.add('lf-pulse');
      later(() => $('lf-ferryimg').classList.remove('lf-pulse'), 200);
      if (arrived === list.length) $('lf-ferryimg').classList.add('lf-full');
    }, (fast ? 450 : dur) + delay - 40);
  });
  const total = (fast ? 450 : 700) + (list.length - 1) * (fast ? 0 : 90);
  later(() => finishWin(list.length), total + 350);
}
function finishWin(ferried){
  const d = G.def, moves = G.st.moves, left = d.limit - moves, bonus = left * 50;
  G.score += bonus;
  const stars = G.mode === 'level' ? starsFor(moves, d.opt) : 0;
  const coinGain = G.mode === 'level' ? stars * 10 + 5 : 5;
  P.coins += coinGain;
  let newBest = false;
  if (G.mode === 'level'){
    recordWin(P, G.id, stars, G.score);
    if (window.PlayMiniProgress){ const _pr = PlayMiniProgress.reportLevel('lantern-ferry', G.id); if (_pr && _pr.catch) _pr.catch(function(){}); }
  }
  else { G.runScore = G.score; if (G.score > P.endlessBest){ P.endlessBest = G.score; newBest = true; } }
  saveProgress(); refreshHud();
  const last = G.mode === 'level' && G.id === 24;
  const row = (a, b) => '<div class="lf-line"><span>' + a + '</span><b>' + b + '</b></div>';
  let h = '<h2 class="lf-h">' + T('winT') + '</h2>' + (G.mode === 'level' ? '<div class="lf-bigstars" id="lf-bs">' + starsHtml(0, 60) + '</div>' : '<p class="lf-sm">' + T('round', { n: G.round }) + '</p>') +
    '<div class="lf-lines">' + row(T('bLamps'), '+' + ferried * 100) + row(T('bMoves'), '+' + bonus) + row(T('bCombo'), '+' + G.combos * 150) + row(T('bTotal'), G.score) + row(T('coins'), '+' + coinGain) + '</div>' + (newBest ? '<p class="lf-best">' + T('newBest') + '</p>' : '');
  if (G.mode === 'endless') h += '<button class="lf-btn lf-primary" data-act="next">' + T('nextRound') + '</button><button class="lf-btn lf-secondary" data-act="levels">' + T('levels') + '</button>';
  else h += (last ? '' : '<button class="lf-btn lf-primary" data-act="next">' + T('next') + '</button>') + '<button class="lf-btn ' + (last ? 'lf-primary' : 'lf-secondary') + '" data-act="' + (last ? 'levels' : 'retry') + '">' + (last ? T('levels') : T('retry')) + '</button>' + (last ? '' : '<button class="lf-btn lf-ghost" data-act="levels">' + T('levels') + '</button>');
  openModal(h, act => { play('tap', 0.6); resultAct(act); });
  if (G.mode === 'level'){
    for (let s = 0; s < stars; s++){
      later(() => { const el = document.querySelectorAll('#lf-bs .lf-star')[s]; if (el) el.classList.add('on'); play('settle', 0.7); }, 350 + s * 350);
    }
  } else later(() => play('settle', 0.7), 300);
  G.lastStars = stars;
}
function loseSequence(){
  play('fail', 0.8);
  if (G.mode === 'endless'){
    let nb = false; if (G.score > P.endlessBest){ P.endlessBest = G.score; nb = true; saveProgress(); }
    openModal('<h2 class="lf-h">' + T('overT') + '</h2><p class="lf-sm">' + T('overS', { n: G.round }) + '</p><div class="lf-lines"><div class="lf-line"><span>' + T('bTotal') + '</span><b>' + G.score + '</b></div><div class="lf-line"><span>' + T('best') + '</span><b>' + P.endlessBest + '</b></div></div>' + (nb ? '<p class="lf-best">' + T('newBest') + '</p>' : '') +
      '<button class="lf-btn lf-primary" data-act="newrun">' + T('retry') + '</button><button class="lf-btn lf-secondary" data-act="levels">' + T('levels') + '</button>', act => { play('tap', 0.6); resultAct(act); });
    return;
  }
  openModal('<h2 class="lf-h">' + T('loseT') + '</h2><p class="lf-sm">' + T('loseS') + '</p><button class="lf-btn lf-primary" data-act="retry">' + T('retry') + '</button><button class="lf-btn lf-secondary" data-act="levels">' + T('levels') + '</button>', act => { play('tap', 0.6); resultAct(act); });
}
function resultAct(act){
  if (act === 'retry') restart();
  else if (act === 'next'){ if (G.mode === 'endless'){ G.round++; startGame(makeEndlessLevel(G.round), 'endless'); } else { closeModal(); openLevel(Math.min(24, G.id + 1)); } }
  else if (act === 'newrun') startEndless();
  else if (act === 'levels') toMap();
}
function restart(){ if (G.mode === 'endless'){ G.runScore = G.mode === 'endless' ? G.runScore : 0; startGame(G.def, 'endless'); } else startGame(LEVELS[G.id - 1], 'level'); }
function toMap(){ clearTimers(); closeModal(); G.started = false; $('lf-fx').innerHTML = ''; showScreen('map'); renderMap(); }
function startEndless(){ G.round = 1; G.runScore = 0; startGame(makeEndlessLevel(1), 'endless'); }

/* ================= PAUSE ================= */
function openPause(){
  if (!canPlay()) return;
  G.paused = true; play('tap', 0.6);
  const build = () => '<h2 class="lf-h">' + T('pause') + '</h2><button class="lf-btn lf-primary" data-act="cont">' + T('cont') + '</button><button class="lf-btn lf-secondary" data-act="restart">' + T('restart') + '</button><button class="lf-btn lf-secondary" data-act="levels">' + T('back') + '</button>' +
    '<div class="lf-rows">' + switchRow('music', T('music'), P.music) + switchRow('sfx', T('sound'), P.sfx) + '</div>';
  const handler = (act) => {
    if (act === 'cont'){ play('tap', 0.6); G.paused = false; closeModal(); }
    else if (act === 'restart'){ play('tap', 0.6); restart(); }
    else if (act === 'levels'){ play('back', 0.7); toMap(); }
    else if (act === 'music' || act === 'sfx'){
      if (act === 'music') P.music = !P.music; else P.sfx = !P.sfx;
      saveProgress(); syncMusic(); play('tap', 0.6); refreshHud();
      const sheet = modalEl.querySelector('.lf-sheet'); sheet.innerHTML = build();
    }
  };
  openModal(build(), handler);
}
function toggleMute(){
  const allOn = P.music || P.sfx; P.music = P.sfx = !allOn; saveProgress(); syncMusic(); refreshHud(); play('tap', 0.5);
}

/* ================= INPUT ================= */
function tileFromPoint(x, y){
  let el = document.elementFromPoint(x, y); el = el && el.closest ? el.closest('.lf-tile') : null;
  return el ? +el.dataset.i : -1;
}
function bind(){
  const board = $('lf-board');
  board.addEventListener('pointerdown', e => {
    if (guarded() || !canPlay()) return;
    const i = tileFromPoint(e.clientX, e.clientY); if (i < 0) return;
    e.preventDefault(); G.kbd = false; if (G.tiles[G.focus]) paintTile(G.focus); G.focus = i; tapCell(i);
  });
  $('lf-groups').addEventListener('click', e => { const c = e.target.closest('[data-lv]'); if (!c || guarded()) return; play('tap', 0.6); openLevel(+c.dataset.lv); });
  $('lf-play').addEventListener('click', () => { if (guarded()) return; play('tap', 0.6); openLevel(P.unlocked); });
  $('lf-endless').addEventListener('click', () => { if (guarded()) return; play('tap', 0.6); startEndless(); });
  window.addEventListener('storage', e => { if (e.key === 'playmini_lang'){ try { const v = localStorage.getItem('playmini_lang'); LANG = (v && String(v).toLowerCase().indexOf('zh') === 0) ? 'zh' : 'en'; } catch (x) {} applyLang(); } });
  $('lf-pause').addEventListener('click', () => { if (guarded()) return; openPause(); });
  $('lf-hint').addEventListener('click', () => { if (guarded()) return; showHint(); });
  $('lf-mute').addEventListener('click', () => { if (guarded()) return; toggleMute(); });
  document.querySelector('.lf-back').addEventListener('click', () => play('back', 0.6));
  window.addEventListener('resize', layout);
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!canPlay()) return;
    const d = G.def, n = d.n, k = e.key; let dr = 0, dc = 0;
    if (k === 'ArrowUp') dr = -1; else if (k === 'ArrowDown') dr = 1; else if (k === 'ArrowLeft') dc = -1; else if (k === 'ArrowRight') dc = 1;
    if (dr || dc){
      e.preventDefault(); G.kbd = true;
      let r = (G.focus / n) | 0, c = G.focus % n; r += dr; c += dc;
      while (r >= 0 && r < n && c >= 0 && c < n && d.cells[r * n + c] === '.'){ r += dr; c += dc; }
      const old = G.focus; if (r >= 0 && r < n && c >= 0 && c < n) G.focus = r * n + c;
      paintTile(old); paintTile(G.focus); return;
    }
    if (k === ' ' || k === 'Enter'){ e.preventDefault(); G.kbd = true; tapCell(G.focus); paintTile(G.focus); return; }
    if (k === 'r' || k === 'R'){ e.preventDefault(); play('tap', 0.5); restart(); return; }
    if (k === 'Escape'){ e.preventDefault(); play('back', 0.7); toMap(); }
  });
}

/* ================= INIT + TEST HOOKS ================= */
window.__lanternFerry = Object.assign({}, API, {
  hintNext: () => hintNext(),
  startLevel: id => { G.lock = 0; startGame(LEVELS[id - 1], 'level'); },
  startEndless: () => { G.lock = 0; startEndless(); },
  tapCell: i => { G.lock = 0; return tapCell(i); },
  state: () => ({ mode: G.mode, id: G.id, round: G.round, score: G.score, moves: G.st && G.st.moves, won: G.won, over: G.over, def: G.def, stars: G.lastStars, progress: P, screen: G.screen, modal: !!modalEl }),
  clickModal: act => { const b = modalEl && modalEl.querySelector('[data-act="' + act + '"]'); if (b){ G.lock = 0; b.dispatchEvent(new MouseEvent('click', { bubbles: true })); } return !!b; },
  progressKey: PKEY
});
function init(){
  bind(); applyLang(); showScreen('map'); layout();
  syncProgressFromServer();
  if (/[?&]selftest=1/.test(location.search)) verifyLevels();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

})();
