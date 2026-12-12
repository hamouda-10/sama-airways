/* سما للطيران — scroll film */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(n){ return String(n).replace(/\d/g, function(d){ return AR[+d]; }); }
  function arNum(n){ return ar(n).replace(/\B(?=(\d{3})+(?!\d))/g, '٬'); }

  /* ---------- shade ---------- */
  window.addEventListener('load', function(){
    setTimeout(function(){ document.body.classList.add('is-open'); }, 320);
  });

  /* ---------- reveal ---------- */
  var revealItems = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) {
          var sibs = [].slice.call(e.target.parentNode.querySelectorAll(':scope > .reveal'));
          var i = Math.max(0, sibs.indexOf(e.target));
          e.target.style.transitionDelay = Math.min(i * 110, 700) + 'ms';
          e.target.classList.add('in');
          ro.unobserve(e.target);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach(function(el){ ro.observe(el); });
  } else {
    revealItems.forEach(function(el){ el.classList.add('in'); });
  }

  /* ---------- cutaway seats ---------- */
  var cabin = document.getElementById('cutawayCabin');
  if (cabin) {
    var frag = document.createDocumentFragment();
    for (var r = 0; r < 16; r++) {
      var wrap = document.createElement('div');
      wrap.className = 'cutrow__wrap';
      [3, 4, 3].forEach(function(n){
        var g = document.createElement('div');
        g.className = 'cutgroup';
        for (var s = 0; s < n; s++) {
          var seat = document.createElement('div');
          seat.className = 'cutseat';
          seat.style.transitionDelay = (r * 34 + s * 14) + 'ms';
          g.appendChild(seat);
        }
        wrap.appendChild(g);
      });
      frag.appendChild(wrap);
    }
    cabin.appendChild(frag);
  }

  /* ---------- seat map ---------- */
  var grid = document.getElementById('seatGrid');
  var seatCodeEl = document.getElementById('seatCode');
  var seatNoteEl = document.getElementById('seatNote');
  var letters = ['A','B','C','D','E','F','G','H','J','K'];
  var rows = [24,25,26,27,28,29,30,31,32,33];
  var taken = { '24B':1,'24K':1,'25D':1,'26A':1,'26J':1,'28C':1,'29E':1,'30H':1,'31A':1,'32F':1,'33K':1,'27G':1 };
  var selected = '27A';

  function noteFor(l){
    if (l === 'A' || l === 'K') return 'جنب الشباك · مساحة للرجلين';
    if (l === 'C' || l === 'H') return 'على الممر · بتقوم بسهولة';
    if (l === 'D' || l === 'G') return 'على الممر التاني · قريب من الطاقم';
    return 'وسط · بين أصحابك';
  }
  function renderSeatMap(){
    if (!grid) return;
    grid.innerHTML = '';
    rows.forEach(function(r, ri){
      [0,1,2].forEach(function(i){ grid.appendChild(makeSeat(r, letters[i])); });
      var a1 = document.createElement('div'); a1.className = 'seat__row'; a1.textContent = ar(r); grid.appendChild(a1);
      [3,4,5,6].forEach(function(i){ grid.appendChild(makeSeat(r, letters[i])); });
      var a2 = document.createElement('div'); a2.className = 'seat__row'; a2.textContent = ar(r); grid.appendChild(a2);
      [7,8,9].forEach(function(i){ grid.appendChild(makeSeat(r, letters[i])); });
      if (ri === rows.length - 1) { /* nothing */ }
    });
  }
  function makeSeat(r, l){
    var code = r + l;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'seat';
    b.dataset.code = code;
    b.setAttribute('aria-label', 'كرسي ' + ar(r) + l);
    if (taken[code]) { b.classList.add('is-taken'); b.disabled = true; }
    if (code === selected) b.classList.add('is-on');
    b.addEventListener('click', function(){ pickSeat(code); });
    return b;
  }
  function pickSeat(code){
    selected = code;
    [].slice.call(grid.querySelectorAll('.seat')).forEach(function(s){
      s.classList.toggle('is-on', s.dataset.code === code);
    });
    var m = /^(\d+)([A-Z])$/.exec(code);
    var label = ar(m[1]) + m[2];
    if (seatCodeEl) seatCodeEl.textContent = label;
    if (seatNoteEl) seatNoteEl.textContent = noteFor(m[2]);
    var b1 = document.getElementById('bookedSeat'), b2 = document.getElementById('passSeat'), b3 = document.getElementById('stubSeat');
    [b1,b2,b3].forEach(function(el){ if (el) el.textContent = label; });
    var note = document.querySelector('.pass__note');
    if (note) note.textContent = 'SM 137 · 20 DEC · ' + m[1] + m[2] + ' · B4';
  }
  renderSeatMap();

  /* ---------- booking controls ---------- */
  var priceEl = document.getElementById('price');
  var paxEl = document.getElementById('pax');
  var cabinName = document.getElementById('cabinName');
  var pax = 1, unit = 4900;
  function money(n){ return arNum(n); }
  function refresh(){ if (priceEl) priceEl.textContent = money(unit * pax); if (paxEl) paxEl.textContent = ar(pax); }
  var dates = document.getElementById('dates');
  if (dates) dates.addEventListener('click', function(e){
    var b = e.target.closest('.chip'); if (!b) return;
    [].slice.call(dates.children).forEach(function(c){ c.classList.toggle('is-on', c === b); });
    var d = b.dataset.date;
    ['passDate','bookedDate'].forEach(function(id){ var el = document.getElementById(id); if (el) el.textContent = d; });
  });
  var cabins = document.getElementById('cabinsPick');
  if (cabins) cabins.addEventListener('click', function(e){
    var b = e.target.closest('.chip'); if (!b) return;
    [].slice.call(cabins.children).forEach(function(c){ c.classList.toggle('is-on', c === b); });
    unit = parseInt(b.dataset.price.replace(/[^\d]/g, ''), 10) || unit;
    if (cabinName) cabinName.textContent = b.dataset.cabin;
    refresh();
  });
  var plus = document.getElementById('plus'), minus = document.getElementById('minus');
  if (plus) plus.addEventListener('click', function(){ pax = Math.min(9, pax + 1); refresh(); });
  if (minus) minus.addEventListener('click', function(){ pax = Math.max(1, pax - 1); refresh(); });
  refresh();

  /* ---------- sound ---------- */
  var soundBtn = document.getElementById('sound');
  var soundLabel = document.getElementById('soundLabel');
  var ctx, gainNode, noiseNode;
  function cabinHum(){
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      var buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      var data = buf.getChannelData(0), last = 0;
      for (var i = 0; i < data.length; i++) {
        var white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
      }
      noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buf; noiseNode.loop = true;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      gainNode = ctx.createGain(); gainNode.gain.value = 0;
      noiseNode.connect(lp).connect(gainNode).connect(ctx.destination);
      noiseNode.start();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return gainNode;
  }
  if (soundBtn) soundBtn.addEventListener('click', function(){
    var on = soundBtn.getAttribute('aria-pressed') === 'true';
    var g = cabinHum();
    if (!g) return;
    var next = !on;
    soundBtn.setAttribute('aria-pressed', String(next));
    if (soundLabel) soundLabel.textContent = next ? 'الصوت مفتوح' : 'الصوت مقفول';
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.linearRampToValueAtTime(next ? 0.05 : 0.0001, ctx.currentTime + (next ? 1.2 : 0.6));
  });

  /* ---------- scroll: progress, rail, nav, altitude ---------- */
  var nav = document.getElementById('nav');
  var alt = document.getElementById('alt');
  var scenes = [].slice.call(document.querySelectorAll('[data-scene]'));
  var railItems = [].slice.call(document.querySelectorAll('#railList li'));
  var ticking = false;

  function onScroll(){
    var y = window.scrollY || window.pageYOffset;
    var vh = window.innerHeight;
    if (nav) nav.classList.toggle('is-solid', y > vh * 0.5);

    var active = null;
    scenes.forEach(function(s){
      var r = s.getBoundingClientRect();
      var p = (vh - r.top) / (r.height + vh);
      p = Math.max(0, Math.min(1, p));
      s.style.setProperty('--sp', p.toFixed(4));
      if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) active = s.id;
    });
    railItems.forEach(function(li){ li.classList.toggle('is-on', li.dataset.ch === active); });

    var doc = document.documentElement;
    var total = doc.scrollHeight - vh;
    var prog = total > 0 ? Math.min(1, y / total) : 0;
    if (alt) alt.textContent = arNum(Math.round(35000 * (1 - Math.pow(prog, 1.35))));
    ticking = false;
  }
  window.addEventListener('scroll', function(){
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
