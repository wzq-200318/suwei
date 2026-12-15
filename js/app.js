/* =========================================================
   苏味 · 江苏本土点菜菜谱 —— 应用逻辑
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- 基础数据 ---------------- */
  var DISHES = window.DISH_DATA || [];

  var TECHNIQUES = [
    { key: '炒菜', emoji: '🍳' },
    { key: '煲汤', emoji: '🍲' },
    { key: '炖菜', emoji: '🥘' },
    { key: '炸物', emoji: '🍤' },
    { key: '烤制', emoji: '🍗' },
    { key: '煮制', emoji: '🫕' },
    { key: '蒸制', emoji: '🥟' },
    { key: '烩菜', emoji: '🥣' },
    { key: '焖菜', emoji: '🍛' },
    { key: '溜菜', emoji: '🥢' },
    { key: '凉拌', emoji: '🥗' },
    { key: '卤糟', emoji: '🍢' }
  ];

  var TECH_GRADIENT = {
    '炒菜': ['#f6d8a8', '#eab77d'],
    '煲汤': ['#f0d9a8', '#d9b06a'],
    '炖菜': ['#eec9a0', '#c98d57'],
    '炸物': ['#f4d08a', '#dfa34f'],
    '烤制': ['#e9c29a', '#c08152'],
    '煮制': ['#e8d9c0', '#c9b18a'],
    '蒸制': ['#e7dcc3', '#bdb08c'],
    '烩菜': ['#f0d3a4', '#d6a765'],
    '焖菜': ['#e5c8a2', '#b98a5c'],
    '溜菜': ['#f3d6a6', '#e0aa68'],
    '凉拌': ['#dce4c9', '#a9bf8c'],
    '卤糟': ['#e6cbb0', '#b98f6a']
  };

  /* 关键词 -> 食材 emoji 映射（按序匹配） */
  var EMOJI_MAP = [
    ['狮子头', '🍘'], ['肉圆', '🍘'], ['丸子', '🍡'], ['鱼圆', '🍡'], ['鱼丸', '🍡'],
    ['鸡', '🐔'], ['鸭', '🦆'], ['鹅', '🦢'], ['鸽', '🕊️'], ['鹌鹑', '🐦'],
    ['猪', '🐷'], ['牛', '🐮'], ['羊', '🐑'], ['排骨', '🍖'], ['火腿', '🥓'], ['腊肉', '🥓'],
    ['蟹', '🦀'], ['虾', '🦐'], ['鱼', '🐟'], ['鳝', '🐍'], ['鳜', '🐟'], ['鲈', '🐟'],
    ['鲢', '🐟'], ['银鱼', '🐟'], ['白鱼', '🐟'], ['鳗', '🐍'], ['螺', '🐚'], ['蚌', '🐚'],
    ['蚬', '🐚'], ['蛤', '🐚'], ['甲鱼', '🐢'], ['蛙', '🐸'], ['鲍', '🐚'], ['鱿', '🦑'], ['蛏', '🐚'],
    ['豆腐', '🫘'], ['百叶', '🫘'], ['千张', '🫘'], ['腐竹', '🫘'], ['豆干', '🫘'], ['素鸡', '🫘'], ['豆', '🫘'],
    ['面', '🍜'], ['饭', '🍚'], ['糕', '🍡'], ['饼', '🫓'], ['包', '🥟'], ['烧卖', '🥟'],
    ['馄饨', '🥟'], ['饺', '🥟'], ['元宵', '🍡'], ['汤圆', '🍡'], ['团', '🍡'], ['米', '🍚'],
    ['笋', '🎍'], ['藕', '🪷'], ['萝卜', '🥕'], ['番茄', '🍅'], ['山药', '🥔'], ['土豆', '🥔'],
    ['冬瓜', '🥒'], ['黄瓜', '🥒'], ['辣椒', '🌶️'], ['菇', '🍄'], ['菌', '🍄'], ['木耳', '🍄'],
    ['蛋', '🥚'], ['莼菜', '🌿'], ['荠菜', '🌿'], ['豆苗', '🌱'], ['青菜', '🥬'], ['菜', '🥬'],
    ['汤', '🍲'], ['羹', '🍲'], ['卤', '🍢'], ['糟', '🍶']
  ];

  function getEmoji(dish) {
    var kw = (dish.keywords || []).join(' ');
    var hay = (dish.name || '') + ' ' + (dish.alias || '') + ' ' + kw;
    for (var i = 0; i < EMOJI_MAP.length; i++) {
      if (hay.indexOf(EMOJI_MAP[i][0]) !== -1) return EMOJI_MAP[i][1];
    }
    return '🍽️';
  }
  function getGradient(dish) {
    var t = dish.technique || '炒菜';
    var g = TECH_GRADIENT[t] || TECH_GRADIENT['炒菜'];
    return 'linear-gradient(135deg,' + g[0] + ',' + g[1] + ')';
  }

  // 有真实图则渲染 <img>（懒加载），否则回退到食材 emoji 占位
  function dishImgTag(dish) {
    if (dish.img) {
      return '<img class="cover-img" data-src="' + esc(dish.img) + '" alt="' + esc(dish.name) + '" loading="lazy">';
    }
    return '<span class="cover-emoji">' + getEmoji(dish) + '</span>';
  }

  /* 食材归类 */
  var ING_CAT_RULES = [
    ['蛋类', ['蛋']],
    ['菌菇', ['菇', '菌', '木耳', '银耳', '香菇']],
    ['豆制品', ['豆腐', '百叶', '千张', '腐竹', '豆干', '素鸡', '豆浆', '豆腐皮', '面筋']],
    ['水产', ['鱼', '虾', '蟹', '鳝', '鳗', '鳜', '鲈', '鲢', '银鱼', '白鱼', '螺', '蚌', '蚬', '蛤', '甲鱼', '蛙', '鱿', '蛏', '鲍', '贝', '河豚', '刀鱼', '鲥鱼']],
    ['禽肉', ['鸡', '鸭', '鹅', '鸽', '鹌鹑', '禽']],
    ['畜肉', ['猪', '牛', '羊', '肉', '排骨', '火腿', '腊肉', '狮子头']],
    ['蔬菜', ['菜', '芹', '笋', '藕', '芦蒿', '茭白', '韭菜', '豆苗', '茼蒿', '菠菜', '青菜', '白菜', '萝卜', '冬瓜', '黄瓜', '番茄', '山药', '芋艿', '土豆', '莼菜', '荠菜', '蒜', '葱', '姜', '椒', '豇豆', '蚕豆', '毛豆', '豌豆', '苋菜']],
    ['主食', ['米', '面', '粉', '糕', '饼', '团', '馄饨', '饺子', '包子', '烧卖', '馒头', '米饭', '炒饭', '面条', '汤圆', '元宵', '饭', '烙馍', '锅贴']]
  ];
  function getIngredientCategory(dish) {
    var hay = (dish.name || '') + ' ' + (dish.keywords || []).join(' ');
    for (var i = 0; i < ING_CAT_RULES.length; i++) {
      var cat = ING_CAT_RULES[i][0];
      var words = ING_CAT_RULES[i][1];
      for (var j = 0; j < words.length; j++) {
        if (hay.indexOf(words[j]) !== -1) return cat;
      }
    }
    return '其他';
  }

  /* ---------------- 状态 ---------------- */
  var LS_FAV = 'suwei_fav_v1';
  var LS_CART = 'suwei_cart_v1';
  var state = {
    view: 'home',
    prevView: null,
    technique: '炒菜',
    filters: { taste: null, region: null, ingredient: null, time: null },
    cart: loadCart(),
    favorites: loadFav()
  };

  function loadFav() {
    try { return new Set(JSON.parse(localStorage.getItem(LS_FAV) || '[]')); }
    catch (e) { return new Set(); }
  }
  function loadCart() {
    try {
      var o = JSON.parse(localStorage.getItem(LS_CART) || '{}');
      return new Map(Object.keys(o).map(function (k) { return [k, o[k]]; }));
    } catch (e) { return new Map(); }
  }
  function saveFav() { localStorage.setItem(LS_FAV, JSON.stringify(Array.from(state.favorites))); }
  function saveCart() {
    var o = {};
    state.cart.forEach(function (q, id) { o[id] = q; });
    localStorage.setItem(LS_CART, JSON.stringify(o));
  }

  /* ---------------- 工具 ---------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function byId(id) { return DISHES.filter(function (d) { return d.id === id; })[0]; }
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ---------------- 视图切换 ---------------- */
  var VIEWS = ['home', 'category', 'detail', 'fav'];
  function showView(name) {
    state.prevView = state.view;
    state.view = name;
    VIEWS.forEach(function (v) {
      $('#view-' + v).classList.toggle('active', v === name);
    });
    var back = $('#btn-back');
    back.hidden = (name === 'home');
    if (name === 'home') setTopbarTitle();
    if (name === 'fav') setTopbarTitle('我的收藏');
    if (name === 'detail') setTopbarTitle('菜品详情');
    window.scrollTo(0, 0);
    $('#overlay-search').classList.remove('show');
    $('#overlay-cart').classList.remove('show');
  }
  function setTopbarTitle(title) {
    $('#topbar-title').innerHTML = title
      ? '<span class="brand-mark">' + esc(title) + '</span>'
      : '<span class="brand-mark">苏味</span><span class="brand-sub">江苏本土 · 点菜与备菜</span>';
  }

  /* ---------------- 图片懒加载（预留：给菜品加 img 字段即可接入实拍图） ---------------- */
  function applyLazyImages(root) {
    var imgs = $$('img[data-src]', root || document);
    if (!imgs.length) return;
    var load = function (img) {
      img.src = img.dataset.src;
      img.addEventListener('load', function () { img.classList.add('loaded'); });
      if (img.complete) img.classList.add('loaded');
    };
    if (!('IntersectionObserver' in window)) { imgs.forEach(load); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          io.unobserve(en.target);
          load(en.target);
        }
      });
    }, { rootMargin: '200px' });
    imgs.forEach(function (img) { io.observe(img); });
  }

  /* ---------------- 转盘导航 ---------------- */
  var wheelRotation = 0;
  var wheelSel = 0;

  function buildWheel() {
    var svg = $('#wheel-svg');
    var cx = 200, cy = 200, R = 188, r = 78;
    var g = '';
    var N = TECHNIQUES.length;
    var step = 360 / N;
    TECHNIQUES.forEach(function (t, i) {
      var a0 = i * step - 90 - step / 2;
      var a1 = i * step - 90 + step / 2;
      var p0 = polar(cx, cy, R, a0), p1 = polar(cx, cy, R, a1);
      var large = step > 180 ? 1 : 0;
      var path = 'M ' + cx + ' ' + cy + ' L ' + p0[0] + ' ' + p0[1] +
        ' A ' + R + ' ' + R + ' 0 ' + large + ' 1 ' + p1[0] + ' ' + p1[1] + ' Z';
      var color = TECH_GRADIENT[t.key] ? TECH_GRADIENT[t.key][0] : '#e8dcc4';
      // 文字位置（半径 ~150），随扇区中线，反旋转保持可读
      var mid = i * step - 90;
      var tp = polar(cx, cy, 150, mid);
      var ep = polar(cx, cy, 112, mid);
      g += '<path class="sector" data-i="' + i + '" fill="' + color + '" fill-opacity="0.82" stroke="#fff" stroke-width="2" d="' + path + '"/>';
      g += '<g transform="rotate(' + (-mid - 90) + ' ' + tp[0] + ' ' + tp[1] + ')" style="pointer-events:none">' +
        '<text x="' + tp[0] + '" y="' + (tp[1] + 5) + '" text-anchor="middle" font-size="15">' + t.key + '</text></g>';
      g += '<text x="' + ep[0] + '" y="' + (ep[1] + 11) + '" text-anchor="middle" font-size="26" style="pointer-events:none">' + t.emoji + '</text>';
    });
    svg.innerHTML = '<g id="wheel-g" style="transform-origin:200px 200px">' + g + '</g>';
    bindWheelEvents();
    updateWheelCenter();
  }
  function polar(cx, cy, r, deg) {
    var rad = deg * Math.PI / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }
  function applyWheelRotation(instant) {
    var g = $('#wheel-g');
    if (!g) return;
    g.style.transition = instant ? 'none' : 'transform .55s cubic-bezier(.22,.8,.32,1)';
    g.style.transform = 'rotate(' + wheelRotation + 'deg)';
    $$('.sector').forEach(function (p) {
      p.classList.toggle('selected', Number(p.dataset.i) === wheelSel);
    });
    updateWheelCenter();
  }
  function updateWheelCenter() {
    var t = TECHNIQUES[wheelSel];
    $('#wheel-center-icon').textContent = t.emoji;
    $('#wheel-center-name').textContent = t.key;
    $('#wheel-center-count').textContent = countByTechnique(t.key) + ' 道';
    $('#btn-enter-label').textContent = t.key;
  }
  function countByTechnique(key) {
    return DISHES.filter(function (d) { return d.technique === key; }).length;
  }
  function snapWheel() {
    var step = 360 / TECHNIQUES.length;
    wheelRotation = Math.round(wheelRotation / step) * step;
    wheelSel = ((Math.round(-wheelRotation / step) % TECHNIQUES.length) + TECHNIQUES.length) % TECHNIQUES.length;
    applyWheelRotation(false);
  }

  function bindWheelEvents() {
    var svg = $('#wheel-svg');
    var wrap = $('#wheel-wrap');
    var startAngle = null, dragging = false, moved = 0, lastAngle = 0;

    function pointerAngle(e) {
      var rect = svg.getBoundingClientRect();
      var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      var dx = e.clientX - cx, dy = e.clientY - cy;
      var deg = Math.atan2(dy, dx) * 180 / Math.PI + 90; // 顺时针自顶部
      return ((deg % 360) + 360) % 360;
    }
    wrap.addEventListener('pointerdown', function (e) {
      dragging = true; moved = 0;
      startAngle = pointerAngle(e);
      lastAngle = startAngle;
      var g = $('#wheel-g'); if (g) g.style.transition = 'none';
      svg.setPointerCapture && svg.setPointerCapture(e.pointerId);
    });
    wrap.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var a = pointerAngle(e);
      var delta = a - lastAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      wheelRotation += delta;
      lastAngle = a;
      moved += Math.abs(delta);
      applyWheelRotation(true);
    });
    function end(e) {
      if (!dragging) return;
      dragging = false;
      var a = pointerAngle(e);
      var total = Math.abs(a - startAngle);
      var step = 360 / TECHNIQUES.length;
      if (moved < 8 && total < 12) {
        // 视为点击：计算点击到的扇区
        var local = ((a + wheelRotation) % 360 + 360) % 360;
        var tapped = Math.floor(local / step);
        if (tapped === wheelSel) {
          enterCategory(TECHNIQUES[wheelSel].key);
        } else {
          wheelSel = tapped;
          wheelRotation = -tapped * step;
          applyWheelRotation(false);
        }
      } else {
        snapWheel();
      }
    }
    wrap.addEventListener('pointerup', end);
    wrap.addEventListener('pointercancel', end);
  }

  /* ---------------- 进入分类 ---------------- */
  function enterCategory(key) {
    state.technique = key;
    setTopbarTitle(key);
    $('#cat-kicker').textContent = '烹饪技法';
    $('#cat-title').textContent = key;
    $('#btn-enter-label').textContent = key;
    renderCategoryFilters();
    renderCategory();
    showView('category');
  }

  /* ---------------- 筛选 ---------------- */
  function getTastes() {
    var map = {};
    DISHES.forEach(function (d) { (d.taste || []).forEach(function (t) { map[t] = (map[t] || 0) + 1; }); });
    return Object.keys(map).sort(function (a, b) { return map[b] - map[a]; });
  }
  function getRegions() {
    var order = ['南京', '苏州', '无锡', '常州', '扬州', '淮安', '镇江', '徐州', '连云港', '泰州', '南通', '盐城', '宿迁'];
    var map = {};
    DISHES.forEach(function (d) {
      var rs = String(d.region || '').split(/[、,，\/]/);
      rs.forEach(function (r) { r = r.trim(); if (r) map[r] = (map[r] || 0) + 1; });
    });
    var keys = Object.keys(map).sort(function (a, b) { return map[b] - map[a]; });
    var sorted = order.filter(function (r) { return map[r]; }).concat(keys.filter(function (r) { return order.indexOf(r) === -1; }));
    return sorted;
  }

  var TIME_FILTERS = [
    { label: '10分钟 快手', test: function (t) { return t <= 10; } },
    { label: '20分钟 家常', test: function (t) { return t <= 20; } },
    { label: '30分钟 慢炖', test: function (t) { return t <= 30; } },
    { label: '30分钟以上', test: function (t) { return t > 30; } }
  ];
  var ING_FILTERS = ['禽肉', '畜肉', '水产', '蔬菜', '豆制品', '主食', '蛋类', '菌菇', '其他'];

  function renderChips(container, items, currentKey, onPick, opts) {
    container.innerHTML = '';
    items.forEach(function (it) {
      var label = opts && opts.label ? opts.label(it) : it;
      var key = opts && opts.key ? opts.key(it) : it;
      var isOn = String(key) === String(currentKey);
      var btn = document.createElement('button');
      btn.className = 'chip' + (isOn ? ' on' : '');
      btn.textContent = label;
      btn.addEventListener('click', function () { onPick(isOn ? null : it); });
      container.appendChild(btn);
    });
  }
  function renderHomeFilters() {
    var f = state.filters;
    renderChips($('#chips-taste'), getTastes(), f.taste, function (v) { f.taste = v; renderHomeFilters(); });
    renderChips($('#chips-region'), getRegions(), f.region, function (v) { f.region = v; renderHomeFilters(); });
    renderChips($('#chips-ingredient'), ING_FILTERS, f.ingredient, function (v) { f.ingredient = v; renderHomeFilters(); });
    renderChips($('#chips-time'), TIME_FILTERS, f.time ? f.time.label : null, function (v) { f.time = v; renderHomeFilters(); }, { label: function (it) { return it.label; }, key: function (it) { return it.label; } });
  }
  function renderCategoryFilters() {
    var f = state.filters;
    var chips = [];
    getTastes().forEach(function (t) { chips.push({ key: 'taste:' + t, label: t }); });
    getRegions().forEach(function (r) { chips.push({ key: 'region:' + r, label: r }); });
    ING_FILTERS.forEach(function (c) { chips.push({ key: 'ingredient:' + c, label: c }); });
    TIME_FILTERS.forEach(function (t) { chips.push({ key: 'time:' + t.label, label: t.label }); });

    renderChips($('#chips-cat'), chips, currentCatChipKey(), function (chip) {
      resetFilters();
      if (chip) applyChipKey(chip.key);
      renderCategoryFilters();
      renderCategory();
    }, { label: function (c) { return c.label; }, key: function (c) { return c.key; } });
  }
  function currentCatChipKey() {
    var f = state.filters;
    if (f.taste) return 'taste:' + f.taste;
    if (f.region) return 'region:' + f.region;
    if (f.ingredient) return 'ingredient:' + f.ingredient;
    if (f.time) return 'time:' + f.time.label;
    return null;
  }
  function applyChipKey(key) {
    var i = key.indexOf(':');
    var type = key.slice(0, i), val = key.slice(i + 1);
    if (type === 'taste') state.filters.taste = val;
    else if (type === 'region') state.filters.region = val;
    else if (type === 'ingredient') state.filters.ingredient = val;
    else if (type === 'time') state.filters.time = TIME_FILTERS.filter(function (t) { return t.label === val; })[0];
  }
  function resetFilters() {
    state.filters = { taste: null, region: null, ingredient: null, time: null };
  }

  function getFilteredDishes(technique) {
    var list = DISHES;
    if (technique && technique !== 'all') list = list.filter(function (d) { return d.technique === technique; });
    var f = state.filters;
    if (f.taste) list = list.filter(function (d) { return (d.taste || []).indexOf(f.taste) !== -1; });
    if (f.region) list = list.filter(function (d) { return String(d.region || '').indexOf(f.region) !== -1; });
    if (f.ingredient) list = list.filter(function (d) { return getIngredientCategory(d) === f.ingredient; });
    if (f.time) list = list.filter(function (d) { return f.time.test(d.time); });
    return list;
  }

  /* ---------------- 磁贴渲染 ---------------- */
  function tileClass(i) {
    if (i % 6 === 0) return 'tile wide';
    if (i % 4 === 0) return 'tile tall';
    return 'tile';
  }
  function tileHTML(dish, i) {
    var fav = state.favorites.has(dish.id);
    return '<div class="' + tileClass(i) + '" data-id="' + esc(dish.id) + '" style="animation-delay:' + Math.min(i * 30, 360) + 'ms">' +
      '<div class="tile-img" style="background:' + getGradient(dish) + '">' +
        dishImgTag(dish) +
        '<span class="tile-badge">' + esc(dish.technique) + '</span>' +
      '</div>' +
      '<div class="tile-body">' +
        '<div class="tile-name">' + esc(dish.name) + '</div>' +
        '<div class="tile-meta"><span>' + esc(dish.region) + '</span><span>' + (dish.time || 0) + '分钟</span><span>' + esc((dish.taste || [])[0] || '') + '</span></div>' +
        '<div class="tile-actions">' +
          '<button class="tile-act fav' + (fav ? ' on' : '') + '" data-act="fav">' + (fav ? '♥ 已藏' : '♡ 收藏') + '</button>' +
          '<button class="tile-act cart" data-act="cart">+ 点菜</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }
  function bindTiles(root) {
    $$('.tile', root).forEach(function (tile) {
      var id = tile.dataset.id;
      tile.addEventListener('click', function (e) {
        if (e.target.closest('[data-act]')) return;
        openDetail(id);
      });
      var favBtn = tile.querySelector('[data-act="fav"]');
      if (favBtn) favBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleFav(id, favBtn);
      });
      var cartBtn = tile.querySelector('[data-act="cart"]');
      if (cartBtn) cartBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        addToCart(id);
      });
    });
  }

  function renderMosaic(list, container, limit) {
    var arr = limit ? list.slice(0, limit) : list;
    container.innerHTML = arr.map(tileHTML).join('');
    bindTiles(container);
    applyLazyImages(container);
  }

  /* ---------------- 首页 ---------------- */
  var deckDishes = [];
  function renderHome() {
    renderHomeFilters();
    // 人气推荐
    var popular = DISHES.filter(function (d) { return d.popular; });
    if (popular.length < 5) popular = shuffle(DISHES).slice(0, 8);
    deckDishes = shuffle(popular).slice(0, 8);
    renderDeck();
    // 本帮风味（全部菜品示例）
    renderMosaic(shuffle(DISHES).slice(0, 8), $('#mosaic-home'));
    updateCartBadge();
  }
  function renderDeck() {
    var deck = $('#deck');
    deck.innerHTML = '';
    var n = Math.min(3, deckDishes.length);
    for (var i = 0; i < n; i++) {
      var dish = deckDishes[i];
      var card = document.createElement('div');
      card.className = 'deck-card';
      card.dataset.id = dish.id;
      card.dataset.idx = i;
      card.innerHTML =
        '<div class="dc-img" style="background:' + getGradient(dish) + '">' + dishImgTag(dish) + '</div>' +
        '<div class="dc-body"><div class="dc-name">' + esc(dish.name) + '</div>' +
        '<div class="dc-meta"><span>' + esc(dish.technique) + '</span><span>' + esc(dish.region) + '</span><span>' + (dish.time || 0) + '分钟</span></div></div>' +
        '<div class="deck-stamp fav">♡ 已收藏</div><div class="deck-stamp cart">✓ 已点菜</div>';
      deck.appendChild(card);
      positionDeckCard(card, i);
      if (i === 0) bindDeckDrag(card);
    }
    applyLazyImages(deck);
  }
  function positionDeckCard(card, i) {
    var scale = [1, 0.94, 0.88][i] || 0.84;
    var ty = [0, 14, 28][i] || 40;
    card.style.transform = 'translateY(' + ty + 'px) scale(' + scale + ')';
    card.style.zIndex = 10 - i;
  }
  function bindDeckDrag(card) {
    var startX = 0, startY = 0, dx = 0, dy = 0, dragging = false, moved = false;
    card.addEventListener('pointerdown', function (e) {
      dragging = true; moved = false;
      startX = e.clientX; startY = e.clientY; dx = 0; dy = 0;
      card.style.transition = 'none';
      card.setPointerCapture && card.setPointerCapture(e.pointerId);
    });
    card.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      dx = e.clientX - startX; dy = e.clientY - startY;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) moved = true;
      if (Math.abs(dx) < 8) { dx = 0; }
      var rot = dx / 22;
      card.style.transform = 'translate(' + dx + 'px,' + (dy * 0.15) + 'px) rotate(' + rot + 'deg)';
      var fav = card.querySelector('.deck-stamp.fav');
      var cart = card.querySelector('.deck-stamp.cart');
      fav.style.opacity = dx < -60 ? 1 : 0;
      cart.style.opacity = dx > 60 ? 1 : 0;
    });
    function finish() {
      if (!dragging) return;
      dragging = false;
      card.style.transition = 'transform .35s cubic-bezier(.22,.8,.32,1)';
      var id = card.dataset.id;
      if (dx > 110) {
        card.style.transform = 'translate(120vw,0) rotate(24deg)';
        addToCart(id, true);
        setTimeout(advanceDeck, 260);
      } else if (dx < -110) {
        card.style.transform = 'translate(-120vw,0) rotate(-24deg)';
        toggleFav(id);
        setTimeout(advanceDeck, 260);
      } else if (!moved) {
        openDetail(id);
      } else {
        card.style.transform = '';
        card.querySelectorAll('.deck-stamp').forEach(function (s) { s.style.opacity = 0; });
      }
    }
    card.addEventListener('pointerup', finish);
    card.addEventListener('pointercancel', finish);
  }
  function advanceDeck() {
    deckDishes.shift();
    renderDeck();
    if (deckDishes.length === 0) {
      $('#deck-hint').textContent = '全部看完啦，转一转转盘继续逛';
    }
  }

  /* ---------------- 分类页 ---------------- */
  function renderCategory() {
    var list = getFilteredDishes(state.technique);
    $('#cat-count').textContent = '共 ' + list.length + ' 道';
    var mosaic = $('#mosaic-cat');
    var empty = $('#empty-cat');
    if (list.length === 0) { mosaic.innerHTML = ''; empty.hidden = false; }
    else { empty.hidden = true; renderMosaic(list, mosaic); }
  }

  /* ---------------- 详情页 ---------------- */
  function openDetail(id) {
    var dish = byId(id);
    if (!dish) return;
    setTopbarTitle('菜品详情');
    renderDetail(dish);
    showView('detail');
  }
  function renderDetail(dish) {
    var el = $('#view-detail');
    var fav = state.favorites.has(dish.id);
    var inCart = state.cart.get(dish.id) || 0;
    var tasteTags = (dish.taste || []).map(function (t) { return '<span class="tag taste">' + esc(t) + '</span>'; }).join('');
    var ingGroups = groupIngredients(dish.ingredients || []);
    var ingHTML = Object.keys(ingGroups).map(function (role) {
      var items = ingGroups[role].map(function (g) {
        return '<div class="ing-item"><span class="ing-name">' + esc(g.name) + '</span><span class="ing-amount">' + esc(g.amount) + '</span></div>';
      }).join('');
      return '<div class="ing-group"><div class="ing-group-label">' + esc(role) + '</div><div class="ing-list">' + items + '</div></div>';
    }).join('');
    var stepsHTML = (dish.steps || []).map(function (s, i) {
      return '<div class="step-page"><span class="sp-no">' + (i + 1) + '</span>' +
        '<div class="sp-title">步骤 ' + (i + 1) + '</div><p>' + esc(s) + '</p></div>';
    }).join('');

    el.innerHTML =
      '<div class="detail-hero" style="background:' + getGradient(dish) + '">' +
        dishImgTag(dish) +
        '<button class="dh-back" id="dh-back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
        '<div class="dh-actions">' +
          '<button class="icon-btn" id="dh-fav" style="' + (fav ? 'color:#c0392b' : '') + '"><svg viewBox="0 0 24 24" class="heart"><path d="M12 20.5C7 16.5 3 13.2 3 9.3 3 6.4 5.2 4 8 4c1.7 0 3.2.9 4 2.3C12.8 4.9 14.3 4 16 4c2.8 0 5 2.4 5 5.3 0 3.9-4 7.2-9 11.2z" fill="' + (fav ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>' +
        '</div>' +
      '</div>' +
      '<div class="detail-head">' +
        '<h1 class="detail-name">' + esc(dish.name) + '</h1>' +
        (dish.alias ? '<div class="detail-alias">俗称：' + esc(dish.alias) + '</div>' : '') +
        '<div class="detail-tags">' +
          '<span class="tag school">' + esc(dish.school) + '</span>' +
          '<span class="tag region">' + esc(dish.region) + '</span>' +
          '<span class="tag region">' + esc(dish.technique) + '</span>' +
          tasteTags +
        '</div>' +
        '<div class="detail-stats">' +
          '<div class="stat"><b>' + esc(dish.portion || '-') + '</b><span>参考份量</span></div>' +
          '<div class="stat"><b>' + (dish.time || 0) + '分钟</b><span>制作时长</span></div>' +
          '<div class="stat"><b>' + esc(dish.difficulty || '-') + '</b><span>难度</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="detail-desc reveal">' + esc(dish.desc || '') + '</div>' +
      '<div class="detail-block reveal">' +
        '<h3>食材清单</h3>' + ingHTML +
      '</div>' +
      '<div class="detail-block reveal">' +
        '<h3>做法步骤</h3>' +
        '<div class="steps-hint"><span>← 左右滑动翻页 →</span><span>' + (dish.steps || []).length + ' 步</span></div>' +
        '<div class="steps-book" id="steps-book">' + stepsHTML + '</div>' +
        '<div class="step-dots" id="step-dots"></div>' +
      '</div>' +
      '<div style="height:90px"></div>' +
      '<div class="detail-actions">' +
        '<button class="btn btn-ghost" id="da-fav">' + (fav ? '♥ 已收藏' : '♡ 收藏') + '</button>' +
        '<button class="btn btn-primary" id="da-cart">' + (inCart ? '已点菜 · ' + inCart + ' 份' : '+ 加入点菜清单') + '</button>' +
      '</div>';

    $('#dh-back').addEventListener('click', function () { showView(state.prevView === 'category' ? 'category' : 'home'); });
    $('#dh-fav').addEventListener('click', function () { toggleFav(dish.id); });
    $('#da-fav').addEventListener('click', function () { toggleFav(dish.id); renderDetailActions(dish); });
    $('#da-cart').addEventListener('click', function () { addToCart(dish.id); renderDetailActions(dish); });

    // 步骤翻页与圆点
    var book = $('#steps-book');
    var dots = $('#step-dots');
    var n = (dish.steps || []).length;
    dots.innerHTML = new Array(n).fill('<i></i>').join('');
    var dotEls = $$('i', dots);
    function updateDots(idx) {
      dotEls.forEach(function (d, i) { d.classList.toggle('on', i === idx); });
    }
    updateDots(0);
    book.addEventListener('scroll', function () {
      var idx = Math.round(book.scrollLeft / (book.scrollWidth / n));
      idx = Math.max(0, Math.min(n - 1, idx));
      updateDots(idx);
    }, { passive: true });

    // 滚动淡入
    $$('.reveal', el).forEach(function (node) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12 });
      io.observe(node);
    });
    applyLazyImages(el);
  }
  function renderDetailActions(dish) {
    var fav = state.favorites.has(dish.id);
    var inCart = state.cart.get(dish.id) || 0;
    var f = $('#da-fav'); if (f) { f.textContent = fav ? '♥ 已收藏' : '♡ 收藏'; f.style.background = fav ? '#c0392b' : ''; f.style.color = fav ? '#fff' : ''; }
    var c = $('#da-cart'); if (c) c.textContent = inCart ? '已点菜 · ' + inCart + ' 份' : '+ 加入点菜清单';
    var dh = $('#dh-fav'); if (dh) dh.style.color = fav ? '#c0392b' : '';
  }
  function groupIngredients(list) {
    var order = ['主料', '辅料', '调料'];
    var groups = {};
    order.forEach(function (r) { groups[r] = []; });
    list.forEach(function (g) {
      var role = g.role || '主料';
      if (!groups[role]) groups[role] = [];
      groups[role].push(g);
    });
    var out = {};
    order.forEach(function (r) { if (groups[r].length) out[r] = groups[r]; });
    Object.keys(groups).forEach(function (r) { if (order.indexOf(r) === -1 && groups[r].length) out[r] = groups[r]; });
    return out;
  }

  /* ---------------- 收藏 / 点菜清单 ---------------- */
  function toggleFav(id, btnEl) {
    var dish = byId(id); if (!dish) return;
    if (state.favorites.has(id)) { state.favorites.delete(id); if (btnEl) { btnEl.classList.remove('on'); btnEl.innerHTML = '♡ 收藏'; } toast('已取消收藏'); }
    else { state.favorites.add(id); if (btnEl) { btnEl.classList.add('on'); btnEl.innerHTML = '♥ 已藏'; } toast('已收藏「' + dish.name + '」'); }
    saveFav();
  }
  function addToCart(id, silent) {
    var dish = byId(id); if (!dish) return;
    state.cart.set(id, (state.cart.get(id) || 0) + 1);
    saveCart();
    updateCartBadge();
    if (!silent) toast('已加入点菜清单：' + dish.name);
  }
  function updateCartBadge() {
    var total = 0;
    state.cart.forEach(function (q) { total += q; });
    $('#cart-badge').textContent = total;
  }

  function renderCart() {
    var body = $('#cart-body');
    body.innerHTML = '';
    var total = 0;
    var ids = Array.from(state.cart.keys());
    if (ids.length === 0) {
      $('#empty-cart').hidden = false;
      $('#cart-count').textContent = '0 道';
      $('#cart-total').textContent = '0';
      return;
    }
    $('#empty-cart').hidden = true;
    ids.forEach(function (id) {
      var dish = byId(id); if (!dish) return;
      var q = state.cart.get(id) || 0;
      total += q;
      var item = document.createElement('div');
      item.className = 'cart-item';
      item.innerHTML =
        '<div class="ci-img" style="background:' + getGradient(dish) + '">' + dishImgTag(dish) + '</div>' +
        '<div class="ci-info"><div class="ci-name">' + esc(dish.name) + '</div>' +
        '<div class="ci-meta">' + esc(dish.technique) + ' · ' + esc(dish.region) + '</div></div>' +
        '<div class="qty">' +
          '<button data-q="-1">−</button><b>' + q + '</b><button data-q="1">+</button>' +
        '</div>';
      item.querySelector('[data-q="-1"]').addEventListener('click', function () {
        var nq = (state.cart.get(id) || 0) - 1;
        if (nq <= 0) state.cart.delete(id); else state.cart.set(id, nq);
        saveCart(); updateCartBadge(); renderCart();
      });
      item.querySelector('[data-q="1"]').addEventListener('click', function () {
        state.cart.set(id, (state.cart.get(id) || 0) + 1);
        saveCart(); updateCartBadge(); renderCart();
      });
      item.addEventListener('click', function (e) {
        if (e.target.closest('.qty')) return;
        openDetail(id);
      });
      body.appendChild(item);
    });
    applyLazyImages(body);
    $('#cart-count').textContent = total + ' 道';
    $('#cart-total').textContent = total;
  }
  function openCart() {
    renderCart();
    $('#overlay-cart').classList.add('show');
  }
  function clearCart() {
    showDialog({
      title: '清空点菜清单？',
      meta: '清空后需要重新挑选菜品',
      img: '🧺',
      buttons: [
        { label: '再想想', cls: 'btn-ghost', action: function () { closeDialog(); } },
        { label: '确认清空', cls: 'btn-danger', action: function () { state.cart.clear(); saveCart(); updateCartBadge(); renderCart(); closeDialog(); toast('清单已清空'); } }
      ]
    });
  }

  /* ---------------- 随机选菜 ---------------- */
  function randomDish(technique) {
    var list = getFilteredDishes(technique);
    if (!list.length) { toast('没有可选的菜'); return; }
    var dish = list[Math.floor(Math.random() * list.length)];
    showRandomDialog(dish);
  }
  function showRandomDialog(dish) {
    showDialog({
      title: dish.name,
      meta: [dish.school, dish.region, dish.technique, (dish.time || 0) + '分钟'].join(' · '),
      img: getEmoji(dish),
      gradient: getGradient(dish),
      buttons: [
        { label: '换一道', cls: 'btn-ghost', action: function () { closeDialog(); randomDish(state.view === 'category' ? state.technique : null); } },
        { label: '点菜', cls: 'btn-ghost', action: function () { addToCart(dish.id); closeDialog(); } },
        { label: '看做法', cls: 'btn-primary', action: function () { closeDialog(); openDetail(dish.id); } }
      ]
    });
  }

  /* ---------------- 通用弹窗 ---------------- */
  function showDialog(cfg) {
    var d = $('#dialog');
    d.innerHTML =
      '<div class="dlg-img" style="' + (cfg.gradient ? 'background:' + cfg.gradient : '') + '">' + (cfg.img || '🍽️') + '</div>' +
      '<h3>' + esc(cfg.title || '') + '</h3>' +
      '<div class="dlg-meta">' + esc(cfg.meta || '') + '</div>' +
      '<div class="dlg-btns">' + (cfg.buttons || []).map(function (b) {
        return '<button class="btn ' + (b.cls || 'btn-ghost') + '" data-act="' + b.label + '">' + esc(b.label) + '</button>';
      }).join('') + '</div>';
    (cfg.buttons || []).forEach(function (b) {
      d.querySelector('[data-act="' + b.label + '"]').addEventListener('click', b.action);
    });
    $('#overlay-dialog').classList.add('show');
  }
  function closeDialog() { $('#overlay-dialog').classList.remove('show'); }

  /* ---------------- 搜索 ---------------- */
  function renderSearch(q) {
    var results = $('#search-results');
    q = (q || '').trim();
    if (!q) {
      results.innerHTML = '';
      $('#search-hint').style.display = 'block';
      return;
    }
    $('#search-hint').style.display = 'none';
    var matched = DISHES.filter(function (d) {
      var hay = [d.name, d.alias, d.region, d.school, d.technique].concat(d.keywords || []).join(' ');
      return hay.indexOf(q) !== -1;
    }).slice(0, 60);
    if (!matched.length) { results.innerHTML = '<div class="empty"><div class="empty-icon">🔍</div><p>没找到「' + esc(q) + '」，换个词试试</p></div>'; return; }
    results.innerHTML = matched.map(function (d) {
      return '<div class="search-item" data-id="' + esc(d.id) + '">' +
        '<div class="si-img" style="background:' + getGradient(d) + '">' + dishImgTag(d) + '</div>' +
        '<div><div class="si-name">' + esc(d.name) + '</div>' +
        '<div class="si-meta">' + esc(d.technique) + ' · ' + esc(d.region) + ' · ' + (d.time || 0) + '分钟</div></div></div>';
    }).join('');
    applyLazyImages(results);
    $$('.search-item', results).forEach(function (it) {
      it.addEventListener('click', function () {
        $('#overlay-search').classList.remove('show');
        openDetail(it.dataset.id);
      });
    });
  }

  /* ---------------- 事件绑定 ---------------- */
  function bindGlobal() {
    $('#btn-back').addEventListener('click', function () {
      showView(state.prevView && state.prevView !== 'detail' ? state.prevView : 'home');
      setTopbarTitle();
    });
    $('#btn-search').addEventListener('click', function () {
      $('#overlay-search').classList.add('show');
      $('#search-input').value = '';
      renderSearch('');
      setTimeout(function () { $('#search-input').focus(); }, 120);
    });
    $('#btn-search-close').addEventListener('click', function () { $('#overlay-search').classList.remove('show'); });
    $('#search-input').addEventListener('input', function (e) { renderSearch(e.target.value); });
    $('#overlay-search').addEventListener('click', function (e) { if (e.target === this) this.classList.remove('show'); });

    $('#btn-fav').addEventListener('click', function () { renderFav(); showView('fav'); });
    $('#btn-enter').addEventListener('click', function () { enterCategory(TECHNIQUES[wheelSel].key); });
    $('#btn-random').addEventListener('click', function () { randomDish(null); });
    $('#btn-random-cat').addEventListener('click', function () { randomDish(state.technique); });
    $('#link-all').addEventListener('click', function () {
      state.technique = 'all';
      setTopbarTitle('全部菜品');
      $('#cat-kicker').textContent = '全部收录';
      $('#cat-title').textContent = '全部菜品';
      renderCategoryFilters();
      renderCategory();
      showView('category');
    });

    $('#btn-filter-toggle').addEventListener('click', function () {
      this.classList.toggle('open');
      $('#filter-body').classList.toggle('open');
    });

    $('#btn-cart').addEventListener('click', openCart);
    $('#btn-cart-close').addEventListener('click', function () { $('#overlay-cart').classList.remove('show'); });
    $('#btn-cart-clear').addEventListener('click', clearCart);
    $('#overlay-cart').addEventListener('click', function (e) { if (e.target === this) this.classList.remove('show'); });
    $('#overlay-dialog').addEventListener('click', function (e) { if (e.target === this) this.classList.remove('show'); });
  }

  function renderFav() {
    var list = DISHES.filter(function (d) { return state.favorites.has(d.id); });
    $('#fav-count').textContent = '共 ' + list.length + ' 道';
    var m = $('#mosaic-fav'), empty = $('#empty-fav');
    if (!list.length) { m.innerHTML = ''; empty.hidden = false; }
    else { empty.hidden = true; renderMosaic(list, m); }
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    // 应用外部图片映射（js/data/images.js 里的 DISH_IMAGES）
    if (window.DISH_IMAGES) {
      DISHES.forEach(function (d) { if (!d.img && window.DISH_IMAGES[d.id]) d.img = window.DISH_IMAGES[d.id]; });
    }
    bindGlobal();
    buildWheel();
    renderHome();
    applyLazyImages(document);
    console.log('[苏味] 已加载 ' + DISHES.length + ' 道江苏菜品');
    $('#btn-enter-label').textContent = TECHNIQUES[wheelSel].key;
    // 注册 Service Worker（PWA 离线；file:// 下不可用则跳过）
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
