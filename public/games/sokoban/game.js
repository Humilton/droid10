/* Sokoban on PlayMini.
 * Core logic (constants, utils, Sokoban class) follows Sokoban.js by Tania Rascia,
 * https://github.com/taniarascia/sokoban (MIT License, Copyright (c) 2021 Tania Rascia;
 * full text in LICENSE in this folder). Original game by Hiroyuki Imabayashi (1981).
 * No move, push, or win rule was changed; only drawing and site wiring were rewritten.
 */
var EMPTY = 'empty';
var WALL = 'wall';
var BLOCK = 'block';
var SUCCESS_BLOCK = 'success_block';
var VOID = 'void';
var PLAYER = 'player';
var directions = { up: 'up', down: 'down', left: 'left', right: 'right' };
var keys = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', a: 'left', s: 'down', d: 'right',
  W: 'up', A: 'left', S: 'down', D: 'right'
};
var CELL = 64;
var colors = {
  empty: { fill: '#ded7b3', stroke: '#ded7b3' },
  wall: { fill: '#868687', stroke: '#505051' },
  block: { fill: '#d9ae0a', stroke: '#C79300' },
  success_block: { fill: '#4ccd5a', stroke: '#3ca448' },
  void: { fill: '#dfbbb1', stroke: '#ca8e7d' },
  player: { fill: '#4f99e8', stroke: '#3f7ab9' }
};
// '#' wall, ' ' floor, '.' target, '$' box, '*' box on target, '@' player, '+' player on target; rows joined by '|'
var LEVELS = [
  '#######|#     #|#.    #|# $ $ #|# @  .#|#######',
  '#######|# @.  #|# $   #|#  $ .#|#     #|#######',
  '#######|# $ . #|# @   #|# $   #|#  .  #|#######',
  '#######|#     #|#   $@#|#.  $ #|#    .#|#######',
  '#######|#     #|#  $ .#|#   $@#|#.    #|#######',
  '#######|#     #|# $   #|#  #$.#|#  #@ #|#   . #|#######',
  '#######|#     #|# @ $ #|# $  .#|#     #|### . #|#######',
  '#######|#    .#|#     #|#. ## #|#  $@$#|#     #|#######',
  '########|# #    #|#.#  $ #|# $ .  #|#   $@.#|#      #|########',
  '########|#  . . #|#   $  #|#@$   ##|# .  $ #|#      #|########',
  '########|#+ #   #|#$$ .  #|#      #|# $    #|# .    #|########',
  '########|#.   $@#|#  #.$ #|#  ##  #|#$   ###|#.   $.#|########',
  '########|#@$  . #|##$ #  #|# .$#$ #|#    . #|#  .#  #|########',
  '#########|#       #|#    #$##|#  $ #+##|#     $ #|# $.    #|# .    .#|#########',
  '#########|#      ##|#       #|#   . . #|#$ $   .#|#.  ##$$#|#    .$@#|#########',
  '#######|#.  @ #|#   $##|#    ##|# $   #|#    .#|#######',
  '########|#      #|# $   .#|#  . ###|# $  $@#|# .    #|########',
  '########|#      #|#   .$ #|# $    #|#     .#|# #  $@#|#     .#|########',
  '########|#   .  #|#      #|#  $  .#|# # #$ #|# $  + #|#      #|########',
  '########|#.     #|#     ##|#  $   #|# $  $@#|#   # .#|# . #  #|########',
  '########|#    . #|#. $+$ #|#   #  #|# $ #$ #|## .   #|########',
  '#########|#  . .  #|# .   $ #|#   $+###|# $  $  #|#       #|#       #|#########',
  '#########|#       #|# $     #|# #@ .$ #|#. $    #|#    .$.#|#       #|#########',
  '#########|#. .    #|#$  $   #|# $..   #|#     . #|#  $##$ #|# #@#   #|#########',
  '#########|#    .  #|#    $# #|# ##$   #|#   .  .#|# ##.$ $#|# .   $@#|#########',
  '########|#      #|#      #|# $  .##|#.# $$ #|#. . $@#|########',
  '#######|#     #|# .#$ #|#  #  #|#   $@#|#.    #|#######',
  '########|#.     #|#  $@  #|# . $###|#  $   #|#.     #|########',
  '########|#   .  #|#   $ .#|#  #   #|# $  $@#|#      #|# #   .#|########',
  '#########|#       #|#     $ #|##   .  #|#     $@#|#    $  #|#.    #.#|#########',
  '#########|#       #|#     $ #|#  .$   #|## .@   #|##    $ #|## .    #|#########',
  '#########|#.      #|#       #|#  $    #|# @$  . #|# $  .  #|#  #    #|#########',
  '#########|#  .    #|#     $ #|#.$   $ #|#   $.  #|#   @   #|###    .#|#########',
  '#########|#.      #|# @$   ##|#  .  $.#|# $    ##|# $     #|#    .  #|#########',
  '#########|# #. .  #|#       #|# .$    #|#.      #|#$$#$   #|# @#    #|#########',
  '#########|# @#    #|#$$#  $ #|#.      #|#     # #|#  .$  .#|#.      #|#########',
  '#########|#      .#|# $ $   #|#..  # .#|#    #  #|#$$## $ #|#@. #   #|#########',
  '########|#      #|# $  ###|#   @  #|#$  $  #|#.#   .#|#     .#|########',
  '#########|# . #   #|#  @# $ #|#. $    #|#  .    #|#    $  #|#  #    #|#########',
  '#########|#.  .   #|# #  $+ #|#   ##  #|#       #|# $   $ #|#       #|#########',
  '#########|#    .  #|#.   .  #|# $$    #|#  @  # #|# $#    #|#       #|#########',
  '#########|# .   @ #|#    $$ #|#       #|#  $  # #|#  #  # #|#   .  .#|#########',
  '#########|# ...   #|#       #|#  $    #|#    $  #|#   $@  #|#   # # #|#########',
  '#########|#       #|#   $   #|#       #|###   . #|#@$  $  #|# #   ..#|#########',
  '########|#.   ..#|# $    #|#   $  #|#@$  $ #|# ##.  #|########',
  '#########|#    .  #|#.# $   #|# # #$  #|#      .#|# .$  $@#|#       #|#########',
  '#########|#. $    #|#   #   #|#.  #   #|##$ $ . #|#@$ .  ##|# $    .#|#########',
  '#########|#   .  ##|#    ..##|# $  $ .#|#   $ ###|#   $@  #|#       #|#########',
  '#########|#       #|#  $  $ #|#    ## #|#       #|#. .##  #|#@$    .#|#########',
  '  ##### |###   # |#.@$  # |### $.# |#.##$ # |# # . ##|#$ *$$.#|#   .  #|########'
];
var PARS = [4,4,4,6,6,6,6,6,6,6,6,7,7,7,7,8,8,8,8,8,8,8,8,8,8,9,10,10,10,10,10,10,10,10,10,11,11,12,12,12,12,12,12,12,12,12,13,14,16,12];
var ENDLESS = [
  '########|#      #|# .@   #|#  $ $.#|#$     #|#.    ##|########',
  '########|#      #|#.  $@ #|#   .. #|# $ $  #|#    # #|########',
  '########|# . .  #|# $    #|# +$   #|#  $   #|#   ## #|########',
  '########|#   .  #|#  $@  #|#$##$  #|#      #|#.  .  #|########',
  '#########|#       #|# ..   ##|# $  ## #|# @$    #|#  $  . #|#       #|#########',
  '#########|# #  #  #|#       #|#  $. . #|#   @$  #|# $  .  #|#       #|#########',
  '#########|#     . #|#   $+$ #|#   . # #|#       #|#   $  ##|#       #|#########',
  '#########|##      #|##      #|# $.    #|#@$     #|# #   . #|# # .$  #|#########',
  '#########|#       #|#       #|#. $ .$.#|# $@#.  #|# ### $ #|#       #|#########',
  '########|#     .#|##     #|# $    #|#+$    #|#.$    #|########',
  '########|#. @   #|#  $   #|#  .#$ #|# $.#  #|#      #|########',
  '########|#      #|#  $$  #|# .   .#|#  @$  #|# .    #|########',
  '#########|# .     #|#   .   #|#   $.  #|## $ .$ #|#    $@ #|# ##    #|#########',
  '########|#  @   #|# $$$  #|#    # #|#   .. #|#  .   #|########',
  '#########|#   #   #|# @ $   #|# $     #|#.  $   #|#.   .  #|#       #|#########',
  '#########|#      .#|#.   .  #|#   $ $ #|#   $@  #|#       #|#       #|#########',
  '#########|#   .   #|#    .  #|# $ .   #|#   @$  #|# $     #|#       #|#########',
  '#########|#.$.    #|# .   $ #|#   ##  #|#  $@$  #|#   # . #|#       #|#########',
  '#########|#      .#|#  . $. #|#    $  #|#  $@$  #|#  .    #|# ##    #|#########',
  '#########|#       #|#   $ # #|# .$  $.#|#       #|# . # $ #|# .   @ #|#########'
];
var EPARS = [4,6,6,6,6,6,6,7,7,8,8,8,8,10,10,10,10,10,10,12];
var curMap = LEVELS[0], curT = [], totalBoxes = 0;

