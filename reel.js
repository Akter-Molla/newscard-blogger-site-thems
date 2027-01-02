/* রিল মেকার — GitHub রিপোতে app.js-এর পাশে রাখুন। ঠিকানা: সাইট#/reel
   nc-config.js-এ চাইলে:  reelFree:'lock'  দিলে শুধু প্রিমিয়াম গ্রাহক ভিডিও নামাতে পারবেন,
   না দিলে ফ্রি ব্যবহারকারী জলছাপসহ ভিডিও পাবেন। */
(function () {
'use strict';
if (window.NC_REEL) return;
window.NC_REEL = true;

var W = 1080, H = 1920, FONT = '"Hind Siliguri","Noto Sans Bengali",sans-serif';
var MAXSEC = 90, MAXTEXT = 12, MAXMEDIA = 10;
function CFG() { return window.NC_CONFIG || {}; }
function $(id) { return document.getElementById(id); }
function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function json(k) { try { return JSON.parse(get(k)) || {}; } catch (e) { return {}; } }
function bn(n) { return Number(n).toLocaleString('bn-BD', { useGrouping: false }); }
function el(tag, attrs, kids) {
  var e = document.createElement(tag), k;
  for (k in attrs || {}) {
    if (k === 'text') e.textContent = attrs[k];
    else if (k.slice(0, 2) === 'on') e[k] = attrs[k];
    else e.setAttribute(k, attrs[k]);
  }
  (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
  return e;
}

/* ---------- ১৮টি ডিজাইন = ৬ রকম সাজ × ৩ রকম রং ---------- */
var LAYOUTS = [['band', 'টিভি ব্যান্ড'], ['card', 'নিউজ কার্ড'], ['box', 'ভাসমান বক্স'], ['split', 'পত্রিকা'], ['center', 'মাঝে বড় লেখা'], ['frame', 'ফ্রেম']];
var PALETTES = [
  { n: 'লাল', bg: '#7a0a16', hl: '#ffd166', fg: '#ffffff', ac: '#e11d48' },
  { n: 'নেভি', bg: '#0d1b33', hl: '#f5c542', fg: '#ffffff', ac: '#2563eb' },
  { n: 'সবুজ', bg: '#06402b', hl: '#a7f3d0', fg: '#ffffff', ac: '#059669' }
];

var S = {
  texts: [''], tag: 'ব্রেকিং নিউজ', source: '', layout: 'band', pal: 0, fg: '#ffffff', hl: '#ffd166', bg: '#7a0a16',
  anim: 'pop', length: 'auto', bar: true, safe: false, mark: false, name: '', date: true,
  tx: 0, ty: 0, ts: 1, lx: 0, ly: 0, ls: 1, music: 'news', vol: 0.5, quality: 1080
};
var SAVE = ['texts', 'tag', 'source', 'layout', 'pal', 'fg', 'hl', 'bg', 'anim', 'length', 'bar', 'name', 'date', 'tx', 'ty', 'ts', 'lx', 'ly', 'ls', 'music', 'vol', 'quality'];
function saveDraft() { var o = {}; SAVE.forEach(function (k) { o[k] = S[k]; }); set('nc_reel', JSON.stringify(o)); }
function loadDraft() { var o = json('nc_reel'); SAVE.forEach(function (k) { if (o[k] !== undefined) S[k] = o[k]; }); }

var media = [];          /* {type:'image'|'video', el, url, name} */
var logoImg = null, voice = null, ownMusic = null, tunes = {};
var root, cv, ctx, boxes = {}, tab = 'text';
var playing = false, t0 = 0, pos = 0, raf = 0, nodes = [];
var ac = null, master = null, streamDest = null, job = null, rec = null;

/* ---------- শব্দ ---------- */
function audio() {
  if (!ac) {
    var A = window.AudioContext || window.webkitAudioContext;
    ac = new A();
    master = ac.createGain();
    master.connect(ac.destination);
    if (ac.createMediaStreamDestination) { streamDest = ac.createMediaStreamDestination(); master.connect(streamDest); }
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
var TUNES = [['news', 'খবরের তাল'], ['calm', 'শান্ত'], ['sad', 'শোক/গম্ভীর'], ['happy', 'উৎসব']];
/* সুরগুলো ব্রাউজারেই তৈরি হয়, তাই কপিরাইটের ঝামেলা নেই */
function makeTune(name) {
  if (tunes[name]) return Promise.resolve(tunes[name]);
  var rate = 44100, len = 8;
  var O = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var o = new O(1, rate * len, rate);
  function note(f, at, dur, vol, type) {
    var s = o.createOscillator(), g = o.createGain();
    s.type = type || 'sine'; s.frequency.value = f;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + Math.min(0.03, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    s.connect(g); g.connect(o.destination); s.start(at); s.stop(at + dur);
  }
  var i;
  if (name === 'news') {
    for (i = 0; i < 32; i++) {
      note([110, 110, 131, 98][Math.floor(i / 8)], i * 0.25, 0.2, 0.35, 'triangle');
      note(1760, i * 0.25 + 0.125, 0.04, 0.05, 'square');
      if (i % 8 === 0) [440, 523, 659].forEach(function (f) { note(f, i * 0.25, 1.4, 0.09); });
    }
  } else if (name === 'happy') {
    var m = [523, 659, 784, 1047, 880, 784, 659, 587];
    for (i = 0; i < 32; i++) {
      note(m[(i + Math.floor(i / 8)) % 8], i * 0.25, 0.35, 0.16, 'triangle');
      if (i % 2 === 0) note([131, 175, 196, 131][Math.floor(i / 8)], i * 0.25, 0.3, 0.3);
    }
  } else {
    var chords = name === 'sad' ? [[220, 262, 330], [175, 220, 262], [147, 175, 220], [165, 208, 247]] : [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]];
    chords.forEach(function (c, n) {
      c.forEach(function (f) { note(f, n * 2, 2, 0.14); });
      if (name === 'calm') c.forEach(function (f, j) { note(f * 2, n * 2 + j * 0.5, 0.9, 0.07, 'triangle'); });
    });
  }
  return o.startRendering().then(function (b) { tunes[name] = b; return b; });
}
function musicBuffer() {
  if (S.music === 'none') return Promise.resolve(null);
  if (S.music === 'own') return Promise.resolve(ownMusic);
  return makeTune(S.music);
}
function decode(blob) {
  return blob.arrayBuffer().then(function (a) {
    return new Promise(function (ok, no) { audio().decodeAudioData(a, ok, no); });
  });
}
function stopAudio() {
  nodes.forEach(function (n) { try { n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} });
  nodes = [];
}
/* from: রিলের কত সেকেন্ড থেকে, when: অডিও ঘড়ির সময় */
function startAudio(music, from, when) {
  stopAudio();
  var D = duration();
  var quiet = ac.createBufferSource(), qg = ac.createGain();   /* রেকর্ডে সবসময় অডিও ট্র্যাক থাকবে */
  quiet.buffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); quiet.loop = true;
  quiet.connect(qg); qg.connect(master); quiet.start(when); nodes.push(quiet);
  if (voice && from < voice.duration) {
    var v = ac.createBufferSource(); v.buffer = voice; v.connect(master); v.start(when, from); nodes.push(v);
  }
  if (music) {
    var m = ac.createBufferSource(), g = ac.createGain();
    m.buffer = music; m.loop = true; m.connect(g); g.connect(master);
    var full = S.vol, low = voice ? S.vol * 0.22 : S.vol, vend = voice ? voice.duration - from : 0;
    g.gain.setValueAtTime(vend > 0 ? low : full, when);
    if (vend > 0 && from + vend < D - 1) { g.gain.setValueAtTime(low, when + vend); g.gain.linearRampToValueAtTime(full, when + vend + 0.5); }
    var end = when + D - from;
    if (D - from > 1.5) g.gain.setValueAtTime(vend > D - from - 1 ? low : full, end - 1);
    g.gain.linearRampToValueAtTime(0.0001, end);
    m.start(when, from % music.duration); nodes.push(m);
  }
}

/* ---------- সময় ---------- */
function slides() { var a = S.texts.filter(function (t) { return t.trim(); }); return a.length ? a : ['এখানে খবরের শিরোনাম লিখুন']; }
function duration() {
  var d;
  if (voice) d = voice.duration + 1;
  else if (S.length !== 'auto') d = Number(S.length);
  else d = Math.max(8, slides().reduce(function (s, t) { return s + Math.max(3.5, t.length / 11); }, 0));
  return Math.min(MAXSEC, d);
}
function slideAt(t) {
  var a = slides(), D = duration(), w = a.map(function (x) { return x.length + 30; });
  var total = w.reduce(function (p, c) { return p + c; }, 0), start = 0;
  for (var i = 0; i < a.length; i++) {
    var len = D * w[i] / total;
    if (t < start + len || i === a.length - 1) return { text: a[i], t: t - start, len: len, i: i };
    start += len;
  }
}

/* ---------- ছবি ও ভিডিও ---------- */
function size(m) { return m.type === 'video' ? [m.el.videoWidth, m.el.videoHeight] : [m.el.naturalWidth, m.el.naturalHeight]; }
function cover(c, m, r, zoom, shift) {
  var s = size(m); if (!s[0]) return;
  var k = Math.max(r.w / s[0], r.h / s[1]) * zoom, w = s[0] * k, h = s[1] * k;
  c.drawImage(m.el, r.x + (r.w - w) / 2 + shift * (w - r.w) / 2, r.y + (r.h - h) / 2, w, h);
}
function round(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function drawMedia(c, r, t, radius) {
  c.save(); round(c, r.x, r.y, r.w, r.h, radius || 0); c.clip();
  if (!media.length) {
    var g = c.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    g.addColorStop(0, '#475569'); g.addColorStop(1, '#0f172a');
    c.fillStyle = g; c.fillRect(r.x, r.y, r.w, r.h);
    c.fillStyle = '#cbd5e1'; c.font = '600 54px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('ছবি বা ভিডিও দিন', r.x + r.w / 2, r.y + r.h * 0.4);
  } else {
    var seg = duration() / media.length, i = Math.min(media.length - 1, Math.floor(t / seg)), p = (t - i * seg) / seg;
    var one = function (n, q, alpha) {
      c.globalAlpha = alpha;
      var video = media[n].type === 'video';
      cover(c, media[n], r, video ? 1 : 1.04 + 0.12 * (n % 2 ? 1 - q : q), video ? 0 : (n % 2 ? 1 : -1) * (q - 0.5) * 0.6);
    };
    var fade = t - i * seg;
    if (i > 0 && fade < 0.5) { one(i - 1, 1, 1); one(i, p, fade / 0.5); } else one(i, p, 1);
  }
  c.restore();
}
function syncVideos(t, on) {
  var seg = duration() / (media.length || 1), cur = Math.min(media.length - 1, Math.floor(t / seg));
  media.forEach(function (m, i) {
    if (m.type !== 'video') return;
    if (on && i === cur) { if (m.el.paused) { m.el.currentTime = 0; var p = m.el.play(); if (p) p.catch(function () {}); } }
    else if (!m.el.paused) m.el.pause();
  });
}

/* ---------- লেখা ---------- */
/* *তারকার ভেতরের* শব্দ হাইলাইট রঙে */
function words(text) {
  var out = [], hl = false;
  text.split('\n').forEach(function (line, li) {
    if (li) out.push({ br: true });
    line.split(/\s+/).forEach(function (w) {
      if (!w) return;
      var on = hl, stars = (w.match(/\*/g) || []).length;
      if (w.charAt(0) === '*') on = true;
      hl = stars % 2 ? !hl : hl;
      w = w.replace(/\*/g, '');
      if (w) out.push({ w: w, hl: on });
    });
  });
  return out;
}
function layoutText(c, text, maxW, maxH, size) {
  var lay = fit(c, text, maxW, maxH, size), n = lay.lines.length;
  /* শেষ লাইনে একটা শব্দ একা না পড়ে, তাই লাইনগুলো সমান করা */
  for (var w = maxW - 40; n > 1 && w > maxW * 0.55; w -= 40) {
    var t = fit(c, text, w, maxH, lay.size);
    if (t.size !== lay.size || t.lines.length !== n) break;
    lay = t;
  }
  return lay;
}
function fit(c, text, maxW, maxH, size) {
  var list = words(text), lines, lh;
  for (;;) {
    c.font = '700 ' + size + 'px ' + FONT;
    var space = c.measureText(' ').width, line = { items: [], w: 0 };
    lines = [line];
    var wide = false;
    list.forEach(function (o) {
      if (o.br) { line = { items: [], w: 0 }; lines.push(line); return; }
      var w = c.measureText(o.w).width;
      if (w > maxW) wide = true;
      if (line.items.length && line.w + space + w > maxW) { line = { items: [], w: 0 }; lines.push(line); }
      var x = line.items.length ? line.w + space : 0;
      line.items.push({ w: o.w, hl: o.hl, x: x, width: w });
      line.w = x + w;
    });
    lh = size * 1.38;
    if (size <= 30 || (lines.length * lh <= maxH && !wide)) break;
    size -= 4;
  }
  return { lines: lines, lh: lh, size: size, h: lines.length * lh };
}
var seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter('bn') : null;
function letters(s) { return seg ? Array.from(seg.segment(s), function (x) { return x.segment; }) : s.split(/\s*/); }
function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
function drawWords(c, L, cx, top, slide, still) {
  var n = 0, total = L.lines.reduce(function (s, l) { return s + l.items.length; }, 0);
  var chars = L.lines.reduce(function (s, l) { return s + l.items.reduce(function (a, i) { return a + letters(i.w).length; }, 0); }, 0);
  var step = Math.min(0.18, slide.len * 0.5 / Math.max(1, total));
  var shown = Math.floor(chars * slide.t / Math.min(slide.len * 0.6, chars * 0.07 + 0.2)), used = 0;
  var out = still ? 1 : Math.max(0, Math.min(1, (slide.len - slide.t) / 0.25));
  var base = c.globalAlpha;
  c.font = '700 ' + L.size + 'px ' + FONT; c.textAlign = 'left'; c.textBaseline = 'middle';
  L.lines.forEach(function (line, li) {
    line.items.forEach(function (it) {
      var x = cx - line.w / 2 + it.x, y = top + li * L.lh + L.lh / 2, a = 1, sc = 1, dy = 0, word = it.w;
      if (!still) {
        if (S.anim === 'pop') { var p = ease((slide.t - n * step) / 0.3); a = p; sc = 0.6 + 0.4 * p; }
        else if (S.anim === 'up') { var q = ease((slide.t - li * 0.18) / 0.45); a = q; dy = (1 - q) * 70; }
        else if (S.anim === 'fade') a = ease(slide.t / 0.6);
        else if (S.anim === 'type') { var ls = letters(it.w); word = ls.slice(0, Math.max(0, shown - used)).join(''); used += ls.length; }
      }
      n++;
      if (!word || a <= 0) return;
      c.save();
      c.globalAlpha = base * a * out;
      c.translate(x + it.width / 2, y + dy); c.scale(sc, sc);
      c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 12; c.shadowOffsetY = 3;
      c.fillStyle = it.hl ? S.hl : S.fg;
      c.fillText(word, -it.width / 2, 0);
      c.restore();
    });
  });
}
function chip(c, text, cx, cy, color) {
  if (!text) return;
  c.font = '700 44px ' + FONT;
  var w = c.measureText(text).width + 64;
  c.fillStyle = color; round(c, cx - w / 2, cy - 42, w, 84, 14); c.fill();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, cx, cy);
}
function drawLogo(c) {
  var name = S.name.trim(), w, h;
  var x = 60 + S.lx, y = 90 + S.ly;
  c.save();
  if (logoImg && logoImg.naturalWidth) {
    var k = Math.min(260 / logoImg.naturalWidth, 140 / logoImg.naturalHeight) * S.ls;
    w = logoImg.naturalWidth * k; h = logoImg.naturalHeight * k;
    c.drawImage(logoImg, x, y, w, h);
  } else if (name) {
    var fs = 44 * S.ls;
    c.font = '700 ' + fs + 'px ' + FONT;
    w = c.measureText(name).width + 44 * S.ls; h = fs * 1.8;
    c.fillStyle = 'rgba(255,255,255,.95)'; round(c, x, y, w, h, 12); c.fill();
    c.fillStyle = '#101828'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, x + w / 2, y + h / 2);
  }
  c.restore();
  boxes.logo = w ? { x: x, y: y, w: w, h: h } : null;
}
function premium() { var b = $('badge'); return !!b && b.classList.contains('gold'); }
function watermark(c) {
  var text = CFG().watermark || 'নিউজ কার্ড প্রো • 01822922882';
  c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 6); c.font = '700 38px ' + FONT; c.textAlign = 'center';
  c.fillStyle = 'rgba(255,255,255,.4)'; c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2;
  for (var y = -900; y <= 900; y += 300) { c.strokeText(text, y % 600 ? 180 : -120, y); c.fillText(text, y % 600 ? 180 : -120, y); }
  c.restore();
}

/* ---------- পুরো ফ্রেম ---------- */
function render(t, still, exporting) {
  var c = ctx, k = cv.width / W, P = PALETTES[S.pal], L = S.layout, slide = slideAt(t);
  c.setTransform(k, 0, 0, k, 0, 0); c.globalAlpha = 1;
  c.fillStyle = S.bg; c.fillRect(0, 0, W, H);
  var area = { y: 1150, h: 520, w: 940 };            /* লেখার জায়গা */
  var label = S.tag, g;
  if (L === 'band' || L === 'box' || L === 'center') drawMedia(c, { x: 0, y: 0, w: W, h: H }, t);
  if (L === 'band') {
    g = c.createLinearGradient(0, 850, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.4, S.bg + 'd9'); g.addColorStop(1, S.bg);
    c.fillStyle = g; c.fillRect(0, 850, W, H - 850);
    area = { y: 1190, h: 440, w: 900 };
  } else if (L === 'card') {
    drawMedia(c, { x: 0, y: 0, w: W, h: 1110 }, t);
    c.fillStyle = P.ac; c.fillRect(0, 1100, W, 16);
    area = { y: 1230, h: 420, w: 940 };
  } else if (L === 'box') {
    area = { y: 1170, h: 390, w: 860 };
  } else if (L === 'split') {
    c.fillStyle = P.ac; c.fillRect(0, 0, W, 300);
    drawMedia(c, { x: 0, y: 300, w: W, h: 900 }, t);
    c.fillStyle = S.hl; c.fillRect(0, 1200, W, 12);
    area = { y: 1310, h: 360, w: 960 };
  } else if (L === 'center') {
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, W, H);
    area = { y: 560, h: 800, w: 900 };
  } else if (L === 'frame') {
    drawMedia(c, { x: 60, y: 270, w: 960, h: 900 }, t, 40);
    c.lineWidth = 10; c.strokeStyle = P.ac; round(c, 60, 270, 960, 900, 40); c.stroke();
    area = { y: 1270, h: 380, w: 920 };
  }
  /* লেখার ব্লক: টানলে সরে, কোণা টানলে বড়-ছোট হয় */
  var s = S.ts, cx = W / 2 + S.tx, cy = area.y + area.h / 2 + S.ty;
  c.save(); c.translate(cx, cy); c.scale(s, s);
  var lay = layoutText(c, slide.text, area.w - (L === 'box' ? 40 : 0), area.h - (label ? 110 : 0), L === 'center' ? 110 : 86);
  var blockH = lay.h + (label ? 110 : 0), top = -blockH / 2;
  if (L === 'box') {
    c.fillStyle = S.bg + 'ee'; round(c, -area.w / 2 - 40, top - 45, area.w + 80, blockH + 90, 36); c.fill();
    c.fillStyle = P.ac; c.fillRect(-area.w / 2 - 40, top + 10, 14, blockH - 20);
  }
  if (label) chip(c, label, 0, top + 42, P.ac);
  drawWords(c, lay, 0, top + (label ? 110 : 0), slide, still);
  c.restore();
  boxes.text = { x: cx - (area.w / 2 + 30) * s, y: cy - (blockH / 2 + 35) * s, w: (area.w + 60) * s, h: (blockH + 70) * s };

  drawLogo(c);
  var foot = [];
  if (S.date) foot.push(new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }));
  if (S.source.trim()) foot.push('সূত্র: ' + S.source.trim());
  if (foot.length) {
    c.font = '600 34px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = S.fg;
    c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 8;
    c.fillText(foot.join('  |  '), W / 2, 1750, 980);
    c.shadowBlur = 0;
  }
  if (S.bar) {
    c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(0, H - 16, W, 16);
    c.fillStyle = S.hl; c.fillRect(0, H - 16, W * Math.min(1, t / duration()), 16);
  }
  if (S.mark && S.name.trim()) {
    c.save(); c.globalAlpha = 0.18; c.font = '700 90px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
    c.fillText(S.name.trim(), W / 2, 720, 900); c.restore();
  }
  if (!premium()) watermark(c);
  if (!exporting) {
    if (S.safe) {
      c.fillStyle = 'rgba(255,0,80,.22)';
      c.fillRect(0, 0, W, 200); c.fillRect(0, 1560, W, 360); c.fillRect(920, 860, 160, 700);
      c.fillStyle = '#fff'; c.font = '600 34px ' + FONT; c.textAlign = 'center'; c.fillText('এখানে অ্যাপের লেখা ও বোতাম পড়ে', W / 2, 1850);
    }
    if (still && !playing) {
      var b = boxes.text;
      c.strokeStyle = '#38bdf8'; c.lineWidth = 5; c.setLineDash([18, 14]); c.strokeRect(b.x, b.y, b.w, b.h); c.setLineDash([]);
      c.fillStyle = '#38bdf8'; c.fillRect(b.x + b.w - 25, b.y + b.h - 25, 50, 50);
    }
  }
}
function still() {
  if (!cv || playing || job) return;
  var s = slideAt(pos);
  render(Math.min(duration() - 0.01, pos - s.t + s.len * 0.75), true);
  timeLabel();
}
function clock(s) { s = Math.round(s); return bn(Math.floor(s / 60)) + ':' + (s % 60 < 10 ? bn(0) : '') + bn(s % 60); }
function timeLabel(t) { if ($('rl-time')) $('rl-time').textContent = clock(t == null ? pos : t) + ' / ' + clock(duration()); }

