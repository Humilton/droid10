(function () {
  var ZH = {
    'snake': ['贪吃蛇', '吃掉食物、越长越长，别撞墙也别撞到自己。经典街机玩法，快速又简洁。'],
    '2048': ['2048', '滑动合并带数字的方块，目标是拼出 2048。每一步都要规划，否则棋盘会被填满。'],
    'minesweeper': ['扫雷', '根据数字线索清除雷区。标记地雷、翻开安全格子，并在限时内完成。'],
    'memory-match': ['记忆翻牌', '翻开卡片，找出所有相同的配对。考验记忆力，步数越少越好。'],
    'breakout': ['打砖块', '用挡板接住小球，击碎所有砖块。注意别让球掉下去。'],
    'block-drop': ['方块下落', '摆放下落的方块，填满整行即可消除。别让方块堆到顶。'],
    'connect-four': ['四子棋', '轮流投放棋子，率先把四颗同色棋子连成一线者获胜。'],
    'sliding-puzzle': ['滑块拼图', '滑动方块，把数字按顺序排好。用最少的步数完成拼图。'],
    'whack-a-mole': ['打地鼠', '地鼠随机冒头，快速点击把它们打回去，限时内得分越高越好。'],
    'word-guessing': ['猜词游戏', '一个字母一个字母地猜出隐藏单词，在猜错次数用完之前答对。'],
    'simon': ['西蒙记忆', '记住灯光颜色的顺序并依次重复，序列会越来越长。'],
    'pong': ['乒乓', '与电脑对战的经典击球游戏。移动挡板接球，把球打过电脑，先到 7 分者获胜。'],
    'sudoku': ['数独', '把数字 1 到 9 填入格子，让每行、每列和每个宫格都不重复。'],
    'tic-tac-toe': ['井字棋', '在 3×3 棋盘上轮流落子，先连成一线的一方获胜。'],
    'reversi': ['黑白棋', '夹住对手的棋子并翻转它们，最后棋盘上颜色更多的一方获胜。'],
    'blackjack': ['二十一点', '点数尽量接近 21 但不能爆牌，并且要比庄家更大。'],
    'gomoku': ['五子棋', '在棋盘上轮流落子，率先连成五子一线的一方获胜。'],
    'checkers': ['西洋跳棋', '斜向移动并跳吃对手的棋子，吃光或堵死对手即可获胜。'],
    'lights-out': ['熄灯', '点击格子会切换它和相邻格子的灯，目标是把所有灯都熄灭。'],
    'flappy-bird': ['飞扬小鸟', '点击让小鸟拍翅膀，穿过管道缝隙，别撞上去。'],
    'frogger': ['青蛙过河', '躲开来往的车辆，跳过河上的原木，平安把青蛙送到对岸。'],
    'asteroids': ['小行星', '驾驶飞船在太空中射击并躲避小行星，尽量活得更久。'],
    'match-3': ['乐消消蔬果', '交换相邻的蔬果，让三个或更多相同的连成一线并消除。50 关农场关卡加无尽模式，连锁加分，还有直线、炸弹和彩虹特殊棋子。'],
    'space-invaders': ['太空入侵者', '操控炮台击落一波波入侵的外星人，别让它们落到地面。'],
    'pac-man': ['吃豆人', '在迷宫里吃光所有豆子，同时躲开幽灵，吃到能量豆后可以反击。'],
    'wordle': ['猜词', '在有限的次数内猜出隐藏的单词，每次猜测都会给出颜色提示。'],
    'bubble-shooter': ['农场泡泡大战', '拖动瞄准、松手发射，三连消除、连锁加分。50 关 10 档难度，还有金泡泡和奖励任务。'],
    'sokoban': ['推箱子', '把所有箱子推到目标位置。只能推不能拉，一步走错可能就卡死。'],
    'tower-defense': ['塔防', '沿路建 6 种塔、放 3 个技能，挡住一波波敌人，守住风车。赚金币、升级塔，通关全部 50 关，还有无尽模式。'],
    'zombie-shooter': ['僵尸射手', '在 5 张地图里各撑 75 秒：农场、墓地、玉米迷宫、沼泽、废墟。武器自动开火，捡经验宝石升级三选一，僵尸一关比一关强，通关全部 50 关。'],
    'rope-cut': ['割绳子农场', '划动割绳，让苹果掉进小猪嘴里。50 关 5 个农场世界，收星星、躲尖刺、坐气泡。'],
    'fishing': ['钓鱼农场', '抛竿入池塘，在时间到之前钓够目标分。50 关 5 片水域加无尽模式，躲靴子防鲨鱼，钓金锦鲤、开宝箱。'],
    'balloon-shooter': ['气球射手', '拉动弹弓、射爆飘上农场天空的气球。50 关 5 片田野加无尽模式，射金气球、星星气球得高分，千万别射爆黑炸弹气球。'],
    'farm-racing': ['农场赛车', '开拖拉机冲过农场土路。50 关 5 片田野加无尽模式，躲开干草堆、栅栏和石头，收金币、捡金麦穗、抢加速箭头。'],
    'lantern-ferry': ['纸灯渡', '点亮同色莲花灯，把它们渡到对岸。24 关连锁解谜加无尽模式，点一盏灯、周围的灯一起翻，步步都要想清楚。'],
    'three-cups': ['盅里', '三只陶盅下换位，跟住扣着铜铃的那一只。24 关加无尽模式，看清了再点，点错一次扣一条命。'],
    'star-defense': ['星际塔防', '在轨道甲板上建激光、导弹、冰冻塔，挡住外星舰队，别让它们碰到星核。50 关加无尽模式，金币要花在刀刃上。'],
    'penalty-shootout': ['点球大战', '选好角度、看准力量条，一脚洞穿球门。50 关横跨 5 座球场加无尽模式，每一脚都算数。'],
    'shooting-gallery': ['射击场', '瞄准十字星，射落农场集市上移动的靶子。50 关横跨 5 个集市加无尽模式——千万别打中炸弹。'],
    'farm-rhythm': ['节奏农场', '跟着节拍点亮农场音乐会上的动物音符。50 关横跨 5 个音乐会世界加无尽模式——完美节拍攒连击。'],
    'blast-burst': ['消除爆破', '点爆 2 颗以上同色方块——攒火箭、炸弹和彩球，连过 50 关糖果爆破加无尽模式。'],
  };
  var CAT_ZH = { Arcade: '街机', Puzzle: '益智', Strategy: '策略', Memory: '记忆', Word: '文字', Card: '卡牌', Racing: '竞速', Sports: '体育', Music: '音乐', Runner: '跑酷' };

  function lang() {
    try { return window.PlayMiniLang ? window.PlayMiniLang.get() : 'en'; } catch (e) { return 'en'; }
  }
  function zhOf(g) { return ZH[g.slug] || ZH[g.id] || null; }
  function titleOf(g, l) { var z = zhOf(g); return l === 'zh' && z ? z[0] : g.title; }
  function catOf(g, l) { return l === 'zh' && CAT_ZH[g.category] ? CAT_ZH[g.category] : g.category; }
  function $(id) { return document.getElementById(id); }

  /* ---- drawer ---- */
  var side = $('side'), overlay = $('overlay'), burger = $('burger');
  function openDrawer() {
    side.classList.add('open'); overlay.classList.add('open');
    document.body.classList.add('nav-open'); burger.setAttribute('aria-expanded', 'true');
  }
  function closeDrawer() {
    side.classList.remove('open'); overlay.classList.remove('open');
    document.body.classList.remove('nav-open'); burger.setAttribute('aria-expanded', 'false');
  }
  burger.addEventListener('click', openDrawer);
  $('close').addEventListener('click', closeDrawer);
  overlay.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1024) closeDrawer(); });

  async function load() {
    var res = await fetch('games.json');
    var games = await res.json();
    var grid = $('grid'), search = $('search'), empty = $('empty');
    var nameEl = $('pm-name'), countEl = $('pm-count');
    var mode = 'all', cat = '';

    function readUrl() {
      var p = new URLSearchParams(window.location.search);
      mode = p.get('new') === '1' ? 'new' : 'all';
      cat = '';
      var c = p.get('category');
      if (mode === 'all' && c && games.some(function (g) { return g.category === c; })) cat = c;
    }
    function haystack(g) {
      var z = zhOf(g);
      return (g.title + ' ' + g.description + ' ' + g.category + ' ' +
        (CAT_ZH[g.category] || '') + ' ' + (z ? z[0] + ' ' + z[1] : '')).toLowerCase();
    }
    function syncNav() {
      var cur = mode === 'new' ? 'new' : (cat || 'home');
      document.querySelectorAll('.pm-nav-item[data-nav]').forEach(function (a) {
        var on = a.getAttribute('data-nav') === cur;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    }
    function render() {
      var l = lang();
      var q = search.value.trim().toLowerCase();
      var list = games.filter(function (g) {
        return (!cat || g.category === cat) && (mode !== 'new' || g.is_new) &&
          (!q || haystack(g).includes(q));
      });
      empty.hidden = list.length > 0;
      var zh = l === 'zh';
      nameEl.textContent = mode === 'new' ? (zh ? '最新' : 'New')
        : cat ? (zh ? CAT_ZH[cat] : cat) : (zh ? '全部游戏' : 'All games');
      countEl.textContent = zh ? list.length + ' 款游戏' : list.length + (list.length === 1 ? ' game' : ' games');
      grid.innerHTML = list.map(function (g) {
        var img = g.image || ('images/' + g.slug + '.svg');
        var t = titleOf(g, l);
        var alt = zh ? t + ' 宣传插图' : g.title + ' promotional illustration';
        return '<a class="pm-card" href="games/' + g.slug + '/">' +
          '<img src="' + img + '" alt="' + alt + '" width="800" height="450" loading="lazy">' +
          '<div class="pm-card-body"><h3>' + t + '</h3><div class="pm-meta"><span class="pm-cat">' + catOf(g, l) + '</span>' +
          (g.is_new ? '<span class="pm-badge">' + (zh ? '最新' : 'New') + '</span>' : '') +
          '</div></div></a>';
      }).join('');
      syncNav();
    }

    readUrl();
    search.addEventListener('input', render);
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); search.blur(); closeDrawer(); window.scrollTo(0, 0); }
    });
    document.querySelectorAll('.pm-side a[data-nav]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        var v = a.getAttribute('data-nav');
        if (v === 'new') { mode = 'new'; cat = ''; }
        else if (v === 'home') { mode = 'all'; cat = ''; }
        else { mode = 'all'; cat = v; }
        try { history.pushState(null, '', a.getAttribute('href')); } catch (er) {}
        render();
        closeDrawer();
        window.scrollTo(0, 0);
      });
    });
    window.addEventListener('popstate', function () { readUrl(); render(); });
    document.addEventListener('playmini:langchange', render);
    render();
  }
  load();
})();