function isBlock(cell) { return [BLOCK, SUCCESS_BLOCK].indexOf(cell) !== -1; }
function isTraversible(cell) { return [EMPTY, VOID].indexOf(cell) !== -1; }
function isWall(cell) { return [WALL].indexOf(cell) !== -1; }
function isVoid(cell) { return [VOID, SUCCESS_BLOCK].indexOf(cell) !== -1; }
function getX(x, direction, spaces) {
  spaces = spaces || 1;
  if (direction === 'up' || direction === 'down') { return x; }
  if (direction === 'right') { return x + spaces; }
  if (direction === 'left') { return x - spaces; }
}
function getY(y, direction, spaces) {
  spaces = spaces || 1;
  if (direction === 'left' || direction === 'right') { return y; }
  if (direction === 'down') { return y + spaces; }
  if (direction === 'up') { return y - spaces; }
}
function generateGameBoard(options) {
  var s = options.map || LEVELS[(options.level || 1) - 1], rows = s.split('|'), w = 0, b = [], t = [];
  rows.forEach(function (r) { w = Math.max(w, r.length); });
  totalBoxes = 0;
  rows.forEach(function (r) {
    var br = [], tr = [];
    for (var x = 0; x < w; x++) {
      var ch = r.charAt(x) || ' ', c = EMPTY, tg = false;
      if (ch === '#') { c = WALL; }
      else if (ch === '.') { c = VOID; tg = true; }
      else if (ch === '$') { c = BLOCK; totalBoxes++; }
      else if (ch === '*') { c = SUCCESS_BLOCK; tg = true; totalBoxes++; }
      else if (ch === '@') { c = PLAYER; }
      else if (ch === '+') { c = PLAYER; tg = true; }
      br.push(c); tr.push(tg);
    }
    b.push(br); t.push(tr);
  });
  curT = t;
  return b;
}
function countBlocks(blockCount, y, x, direction, board) {
  if (isBlock(board[y][x])) {
    blockCount++;
    return countBlocks(blockCount, getY(y, direction), getX(x, direction), direction, board);
  }
  return blockCount;
}

// ---- Visual effects state (drawing only) ----
var fx = { offs: null, t0: 0, dur: 1, flash: {}, parts: [], face: 'down' };
var IMG = {};
['wall', 'crate', 'crate-done', 'player', 'target'].forEach(function (n) {
  var im = new Image();
  im.onload = function () { if (typeof sokobanRef !== 'undefined' && sokobanRef) { sokobanRef.render(); } };
  im.src = 'images/tiles/' + n + '.webp';
  IMG[n] = im;
});
var sokobanRef = null;
function imgOk(n) { var im = IMG[n]; return !!(im && im.complete && im.naturalWidth > 0); }
function isDark() { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); }
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function offOf(x, y) {
  if (!fx.offs) { return [0, 0]; }
  var o = fx.offs[y + ',' + x];
  if (!o) { return [0, 0]; }
  var p = Math.min(1, (performance.now() - fx.t0) / fx.dur), k = (1 - p) * (1 - p);
  return [o[0] * k, o[1] * k];
}
// fallback shapes (original paintCell drawing, 75-unit design scaled to CELL)
function shapeFB(c, cell, ox, oy) {
  var dk = isDark(), m = 75, px = 0, py = 0, cx, cy;
  c.save(); c.translate(ox, oy); c.scale(CELL / 75, CELL / 75);
  if (cell === WALL) {
    rr(c, px + 2, py + 2, m - 4, m - 4, 10);
    c.fillStyle = dk ? '#636366' : '#b4b6bc'; c.fill();
    c.strokeStyle = dk ? '#48484a' : '#8e9097'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = dk ? 'rgba(0,0,0,.35)' : 'rgba(0,0,0,.18)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(px + 6, py + 26); c.lineTo(px + 69, py + 26);
    c.moveTo(px + 6, py + 50); c.lineTo(px + 69, py + 50);
    c.moveTo(px + 30, py + 6); c.lineTo(px + 30, py + 26);
    c.moveTo(px + 48, py + 26); c.lineTo(px + 48, py + 50);
    c.moveTo(px + 30, py + 50); c.lineTo(px + 30, py + 69);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.3)'; rr(c, px + 6, py + 6, 22, 5, 2.5); c.fill();
  } else if (cell === VOID) {
    cx = px + m / 2; cy = py + m / 2;
    c.beginPath(); c.arc(cx, cy, 16, 0, 2 * Math.PI);
    c.lineWidth = 7; c.strokeStyle = '#ff3b30'; c.stroke();
    c.beginPath(); c.arc(cx, cy, 4, 0, 2 * Math.PI); c.fillStyle = 'rgba(255,59,48,.4)'; c.fill();
  } else if (cell === BLOCK || cell === SUCCESS_BLOCK) {
    var col = colors[cell];
    rr(c, px + 6, py + 6, m - 12, m - 12, 12);
    c.fillStyle = col.fill; c.fill();
    c.lineWidth = 4; c.strokeStyle = col.stroke; c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(px + 11, py + 27); c.lineTo(px + 64, py + 27);
    c.moveTo(px + 11, py + 48); c.lineTo(px + 64, py + 48);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.42)'; rr(c, px + 12, py + 11, 36, 6, 3); c.fill();
    if (cell === SUCCESS_BLOCK) {
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(px + 26, py + 39); c.lineTo(px + 34, py + 47); c.lineTo(px + 50, py + 30); c.stroke();
      c.lineCap = 'butt';
    }
  } else if (cell === PLAYER) {
    cx = px + m / 2; cy = py + m / 2;
    var f = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[fx.face] || [0, 1];
    c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.ellipse(cx, cy + 24, 20, 6, 0, 0, 2 * Math.PI); c.fill();
    c.beginPath(); c.arc(cx, cy, 25, 0, 2 * Math.PI);
    c.fillStyle = colors.player.fill; c.fill(); c.lineWidth = 4; c.strokeStyle = colors.player.stroke; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(cx - 9, cy - 15, 9, 5, -0.5, 0, 2 * Math.PI); c.fill();
    [-9, 9].forEach(function (dx) {
      c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + dx + f[0] * 2, cy - 2 + f[1] * 2, 7, 0, 2 * Math.PI); c.fill();
      c.fillStyle = '#1c1c1e'; c.beginPath(); c.arc(cx + dx + f[0] * 4, cy - 2 + f[1] * 4, 3.5, 0, 2 * Math.PI); c.fill();
    });
  }
  c.restore();
}