/* ---------- প্রিভিউ চালানো ---------- */
function pause() {
  playing = false; cancelAnimationFrame(raf); stopAudio(); syncVideos(0, false);
  if ($('rl-play')) $('rl-play').textContent = '▶ চালান';
}
function play() {
  if (job || rec) return;
  audio();
  musicBuffer().then(function (m) {
    if (playing || job || !root || root.hidden) return;
    if (pos >= duration() - 0.1) pos = 0;
    var when = ac.currentTime + 0.05;
    startAudio(m, pos, when);
    t0 = when - pos; playing = true; $('rl-play').textContent = '❚❚ থামান';
    (function loop() {
      if (!playing) return;
      var t = Math.max(0, ac.currentTime - t0);
      if (t >= duration()) { pause(); pos = 0; still(); return; }
      pos = t; syncVideos(t, true); render(t); timeLabel();
      $('rl-seek').value = Math.round(t / duration() * 1000);
      raf = requestAnimationFrame(loop);
    })();
  });
}

/* ---------- ভিডিও বানানো ---------- */
function mime() {
  var list = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.4d0028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return list.filter(function (m) { return window.MediaRecorder && MediaRecorder.isTypeSupported(m); })[0] || '';
}
function msg(t) { if ($('rl-msg')) $('rl-msg').textContent = t || ''; }
function make() {
  if (job) return;
  if (CFG().reelFree === 'lock' && !premium()) { msg('রিল ভিডিও ডাউনলোড শুধু প্রিমিয়াম গ্রাহকদের জন্য।'); if ($('open-plans')) $('open-plans').click(); return; }
  var type = mime();
  if (!type || !cv.captureStream) { msg('এই ব্রাউজারে ভিডিও বানানো যায় না। Chrome-এ খুলে চেষ্টা করুন।'); return; }
  if (rec) { msg('আগে ভয়েস রেকর্ড থামান।'); return; }
  pause(); audio();
  var J = job = { chunks: [], cancelled: false, why: '' };
  $('rl-busy').hidden = false; $('rl-pct').textContent = bn(0) + '%'; $('rl-result').textContent = ''; msg('');
  Promise.all([musicBuffer(), fonts()]).then(function (a) {
    if (J.cancelled) return finish(J, type);
    cv.width = Number(S.quality); cv.height = Number(S.quality) * 16 / 9;
    media.forEach(function (m) { if (m.type === 'video') { m.el.pause(); m.el.currentTime = 0; } });
    render(0, false, true);
    var stream = cv.captureStream(30);
    if (streamDest) streamDest.stream.getAudioTracks().forEach(function (t) { stream.addTrack(t); });
    var r = J.r = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: S.quality > 720 ? 6000000 : 3500000, audioBitsPerSecond: 128000 });
    r.ondataavailable = function (e) { if (e.data && e.data.size) J.chunks.push(e.data); };
    r.onstop = function () { stream.getVideoTracks().forEach(function (t) { t.stop(); }); finish(J, type); };
    var D = duration(), when = ac.currentTime + 0.15;
    startAudio(a[0], 0, when);
    r.start(1000);
    (function loop() {
      if (J.cancelled) { if (r.state !== 'inactive') r.stop(); return; }
      var t = Math.max(0, ac.currentTime - when);
      syncVideos(Math.min(t, D - 0.01), true);
      render(Math.min(t, D - 0.01), false, true);
      $('rl-pct').textContent = bn(Math.min(100, Math.round(t / D * 100))) + '%';
      if (t >= D) { r.stop(); return; }
      raf = requestAnimationFrame(loop);
    })();
  }).catch(function (e) { J.cancelled = true; J.why = 'ভিডিও বানানো গেল না: ' + (e && e.message || e); finish(J, type); });
}
function cancel(why) {
  if (!job) return;
  job.cancelled = true; job.why = why;
  cancelAnimationFrame(raf);
  if (job.r && job.r.state !== 'inactive') job.r.stop();
}
function finish(J, type) {
  if (job !== J) return;
  job = null; stopAudio(); syncVideos(0, false);
  cv.width = 540; cv.height = 960; $('rl-busy').hidden = true; pos = 0; still();
  if (J.cancelled) { msg(J.why || 'বাতিল করা হয়েছে'); return; }
  var ext = type.indexOf('mp4') > -1 ? 'mp4' : 'webm';
  var blob = new Blob(J.chunks, { type: type.split(';')[0] });
  if (!blob.size) { msg('ভিডিও খালি এসেছে। ৭২০p বেছে আবার চেষ্টা করুন।'); return; }
  var name = 'news-reel-' + Date.now() + '.' + ext, url = URL.createObjectURL(blob), box = $('rl-result');
  function dl() { var a = el('a', { href: url, download: name }); document.body.appendChild(a); a.click(); a.remove(); }
  var file = null; try { file = new File([blob], name, { type: blob.type }); } catch (e) {}
  box.textContent = '';
  box.appendChild(el('video', { src: url, controls: '', playsinline: '' }));
  box.appendChild(el('div', { 'class': 'rl-row' }, [
    el('button', { type: 'button', 'class': 'btn primary', text: '⬇️ ডাউনলোড (' + ext.toUpperCase() + ')', onclick: dl }),
    file && navigator.canShare && navigator.canShare({ files: [file] }) ? el('button', { type: 'button', 'class': 'btn', text: '📤 শেয়ার', onclick: function () { navigator.share({ files: [file] }).catch(function () {}); } }) : null
  ]));
  if (ext === 'webm') box.appendChild(el('p', { text: 'এই ব্রাউজার WebM ফাইল বানায়। Facebook না নিলে নতুন Chrome দিয়ে বানান (MP4)।' }));
  msg('✅ ভিডিও তৈরি হয়েছে (' + (blob.size / 1048576).toFixed(1) + ' MB)');
  dl();
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ---------- ভয়েস রেকর্ড ---------- */
function record() {
  if (rec) { rec.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { msg('এই ব্রাউজারে রেকর্ড করা যায় না। অডিও ফাইল দিন।'); return; }
  pause();
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
    var parts = [], r = new MediaRecorder(stream), start = Date.now(), timer;
    r.ondataavailable = function (e) { if (e.data.size) parts.push(e.data); };
    r.onstop = function () {
      clearInterval(timer); rec = null;
      stream.getTracks().forEach(function (t) { t.stop(); });
      decode(new Blob(parts, { type: r.mimeType })).then(function (b) { voice = b; msg('ভয়েস যোগ হয়েছে'); panel(); pos = 0; still(); })
        .catch(function () { msg('রেকর্ডটি পড়া গেল না, আবার চেষ্টা করুন।'); panel(); });
    };
    rec = r; r.start(); panel();
    timer = setInterval(function () {
      var s = (Date.now() - start) / 1000;
      msg('🔴 রেকর্ড হচ্ছে ' + clock(s));
      if (s >= MAXSEC - 1 && r.state === 'recording') r.stop();
    }, 300);
  }).catch(function () { msg('মাইক্রোফোনের অনুমতি পাওয়া যায়নি।'); });
}

