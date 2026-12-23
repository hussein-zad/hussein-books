/* كتب حسين أيمن محمد — app.js */
(function () {
  'use strict';

  var BOOKS = [
    { id: 'tammi', title: 'كيف تنمي عقلك من منظور نفسي', pages: 42,
      cover: 'img/cover-tammi.jpg', dir: 'pages/tammi',
      fb: 'https://www.facebook.com/share/18AoTjiP3m/' },
    { id: 'khawatir', title: 'خواطر ورسائل نفسية', pages: 23,
      cover: 'img/cover-khawatir.jpg', dir: 'pages/khawatir' },
    { id: 'talaq', title: 'دراسة حول ظاهرة الطلاق في المجتمع المصري', pages: 14,
      cover: 'img/cover-talaq.jpg', dir: 'pages/talaq' },
    { id: 'abrar', title: 'من أبواب البر النفسي', cover: 'img/cover-abrar.jpg', soon: true }
  ];

  var $ = function (id) { return document.getElementById(id); };
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /* ---------- storage ---------- */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2300);
  }

  /* ---------- navigation ---------- */
  var VIEWS = ['v-home', 'v-author', 'v-reader'];
  function go(id) {
    VIEWS.forEach(function (v) { var el = $(v); if (el) el.classList.toggle('active', v === id); });
    if (id === 'v-home') { var sc = $('v-home').querySelector('.scroll'); if (sc) sc.scrollTop = 0; }
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-go]');
    if (el) go(el.getAttribute('data-go'));
  });

  /* ---------- shelf ---------- */
  function renderShelf() {
    var grid = $('grid'), ab = $('author-books');
    grid.innerHTML = ''; ab.innerHTML = '';
    BOOKS.forEach(function (b) {
      var card = document.createElement('div');
      card.className = 'card' + (b.soon ? ' soon' : '');
      card.innerHTML =
        '<div class="cov">' + (b.soon ? '<span class="badge">قريبًا</span>' : '') +
          '<img src="' + b.cover + '" alt="">' +
        '</div>' +
        '<h3>' + b.title + '</h3>' +
        '<div class="meta">' +
          '<span class="pages">' + (b.soon ? '—' : b.pages + ' صفحة') + '</span>' +
          (b.fb ? '<a class="fb" href="' + b.fb + '" aria-label="صفحة الكتاب على فيسبوك">' +
            '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9h2.5V6H14c-2.2 0-3.7 1.5-3.7 3.8V12H8v3h2.3v6h3.2v-6h2.3l.5-3h-2.8V9.9c0-.6.2-.9.9-.9z"/></svg></a>' : '') +
        '</div>';
      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        if (b.soon) { toast('«من أبواب البر النفسي» هيتبعت قريب'); return; }
        openBook(b.id);
      });
      grid.appendChild(card);

      var row = document.createElement('a');
      row.className = 'crow'; row.href = 'javascript:void(0)';
      row.innerHTML =
        '<span class="ic" style="background:#F6EFE0;color:#A9814A">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5.5h6v13H4zM14 5.5h6v13h-6z"/></svg></span>' +
        '<span class="tx"><b>' + b.title + '</b><span style="direction:rtl;text-align:right">' +
          (b.soon ? 'قريبًا' : b.pages + ' صفحة') + '</span></span>' +
        '<span class="go"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></span>';
      row.addEventListener('click', function () {
        if (b.soon) { toast('«من أبواب البر النفسي» هيتبعت قريب'); return; }
        openBook(b.id);
      });
      ab.appendChild(row);
    });
    var n = BOOKS.filter(function (b) { return !b.soon; }).length;
    $('shelf-count').textContent = n + ' كتب';
  }

  /* ---------- reader ---------- */
  var book = null, pageNum = 1;

  function bmStore() { return lsGet('hb.bm', {}); }
  function bmOf(id) { var s = bmStore(); return s[id] || []; }
  function saveBm(id, arr) { var s = bmStore(); s[id] = arr; lsSet('hb.bm', s); }
  function saveLast(id, p) { var s = lsGet('hb.last', {}); s[id] = p; lsSet('hb.last', s); }

  function openBook(id) {
    var b = BOOKS.filter(function (x) { return x.id === id; })[0];
    if (!b || b.soon) return;
    book = b;
    $('r-title').textContent = b.title;
    $('r-tot').textContent = b.pages;
    $('r-slider').min = 1;
    $('r-slider').max = b.pages;
    go('v-reader');
    var last = lsGet('hb.last', {})[b.id] || 1;
    showPage(Math.min(Math.max(1, last), b.pages), last > 1);
  }

  function showPage(n, resumed) {
    if (!book) return;
    n = Math.max(1, Math.min(book.pages, n | 0));
    pageNum = n;
    $('r-cur').textContent = n;
    $('r-slider').value = n;
    $('r-prev').disabled = n <= 1;
    $('r-next').disabled = n >= book.pages;
    $('r-bm').classList.toggle('bm-on', bmOf(book.id).some(function (x) { return x.p === n; }));
    saveLast(book.id, n);
    if (resumed) toast('رجعت لآخر صفحة قرأتها: ' + n);

    var img = $('r-page');
    img.style.opacity = '0';
    img.onload = function () { img.style.opacity = '1'; $('r-stage').scrollTop = 0; };
    img.src = book.dir + '/p-' + pad(n) + '.jpg';

    [n + 1, n - 1].forEach(function (p) {
      if (p >= 1 && p <= book.pages) { var pre = new Image(); pre.src = book.dir + '/p-' + pad(p) + '.jpg'; }
    });
  }

  function nextPage() { if (book && pageNum < book.pages) showPage(pageNum + 1); }
  function prevPage() { if (book && pageNum > 1) showPage(pageNum - 1); }

  function toggleBookmark() {
    if (!book) return;
    var arr = bmOf(book.id), i = -1;
    for (var k = 0; k < arr.length; k++) if (arr[k].p === pageNum) i = k;
    if (i >= 0) {
      arr.splice(i, 1); saveBm(book.id, arr);
      $('r-bm').classList.remove('bm-on');
      toast('اتشالت العلامة من صفحة ' + pageNum);
    } else {
      arr.push({ p: pageNum });
      arr.sort(function (a, b) { return a.p - b.p; });
      saveBm(book.id, arr);
      $('r-bm').classList.add('bm-on');
      toast('اتحفظت علامة على صفحة ' + pageNum);
    }
  }

  function renderBmSheet() {
    var body = $('r-bm-body'), arr = book ? bmOf(book.id) : [];
    body.innerHTML = '';
    if (!arr.length) {
      body.innerHTML = '<div class="empty">مفيش علامات في الكتاب ده لسه.<br>دوس النجمة فوق وأنت على أي صفحة.</div>';
      return;
    }
    arr.forEach(function (b) {
      var row = document.createElement('div');
      row.className = 'bm-row';
      row.innerHTML = '<span class="n">' + b.p + '</span><span class="t">صفحة ' + b.p + '</span>' +
        '<button class="x" aria-label="حذف"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
      row.addEventListener('click', function (e) { if (e.target.closest('.x')) return; closeSheet(); showPage(b.p); });
      row.querySelector('.x').addEventListener('click', function (e) {
        e.stopPropagation();
        saveBm(book.id, bmOf(book.id).filter(function (x) { return x.p !== b.p; }));
        renderBmSheet();
        if (b.p === pageNum) $('r-bm').classList.remove('bm-on');
      });
      body.appendChild(row);
    });
  }
  function openSheet() { renderBmSheet(); $('r-sheet').classList.add('open'); $('r-mask').classList.add('open'); }
  function closeSheet() { $('r-sheet').classList.remove('open'); $('r-mask').classList.remove('open'); }

  function closeReader() {
    closeSheet();
    go('v-home');
    book = null;
    $('r-page').removeAttribute('src');
  }

  function applyNight(on) {
    document.body.classList.toggle('night', !!on);
    lsSet('hb.night', !!on);
    $('r-night').classList.toggle('bm-on', !!on);
  }

  function init() {
    if (/(^|\.)ship\.(page|place)$/.test(location.hostname)) {
      document.documentElement.classList.add('ship');
    }
    renderShelf();
    applyNight(lsGet('hb.night', false));

    $('r-back').addEventListener('click', closeReader);
    $('r-next').addEventListener('click', nextPage);
    $('r-prev').addEventListener('click', prevPage);
    $('r-bm').addEventListener('click', toggleBookmark);
    $('r-bmlist').addEventListener('click', openSheet);
    $('r-sheet-close').addEventListener('click', closeSheet);
    $('r-mask').addEventListener('click', closeSheet);
    $('r-night').addEventListener('click', function () {
      var on = !document.body.classList.contains('night');
      applyNight(on);
      toast(on ? 'وضع ليلي' : 'وضع نهاري');
    });

    $('r-slider').addEventListener('input', function (e) {
      var v = parseInt(e.target.value, 10) || 1;
      $('r-cur').textContent = v;
      clearTimeout(window.__sl);
      window.__sl = setTimeout(function () { showPage(v); }, 110);
    });

    var stage = $('r-stage'), sx = 0, sy = 0, st = 0;
    stage.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (!e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Date.now() - st > 700) return;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        if (dx < 0) nextPage(); else prevPage();
      }
    }, { passive: true });
  }

  window.onAndroidBack = function () {
    if ($('r-sheet').classList.contains('open')) { closeSheet(); return true; }
    if ($('v-reader').classList.contains('active')) { closeReader(); return true; }
    if ($('v-author').classList.contains('active')) { go('v-home'); return true; }
    return false;
  };


  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', function (ev) {
      var d = ev.data || {};
      if (d.type !== 'hb-cache-report') return;
      var f = (d.report && d.report.failed) || [];
      if (!f.length) return;
      var el = document.getElementById('hb-cache-warn');
      if (!el) {
        el = document.createElement('div');
        el.id = 'hb-cache-warn';
        el.setAttribute('style', 'position:fixed;bottom:12px;left:12px;right:12px;z-index:9999;' +
          'background:#7a2e2e;color:#fff;font:14px/1.6 Tajawal,sans-serif;padding:10px 14px;' +
          'border-radius:10px;text-align:center;direction:rtl;');
        document.body.appendChild(el);
      }
      el.textContent = 'بعض صفحات الكتب لم تُحفظ للاستخدام بدون إنترنت (' + f.length + ' ملف). افتح التطبيق والنت شغال مرة تانية.';
    });
  }

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