function Sokoban(options) {
  this.canvas = document.querySelector('canvas');
  this.context = this.canvas.getContext('2d');
  this.board = generateGameBoard({ map: options.map, level: options.level });
  this.sizeTo();
}
Sokoban.prototype.sizeTo = function () {
  var h = this.board.length, w = this.board[0].length, bd = document.getElementById('board');
  if (this.canvas.width !== w * CELL || this.canvas.height !== h * CELL) {
    this.canvas.width = w * CELL; this.canvas.height = h * CELL;
  }
  if (bd) { bd.style.setProperty('--cols', w); bd.style.setProperty('--rows', h); }
};
Sokoban.prototype.paintCell = function (context, cell, x, y) {
  var c = context, m = CELL, dk = isDark(), px = x * m, py = y * m, o, nm;
  if (cell === WALL || cell === EMPTY || cell === VOID) {
    c.fillStyle = dk ? ((x + y) % 2 ? '#2c2c2e' : '#262628') : ((x + y) % 2 ? '#f4eed8' : '#efe8cf');
    c.fillRect(px, py, m, m);
    if (cell === WALL) {
      if (imgOk('wall')) { c.drawImage(IMG.wall, px, py, m, m); } else { shapeFB(c, WALL, px, py); }
    }
    if (cell === VOID) {
      if (imgOk('target')) { c.drawImage(IMG.target, px, py, m, m); } else { shapeFB(c, VOID, px, py); }
    }
    return;
  }
  o = offOf(x, y);
  px += o[0] * m; py += o[1] * m;
  nm = cell === BLOCK ? 'crate' : (cell === SUCCESS_BLOCK ? 'crate-done' : 'player');
  if (imgOk(nm)) { c.drawImage(IMG[nm], px, py, m, m); } else { shapeFB(c, cell, px, py); }
};
Sokoban.prototype.render = function (options) {
  options = options || {};
  if (options.restart) { this.board = generateGameBoard({ map: curMap }); this.sizeTo(); }
  var self = this, c = this.context, now = performance.now();
  c.clearRect(0, 0, this.canvas.width, this.canvas.height);
  this.board.forEach(function (row, y) {
    row.forEach(function (cell, x) {
      var t = cell === WALL ? WALL : (curT[y] && curT[y][x] ? VOID : EMPTY);
      self.paintCell(c, t, x, y);
    });
  });
  this.board.forEach(function (row, y) {
    row.forEach(function (cell, x) { if (isBlock(cell)) { self.paintCell(c, cell, x, y); } });
  });
  this.board.forEach(function (row, y) {
    row.forEach(function (cell, x) { if (cell === PLAYER) { self.paintCell(c, cell, x, y); } });
  });
  Object.keys(fx.flash).forEach(function (k) {
    var t = (now - fx.flash[k]) / 600;
    if (t >= 0 && t < 1) {
      var p = k.split(',');
      c.fillStyle = 'rgba(76,205,90,' + (0.7 * (1 - t)).toFixed(3) + ')';
      c.beginPath(); c.arc(+p[1] * CELL + CELL / 2, +p[0] * CELL + CELL / 2, 19 + 31 * t, 0, 2 * Math.PI); c.fill();
    }
  });
  fx.parts.forEach(function (q) {
    c.save(); c.globalAlpha = Math.max(0, Math.min(1, q.life / q.max * 1.5));
    c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = q.c;
    if (q.star) {
      c.beginPath();
      for (var i = 0; i < 8; i++) { var rad = i % 2 ? q.s * 0.4 : q.s; c.lineTo(Math.cos(i * Math.PI / 4) * rad, Math.sin(i * Math.PI / 4) * rad); }
      c.closePath(); c.fill();
    } else { c.fillRect(-q.s / 2, -q.s / 3, q.s, q.s * 0.66); }
    c.restore();
  });
};
Sokoban.prototype.findPlayerCoords = function () {
  var y = -1;
  for (var i = 0; i < this.board.length; i++) {
    if (this.board[i].indexOf(PLAYER) !== -1) { y = i; break; }
  }
  var x = this.board[y].indexOf(PLAYER);
  return {
    x: x, y: y,
    above: this.board[y - 1][x],
    below: this.board[y + 1][x],
    sideLeft: this.board[y][x - 1],
    sideRight: this.board[y][x + 1]
  };
};
Sokoban.prototype.movePlayer = function (playerCoords, direction) {
  this.board[playerCoords.y][playerCoords.x] = curT[playerCoords.y][playerCoords.x] ? VOID : EMPTY;
  this.board[getY(playerCoords.y, direction, 1)][getX(playerCoords.x, direction, 1)] = PLAYER;
};
Sokoban.prototype.movePlayerAndBoxes = function (playerCoords, direction) {
  var newPlayerY = getY(playerCoords.y, direction, 1);
  var newPlayerX = getX(playerCoords.x, direction, 1);
  var newBoxY = getY(playerCoords.y, direction, 2);
  var newBoxX = getX(playerCoords.x, direction, 2);
  if (isWall(this.board[newBoxY][newBoxX])) { return; }
  var blocksInARow = 0;
  if (isBlock(this.board[newBoxY][newBoxX])) {
    blocksInARow = countBlocks(1, newBoxY, newBoxX, direction, this.board);
    var nextBlock =
      this.board[getY(newPlayerY, direction, blocksInARow)][
        getX(newPlayerX, direction, blocksInARow)
      ];
    if (isTraversible(nextBlock)) {
      for (var i = 0; i < blocksInARow; i++) {
        this.board[getY(newBoxY, direction, i)][getX(newBoxX, direction, i)] =
          curT[getY(newBoxY, direction, i)][getX(newBoxX, direction, i)]
            ? SUCCESS_BLOCK
            : BLOCK;
      }
      this.movePlayer(playerCoords, direction);
    }
  } else {
    this.board[newBoxY][newBoxX] = curT[newBoxY][newBoxX] ? SUCCESS_BLOCK : BLOCK;
    this.movePlayer(playerCoords, direction);
  }
};
Sokoban.prototype.move = function (playerCoords, direction) {
  var adjacentCell = {};
  adjacentCell[directions.up] = playerCoords.above;
  adjacentCell[directions.down] = playerCoords.below;
  adjacentCell[directions.left] = playerCoords.sideLeft;
  adjacentCell[directions.right] = playerCoords.sideRight;
  if (isTraversible(adjacentCell[direction])) { this.movePlayer(playerCoords, direction); }
  if (isBlock(adjacentCell[direction])) { this.movePlayerAndBoxes(playerCoords, direction); }
};