/* ---------- খবরের লিংক ---------- */
function proxyImg(src) {
  if (!src) return Promise.resolve(null);
  return fetch('https://images.weserv.nl/?url=' + encodeURIComponent(src) + '&w=1600&we&output=jpg')
    .then(function (r) { if (!r.ok) throw 0; return r.blob(); })
    .then(image).catch(function () { return null; });
}
function image(blob) {
  return new Promise(function (ok, no) {
    var url = URL.createObjectURL(blob), i = new Image();
    i.onload = function () { ok({ type: 'image', el: i, url: url, name: 'ছবি' }); };
    i.onerror = no; i.src = url;
  });
}
function video(file) {
  return new Promise(function (ok, no) {
    var url = URL.createObjectURL(file), v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.onloadeddata = function () { v.onloadeddata = null; ok({ type: 'video', el: v, url: url, name: file.name }); };
    v.onerror = no; v.src = url; v.load();
  });
}
function fromLink(link, button) {
  if (!/^https?:\/\/\S+\.\S+/i.test(link)) { msg('সঠিক লিংক দিন'); return; }
  button.disabled = true; msg('খবর আনা হচ্ছে…');
  fetch('https://api.microlink.io/?url=' + encodeURIComponent(link)).then(function (r) {
    if (r.status === 429) throw new Error('আজকের ফ্রি সীমা শেষ। শিরোনাম নিজে লিখুন।');
    if (!r.ok) throw new Error('এই লিংক থেকে খবর পড়া গেল না। শিরোনাম নিজে লিখুন।');
    return r.json();
  }).then(function (j) {
    var d = j.data || {}, title = String(d.title || '').replace(/\s+/g, ' ').trim();
    var short_ = title.replace(/\s*[|\u2013\u2014]\s*[^|\u2013\u2014]{1,40}$/, '');
    if (short_.length > 12) title = short_;
    if (!title) throw new Error('শিরোনাম পাওয়া যায়নি। নিজে লিখুন।');
    var desc = String(d.description || '').replace(/\s+/g, ' ').trim();
    var more = desc.split(/(?<=[।?!])\s+/).filter(function (x) { return x.length > 15 && x.length < 180; }).slice(0, 2);
    S.texts = [title].concat(more);
    S.source = d.publisher || new URL(link).hostname.replace(/^www\./, '');
    return proxyImg(d.image && d.image.url).then(function (m) {
      if (m) media.unshift(m);
      media.length = Math.min(media.length, MAXMEDIA);
      pos = 0; saveDraft(); panel(); still();
      msg('✅ বসানো হয়েছে' + (m ? '। অন্যের ছবি ব্যবহারের অনুমতি আছে কি না দেখে নিন।' : ' (ছবি পাওয়া যায়নি, নিজে দিন)'));
    });
  }).catch(function (e) { msg(e instanceof TypeError ? 'সংযোগ হলো না।' : e.message); })
    .then(function () { button.disabled = false; });
}

/* ---------- প্যানেল ---------- */
var TABS = [['text', '✏️ লেখা'], ['media', '🖼️ ছবি-ভিডিও'], ['voice', '🎙️ ভয়েস'], ['music', '🎵 মিউজিক'], ['design', '🎨 ডিজাইন'], ['logo', '🔰 লোগো']];
function changed() { saveDraft(); still(); }
function field(label, control) { return el('label', { 'class': 'rl-f' }, [el('span', { text: label }), control]); }
function choose(label, opts, val, fn) {
  var s = el('select', { onchange: function () { fn(this.value); changed(); } }, opts.map(function (o) { return el('option', { value: o[0], text: o[1] }); }));
  s.value = String(val); return field(label, s);
}
function input(label, val, fn, attrs) {
  var a = { type: 'text', oninput: function () { fn(this.value); changed(); } }, k;
  for (k in attrs || {}) a[k] = attrs[k];
  var i = el('input', a); i.value = val; return field(label, i);
}
function check(label, val, fn) {
  var i = el('input', { type: 'checkbox', onchange: function () { fn(this.checked); changed(); } }); i.checked = val;
  return el('label', { 'class': 'rl-c' }, [i, el('span', { text: label })]);
}
function filePick(label, accept, multiple, fn) {
  var i = el('input', { type: 'file', accept: accept, onchange: function () { if (this.files.length) fn(Array.from(this.files)); this.value = ''; } });
  if (multiple) i.multiple = true;
  return field(label, i);
}
function btn(text, fn, cls) { return el('button', { type: 'button', 'class': 'btn ' + (cls || 'small'), text: text, onclick: fn }); }
function panel() {
  var p = $('rl-panel'); if (!p) return;
  p.textContent = '';
  Array.from($('rl-tabs').children).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === tab); });
  function add() { for (var i = 0; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); }
  if (tab === 'text') {
    var link = el('input', { type: 'url', placeholder: 'খবরের লিংক পেস্ট করুন' });
    var go = btn('আনুন', function () { fromLink(link.value.trim(), go); }, 'primary');
    add(el('div', { 'class': 'rl-row' }, [link, go]));
    S.texts.forEach(function (t, i) {
      var a = el('textarea', { rows: '3', placeholder: i ? 'পরের লেখা' : 'শিরোনাম লিখুন', oninput: function () { S.texts[i] = this.value; pos = startOf(i); changed(); }, onfocus: function () { pause(); pos = startOf(i); still(); } });
      a.value = t;
      add(el('div', { 'class': 'rl-row rl-top' }, [a, S.texts.length > 1 ? btn('✕', function () { S.texts.splice(i, 1); pos = 0; panel(); changed(); }) : null]));
    });
    if (S.texts.length < MAXTEXT) add(btn('+ আরও লেখা যোগ করুন', function () { S.texts.push(''); panel(); }));
    add(el('p', { text: 'যে শব্দ আলাদা রঙে চান, তার দুই পাশে * দিন। যেমন: *বড় খবর*' }),
      input('উপরের ট্যাগ', S.tag, function (v) { S.tag = v; }),
      input('সূত্র', S.source, function (v) { S.source = v; }),
      choose('লেখার অ্যানিমেশন', [['pop', 'শব্দ ধরে ধরে'], ['up', 'নিচ থেকে ওঠা'], ['type', 'টাইপ হওয়া'], ['fade', 'ধীরে ফুটে ওঠা']], S.anim, function (v) { S.anim = v; }),
      check('আজকের তারিখ দেখান', S.date, function (v) { S.date = v; }));
  } else if (tab === 'media') {
    add(filePick('ছবি বা ভিডিও দিন (সর্বোচ্চ ' + bn(MAXMEDIA) + 'টি)', 'image/*,video/*', true, function (files) {
      pause();
      Promise.all(files.map(function (f) { return (/^video\//.test(f.type) ? video(f) : image(f).then(function (m) { m.name = f.name; return m; })).catch(function () { msg(f.name + ' খোলা গেল না'); return null; }); }))
        .then(function (a) { media = media.concat(a.filter(Boolean)).slice(0, MAXMEDIA); panel(); pos = 0; still(); });
    }));
    media.forEach(function (m, i) {
      add(el('div', { 'class': 'rl-row' }, [el('span', { 'class': 'rl-name', text: (m.type === 'video' ? '🎬 ' : '🖼️ ') + m.name }),
        i ? btn('▲', function () { media.splice(i - 1, 0, media.splice(i, 1)[0]); panel(); still(); }) : null,
        btn('✕', function () { pause(); URL.revokeObjectURL(m.url); media.splice(i, 1); panel(); still(); })]));
    });
    add(el('p', { text: 'একটার পর একটা দেখাবে। ভিডিওর নিজের শব্দ বন্ধ থাকবে।' }));
  } else if (tab === 'voice') {
    add(el('p', { text: 'শান্ত জায়গায় ফোনটা মুখ থেকে এক বিঘত দূরে রেখে খবর পড়ুন। ভিডিওর দৈর্ঘ্য ভয়েসের সমান হবে।' }),
      btn(rec ? '⏹ রেকর্ড থামান' : '🎙️ রেকর্ড শুরু করুন', record, 'primary'),
      filePick('অথবা অডিও ফাইল দিন', 'audio/*', false, function (f) { decode(f[0]).then(function (b) { pause(); voice = b; pos = 0; panel(); still(); }).catch(function () { msg('অডিওটি খোলা গেল না'); }); }),
      voice ? el('div', { 'class': 'rl-row' }, [el('span', { 'class': 'rl-name', text: '✅ ভয়েস: ' + clock(voice.duration) }), btn('মুছুন', function () { pause(); voice = null; pos = 0; panel(); still(); })]) : null);
  } else if (tab === 'music') {
    var opts = [['none', 'কোনো মিউজিক নয়']].concat(TUNES); if (ownMusic) opts.push(['own', 'আমার গান']);
    var vol = el('input', { type: 'range', min: '0', max: '1', step: '0.05', onchange: function () { S.vol = Number(this.value); saveDraft(); if (playing) { pause(); play(); } } }); vol.value = S.vol;
    add(choose('মিউজিক', opts, S.music, function (v) { pause(); S.music = v; }),
      filePick('নিজের গান দিন', 'audio/*', false, function (f) { decode(f[0]).then(function (b) { pause(); ownMusic = b; S.music = 'own'; panel(); }).catch(function () { msg('অডিওটি খোলা গেল না'); }); }),
      field('মিউজিকের শব্দ', vol),
      el('p', { text: 'ভয়েস চলার সময় মিউজিক নিজে থেকে কমে যায়। শুনতে “চালান” চাপুন।' }));
  } else if (tab === 'design') {
    var grid = el('div', { 'class': 'rl-designs' });
    PALETTES.forEach(function (c, pi) {
      LAYOUTS.forEach(function (l) {
        var b = btn(l[1], function () {
          S.layout = l[0]; S.pal = pi; S.bg = c.bg; S.hl = c.hl; S.fg = c.fg; S.tx = S.ty = 0; S.ts = 1; panel(); changed();
        });
        b.style.cssText = 'background:linear-gradient(160deg,' + c.ac + ',' + c.bg + ');color:#fff';
        if (S.layout === l[0] && S.pal === pi) b.classList.add('on');
        grid.appendChild(b);
      });
    });
    function color(label, key) { return input(label, S[key], function (v) { S[key] = v; }, { type: 'color' }); }
    add(grid, color('শিরোনামের রং', 'fg'), color('হাইলাইটের রং', 'hl'), color('পেছনের রং', 'bg'),
      voice ? null : choose('ভিডিওর দৈর্ঘ্য', [['auto', 'লেখা অনুযায়ী'], ['10', '১০ সেকেন্ড'], ['15', '১৫ সেকেন্ড'], ['30', '৩০ সেকেন্ড'], ['60', '৬০ সেকেন্ড']], S.length, function (v) { S.length = v; pos = 0; }),
      choose('ভিডিওর মান', [['1080', 'Full HD 1080×1920'], ['720', 'HD 720×1280 (দুর্বল ফোনের জন্য)']], S.quality, function (v) { S.quality = Number(v); }),
      check('নিচে সময়ের দাগ দেখান', S.bar, function (v) { S.bar = v; }),
      check('ফেসবুক-টিকটকের বোতাম কোথায় পড়ে দেখান', S.safe, function (v) { S.safe = v; }),
      btn('লেখা ও লোগো আগের জায়গায় নিন', function () { S.tx = S.ty = S.lx = S.ly = 0; S.ts = S.ls = 1; changed(); }));
  } else {
    var ls = el('input', { type: 'range', min: '0.5', max: '2', step: '0.05', oninput: function () { S.ls = Number(this.value); changed(); } }); ls.value = S.ls;
    add(filePick('লোগো দিন (PNG ভালো)', 'image/*', false, function (f) {
        var r = new FileReader(); r.onload = function () { var i = new Image(); i.onload = function () { logoImg = i; still(); var k = Math.min(1, 400 / Math.max(i.width, i.height)), c = el('canvas', { width: Math.round(i.width * k), height: Math.round(i.height * k) }); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); set('nc_logo', c.toDataURL('image/png')); }; i.src = r.result; }; r.readAsDataURL(f[0]);
      }),
      field('লোগোর সাইজ', ls),
      logoImg ? btn('এই রিলে লোগো সরান', function () { logoImg = null; panel(); still(); }) : null,
      input('পোর্টাল বা পেজের নাম', S.name, function (v) { S.name = v; }, { maxlength: '30' }),
      el('p', { text: 'লোগো না থাকলে তার জায়গায় নাম দেখাবে। প্রিভিউতে লোগো টেনে সরাতে পারবেন।' }),
      check('মাঝখানে নামের হালকা জলছাপ দিন', S.mark, function (v) { S.mark = v; }));
  }
}
function startOf(index) {
  /* S.texts-এর index নম্বর লেখাটি রিলের কোন সময়ে আসে */
  var n = S.texts.slice(0, index).filter(function (t) { return t.trim(); }).length;
  var D = duration(), a = slides(), total = a.reduce(function (s, x) { return s + x.length + 30; }, 0);
  var t = a.slice(0, n).reduce(function (s, x) { return s + D * (x.length + 30) / total; }, 0);
  return Math.min(D - 0.05, t);
}

/* ---------- টেনে সরানো ---------- */
function drag() {
  var d = null;
  function at(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  function inside(p, b) { return b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }
  cv.onpointerdown = function (e) {
    if (job) return;
    pause(); still();
    var p = at(e), t = boxes.text;
    if (Math.hypot(p.x - (t.x + t.w), p.y - (t.y + t.h)) < 90) d = { m: 'size', cx: t.x + t.w / 2, cy: t.y + t.h / 2, d: Math.hypot(t.w, t.h) / 2, s: S.ts };
    else if (inside(p, boxes.logo)) d = { m: 'logo', p: p, x: S.lx, y: S.ly };
    else if (inside(p, t)) d = { m: 'text', p: p, x: S.tx, y: S.ty };
    else return;
    cv.setPointerCapture(e.pointerId);
  };
  cv.onpointermove = function (e) {
    if (!d) return;
    var p = at(e);
    if (d.m === 'size') S.ts = Math.max(0.5, Math.min(1.8, d.s * Math.hypot(p.x - d.cx, p.y - d.cy) / d.d));
    else if (d.m === 'logo') { S.lx = d.x + p.x - d.p.x; S.ly = d.y + p.y - d.p.y; }
    else { S.tx = d.x + p.x - d.p.x; S.ty = d.y + p.y - d.p.y; }
    still();
  };
  cv.onpointerup = cv.onpointercancel = function () { if (d) { d = null; saveDraft(); } };
}

/* ---------- পেজ ---------- */
var CSS = '#rl *{box-sizing:border-box}#rl{position:fixed;top:0;left:0;right:0;bottom:0;z-index:19;background:#f1f5f9;color:#0f172a;display:flex;flex-direction:column}#rl[hidden],#rl [hidden]{display:none!important}' +
  '#rl .rl-head{display:flex;gap:8px;align-items:center;padding:8px 10px;background:#fff;border-bottom:1px solid #e2e8f0}#rl .rl-head strong{flex:1}#rl .rl-head a{text-decoration:none}' +
  '#rl .rl-body{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 420px}#rl .rl-stage{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px;min-height:0}' +
  '#rl canvas{height:calc(100vh - 160px);max-width:100%;object-fit:contain;touch-action:none;background:#000;border-radius:12px;aspect-ratio:9/16}' +
  '#rl .rl-side{overflow-y:auto;background:#fff;border-left:1px solid #e2e8f0;padding:10px}#rl .rl-tabs{display:flex;flex-wrap:wrap;gap:6px;padding-bottom:8px;position:sticky;top:-10px;background:#fff;z-index:1;padding-top:4px}#rl .rl-tabs button{flex:none}#rl .rl-tabs .on{background:#0f172a;color:#fff}' +
  '#rl input[type=text],#rl input[type=url],#rl textarea,#rl select{width:100%;font:inherit;font-size:16px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:inherit}#rl input[type=range]{width:100%;height:34px}#rl input[type=color]{display:block;width:72px;height:38px;margin-top:4px}#rl input[type=file]{max-width:100%}' +
  '#rl .rl-row{display:flex;gap:8px;align-items:center;margin:8px 0;width:100%}#rl .rl-top{align-items:flex-start}#rl .rl-name{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#rl .rl-f{display:block;margin:10px 0;font-weight:600;font-size:14px}#rl .rl-c{display:flex;gap:8px;align-items:center;margin:10px 0}#rl p{font-size:13px;color:#64748b;margin:8px 0}' +
  '#rl .rl-designs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#rl .rl-designs button{min-height:54px}#rl .rl-designs .on{outline:3px solid #38bdf8}' +
  '#rl .rl-play{display:flex;gap:8px;align-items:center;width:100%;max-width:420px}#rl .rl-play input{flex:1;min-width:0}#rl-msg{font-weight:600;color:#be123c!important;text-align:center}#rl-result video{width:100%;max-height:320px;background:#000;border-radius:10px}' +
  '#rl-busy{position:absolute;top:0;left:0;right:0;bottom:0;background:rgba(15,23,42,.6);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:30px;gap:10px;z-index:3;color:#fff;text-align:center}#rl-busy b{font-size:40px}' +
  'body.reel-on{overflow:hidden}body.reel-on #ncp-chatbot,body.reel-on #ncp-install,body.reel-on .app-nav{display:none!important}' +
  '@media(max-width:800px){#rl .rl-body{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}#rl canvas{height:42vh}#rl .rl-stage{padding:6px}#rl .rl-side{border-left:0;border-top:1px solid #e2e8f0}}';

function build() {
  document.head.appendChild(el('style', { text: CSS }));
  cv = el('canvas', { width: '540', height: '960' }); ctx = cv.getContext('2d');
  var seek = el('input', { type: 'range', id: 'rl-seek', min: '0', max: '1000', value: '0', 'aria-label': 'সময়', oninput: function () { pause(); pos = this.value / 1000 * duration(); render(Math.min(pos, duration() - 0.01)); timeLabel(); } });
  root = el('div', { id: 'rl' }, [
    el('div', { 'class': 'rl-head' }, [el('a', { 'class': 'btn small', href: '#/', text: '← হোম' }), el('strong', { text: '🎬 নিউজ রিল মেকার' }), el('button', { type: 'button', 'class': 'btn primary', text: 'ভিডিও বানান', onclick: make })]),
    el('div', { 'class': 'rl-body' }, [
      el('div', { 'class': 'rl-stage' }, [cv,
        el('div', { 'class': 'rl-play' }, [el('button', { type: 'button', id: 'rl-play', 'class': 'btn small', text: '▶ চালান', onclick: function () { if (playing) { pause(); still(); } else play(); } }), seek, el('span', { id: 'rl-time' })])]),
      el('div', { 'class': 'rl-side' }, [
        el('p', { id: 'rl-msg', role: 'status' }), el('div', { id: 'rl-result' }),
        el('div', { 'class': 'rl-tabs', id: 'rl-tabs' }, TABS.map(function (t) { return el('button', { type: 'button', 'class': 'btn small', 'data-t': t[0], text: t[1], onclick: function () { tab = t[0]; panel(); } }); })),
        el('div', { id: 'rl-panel' })])
    ]),
    el('div', { id: 'rl-busy' }, [el('b', { id: 'rl-pct' }), el('span', { text: 'ভিডিও তৈরি হচ্ছে। এই পাতা খোলা রাখুন, অন্য অ্যাপে যাবেন না।' }), btn('বাতিল করুন', function () { cancel('বাতিল করা হয়েছে'); }, 'primary')])
  ]);
  root.querySelector('#rl-busy').hidden = true;
  document.body.appendChild(root);
  drag();
  document.addEventListener('visibilitychange', function () { if (document.hidden) { cancel('অন্য অ্যাপে যাওয়ায় ভিডিও বানানো থেমে গেছে। আবার চেষ্টা করুন।'); pause(); } });
  var badge = $('badge');
  if (badge) new MutationObserver(function () { still(); }).observe(badge, { attributes: true, attributeFilter: ['class'] });
}
function fonts() {
  if (!document.fonts) return Promise.resolve();
  return Promise.all([600, 700].map(function (w) { return document.fonts.load(w + ' 60px "Hind Siliguri"', 'অআকখ Ag').catch(function () {}); }));
}
function open() {
  if (!root) {
    loadDraft(); build();
    var brand = json('nc_brand'); if (!S.name && brand.name) S.name = brand.name;
    if (get('nc_logo')) { var i = new Image(); i.onload = function () { logoImg = i; still(); }; i.src = get('nc_logo'); }
  }
  root.hidden = false; document.body.classList.add('reel-on');
  panel(); still(); fonts().then(still);
}
function close() {
  if (!root || root.hidden) return;
  cancel('বাতিল করা হয়েছে'); pause(); if (rec) rec.stop();
  root.hidden = true; document.body.classList.remove('reel-on');
}
function route() { if (location.hash === '#/reel') open(); else close(); }

/* হোম পেজে ঢোকার বোতাম */
function links() {
  var quick = document.querySelector('.quick');
  if (quick && !quick.querySelector('[href="#/reel"]')) {
    var a = el('a', { href: '#/reel', text: '🎬 রিল ভিডিও ' }, [el('em', { text: 'নতুন' })]);
    quick.insertBefore(a, quick.firstChild);
  }
}
window.addEventListener('hashchange', route);
links(); route();
})();