// ---- PlayMini site wiring ----
(function () {
  var sokoban = new Sokoban({ map: curMap });
  sokobanRef = sokoban;
  var started = false, won = false, paused = false, moves = 0, pushes = 0, recordBroken = false, helpOpen = false;
  var history = [], seen = {}, shown = 0, statusKey = 'press', raf = 0, lastSwipe = 0, guardUntil = 0, ovAt = 0, streak = 0;
  var level = 1, mode = 'level', cur = { map: LEVELS[0], par: PARS[0] }, endlessBag = [];
  var lastClear = null, starLit = 0, starTimers = [], unlocked = false, toastTimer = 0;
  var PK = 'sokoban-progress-v1', OLD = 'playmini_sokoban_best', AK = 'sokoban-audio-v1';
  var prog, audioPrefs = { music: true, sound: true };

  function $(id) { return document.getElementById(id); }
  var startBtn = $('startBtn'), restartBtn = $('restartBtn'), undoBtn = $('undoBtn'), helpBtn = $('helpBtn');
  var scoreEl = $('score'), bestEl = $('best'), statusEl = $('status'), canvas = $('canvas');
  var endCard = $('endCard'), helpPanel = $('helpPanel'), board = $('board'), pauseMenu = $('pauseMenu');
  var levelScreen = $('levelScreen'), gameScreen = $('gameScreen');

  var NAMES = {
    en: ['First Push', 'Gentle Start', 'First Crates', 'Easy Does It', 'Warm-Up', 'Small Steps', 'Around the Corner', 'Crate Dance', 'Steady Hands', 'First Turns',
      'Row by Row', 'Corner Play', 'Tangled Crates', 'Good Company', 'Crate Crew', 'Corner Pockets', 'Tight Squeeze', 'Wall Hugger', 'Narrow Pass', 'Cornered',
      'Zigzag', 'Clever Turns', 'Switchback', 'Maze Runner', 'The Long Way', 'Heavy Lifting', 'Push Harder', 'Strong Back', 'Crate Haul', 'Full Load',
      'Square Dance', 'Round Dance', 'Corner to Corner', 'Crate Yard', 'Stacked Up', 'Warehouse Maze', 'Lost in Hay', 'The Labyrinth', 'Twist and Turn', 'Haystack Hunt',
      'Master Moves', 'Precision Push', 'The Strategist', 'No Room for Error', 'Grandmaster', 'Grand Warehouse', 'The Final Haul', 'Crate Mountain', 'The Last Push', 'Classic'],
    zh: ['第一推', '轻松开局', '第一批箱子', '慢慢来', '热身', '小步前进', '绕过拐角', '箱子之舞', '稳稳当当', '初次转弯',
      '一排一排', '角落游戏', '缠在一起', '好伙伴', '箱子小队', '角落口袋', '见缝插针', '贴墙走', '狭窄通道', '逼入角落',
      '之字形', '巧妙转弯', '回头路', '迷宫跑者', '绕远路', '重体力活', '再加把劲', '结实的背', '运箱子', '满载而归',
      '方形舞步', '圆圈舞', '角对角', '箱子场院', '堆起来', '仓库迷宫', '干草迷宫', '迷宫深处', '曲曲折折', '干草堆寻宝',
      '大师步法', '精准推送', '战略家', '不容有失', '特级大师', '终极仓库', '最后的搬运', '箱子山', '最后一推', '经典原局']
  };
  var TIERS = {
    en: ['First Pushes', 'Warming Up', 'Getting Going', 'Tight Corners', 'Clever Turns', 'Heavy Lifting', 'Deep Thinking', 'Warehouse Maze', 'Master Moves', 'Grand Warehouse'],
    zh: ['初推', '热身进阶', '渐入佳境', '窄角落', '巧转弯', '重体力活', '深思熟虑', '仓库迷宫', '大师步法', '终极仓库']
  };
  var I18N = {
    en: {
      back: '‹ All games', title: 'Sokoban', boardAria: 'Sokoban board',
      intro: 'Push all boxes onto the red targets. You can only push boxes, never pull them, and a box stuck against a wall may be lost for good — think before you push.',
      moves: 'Moves', best: 'Best', target: 'On target: ', restart: 'Restart', undo: 'Undo', help: 'Help', start: 'Start', pause: 'Pause', sound: 'Sound',
      press: 'Press Start', play: 'Push all boxes onto the targets!', win: 'You win in {n} moves!',
      helpTitle: 'How to play', h1: 'You can only push boxes, never pull them.', h1b: '50 levels plus Endless mode, with 2 to 5 boxes.',
      h2: 'A box turns green when it lands on a target.', h2b: 'Stars: {a}', h2c: 'Progress: stars and best pushes/moves are saved per level; your old single-level best was moved into the new save.',
      h3: 'A box pushed into a corner may get stuck — use Undo to step back.', h4: 'Phone: swipe on the board. PC: Arrow keys or WASD.',
      h5: 'R restarts, U undoes.', h5b: 'Coins: +10 per win, +5 for each new star, +10 per Endless win.', gotit: 'Got it',
      pauseT: 'Paused', resume: 'Resume', prestart: 'Restart', toLv: 'Back to Levels', music: 'Music', soundT: 'Sound', on: 'On', off: 'Off',
      lvl: 'Level {n}', endlessT: 'Endless', push1: '{n} push', pushesN: '{n} pushes',
      endless: 'Endless Mode', endlessLock: 'Clear Level 50 to unlock', toastLock: 'Clear Level 50 to unlock Endless mode',
      boxes: '{n} boxes', bestP: 'best {n}', winTitle: 'You win!', pushesPar: 'Pushes {n} · par {p}', pushesOnly: 'Pushes {n}', movesN: 'Moves {n}',
      clearLbl: 'level clear', winLbl: 'win bonus', starLbl: 'new stars', newbest: 'New best!', unlockE: 'Endless mode unlocked!',
      next: 'Next level', replay: 'Replay', newlvl: 'New level', toEndless: 'Endless mode',
      attr: 'Based on <a href="https://github.com/taniarascia/sokoban">Sokoban.js by Tania Rascia</a>, MIT License — see <a href="LICENSE">LICENSE</a>. Original game by Hiroyuki Imabayashi (1981).'
    },
    zh: {
      back: '‹ 全部游戏', title: '推箱子', boardAria: '推箱子棋盘',
      intro: '把所有箱子推到目标位置。只能推不能拉，一步走错可能就卡死。',
      moves: '步数', best: '最好', target: '已到位：', restart: '重开', undo: '悔棋', help: '帮助', start: '开始', pause: '暂停', sound: '声音',
      press: '点击开始', play: '把所有箱子推到目标点！', win: '通关！共 {n} 步',
      helpTitle: '玩法', h1: '只能推箱子，不能拉。', h1b: '共 50 关 + 无尽模式，箱子 2 到 5 个。',
      h2: '箱子推上目标点会变绿。', h2b: '星星：{a}', h2c: '进度：每关星星与最少推数/步数分开记录，旧版单关最好步数已迁入新进度。',
      h3: '箱子顶到墙角可能卡死，用悔棋退回。', h4: '手机：在棋盘上滑动；电脑：方向键或 WASD。',
      h5: 'R 重开，U 悔棋。', h5b: '金币：过关 +10，每颗新星 +5，无尽每赢一局 +10。', gotit: '知道了',
      pauseT: '已暂停', resume: '继续', prestart: '重新开始', toLv: '返回关卡', music: '音乐', soundT: '音效', on: '开', off: '关',
      lvl: '第 {n} 关', endlessT: '无尽模式', push1: '已推 {n} 次', pushesN: '已推 {n} 次',
      endless: '无尽模式', endlessLock: '打通第 50 关解锁', toastLock: '打通第 50 关解锁无尽模式',
      boxes: '{n} 箱', bestP: '最少 {n}', winTitle: '通关！', pushesPar: '共推 {n} 次 · 最优 {p} 次', pushesOnly: '共推 {n} 次', movesN: '共 {n} 步',
      clearLbl: '过关', winLbl: '获胜奖励', starLbl: '新星奖励', newbest: '新纪录！', unlockE: '无尽模式已解锁！',
      next: '下一关', replay: '重玩', newlvl: '新一关', toEndless: '无尽模式',
      attr: '基于 <a href="https://github.com/taniarascia/sokoban">Sokoban.js（Tania Rascia）</a>，MIT 许可证，详见 <a href="LICENSE">LICENSE</a>。原作者 Hiroyuki Imabayashi（1981）。'
    }
  };
  var AUTH = { en: 'Log in', zh: '登录' };
  function lang() {
    var v = null;
    try { v = window.localStorage.getItem('playmini_lang'); } catch (e) { /* ignore */ }
    return v && v.indexOf('zh') === 0 ? 'zh' : 'en';
  }
  function t(k, v) {
    var s = I18N[lang()][k];
    if (s === undefined) { s = I18N.en[k]; }
    if (v) { for (var p in v) { s = s.split('{' + p + '}').join(String(v[p])); } }
    return s;
  }
  function applyAuth() {
    var area = document.querySelector('.auth-area');
    if (!area) { return; }
    var b = area.querySelector('[data-auth-action="login"]');
    if (b && b.textContent !== AUTH[lang()]) { b.textContent = AUTH[lang()]; }
  }
  function starRule() {
    return lang() === 'zh'
      ? '过关按所用推数给 1–3 颗星：推数 ≤ ceil(最优×1.5) 得 3★，≤ 最优×2 得 2★，其余 1★。'
      : 'Pushes ≤ ceil(par×1.5) earn 3★, ≤ par×2 earn 2★, any other win earns 1★.';
  }
  function applyLang() {
    var l = lang();
    document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en';
    document.title = l === 'zh' ? '推箱子 — PlayMini' : 'Sokoban — PlayMini';
    [].forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      var v = I18N[l][el.getAttribute('data-i18n')];
      if (v !== undefined) { el.innerHTML = v.split('{a}').join(starRule()); }
    });
    [].forEach.call(document.querySelectorAll('[data-i18n-aria]'), function (el) {
      el.setAttribute('aria-label', I18N[l][el.getAttribute('data-i18n-aria')]);
    });
    $('pauseTitle').textContent = t('pauseT');
    $('resumeBtn').textContent = t('resume');
    $('pauseRestartBtn').textContent = t('prestart');
    $('pauseLevelsBtn').textContent = t('toLv');
    $('nextBtn').textContent = (mode === 'level' && level >= 50) ? t('toEndless') : t('next');
    $('endNewBtn').textContent = t('newlvl');
    $('replayBtn').textContent = t('replay');
    $('levelsBtn').textContent = t('toLv');
    renderAudioUI(); renderLevels(); renderStatus(); renderBar(); renderEnd(); applyAuth();
  }

  // ---- progress ----
  function loadProgress() {
    var p = null;
    try { p = JSON.parse(window.localStorage.getItem(PK)); } catch (e) { /* ignore */ }
    if (!p || typeof p !== 'object') { p = {}; }
    p.coins = +p.coins || 0; p.stars = p.stars || {}; p.bestPushes = p.bestPushes || {}; p.bestMoves = p.bestMoves || {};
    p.unlocked = Math.max(1, +p.unlocked || 1); p.endlessWins = +p.endlessWins || 0; p.endlessPlayed = +p.endlessPlayed || 0;
    return p;
  }
  function saveProgress() { try { window.localStorage.setItem(PK, JSON.stringify(prog)); } catch (e) { /* ignore */ } }
  function migrateOldKeys() {
    try {
      var o = window.localStorage.getItem(OLD);
      if (o !== null) {
        var v = parseInt(o, 10);
        if (!isNaN(v) && (prog.bestMoves[50] === undefined || v < prog.bestMoves[50])) { prog.bestMoves[50] = v; }
        window.localStorage.removeItem(OLD);
        saveProgress();
      }
    } catch (e) { /* ignore */ }
  }
  function renderCoins() {
    [].forEach.call(document.querySelectorAll('.sk-coinv'), function (el) { el.textContent = prog.coins; });
  }
  function awardCoins(n) { prog.coins += n; saveProgress(); renderCoins(); }
  function starsFor(p, par) { return p <= Math.ceil(par * 1.5) ? 3 : (p <= par * 2 ? 2 : 1); }
  function levelDef(n) { return { map: LEVELS[n - 1], par: PARS[n - 1] }; }
  function pushesOf() { return pushes; }

  // ---- audio ----
  var bgm = null;
  try { audioPrefs = JSON.parse(window.localStorage.getItem(AK)) || audioPrefs; } catch (e) { /* ignore */ }
  var SND = { tap: 'ui_tap', back: 'ui_back', sel: 'tile_select', ok: 'match_success', fail: 'match_fail', undo: 'shuffle', combo: 'combo', win: 'settle', push: 'collision' };
  function sfx(k) {
    if (!audioPrefs.sound) { return; }
    try { var a = new Audio('/shared/audio/' + SND[k] + '.mp3'); a.volume = 0.7; var p = a.play(); if (p && p.catch) { p.catch(function () { /* ignore */ }); } } catch (e) { /* ignore */ }
  }
  function applyMusic() {
    try {
      if (!bgm) { bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.35; }
      if (audioPrefs.music && unlocked) { var p = bgm.play(); if (p && p.catch) { p.catch(function () { /* ignore */ }); } } else { bgm.pause(); }
    } catch (e) { /* ignore */ }
  }
  function saveAudio() { try { window.localStorage.setItem(AK, JSON.stringify(audioPrefs)); } catch (e) { /* ignore */ } }
  function renderAudioUI() {
    var m = $('musicBtn'), s = $('soundBtn');
    m.firstChild.textContent = t('music'); m.lastChild.textContent = audioPrefs.music ? t('on') : t('off'); m.classList.toggle('off', !audioPrefs.music);
    s.firstChild.textContent = t('soundT'); s.lastChild.textContent = audioPrefs.sound ? t('on') : t('off'); s.classList.toggle('off', !audioPrefs.sound);
    $('muteImg').src = (audioPrefs.music || audioPrefs.sound) ? 'images/ui/sound-on.webp' : 'images/ui/sound-off.webp';
  }
  function unlockAudio() { if (!unlocked) { unlocked = true; applyMusic(); } }
  document.addEventListener('pointerdown', unlockAudio);
  document.addEventListener('keydown', unlockAudio);
  document.addEventListener('touchstart', unlockAudio, { passive: true });

  // ---- level screen ----
  function toast(msg) {
    var el = $('skToast'); el.textContent = msg; el.classList.remove('hid');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.add('hid'); }, 2200);
  }
  function renderLevels() {
    var h = '', n, tier, total = 0, l = lang();
    for (n = 1; n <= 50; n++) {
      if ((n - 1) % 5 === 0) { tier = (n - 1) / 5; h += '<div class="sk-tier">' + (tier + 1) + ' · ' + TIERS[l][tier] + '</div>'; }
      var lk = n > prog.unlocked, st = prog.stars[n] || 0, bp = prog.bestPushes[n];
      var col = n <= 10 ? '' : (n <= 25 ? ' y' : (n <= 40 ? ' o' : ' r'));
      var bx = LEVELS[n - 1].split('$').length - 1 + LEVELS[n - 1].split('*').length - 1;
      total += st;
      h += '<button type="button" class="sk-lv' + col + (lk ? ' lk' : '') + '" data-l="' + n + '"' + (lk ? ' disabled' : '') + ' aria-label="' + n + ' ' + NAMES[l][n - 1] + '"><b>' + n + '</b><span class="ln">' + NAMES[l][n - 1] + '</span><span class="st">';
      if (lk) { h += '<img src="images/ui/lock.webp" alt="🔒">'; }
      else { for (var i = 0; i < 3; i++) { h += '<img src="images/ui/' + (i < st ? 'star' : 'star-empty') + '.webp" alt="' + (i < st ? '★' : '☆') + '">'; } }
      h += '</span><span class="li">' + t('boxes', { n: bx }) + '<br>' + t('bestP', { n: bp === undefined ? '—' : bp }) + '</span></button>';
    }
    $('levelGrid').innerHTML = h;
    $('totals').innerHTML = '<img src="images/ui/star.webp" alt="★"> ' + total + '/150 &nbsp; <img src="images/ui/coin.webp" alt=""> ' + prog.coins;
    var eb = $('endlessBtn'), locked = prog.unlocked < 51;
    eb.className = 'sk-endless' + (locked ? ' lk' : '');
    eb.innerHTML = locked ? '<img src="images/ui/lock.webp" alt="🔒"> ' + t('endlessLock') : t('endless');
    renderCoins();
  }
  function showScreen(which) {
    levelScreen.classList.toggle('hid', which !== 'level');
    gameScreen.classList.toggle('hid', which !== 'game');
    try { window.scrollTo(0, 0); } catch (e) { /* ignore */ }
  }
  function showLevels() {
    paused = false; helpOpen = false;
    pauseMenu.classList.add('hid'); helpPanel.classList.add('hid'); endCard.classList.add('hid');
    clearTimers(); started = false;
    renderLevels(); showScreen('level');
  }
  function selectLevel(n) {
    if (n < 1 || n > 50 || n > prog.unlocked) { return; }
    mode = 'level'; level = n; cur = levelDef(n); curMap = cur.map;
    guardUntil = Date.now() + 250;
    showScreen('game'); prepLevel(); $('nextBtn').textContent = t('next');
  }
  function startEndless() {
    if (prog.unlocked < 51) { toast(t('toastLock')); return; }
    if (!endlessBag.length) {
      for (var i = 0; i < ENDLESS.length; i++) { endlessBag.push(i); }
      for (var j = endlessBag.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), tmp = endlessBag[j]; endlessBag[j] = endlessBag[r]; endlessBag[r] = tmp; }
    }
    var idx = endlessBag.pop();
    mode = 'endless'; level = 0; cur = { map: ENDLESS[idx], par: EPARS[idx] }; curMap = cur.map;
    prog.endlessPlayed++; saveProgress();
    guardUntil = Date.now() + 250;
    showScreen('game'); prepLevel();
  }

  // ---- bar / status / end ----
  function boxesOnTarget() {
    var count = 0;
    sokoban.board.forEach(function (row) {
      row.forEach(function (cell) { if (cell === SUCCESS_BLOCK) { count++; } });
    });
    return count;
  }
  function isWon() {
    if (boxesOnTarget() !== totalBoxes) { return false; }
    var voids = 0;
    sokoban.board.forEach(function (row) { row.forEach(function (c) { if (c === VOID) { voids++; } }); });
    var p = sokoban.findPlayerCoords();
    if (curT[p.y][p.x]) { voids++; }
    return voids === 0;
  }
  function bestText() {
    if (mode !== 'level') { return '—'; }
    var b = prog.bestMoves[level];
    return b === undefined || isNaN(b) ? '—' : String(b);
  }
  function renderBar() {
    scoreEl.textContent = moves;
    bestEl.textContent = bestText();
    $('targetInfo').textContent = t('target') + boxesOnTarget() + '/' + totalBoxes;
    $('levelName').textContent = mode === 'endless' ? t('endlessT') : t('lvl', { n: level });
    $('pushesLeft').textContent = t(pushes === 1 ? 'push1' : 'pushesN', { n: pushes });
    if (moves !== shown) {
      shown = moves;
      scoreEl.classList.remove('pop'); void scoreEl.offsetWidth; scoreEl.classList.add('pop');
    }
    undoBtn.disabled = !(started && !won && history.length);
  }
  function setStatus(k) { statusKey = k; renderStatus(); }
  function renderStatus() { statusEl.textContent = t(statusKey, { n: moves }); }
  function renderEnd() {
    if (!lastClear) { return; }
    var lc = lastClear, h = '', i;
    $('endTitle').textContent = t('winTitle');
    $('endStats').textContent = (mode === 'level' ? t('pushesPar', { n: lc.pushes, p: cur.par }) : t('pushesOnly', { n: lc.pushes })) + ' · ' + t('movesN', { n: lc.moves });
    var ct = '<img src="images/ui/coin.webp" alt=""> +' + lc.base + ' ' + t(mode === 'level' ? 'clearLbl' : 'winLbl');
    if (lc.newSt) { ct += ' · <img src="images/ui/star.webp" alt=""> +' + (lc.newSt * 5) + ' ' + t('starLbl'); }
    $('clearText').innerHTML = ct;
    var es = $('endStars');
    es.classList.toggle('hid', mode !== 'level');
    for (i = 0; i < 3; i++) { h += '<img src="images/ui/' + (i < starLit ? 'star' : 'star-empty') + '.webp" alt="' + (i < starLit ? '★' : '☆') + '">'; }
    es.innerHTML = h;
    $('endNew').textContent = t('newbest');
    $('endNew').classList.toggle('hid', !recordBroken);
    $('endUnlock').textContent = t('unlockE');
    $('endUnlock').classList.toggle('hid', !lc.unlockE);
  }
  function clearTimers() { starTimers.forEach(function (x) { clearTimeout(x); }); starTimers = []; }
  function showClear() {
    var par = cur.par, st = 0, newSt = 0, base = 10, unlockE = false, prev = 0;
    recordBroken = false;
    if (mode === 'level') {
      st = starsFor(pushes, par); prev = prog.stars[level] || 0;
      newSt = Math.max(0, st - prev);
      if (st > prev) { prog.stars[level] = st; }
      var bp = prog.bestPushes[level];
      if (bp === undefined || pushes < bp) { prog.bestPushes[level] = pushes; }
      var bm = prog.bestMoves[level];
      recordBroken = bm === undefined || moves < bm;
      if (recordBroken) { prog.bestMoves[level] = moves; }
      if (level >= 50 && prog.unlocked < 51) { unlockE = true; }
      prog.unlocked = Math.max(prog.unlocked, level + 1);
      if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('sokoban', level);
    } else { prog.endlessWins++; }
    awardCoins(base + newSt * 5);
    lastClear = { pushes: pushes, moves: moves, base: base, newSt: newSt, unlockE: unlockE };
    clearTimers(); starLit = Math.min(prev, st);
    for (var i = prev; i < st; i++) {
      (function (k) { starTimers.push(setTimeout(function () { starLit = k + 1; renderEnd(); }, 500 + 400 * k)); })(i);
    }
    var isEndless = mode !== 'level';
    $('nextBtn').classList.toggle('hid', isEndless || (level >= 50 && prog.unlocked < 51));
    $('nextBtn').textContent = (mode === 'level' && level >= 50) ? t('toEndless') : t('next');
    $('endNewBtn').classList.toggle('hid', !isEndless);
    ovAt = Date.now();
    renderEnd(); endCard.classList.remove('hid');
    renderBar();
  }

  // ---- effects loop ----
  var lastT = 0;
  function tick(now) {
    var dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
    fx.parts = fx.parts.filter(function (q) {
      q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt;
      return q.life > 0;
    });
    if (fx.offs && now - fx.t0 >= fx.dur) { fx.offs = null; }
    var live = !!fx.offs || fx.parts.length > 0;
    Object.keys(fx.flash).forEach(function (k) {
      if (now - fx.flash[k] > 600) { delete fx.flash[k]; } else { live = true; }
    });
    sokoban.render();
    raf = live ? requestAnimationFrame(tick) : 0;
  }
  function kick() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(tick); } }
  function resetFx() { fx.offs = null; fx.flash = {}; fx.parts = []; }
  function burst(x, y) {
    var cs = ['#ffd60a', '#ffffff', '#4ccd5a', '#ff9f0a'];
    for (var i = 0; i < 12; i++) {
      var a = Math.random() * 6.283, s = 120 + Math.random() * 220;
      fx.parts.push({ x: x * CELL + CELL / 2, y: y * CELL + CELL / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 200,
        life: 0.7, max: 0.7, c: cs[i % 4], s: 6 + Math.random() * 6, r: Math.random() * 6, vr: 6, star: true });
    }
  }
  function confetti() {
    var cs = ['#ff3b30', '#ffcc00', '#34c759', '#0a84ff', '#ff9f0a', '#bf5af2'];
    for (var i = 0; i < 140; i++) {
      var life = 2.2 + Math.random() * 1.2;
      fx.parts.push({ x: Math.random() * sokoban.canvas.width, y: -Math.random() * 120, vx: (Math.random() - 0.5) * 160, vy: 80 + Math.random() * 220,
        g: 380, life: life, max: life, c: cs[i % 6], s: 10 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, star: false });
    }
  }
  function animate(oldBoard, oldP, newP, dur) {
    var d = [oldP.x - newP.x, oldP.y - newP.y], offs = {};
    offs[newP.y + ',' + newP.x] = d;
    sokoban.board.forEach(function (row, y) {
      row.forEach(function (cell, x) { if (isBlock(cell) && !isBlock(oldBoard[y][x])) { offs[y + ',' + x] = d; } });
    });
    fx.offs = offs; fx.t0 = performance.now(); fx.dur = dur;
  }

  // ---- game flow ----
  function resetState() {
    won = false; moves = 0; pushes = 0; recordBroken = false; shown = 0; streak = 0;
    history = []; seen = {}; resetFx(); fx.face = 'down'; clearTimers();
    sokoban.render({ restart: true });
    endCard.classList.add('hid');
  }
  function prepLevel() {
    started = false; paused = false; helpOpen = false;
    pauseMenu.classList.add('hid'); helpPanel.classList.add('hid');
    resetState();
    startBtn.classList.remove('hid');
    setStatus('press'); renderBar(); kick();
  }
  function startGame() {
    started = true; paused = false;
    resetState();
    startBtn.classList.add('hid');
    setStatus('play'); renderBar(); kick();
  }
  function doMove(direction) {
    if (!started || won || helpOpen || paused || Date.now() < guardUntil) { return; }
    fx.face = direction;
    var snap = JSON.stringify(sokoban.board), oldBoard = JSON.parse(snap), oldP = sokoban.findPlayerCoords(), oldOn = boxesOnTarget();
    sokoban.move(oldP, direction);
    if (JSON.stringify(sokoban.board) !== snap) {
      var pushed = false;
      history.push({ b: snap, m: moves, p: pushes });
      if (history.length > 500) { history.shift(); }
      moves++;
      sokoban.board.forEach(function (row, y) {
        row.forEach(function (cell, x) { if (isBlock(cell) && !isBlock(oldBoard[y][x])) { pushed = true; } });
      });
      if (pushed) { pushes++; }
      animate(oldBoard, oldP, sokoban.findPlayerCoords(), 120);
      sokoban.board.forEach(function (row, y) {
        row.forEach(function (cell, x) {
          var k = y + ',' + x;
          if (cell === SUCCESS_BLOCK && oldBoard[y][x] !== SUCCESS_BLOCK && !seen[k]) {
            seen[k] = true; fx.flash[k] = performance.now() + 100; burst(x, y);
          }
        });
      });
      var newOn = boxesOnTarget();
      sfx(pushed ? 'push' : 'sel');
      if (newOn > oldOn) { streak++; sfx(streak >= 2 ? 'combo' : 'ok'); }
      else if (newOn < oldOn) { streak = 0; sfx('fail'); }
      else if (pushed) { streak = 0; }
    }
    sokoban.render();
    if (isWon()) {
      won = true;
      confetti(); sfx('win'); setStatus('win'); showClear();
    } else { setStatus('play'); }
    renderBar(); kick();
  }
  function undo() {
    if (!started || won || helpOpen || paused || !history.length) { return; }
    var s = history.pop(), oldBoard = sokoban.board, oldP = sokoban.findPlayerCoords();
    sokoban.board = JSON.parse(s.b); moves = s.m; pushes = s.p; streak = 0;
    fx.flash = {}; sfx('undo');
    animate(oldBoard, oldP, sokoban.findPlayerCoords(), 90);
    setStatus('play'); renderBar(); sokoban.render(); kick();
  }
  function openHelp() { helpOpen = true; ovAt = Date.now(); helpPanel.classList.remove('hid'); }
  function closeHelp() { helpOpen = false; helpPanel.classList.add('hid'); }
  function openPause() {
    if (won || paused || gameScreen.classList.contains('hid')) { return; }
    paused = true; ovAt = Date.now(); pauseMenu.classList.remove('hid');
  }
  function closePause() { paused = false; pauseMenu.classList.add('hid'); guardUntil = Date.now() + 250; }

  // guarded handler: ignore clicks within 250ms of an overlay opening, then blur
  function G(fn) {
    return function (e) {
      if (Date.now() - ovAt < 250) { return; }
      var el = e && e.currentTarget;
      fn(e);
      if (el && el.blur) { el.blur(); }
    };
  }
  function plain(fn) { return function (e) { var el = e && e.currentTarget; fn(e); if (el && el.blur) { el.blur(); } }; }

  startBtn.addEventListener('click', plain(function () { sfx('sel'); guardUntil = Date.now() + 250; startGame(); }));
  restartBtn.addEventListener('click', plain(function () { if (paused || helpOpen) { return; } sfx('tap'); prepLevel(); }));
  undoBtn.addEventListener('click', plain(undo));
  helpBtn.addEventListener('click', plain(function () { if (paused) { return; } sfx('tap'); if (helpOpen) { closeHelp(); } else { openHelp(); } }));
  $('helpClose').addEventListener('click', G(function () { sfx('tap'); closeHelp(); }));
  $('pauseBtn').addEventListener('click', plain(function () { sfx('tap'); openPause(); }));
  $('resumeBtn').addEventListener('click', G(function () { sfx('tap'); closePause(); }));
  $('pauseRestartBtn').addEventListener('click', G(function () { sfx('tap'); closePause(); prepLevel(); }));
  $('pauseLevelsBtn').addEventListener('click', G(function () { sfx('back'); showLevels(); }));
  $('musicBtn').addEventListener('click', plain(function () { audioPrefs.music = !audioPrefs.music; saveAudio(); renderAudioUI(); unlockAudio(); applyMusic(); sfx('tap'); }));
  $('soundBtn').addEventListener('click', plain(function () { audioPrefs.sound = !audioPrefs.sound; saveAudio(); renderAudioUI(); sfx('tap'); }));
  $('muteBtn').addEventListener('click', plain(function () {
    var on = audioPrefs.music || audioPrefs.sound;
    audioPrefs.music = !on; audioPrefs.sound = !on; saveAudio(); renderAudioUI(); unlockAudio(); applyMusic(); sfx('tap');
  }));
  $('nextBtn').addEventListener('click', G(function () {
    sfx('sel');
    if (mode === 'level' && level >= 50) { startEndless(); } else { selectLevel(level + 1); }
  }));
  $('endNewBtn').addEventListener('click', G(function () { sfx('sel'); startEndless(); }));
  $('replayBtn').addEventListener('click', G(function () { sfx('tap'); guardUntil = Date.now() + 250; startGame(); }));
  $('levelsBtn').addEventListener('click', G(function () { sfx('back'); showLevels(); }));
  $('endCloseBtn').addEventListener('click', G(function () { sfx('tap'); endCard.classList.add('hid'); }));
  $('levelGrid').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.sk-lv') : null;
    if (!b || b.disabled) { return; }
    var n = parseInt(b.getAttribute('data-l'), 10);
    b.blur(); sfx('sel'); selectLevel(n);
  });
  $('endlessBtn').addEventListener('click', plain(function () { sfx('tap'); startEndless(); }));
  var backLink = document.querySelector('a.back');
  if (backLink) { backLink.addEventListener('click', function () { sfx('back'); }); }

  document.addEventListener('keydown', function (event) {
    if (gameScreen.classList.contains('hid')) { return; }
    if (event.key === 'Escape') {
      event.preventDefault();
      if (helpOpen) { closeHelp(); } else if (paused) { closePause(); } else { openPause(); }
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) { return; }
    if (event.key === 'p' || event.key === 'P') {
      event.preventDefault();
      if (helpOpen) { return; }
      if (paused) { closePause(); } else { openPause(); }
      return;
    }
    if (paused || helpOpen) { return; }
    if (event.key === 'r' || event.key === 'R') { event.preventDefault(); prepLevel(); return; }
    if (event.key === 'u' || event.key === 'U') { event.preventDefault(); undo(); return; }
    var direction = keys[event.key];
    if (!direction) { return; }
    event.preventDefault();
    doMove(direction);
  });
  var touchX = null, touchY = null;
  /* steering listens on the whole document: swipes starting anywhere on the game screen (HUD, blank area below the board) must move the player, not just swipes on the canvas (pac-man 2026-11-28, sokoban 2026-11-28) */
  document.addEventListener('touchstart', function (event) {
    var touch = event.changedTouches[0];
    touchX = touch.clientX; touchY = touch.clientY;
  }, { passive: true });
  document.addEventListener('touchend', function (event) {
    if (touchX === null) { return; }
    if (gameScreen.classList.contains('hid') || paused || helpOpen) { touchX = null; touchY = null; return; }
    var touch = event.changedTouches[0];
    var dx = touch.clientX - touchX, dy = touch.clientY - touchY;
    touchX = null; touchY = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { return; }
    lastSwipe = Date.now();
    doMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  }, { passive: true });
  board.addEventListener('click', function (event) {
    if (Date.now() - lastSwipe < 400) { event.stopImmediatePropagation(); event.preventDefault(); }
  }, true);

  window.addEventListener('storage', function (e) { if (e.key === 'playmini_lang') { applyLang(); } });
  var area = document.querySelector('.auth-area');
  if (area && window.MutationObserver) {
    new MutationObserver(applyAuth).observe(area, { childList: true, subtree: true, characterData: true });
  }
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var rerender = function () { sokoban.render(); };
    if (mq.addEventListener) { mq.addEventListener('change', rerender); }
  }

  prog = loadProgress();
  migrateOldKeys();
  // 跨设备同步：服务端最高关与本地取大值解锁（不阻塞启动；未登录/失败时只用本地进度）
  if (window.PlayMiniProgress) {
    PlayMiniProgress.getLevel('sokoban').then(function (r) {
      if (r && r.ok && r.max_level) {
        var m = Math.min(51, Math.max(prog.unlocked, r.max_level + 1));
        if (m > prog.unlocked) { prog.unlocked = m; saveProgress(); renderLevels(); }
      }
    }).catch(function () {});
  }
  sokoban.render({ restart: true });
  applyLang();
  renderCoins();
  showScreen('level');
})();
