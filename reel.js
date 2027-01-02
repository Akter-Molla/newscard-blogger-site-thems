/* রিল মেকার — GitHub রিপোতে app.js-এর পাশে রাখুন। ঠিকানা: সাইট#/reel
   nc-config.js-এ চাইলে:  reelFree:'lock'  দিলে শুধু প্রিমিয়াম গ্রাহক ভিডিও নামাতে পারবেন,
   না দিলে ফ্রি ব্যবহারকারী জলছাপসহ ভিডিও পাবেন।
   টেক্সট-টু-ভয়েস দুই রকম। “ফ্রি” ভয়েসে কোনো API লাগে না, মডেলটি ব্যবহারকারীর ব্রাউজারেই চলে
   (Piper bn_BD-google-medium, CC BY-SA 4.0)। Gemini ভয়েসের জন্য: ttsUrl:'Cloudflare Worker-এর লিংক' দিলে সব ব্যবহারকারী আপনার key দিয়ে ভয়েস বানাবে (tts-worker.js দেখুন),
   না দিলে প্রত্যেকে নিজের Gemini API key বসিয়ে ব্যবহার করবেন। */
(function () {
'use strict';
if (window.NC_REEL) return;
window.NC_REEL = true;

var W = 1080, H = 1920, FONT = '"Hind Siliguri","Noto Sans Bengali",sans-serif';
var FONTS = [['Hind Siliguri', 'হিন্দ শিলিগুড়ি'], ['Noto Serif Bengali', 'পত্রিকার সেরিফ'], ['Baloo Da 2', 'গোল ও মোটা'], ['Anek Bangla', 'আধুনিক'], ['Tiro Bangla', 'ক্লাসিক'], ['Galada', 'হাতের লেখা']];
var MAXSEC = 180, OUTRO = 3, IMGSEC = 3.5, MAXTEXT = 12, MAXMEDIA = 10;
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
  tx: 0, ty: 0, ts: 1, lx: 0, ly: 0, ls: 1, music: 'news', vol: 0.5, quality: 1080,
  filter: 'none', fx: 'none', motion: 'auto', trans: 'fade', tfx: 'shadow', font: 'Hind Siliguri', whoosh: false, ttsVoice: 'Charon', ttsStyle: 'news', autoAt: false, ttsEngine: 'free', freeVoice: 0, freeSpeed: 1,
  at: [], srcVol: 1, who: '', role: '', place: '', ticker: '', outro: false, outroText: 'আরও খবর পেতে পেজটি ফলো করুন'
};
var SAVE = ['texts', 'tag', 'source', 'layout', 'pal', 'fg', 'hl', 'bg', 'anim', 'length', 'bar', 'name', 'date', 'tx', 'ty', 'ts', 'lx', 'ly', 'ls', 'music', 'vol', 'quality', 'at', 'srcVol', 'who', 'role', 'place', 'ticker', 'outro', 'outroText', 'filter', 'fx', 'motion', 'trans', 'tfx', 'font', 'whoosh', 'ttsVoice', 'ttsStyle', 'autoAt', 'ttsEngine', 'freeVoice', 'freeSpeed'];
function saveDraft() { var o = {}; SAVE.forEach(function (k) { o[k] = S[k]; }); set('nc_reel', JSON.stringify(o)); }
function loadDraft() { var o = json('nc_reel'); SAVE.forEach(function (k) { if (o[k] !== undefined) S[k] = o[k]; }); dropAutoTimes(); }
/* ভয়েস থেকে বসানো সময় ভয়েস না থাকলে আর খাটে না */
function dropAutoTimes() { if (S.autoAt) { S.at = []; S.autoAt = false; } }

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
function wire(m) {  /* ভিডিওর আসল শব্দ মিক্সারে জোড়া */
  if (m.type !== 'video' || m.gain) return;
  var src = ac.createMediaElementSource(m.el);
  m.gain = ac.createGain(); m.gain.gain.value = 0;
  src.connect(m.gain); m.gain.connect(master); m.el.muted = false;
}
function startAudio(music, from, when) {
  stopAudio();
  media.forEach(wire);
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
    var talk = S.srcVol > 0 && media.some(function (x) { return x.type === 'video'; });
    var full = talk ? S.vol * 0.3 : S.vol, low = voice ? S.vol * 0.22 : full, vend = voice ? voice.duration - from : 0;
    g.gain.setValueAtTime(vend > 0 ? low : full, when);
    if (vend > 0 && from + vend < D - 1) { g.gain.setValueAtTime(low, when + vend); g.gain.linearRampToValueAtTime(full, when + vend + 0.5); }
    var end = when + D - from;
    if (D - from > 1.5) g.gain.setValueAtTime(vend > D - from - 1 ? low : full, end - 1);
    g.gain.linearRampToValueAtTime(0.0001, end);
    m.start(when, from % music.duration); nodes.push(m);
  }
  if (S.whoosh) starts().at.forEach(function (at, k) {
    if (!k || at < from) return;
    var w = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = when + at - from;
    w.buffer = noise(); f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3500, t + 0.35);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    w.connect(f); f.connect(g); g.connect(master); w.start(t); w.stop(t + 0.42); nodes.push(w);
  });
}
var hiss = null;
function noise() {
  if (!hiss) {
    hiss = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate);
    var d = hiss.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return hiss;
}

/* ---------- সময় ---------- */
function slides() { var a = S.texts.filter(function (t) { return t.trim(); }); return a.length ? a : ['এখানে খবরের শিরোনাম লিখুন']; }
function hasVideo() { return media.some(function (m) { return m.type === 'video'; }); }
function clipLen(m) { return m.type === 'video' ? Math.max(0.5, m.b - m.a) : IMGSEC; }
function natural() { return media.reduce(function (s, m) { return s + clipLen(m); }, 0); }
/* শেষের কার্ড ছাড়া রিলের দৈর্ঘ্য */
function content() {
  var d;
  if (voice) d = voice.duration + 1;
  else if (S.length !== 'auto') d = Number(S.length);
  else if (hasVideo()) d = natural();
  else d = Math.max(8, slides().reduce(function (s, t) { return s + Math.max(3.5, t.length / 11); }, 0));
  return Math.min(MAXSEC, Math.max(1, d));
}
function duration() { return content() + (S.outro ? OUTRO : 0); }
/* প্রতিটি লেখা কখন শুরু হবে: হাতে দেওয়া সময় থাকলে সেটা, নাহলে লেখার দৈর্ঘ্য অনুযায়ী */
function starts() {
  var D = content(), list = [], out = [0], i, j;
  S.texts.forEach(function (t, k) { if (t.trim()) list.push({ text: t, at: S.at[k] }); });
  if (!list.length) list = [{ text: slides()[0] }];
  if (!list.some(function (x, k) { return k && x.at != null; })) {
    var total = list.reduce(function (p, x) { return p + x.text.length + 30; }, 0), sum = 0;
    list.forEach(function (x, k) { out[k] = D * sum / total; sum += x.text.length + 30; });
  } else {
    for (i = 1; i < list.length; i++) {
      var v = list[i].at;
      if (v == null) {
        for (j = i + 1; j < list.length && list[j].at == null; j++);
        var next = j < list.length ? list[j].at : D;
        v = out[i - 1] + Math.max(0, next - out[i - 1]) / (j - i + 1);
      }
      out[i] = Math.min(D - 0.1, Math.max(v, out[i - 1] + 0.1));
    }
  }
  return { list: list, at: out, end: D };
}
function slideAt(t) {
  var s = starts(), i = s.list.length - 1;
  while (i > 0 && t < s.at[i]) i--;
  return { text: s.list[i].text, t: t - s.at[i], len: Math.max(0.1, (i + 1 < s.at.length ? s.at[i + 1] : s.end) - s.at[i]), i: i };
}

/* ---------- ছবি ও ভিডিও ---------- */
function size(m) { return m.type === 'video' ? [m.el.videoWidth, m.el.videoHeight] : [m.el.naturalWidth, m.el.naturalHeight]; }
function cover(c, m, r, zoom, shift) {
  var s = size(m); if (!s[0]) return;
  var k = Math.max(r.w / s[0], r.h / s[1]) * zoom, w = s[0] * k, h = s[1] * k;
  c.globalAlpha = fade;
  c.drawImage(m.el, r.x + (r.w - w) / 2 + shift * (w - r.w) / 2, r.y + (r.h - h) / 2, w, h);
}
/* পুরো ছবি দেখা যাবে, ফাঁকা জায়গায় একই ছবির ঝাপসা রূপ */
var small = document.createElement('canvas'); small.width = 36; small.height = 64;
function contain(c, m, r) {
  var s = size(m); if (!s[0]) return;
  var sc = small.getContext('2d'), keep = fade;
  fade = 1;
  cover(sc, m, { x: 0, y: 0, w: small.width, h: small.height }, 1, 0);
  fade = keep; c.globalAlpha = fade;
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(small, r.x, r.y, r.w, r.h);
  c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(r.x, r.y, r.w, r.h);
  var k = Math.min(r.w / s[0], r.h / s[1]), w = s[0] * k, h = s[1] * k;
  var cy = r.y + r.h * (r.h === H ? 0.42 : 0.5);
  c.drawImage(m.el, r.x + (r.w - w) / 2, Math.max(r.y, cy - h / 2), w, h);
}
/* রিলের t সেকেন্ডে কোন ক্লিপ, তার কোথায় */
function clipAt(t) {
  var n = media.length; if (!n) return null;
  var i = 0, local, len;
  if (!hasVideo()) {
    len = content() / n; i = Math.min(n - 1, Math.floor(t / len)); local = Math.min(len, t - i * len);
  } else {
    var N = natural(), x = t >= content() ? content() - 0.05 : t;
    if (x >= N) x = x % N;
    while (i < n - 1 && x >= clipLen(media[i])) { x -= clipLen(media[i]); i++; }
    local = x; len = clipLen(media[i]);
  }
  return { i: i, local: local, len: len };
}
function clipStart(index) {
  if (!hasVideo()) return content() / media.length * index;
  return media.slice(0, index).reduce(function (s, m) { return s + clipLen(m); }, 0);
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
    var at = clipAt(t), i = at.i, p = Math.max(0, Math.min(1, at.local / at.len));
    var one = function (n, q) {
      var m = media[n], video = m.type === 'video', auto = S.motion === 'auto';
      c.save(); round(c, r.x, r.y, r.w, r.h, radius || 0); c.clip();
      move(c, r, q);
      if (m.fit === 'blur') contain(c, m, r);
      else cover(c, m, r, video || !auto ? 1 : 1.04 + 0.12 * (n % 2 ? 1 - q : q), video ? (m.focus || 0) : auto ? (n % 2 ? 1 : -1) * (q - 0.5) * 0.6 : 0);
      c.restore();
      grade(c, r, m.filter || S.filter);
    };
    var k = at.local / 0.5;
    if (i > 0 && k < 1 && S.trans !== 'none') change(c, r, ease(k), function () { one(i - 1, 1); }, function () { one(i, p); });
    else one(i, p);
  }
  effects(c, r, t);
  c.restore();
}
/* ছবি বা ভিডিওর নড়াচড়া */
function move(c, r, q) {
  var z = 1, dx = 0, dy = 0, m = S.motion;
  if (m === 'in') z = 1 + 0.22 * q;
  else if (m === 'out') z = 1.22 - 0.22 * q;
  else if (m === 'left' || m === 'right') { z = 1.18; dx = (m === 'left' ? 1 : -1) * (0.5 - q) * 0.16 * r.w; }
  else if (m === 'up' || m === 'down') { z = 1.18; dy = (m === 'up' ? 1 : -1) * (0.5 - q) * 0.16 * r.h; }
  else if (m === 'pulse') z = 1.06 + 0.05 * Math.sin(q * Math.PI * 6);
  else if (m === 'shake') { z = 1.08; dx = Math.sin(q * 190) * 9; dy = Math.cos(q * 230) * 9; }
  if (z === 1) return;
  var x = r.x + r.w / 2, y = r.y + r.h / 2;
  c.translate(x + dx, y + dy); c.scale(z, z); c.translate(-x, -y);
}
/* এক ক্লিপ থেকে পরেরটায় যাওয়া; k = ০ থেকে ১ */
function change(c, r, k, old, next) {
  var s = S.trans;
  c.save();
  if (s === 'flash') { next(); c.globalAlpha = 1 - k; c.fillStyle = '#fff'; c.fillRect(r.x, r.y, r.w, r.h); c.restore(); return; }
  if (s === 'black') {
    if (k < 0.5) old(); else next();
    c.globalAlpha = 1 - Math.abs(k - 0.5) * 2; c.fillStyle = '#000'; c.fillRect(r.x, r.y, r.w, r.h); c.restore(); return;
  }
  if (s === 'slide') {
    c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip();
    c.save(); c.translate(-k * r.w, 0); old(); c.restore();
    c.translate((1 - k) * r.w, 0); next(); c.restore(); return;
  }
  old();
  if (s === 'wipe') { c.beginPath(); c.rect(r.x, r.y, r.w * k, r.h); c.clip(); next(); }
  else if (s === 'circle') { c.beginPath(); c.arc(r.x + r.w / 2, r.y + r.h / 2, Math.max(1, k * Math.hypot(r.w, r.h) / 2), 0, Math.PI * 2); c.clip(); next(); }
  else {
    if (s === 'zoom') { var x = r.x + r.w / 2, y = r.y + r.h / 2, z = 1.5 - 0.5 * k; c.beginPath(); c.rect(r.x, r.y, r.w, r.h); c.clip(); c.translate(x, y); c.scale(z, z); c.translate(-x, -y); }
    fade = k; next(); fade = 1;
  }
  c.restore();
}
var fade = 1;

/* ---------- ফিল্টার ও ইফেক্ট ---------- */
/* ব্লেন্ড মোড দিয়ে করা, তাই আইফোনের Safari-তেও চলে */
var FILTERS = [['none', 'কোনোটি না'], ['bright', 'উজ্জ্বল'], ['vivid', 'রঙিন'], ['contrast', 'গাঢ় কনট্রাস্ট'], ['bw', 'সাদাকালো'], ['drama', 'নাটকীয় সাদাকালো'], ['sepia', 'সেপিয়া'], ['old', 'পুরনো ছবি'], ['warm', 'উষ্ণ'], ['cool', 'শীতল'], ['cinema', 'সিনেমাটিক'], ['sad', 'শোক (ম্লান)'], ['red', 'লাল আভা'], ['vignette', 'কিনারা অন্ধকার']];
function tint(c, r, mode, color, alpha) {
  c.save(); c.globalCompositeOperation = mode; c.globalAlpha = alpha * fade; c.fillStyle = color; c.fillRect(r.x, r.y, r.w, r.h); c.restore();
}
function vignette(c, r, strength) {
  var x = r.x + r.w / 2, y = r.y + r.h / 2, d = Math.hypot(r.w, r.h) / 2, g = c.createRadialGradient(x, y, d * 0.4, x, y, d);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + strength + ')');
  c.save(); c.globalAlpha = fade; c.fillStyle = g; c.fillRect(r.x, r.y, r.w, r.h); c.restore();
}
function grade(c, r, f) {
  if (f === 'bright') tint(c, r, 'screen', '#fff', 0.16);
  else if (f === 'vivid') { tint(c, r, 'soft-light', '#ff8a00', 0.2); tint(c, r, 'overlay', '#808080', 0.25); tint(c, r, 'color-burn', '#d8d8d8', 0.35); }
  else if (f === 'contrast') { tint(c, r, 'color-burn', '#c4c4c4', 0.7); tint(c, r, 'color-dodge', '#333', 0.7); }
  else if (f === 'bw') tint(c, r, 'saturation', '#808080', 1);
  else if (f === 'drama') { tint(c, r, 'saturation', '#808080', 1); tint(c, r, 'color-burn', '#b8b8b8', 0.8); tint(c, r, 'color-dodge', '#333', 0.6); vignette(c, r, 0.6); }
  else if (f === 'sepia') tint(c, r, 'color', '#9a6b3a', 0.85);
  else if (f === 'old') { tint(c, r, 'color', '#8a6a45', 0.75); tint(c, r, 'screen', '#3a2a18', 0.35); vignette(c, r, 0.65); }
  else if (f === 'warm') tint(c, r, 'soft-light', '#ff7a00', 0.5);
  else if (f === 'cool') tint(c, r, 'soft-light', '#0077ff', 0.55);
  else if (f === 'cinema') { tint(c, r, 'soft-light', '#008c9e', 0.45); tint(c, r, 'overlay', '#b06a30', 0.18); vignette(c, r, 0.55); }
  else if (f === 'sad') { tint(c, r, 'saturation', '#808080', 0.8); tint(c, r, 'multiply', '#8a93a6', 0.55); vignette(c, r, 0.5); }
  else if (f === 'red') tint(c, r, 'soft-light', '#e11d48', 0.6);
  else if (f === 'vignette') vignette(c, r, 0.75);
}
var FX = [['none', 'কোনোটি না'], ['grain', 'ফিল্ম গ্রেইন'], ['leak', 'আলোর ঝলক'], ['bokeh', 'ভাসমান আলো'], ['confetti', 'কনফেটি (উৎসব)'], ['rain', 'বৃষ্টি'], ['snow', 'শীত/তুষার'], ['scan', 'টিভি স্ক্যানলাইন']];
/* সময় t থেকে হিসাব করা, তাই প্রিভিউ আর ভিডিওতে একই দেখায় */
function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function effects(c, r, t) {
  var f = S.fx, i, x, y, n;
  if (f === 'none') return;
  c.save();
  if (f === 'grain') {
    var frame = Math.floor(t * 24) * 977;
    for (i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.28)'; c.fillRect(r.x + rnd(frame + i) * r.w, r.y + rnd(frame + i + 5000) * r.h, 4, 4); }
  } else if (f === 'leak') {
    x = r.x + r.w * (0.5 + 0.6 * Math.sin(t * 0.7)); y = r.y + r.h * (0.25 + 0.2 * Math.cos(t * 0.5));
    var g = c.createRadialGradient(x, y, 0, x, y, r.w * 0.8);
    g.addColorStop(0, 'rgba(255,150,60,.55)'); g.addColorStop(1, 'rgba(255,60,90,0)');
    c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(r.x, r.y, r.w, r.h);
  } else if (f === 'scan') {
    c.fillStyle = 'rgba(0,0,0,.22)';
    for (y = r.y; y < r.y + r.h; y += 8) c.fillRect(r.x, y, r.w, 3);
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(r.x, r.y + (t * 300) % r.h, r.w, 60);
  } else {
    n = f === 'rain' ? 140 : f === 'bokeh' ? 30 : 90;
    for (i = 0; i < n; i++) {
      var speed = f === 'rain' ? 1100 + rnd(i) * 500 : f === 'bokeh' ? -(30 + rnd(i) * 60) : f === 'snow' ? 90 + rnd(i) * 130 : 220 + rnd(i) * 260;
      y = r.y + (((rnd(i + 1) * r.h + t * speed) % r.h) + r.h) % r.h;
      x = r.x + rnd(i + 2) * r.w + (f === 'rain' ? 0 : Math.sin(t * 1.5 + i) * 25);
      if (f === 'rain') { c.strokeStyle = 'rgba(200,220,255,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 42); c.stroke(); }
      else if (f === 'confetti') {
        c.save(); c.translate(x, y); c.rotate(t * 3 * (rnd(i + 3) - 0.5) + i);
        c.fillStyle = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#ffffff'][i % 5]; c.fillRect(-9, -5, 18, 10); c.restore();
      } else {
        c.fillStyle = f === 'snow' ? 'rgba(255,255,255,.8)' : 'rgba(255,220,150,' + (0.12 + rnd(i + 4) * 0.22) + ')';
        c.beginPath(); c.arc(x, y, f === 'snow' ? 3 + rnd(i + 3) * 6 : 14 + rnd(i + 3) * 40, 0, Math.PI * 2); c.fill();
      }
    }
  }
  c.restore();
}
function seekTo(v, t) { if (Math.abs(v.currentTime - t) > 0.05) v.currentTime = t; }
/* on: চলছে কি না; hush: আসল শব্দ বন্ধ (ভয়েস রেকর্ডের সময়) */
function syncVideos(t, on, hush) {
  var at = clipAt(t), over = t >= content();
  media.forEach(function (m, i) {
    if (m.type !== 'video') return;
    var cur = at && i === at.i;
    if (on && cur && !over) {
      var want = m.a + at.local;
      if (m.el.paused || Math.abs(m.el.currentTime - want) > 0.4) { m.el.currentTime = want; var p = m.el.play(); if (p) p.catch(function () {}); }
    } else {
      if (!m.el.paused) m.el.pause();
      if (on && !cur && !(at && i === at.i - 1 && at.local < 0.6)) seekTo(m.el, m.a);   /* পরের বারের জন্য শুরুতে রাখা */
    }
    if (m.gain) m.gain.gain.value = on && cur && !over && !hush ? S.srcVol * (voice && t < voice.duration ? 0.15 : 1) : 0;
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
      var x = cx - line.w / 2 + it.x, y = top + li * L.lh + L.lh / 2, a = 1, sc = 1, sx = 1, dx = 0, dy = 0, rot = 0, word = it.w, lit = it.hl;
      if (!still) {
        var p = ease((slide.t - n * step) / 0.3), raw = Math.max(0, Math.min(1, (slide.t - n * step) / 0.5)), q = ease((slide.t - li * 0.18) / 0.45);
        if (S.anim === 'pop') { a = p; sc = 0.6 + 0.4 * p; }
        else if (S.anim === 'up') { a = q; dy = (1 - q) * 70; }
        else if (S.anim === 'fade') a = ease(slide.t / 0.6);
        else if (S.anim === 'type') { var ls = letters(it.w); word = ls.slice(0, Math.max(0, shown - used)).join(''); used += ls.length; }
        else if (S.anim === 'left' || S.anim === 'right') { a = q; dx = (1 - q) * (S.anim === 'left' ? -500 : 500); }
        else if (S.anim === 'drop') { a = Math.min(1, raw * 3); dy = -160 * (1 - bounce(raw)); }
        else if (S.anim === 'zoom') { a = p; sc = 2.4 - 1.4 * p; }
        else if (S.anim === 'spin') { a = p; sc = p; rot = (1 - p) * -1.2; }
        else if (S.anim === 'flip') { a = p > 0 ? 1 : 0; sx = Math.max(0.02, p); }
        else if (S.anim === 'elastic') { a = Math.min(1, raw * 4); sc = raw >= 1 ? 1 : 1 - Math.pow(2, -8 * raw) * Math.cos(raw * 14); }
        else if (S.anim === 'wave') { a = p; dy = Math.sin(slide.t * 5 - n * 0.7) * 10; }
        else if (S.anim === 'karaoke') {
          var now = Math.min(total - 1, Math.floor(slide.t / (slide.len * 0.9 / total)));
          a = n <= now ? 1 : 0.35; if (n === now) { lit = true; sc = 1.1; }
        }
      }
      n++;
      if (!word || a <= 0) return;
      c.save();
      c.globalAlpha = base * a * out;
      c.translate(x + it.width / 2 + dx, y + dy); c.rotate(rot); c.scale(sc * sx, sc);
      paint(c, word, -it.width / 2, it.width, L.size, lit ? S.hl : S.fg, lit);
      c.restore();
    });
  });
}
function bounce(x) {
  var n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
  return n * (x -= 2.625 / d) * x + 0.984375;
}
var STYLES = [['shadow', 'ছায়া'], ['outline', 'কালো আউটলাইন'], ['glow', 'নিয়ন আভা'], ['3d', '৩ডি'], ['marker', 'পেছনে রঙিন পট্টি'], ['gradient', 'দুই রঙের গ্রেডিয়েন্ট'], ['plain', 'সাদামাটা']];
function paint(c, word, x, width, size, color, lit) {
  var f = S.tfx;
  c.fillStyle = color;
  if (f === 'shadow') { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 12; c.shadowOffsetY = 3; }
  else if (f === 'outline') { c.lineJoin = 'round'; c.lineWidth = size * 0.16; c.strokeStyle = '#000'; c.strokeText(word, x, 0); }
  else if (f === 'glow') { c.shadowColor = lit ? S.hl : '#38bdf8'; c.shadowBlur = size * 0.45; c.fillText(word, x, 0); }
  else if (f === '3d') { c.fillStyle = 'rgba(0,0,0,.65)'; for (var i = 7; i > 0; i--) c.fillText(word, x + i, i); c.fillStyle = color; }
  else if (f === 'marker') {
    c.fillStyle = lit ? S.hl : 'rgba(0,0,0,.72)'; round(c, x - 8, -size * 0.66, width + 16, size * 1.3, 10); c.fill();
    c.fillStyle = lit ? '#101828' : S.fg;
  } else if (f === 'gradient') {
    var g = c.createLinearGradient(0, -size / 2, 0, size / 2);
    g.addColorStop(0.15, color); g.addColorStop(0.9, lit ? '#ff7a59' : S.hl);
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 10; c.fillStyle = g;
  }
  c.fillText(word, x, 0);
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

function lowerThird(c, P, textTop) {
  var who = S.who.trim(), role = S.role.trim(), y = Math.max(260, textTop - 140);
  c.save(); c.textAlign = 'left'; c.textBaseline = 'middle';
  c.font = '700 46px ' + FONT; var w = c.measureText(who).width;
  c.font = '600 32px ' + FONT; w = Math.min(900, Math.max(w, c.measureText(role).width)) + 60;
  c.fillStyle = 'rgba(255,255,255,.95)'; c.fillRect(60, y, w, 120);
  c.fillStyle = P.ac; c.fillRect(60, y, 12, 120);
  c.fillStyle = '#101828'; c.font = '700 46px ' + FONT; c.fillText(who, 94, y + (role ? 40 : 60), w - 50);
  c.fillStyle = '#475569'; c.font = '600 32px ' + FONT; c.fillText(role, 94, y + (who ? 90 : 60), w - 50);
  c.restore();
}
function place(c, P) {
  var text = '📍 ' + S.place.trim();
  c.save(); c.font = '600 36px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
  var w = Math.min(440, c.measureText(text).width + 40);
  c.fillStyle = 'rgba(0,0,0,.6)'; round(c, W - 60 - w, 100, w, 66, 33); c.fill();
  c.fillStyle = '#fff'; c.fillText(text, W - 60 - w / 2, 133, w - 30);
  c.restore();
}
function ticker(c, P, t) {
  var text = S.ticker.trim() + '     ●     ';
  c.save(); c.fillStyle = P.ac; c.fillRect(0, 1800, W, 76);
  c.font = '600 40px ' + FONT; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
  var w = c.measureText(text).width;
  for (var x = -((t * 160) % w); x < W; x += w) c.fillText(text, x, 1838);
  c.restore();
}
function outro(c, P, t) {
  c.save(); c.globalAlpha = Math.min(1, t / 0.4);
  c.fillStyle = S.bg; c.fillRect(0, 0, W, H);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (logoImg && logoImg.naturalWidth) {
    var k = Math.min(560 / logoImg.naturalWidth, 360 / logoImg.naturalHeight);
    c.drawImage(logoImg, (W - logoImg.naturalWidth * k) / 2, 700 - logoImg.naturalHeight * k / 2, logoImg.naturalWidth * k, logoImg.naturalHeight * k);
  }
  c.fillStyle = S.fg; c.font = '700 80px ' + FONT; c.fillText(S.name.trim(), W / 2, 960, 960);
  var lay = layoutText(c, S.outroText, 880, 360, 60);
  drawWords(c, lay, W / 2, 1060, { t: t, len: OUTRO }, true);
  c.restore();
}

/* ---------- পুরো ফ্রেম ---------- */
function render(t, still, exporting) {
  FONT = '"' + S.font + '","Hind Siliguri","Noto Sans Bengali",sans-serif';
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

  if (S.who.trim() || S.role.trim()) lowerThird(c, P, boxes.text.y);
  drawLogo(c);
  if (S.place.trim()) place(c, P);
  var foot = [];
  if (S.date) foot.push(new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }));
  if (S.source.trim()) foot.push('সূত্র: ' + S.source.trim());
  if (foot.length) {
    c.font = '600 34px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = S.fg;
    c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 8;
    c.fillText(foot.join('  |  '), W / 2, 1750, 980);
    c.shadowBlur = 0;
  }
  if (S.ticker.trim()) ticker(c, P, t);
  if (S.outro && t >= content() && !still) outro(c, P, t - content());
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
  var t = Math.max(0, Math.min(duration() - 0.01, pos)), at = clipAt(t);
  if (at && media[at.i].type === 'video') {
    var m = media[at.i];
    m.el.onseeked = still;
    seekTo(m.el, Math.min(m.b, m.a + at.local));
  }
  render(t, true);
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
  var ready = media.filter(function (m) { return m.type === 'video'; }).map(function (m) {
    return new Promise(function (ok) {
      m.el.pause(); m.el.onseeked = null;
      if (Math.abs(m.el.currentTime - m.a) < 0.02) return ok();
      m.el.onseeked = function () { m.el.onseeked = null; ok(); };
      setTimeout(ok, 3000); m.el.currentTime = m.a;
    });
  });
  Promise.all([musicBuffer(), fonts()].concat(ready)).then(function (a) {
    if (J.cancelled) return finish(J, type);
    cv.width = Number(S.quality); cv.height = Number(S.quality) * 16 / 9;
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
    voice = null; dropAutoTimes(); rec = r; r.start(); panel();
    if (hasVideo()) {
      var begin = performance.now();
      (function show() {
        if (rec !== r) { syncVideos(0, false); return; }
        var t = (performance.now() - begin) / 1000;
        if (t < natural()) { syncVideos(t, true, true); render(t, true); } else syncVideos(t, false);
        requestAnimationFrame(show);
      })();
    }
    timer = setInterval(function () {
      var s = (Date.now() - start) / 1000;
      msg('🔴 রেকর্ড হচ্ছে ' + clock(s));
      if (s >= MAXSEC - 1 && r.state === 'recording') r.stop();
    }, 300);
  }).catch(function () { msg('মাইক্রোফোনের অনুমতি পাওয়া যায়নি।'); });
}

/* ---------- টেক্সট-টু-ভয়েস (Gemini) ---------- */
var VOICES = [['Charon', 'পুরুষ: খবর পড়ার ভঙ্গি'], ['Orus', 'পুরুষ: দৃঢ়'], ['Puck', 'পুরুষ: প্রাণবন্ত'], ['Kore', 'নারী: দৃঢ়'], ['Aoede', 'নারী: সহজ-স্বাভাবিক'], ['Leda', 'নারী: তরুণ']];
var STYLE_LIST = [['news', 'খবর পাঠ'], ['breaking', 'ব্রেকিং নিউজ'], ['calm', 'শান্ত'], ['sad', 'শোক/গম্ভীর'], ['happy', 'আনন্দের']];
var STYLE_TEXT = { news: 'a clear, confident television news anchor', breaking: 'urgent, energetic breaking news delivery', calm: 'calm, warm and unhurried', sad: 'solemn and respectful, slow', happy: 'cheerful and festive' };
var speaking = false;
function script() { return S.texts.filter(function (x) { return x.trim(); }).map(function (x) { return x.replace(/\*/g, '').trim(); }); }
/* উত্তরের যেখানেই থাক, অডিওর base64 খুঁজে বের করা */
function findAudio(o) {
  if (!o || typeof o !== 'object') return null;
  var mime = o.mime_type || o.mimeType || '';
  if (typeof o.data === 'string' && (o.type === 'audio' || /^audio\//.test(mime))) return o.data;
  for (var k in o) { var x = findAudio(o[k]); if (x) return x; }
  return null;
}
function wavBlob(b64) {
  var bin = atob(b64), n = bin.length, bytes = new Uint8Array(n), i;
  for (i = 0; i < n; i++) bytes[i] = bin.charCodeAt(i);
  if (bin.slice(0, 4) === 'RIFF') return new Blob([bytes], { type: 'audio/wav' });
  var h = new DataView(new ArrayBuffer(44));   /* শুধু PCM এলে WAV হেডার জোড়া */
  function str(at, s) { for (var j = 0; j < s.length; j++) h.setUint8(at + j, s.charCodeAt(j)); }
  str(0, 'RIFF'); h.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, 24000, true); h.setUint32(28, 48000, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); str(36, 'data'); h.setUint32(40, n, true);
  return new Blob([h.buffer, bytes], { type: 'audio/wav' });
}
/* ভয়েসের বিরতি ধরে প্রতিটি লেখা কখন আসবে তা ঠিক করা */
function syncToVoice(buffer, parts) {
  var data = buffer.getChannelData(0), win = Math.floor(buffer.sampleRate * 0.05), quiet = [], i, j, peak = 0, levels = [];
  for (i = 0; i + win <= data.length; i += win) {
    var sum = 0;
    for (j = i; j < i + win; j++) sum += data[j] * data[j];
    levels.push(Math.sqrt(sum / win)); peak = Math.max(peak, levels[levels.length - 1]);
  }
  var from = -1;
  levels.forEach(function (v, k) {
    if (v < peak * 0.06) { if (from < 0) from = k; return; }
    if (from > 0 && k - from >= 5) quiet.push({ end: k * 0.05, len: (k - from) * 0.05 });
    from = -1;
  });
  var total = parts.reduce(function (s, x) { return s + x.length; }, 0), done = 0, last = 0, times = [];
  for (i = 1; i < parts.length; i++) {
    done += parts[i - 1].length;
    var guess = buffer.duration * done / total, best = null, score = 0;
    quiet.forEach(function (q) {
      var v = q.len - Math.abs(q.end - guess) * 0.25;
      if (q.end > last + 0.5 && Math.abs(q.end - guess) < 3 && (!best || v > score)) { best = q; score = v; }
    });
    last = Math.max(last + 0.5, best ? best.end - 0.15 : guess);
    times.push(Math.round(last * 10) / 10);
  }
  var k = 0;
  S.autoAt = true;
  S.at = S.texts.map(function (x) { if (!x.trim()) return null; var v = k ? times[k - 1] : null; k++; return v; });
}
function speak() {
  if (speaking) return;
  var parts = script(), url = CFG().ttsUrl, key = get('nc_tts_key').trim();
  if (!parts.length) { msg('আগে “লেখা” ট্যাবে খবর লিখুন।'); return; }
  if (parts.join('').length > 2000) { msg('লেখা বেশি বড়। ২০০০ অক্ষরের মধ্যে রাখুন।'); return; }
  if (S.ttsEngine === 'free') { speakFree(parts); return; }
  if (!url && !key) { msg('আগে নিচের ঘরে Gemini API key বসান।'); return; }
  pause(); audio();
  speaking = true; msg('ভয়েস তৈরি হচ্ছে…'); panel();
  var headers = { 'Content-Type': 'application/json' };
  if (!url) headers['x-goog-api-key'] = key;
  var text = parts.join('\n<long pause>\n');
  var body = url ? { text: text, voice: S.ttsVoice, style: STYLE_TEXT[S.ttsStyle] } : {
    model: CFG().ttsModel || 'gemini-3.8-flash-tts',
    input: [{ type: 'user_input', content: [{ type: 'text', text: text, annotations: [{ type: 'speech_metadata', style: 'Bangladeshi Bengali, ' + STYLE_TEXT[S.ttsStyle] }] }] }],
    response_format: { type: 'audio' },
    generation_config: { speech_config: [{ voice: S.ttsVoice }] }
  };
  fetch(url || 'https://generativelanguage.googleapis.com/v1beta/interactions', { method: 'POST', headers: headers, body: JSON.stringify(body) })
    .then(function (r) {
      if (r.status === 429) throw new Error('ভয়েসের ফ্রি সীমা আপাতত শেষ। কিছুক্ষণ পরে চেষ্টা করুন।');
      if (r.status === 401 || r.status === 403) throw new Error('API key কাজ করছে না। key ঠিক আছে কি না দেখুন।');
      if (!r.ok) throw new Error('ভয়েস বানানো গেল না (কোড ' + r.status + ')।');
      return r.json();
    })
    .then(function (j) {
      var data = findAudio(j);
      if (!data) throw new Error('সার্ভিস থেকে কোনো অডিও আসেনি।');
      return decode(wavBlob(data));
    })
    .then(function (b) {
      pause(); voice = b; syncToVoice(b, parts); pos = 0; saveDraft();
      msg(b.duration > MAXSEC ? 'ভয়েস যোগ হয়েছে, তবে রিল ৩ মিনিটে কেটে যাবে।' : '✅ ভয়েস যোগ হয়েছে। “চালান” চেপে শুনুন।');
    })
    .catch(function (e) { msg(e instanceof TypeError ? 'সংযোগ হলো না।' : e.message); })
    .then(function () { speaking = false; panel(); still(); });
}

/* ---------- API ছাড়া ভয়েস: মডেল ব্রাউজারের ভেতরেই চলে ---------- */
var ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
var PHON = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
var MODEL = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/bn/bn_BD/google/medium/bn_BD-google-medium.onnx';
/* এই ফাংশনটি আলাদা থ্রেডে (Worker) চলে, তাই পাতা আটকে যায় না */
function voiceWorker() {
  var ready = null;
  function download(url, label) {
    var store = null;
    return (self.caches ? caches.open('nc-voice-v1').catch(function () { return null; }) : Promise.resolve(null)).then(function (c) {
      store = c;
      return c ? c.match(url) : null;
    }).then(function (hit) {
      if (hit) return hit.arrayBuffer();
      return fetch(url).then(function (r) {
        if (!r.ok) throw new Error(label + ' নামানো গেল না (কোড ' + r.status + ')');
        var total = Number(r.headers.get('Content-Length')) || 0, got = 0, parts = [], reader = r.body.getReader();
        return (function pump() {
          return reader.read().then(function (x) {
            if (x.done) return new Blob(parts).arrayBuffer();
            parts.push(x.value); got += x.value.length;
            postMessage({ progress: total ? Math.min(100, Math.round(got / total * 100)) : null, mb: Math.round(got / 1048576) });
            return pump();
          });
        })().then(function (buffer) {
          if (store) store.put(url, new Response(buffer.slice(0))).catch(function () {});
          return buffer;
        });
      });
    });
  }
  function setup(cfg) {
    importScripts(cfg.ort + 'ort.wasm.min.js', cfg.phon + '.js');
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.wasmPaths = cfg.ort;
    return Promise.all([download(cfg.model + '.json', 'ভয়েসের সেটিংস'), download(cfg.model, 'ভয়েস মডেল')]).then(function (a) {
      var config = JSON.parse(new TextDecoder().decode(a[0]));
      return ort.InferenceSession.create(a[1]).then(function (session) { return { config: config, session: session }; });
    });
  }
  /* বাংলা লেখাকে উচ্চারণের সংকেতে বদলানো */
  function phonemes(cfg, text, voiceName) {
    return new Promise(function (ok, no) {
      var out = [];
      createPiperPhonemize({
        print: function (line) { out.push(line); },
        printErr: function () {},
        locateFile: function (f) { return /\.wasm$/.test(f) ? cfg.phon + '.wasm' : /\.data$/.test(f) ? cfg.phon + '.data' : f; }
      }).then(function (m) {
        m.callMain(['-l', voiceName, '--input', JSON.stringify([{ text: text }]), '--espeak_data', '/espeak-ng-data']);
        var ids = [];
        out.forEach(function (line) { try { ids = ids.concat(JSON.parse(line).phoneme_ids || []); } catch (e) {} });
        if (ids.length) ok(ids); else no(new Error('লেখাটি উচ্চারণে বদলানো গেল না'));
      }).catch(no);
    });
  }
  onmessage = function (e) {
    var q = e.data, audio = [];
    ready = ready || setup(q);
    ready.then(function (v) {
      var inf = v.config.inference || {};
      return q.parts.reduce(function (chain, text, k) {
        return chain.then(function () {
          postMessage({ step: k + 1, of: q.parts.length });
          return phonemes(q, text, v.config.espeak.voice).then(function (ids) {
            var feeds = {
              input: new ort.Tensor('int64', BigInt64Array.from(ids, function (x) { return BigInt(x); }), [1, ids.length]),
              input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
              scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale || 0.667, (inf.length_scale || 1) / q.speed, inf.noise_w || 0.8]), [3])
            };
            if (v.config.num_speakers > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([BigInt(q.speaker)]), [1]);
            return v.session.run(feeds).then(function (r) { audio.push(new Float32Array(r.output.data)); });
          });
        });
      }, Promise.resolve()).then(function () { postMessage({ done: audio, rate: v.config.audio.sample_rate }); });
    }).catch(function (err) { ready = null; postMessage({ error: String(err && err.message || err) }); });
  };
}
var worker = null;
function speakFree(parts) {
  if (!window.Worker || !window.WebAssembly || !window.BigInt64Array) { msg('এই ব্রাউজারে ফ্রি ভয়েস চলে না। Chrome-এ চেষ্টা করুন।'); return; }
  pause(); audio();
  speaking = true; msg('ভয়েস প্রস্তুত হচ্ছে… প্রথমবার বড় ফাইল নামবে।'); panel();
  function end(text) { speaking = false; msg(text); panel(); still(); }
  function fail(why) {
    if (worker) worker.terminate();
    worker = null; end('ভয়েস বানানো গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন। (' + why + ')');
  }
  if (!worker) worker = new Worker(URL.createObjectURL(new Blob(['(' + voiceWorker.toString() + ')()'], { type: 'text/javascript' })));
  worker.onerror = function (e) { e.preventDefault(); fail(e.message || 'লোড হয়নি'); };
  worker.onmessage = function (e) {
    var d = e.data;
    if (d.error) return fail(d.error);
    if (d.mb != null) msg('ভয়েস মডেল নামছে (শুধু প্রথমবার)… ' + (d.progress != null ? bn(d.progress) + '%' : bn(d.mb) + ' MB'));
    if (d.step) msg('ভয়েস তৈরি হচ্ছে… ' + bn(d.step) + '/' + bn(d.of));
    if (!d.done) return;
    /* প্রতিটি লেখার ভয়েস আলাদা, তাই লেখা বদলের সময় হুবহু জানা থাকে */
    var gap = Math.round(d.rate * 0.45), total = d.done.reduce(function (n, a) { return n + a.length + gap; }, 0);
    var buffer = ac.createBuffer(1, total, d.rate), data = buffer.getChannelData(0), at = 0, times = [];
    d.done.forEach(function (a) { times.push(Math.round(at / d.rate * 10) / 10); data.set(a, at); at += a.length + gap; });
    pause(); voice = buffer; pos = 0;
    var k = 0;
    S.autoAt = true;
    S.at = S.texts.map(function (x) { if (!x.trim()) return null; var v = k ? times[k] : null; k++; return v; });
    saveDraft();
    end(buffer.duration > MAXSEC ? 'ভয়েস যোগ হয়েছে, তবে রিল ৩ মিনিটে কেটে যাবে।' : '✅ ভয়েস যোগ হয়েছে। “চালান” চেপে শুনুন।');
  };
  worker.postMessage({ parts: parts, speaker: S.freeVoice, speed: S.freeSpeed, ort: ORT, phon: PHON, model: CFG().voiceModel || MODEL });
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
    v.onloadeddata = function () {
      v.onloadeddata = null;
      var d = isFinite(v.duration) && v.duration > 0 ? v.duration : 30;
      ok({ type: 'video', el: v, url: url, name: file.name, file: file, dur: d, a: 0, b: Math.min(d, MAXSEC), focus: 0, fit: v.videoWidth > v.videoHeight ? 'blur' : 'fill' });
    };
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
var TABS = [['text', '✏️ লেখা'], ['media', '🎬 ভিডিও-ছবি'], ['effects', '✨ ইফেক্ট'], ['voice', '🎙️ ভয়েস'], ['music', '🎵 মিউজিক'], ['design', '🎨 ডিজাইন'], ['logo', '🔰 লোগো'], ['tools', '🧰 টুলস']];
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
      add(el('div', { 'class': 'rl-row rl-top' }, [a, S.texts.length > 1 ? btn('✕', function () { S.texts.splice(i, 1); S.at.splice(i, 1); pos = 0; panel(); changed(); }) : null]));
      if (i) add(el('div', { 'class': 'rl-row rl-at' }, [
        btn(S.at[i] == null ? '⏱ প্রিভিউর এই সময় থেকে দেখাও' : '⏱ ' + clock(S.at[i]) + ' থেকে দেখাবে (বদলান)', function () { pause(); S.autoAt = false; S.at[i] = Math.round(pos * 10) / 10; panel(); changed(); }),
        S.at[i] != null ? btn('স্বয়ংক্রিয়', function () { S.at[i] = null; panel(); changed(); }) : null]));
    });
    var tags = el('div', { 'class': 'rl-chips' }, ['ব্রেকিং নিউজ', 'আপডেট', 'এইমাত্র', 'খেলার খবর', 'শোক সংবাদ', 'বিশেষ প্রতিবেদন'].map(function (x) { return btn(x, function () { S.tag = x; panel(); changed(); }); }));
    if (S.texts.length < MAXTEXT) add(btn('+ আরও লেখা যোগ করুন', function () { S.texts.push(''); panel(); }));
    add(el('p', { text: 'যে শব্দ আলাদা রঙে চান, তার দুই পাশে * দিন। যেমন: *বড় খবর*' }),
      input('উপরের ট্যাগ', S.tag, function (v) { S.tag = v; }), tags,
      input('সূত্র', S.source, function (v) { S.source = v; }),
      check('আজকের তারিখ দেখান', S.date, function (v) { S.date = v; }));
  } else if (tab === 'media') {
    add(filePick('ভিডিও খবর বা ছবি দিন (সর্বোচ্চ ' + bn(MAXMEDIA) + 'টি)', 'video/*,image/*', true, function (files) {
      pause(); msg('ফাইল খোলা হচ্ছে…');
      Promise.all(files.map(function (f) { return (/^video\//.test(f.type) ? video(f) : image(f).then(function (m) { m.name = f.name; return m; })).catch(function () { return f.name; }); }))
        .then(function (a) {
          var bad = a.filter(function (m) { return typeof m === 'string'; });
          media = media.concat(a.filter(function (m) { return typeof m !== 'string'; })).slice(0, MAXMEDIA);
          msg(bad.length ? bad.join(', ') + ' খোলা গেল না। MP4 ফাইল দিয়ে চেষ্টা করুন।' : '');
          panel(); pos = 0; still();
        });
    }));
    if (hasVideo()) {
      var sv = el('input', { type: 'range', min: '0', max: '1.5', step: '0.05', oninput: function () { S.srcVol = Number(this.value); saveDraft(); } }); sv.value = S.srcVol;
      add(field('ভিডিওর আসল শব্দ', sv), el('p', { text: 'রিলের মোট দৈর্ঘ্য: ' + clock(duration()) }));
    }
    media.forEach(function (m, i) {
      var box = el('div', { 'class': 'rl-clip' }, [el('div', { 'class': 'rl-row' }, [el('span', { 'class': 'rl-name', text: (m.type === 'video' ? '🎬 ' : '🖼️ ') + bn(i + 1) + '. ' + m.name }),
        i ? btn('▲', function () { media.splice(i - 1, 0, media.splice(i, 1)[0]); panel(); still(); }) : null,
        btn('✕', function () { pause(); m.el.onseeked = null; media.splice(i, 1); pos = 0; panel(); still(); })])]);
      if (m.type === 'video') {
        var info = el('p', {});
        var label = function () { info.textContent = 'নেওয়া হবে ' + clock(m.a) + ' থেকে ' + clock(m.b) + ' (মোট ভিডিও ' + clock(m.dur) + ')'; };
        var trim = function (text, key) {
          var r = el('input', { type: 'range', min: '0', max: String(m.dur), step: '0.1', oninput: function () {
            pause();
            var v = Number(this.value);
            if (key === 'a') m.a = Math.min(v, m.b - 0.5); else m.b = Math.max(v, m.a + 0.5);
            this.value = m[key]; label();
            pos = clipStart(i) + (key === 'a' ? 0 : clipLen(m) - 0.05); still();
          } });
          r.value = m[key]; return field(text, r);
        };
        label();
        box.appendChild(trim('✂️ শুরু', 'a')); box.appendChild(trim('✂️ শেষ', 'b')); box.appendChild(info);
        if (media.length < MAXMEDIA) box.appendChild(btn('+ এই ভিডিও থেকে আরেকটি অংশ', function () {
          video(m.file).then(function (n) { n.fit = m.fit; n.focus = m.focus; n.a = m.b < m.dur - 1 ? m.b : 0; n.b = Math.min(m.dur, n.a + 10); media.splice(i + 1, 0, n); panel(); still(); });
        }));
      }
      box.appendChild(choose('এই ক্লিপের ফিল্টার', [['', 'সবগুলোর মতো']].concat(FILTERS), m.filter || '', function (v) { m.filter = v; pos = clipStart(i) + 0.6; }));
      box.appendChild(choose('বসানোর ধরন', [['blur', 'পুরোটা দেখাও, পাশে ঝাপসা'], ['fill', 'পর্দা ভরে (কিনারা কাটবে)']], m.fit || 'fill', function (v) { m.fit = v; pos = clipStart(i); panel(); }));
      if (m.type === 'video' && m.fit === 'fill') {
        var fo = el('input', { type: 'range', min: '-1', max: '1', step: '0.05', oninput: function () { m.focus = -Number(this.value); pause(); pos = clipStart(i); still(); } }); fo.value = -m.focus;
        box.appendChild(field('ফ্রেম ডানে-বামে সরান', fo));
      }
      add(box);
    });
    add(el('p', { text: 'নিজের তোলা বা ব্যবহারের অনুমতি আছে এমন ভিডিও দিন। YouTube বা Facebook লিংক থেকে ভিডিও নামানো যায় না।' }));
  } else if (tab === 'effects') {
    var replay = function () { pause(); pos = 0; setTimeout(play, 0); };
    var title = function (x) { return el('h4', { text: x }); };
    add(title('🖼️ ছবি ও ভিডিও'),
      choose('ফিল্টার', FILTERS, S.filter, function (v) { S.filter = v; }),
      choose('নড়াচড়া', [['auto', 'স্বয়ংক্রিয়'], ['none', 'স্থির'], ['in', 'ধীরে জুম ইন'], ['out', 'ধীরে জুম আউট'], ['left', 'বাঁ দিকে সরা'], ['right', 'ডান দিকে সরা'], ['up', 'ওপরে সরা'], ['down', 'নিচে সরা'], ['pulse', 'স্পন্দন'], ['shake', 'কাঁপুনি']], S.motion, function (v) { S.motion = v; replay(); }),
      choose('এক ছবি থেকে আরেকটিতে যাওয়া', [['fade', 'মিলিয়ে যাওয়া'], ['slide', 'স্লাইড'], ['wipe', 'মুছে আসা'], ['circle', 'গোল হয়ে খোলা'], ['zoom', 'জুম'], ['flash', 'ক্যামেরা ফ্ল্যাশ'], ['black', 'কালো হয়ে আসা'], ['none', 'সরাসরি']], S.trans, function (v) { S.trans = v; if (media.length > 1) { pause(); pos = Math.max(0, clipStart(1) - 1); setTimeout(play, 0); } }),
      choose('ওপরের ইফেক্ট', FX, S.fx, function (v) { S.fx = v; replay(); }),
      title('✏️ লেখা'),
      choose('অ্যানিমেশন', [['pop', 'শব্দ ধরে ধরে'], ['up', 'নিচ থেকে ওঠা'], ['type', 'টাইপ হওয়া'], ['fade', 'ধীরে ফুটে ওঠা'], ['left', 'বাঁ থেকে আসা'], ['right', 'ডান থেকে আসা'], ['drop', 'ওপর থেকে পড়ে লাফানো'], ['zoom', 'বড় থেকে ছোট'], ['spin', 'ঘুরে আসা'], ['flip', 'উল্টে আসা'], ['elastic', 'রাবারের মতো'], ['wave', 'ঢেউ'], ['karaoke', 'পড়ার সাথে হাইলাইট'], ['none', 'কোনোটি না']], S.anim, function (v) { S.anim = v; replay(); }),
      choose('লেখার সাজ', STYLES, S.tfx, function (v) { S.tfx = v; }),
      choose('ফন্ট', FONTS, S.font, function (v) { S.font = v; fonts().then(still); }),
      check('লেখা বদলের সময় “হুশ” শব্দ', S.whoosh, function (v) { S.whoosh = v; }),
      el('p', { text: 'নড়াচড়া দেখতে “চালান” চাপুন। একটি ক্লিপে আলাদা ফিল্টার দিতে “ভিডিও-ছবি” ট্যাবে যান।' }));
  } else if (tab === 'voice') {
    var ttsKey = el('input', { type: 'password', placeholder: 'Gemini API key', autocomplete: 'off', oninput: function () { set('nc_tts_key', this.value.trim()); } });
    ttsKey.value = get('nc_tts_key');
    var say = btn(speaking ? 'তৈরি হচ্ছে…' : '🗣️ লেখা থেকে ভয়েস বানান', speak, 'primary');
    say.disabled = speaking;
    add(el('h4', { text: '🗣️ টেক্সট-টু-ভয়েস' }),
      choose('ভয়েসের ধরন', [['free', 'ফ্রি (API লাগে না)'], ['gemini', 'Gemini (API লাগে)']], S.ttsEngine, function (v) { S.ttsEngine = v; panel(); }));
    if (S.ttsEngine === 'free') {
      var speakers = [];
      for (var n = 0; n < 16; n++) speakers.push([String(n), 'কণ্ঠ ' + bn(n + 1)]);
      add(choose('কণ্ঠ', speakers, S.freeVoice, function (v) { S.freeVoice = Number(v); }),
        choose('পড়ার গতি', [['0.85', 'ধীরে'], ['1', 'স্বাভাবিক'], ['1.15', 'একটু দ্রুত'], ['1.3', 'দ্রুত']], S.freeSpeed, function (v) { S.freeSpeed = Number(v); }),
        say,
        el('p', { text: 'প্রথমবার প্রায় ১০০ MB ডাউনলোড হবে, তাই Wi-Fi ভালো। লেখা আপনার ফোন বা কম্পিউটারের বাইরে যায় না। ভয়েস মডেল: Piper bn_BD (Google ডেটাসেট, CC BY-SA 4.0)।' }));
    } else {
      add(choose('কণ্ঠ', VOICES, S.ttsVoice, function (v) { S.ttsVoice = v; }),
        choose('পড়ার ভঙ্গি', STYLE_LIST, S.ttsStyle, function (v) { S.ttsStyle = v; }),
        CFG().ttsUrl ? null : field('আপনার Gemini API key', ttsKey),
        CFG().ttsUrl ? null : el('p', { text: 'aistudio.google.com থেকে ফ্রি key নিন। key শুধু এই ব্রাউজারে থাকে। ফ্রি key-তে পাঠানো লেখা Google ব্যবহার করতে পারে, তাই গোপন কিছু দেবেন না।' }),
        say);
    }
    add(el('h4', { text: '🎙️ নিজের কণ্ঠ' }));
    add(el('p', { text: 'শান্ত জায়গায় ফোনটা মুখ থেকে এক বিঘত দূরে রেখে খবর পড়ুন। ভিডিও থাকলে রেকর্ডের সময় সেটি দেখাবে, দেখে দেখে বলতে পারবেন। রিলের দৈর্ঘ্য ভয়েসের সমান হবে।' }),
      btn(rec ? '⏹ রেকর্ড থামান' : '🎙️ রেকর্ড শুরু করুন', record, 'primary'),
      filePick('অথবা অডিও ফাইল দিন', 'audio/*', false, function (f) { decode(f[0]).then(function (b) { pause(); dropAutoTimes(); voice = b; pos = 0; panel(); still(); }).catch(function () { msg('অডিওটি খোলা গেল না'); }); }),
      voice ? el('div', { 'class': 'rl-row' }, [el('span', { 'class': 'rl-name', text: '✅ ভয়েস: ' + clock(voice.duration) }), btn('মুছুন', function () { pause(); voice = null; dropAutoTimes(); saveDraft(); pos = 0; panel(); still(); })]) : null);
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
  } else if (tab === 'logo') {
    var ls = el('input', { type: 'range', min: '0.5', max: '2', step: '0.05', oninput: function () { S.ls = Number(this.value); changed(); } }); ls.value = S.ls;
    add(filePick('লোগো দিন (PNG ভালো)', 'image/*', false, function (f) {
        var r = new FileReader(); r.onload = function () { var i = new Image(); i.onload = function () { logoImg = i; still(); var k = Math.min(1, 400 / Math.max(i.width, i.height)), c = el('canvas', { width: Math.round(i.width * k), height: Math.round(i.height * k) }); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); set('nc_logo', c.toDataURL('image/png')); }; i.src = r.result; }; r.readAsDataURL(f[0]);
      }),
      field('লোগোর সাইজ', ls),
      logoImg ? btn('এই রিলে লোগো সরান', function () { logoImg = null; panel(); still(); }) : null,
      input('পোর্টাল বা পেজের নাম', S.name, function (v) { S.name = v; }, { maxlength: '30' }),
      el('p', { text: 'লোগো না থাকলে তার জায়গায় নাম দেখাবে। প্রিভিউতে লোগো টেনে সরাতে পারবেন।' }),
      check('মাঝখানে নামের হালকা জলছাপ দিন', S.mark, function (v) { S.mark = v; }));
  } else {
    var post = function () {
      var t = S.texts.filter(function (x) { return x.trim(); }).join('\n').replace(/\*/g, '');
      var tags = ['#' + S.tag, S.place ? '#' + S.place : '', S.name ? '#' + S.name : ''].filter(Boolean).map(function (x) { return x.trim().replace(/\s+/g, '_'); }).join(' ');
      return [t, S.source.trim() ? 'সূত্র: ' + S.source.trim() : '', tags].filter(Boolean).join('\n\n');
    };
    add(input('বক্তার নাম (নিচের নামফলক)', S.who, function (v) { S.who = v; }),
      input('পদবি বা পরিচয়', S.role, function (v) { S.role = v; }),
      input('ঘটনাস্থল (উপরে ডানে)', S.place, function (v) { S.place = v; }),
      input('নিচের চলমান খবর (টিকার)', S.ticker, function (v) { S.ticker = v; }),
      check('শেষে ৩ সেকেন্ডের ফলো কার্ড যোগ করুন', S.outro, function (v) { S.outro = v; }),
      input('ফলো কার্ডের লেখা', S.outroText, function (v) { S.outroText = v; }),
      el('div', { 'class': 'rl-chips' }, [
        btn('🖼️ থাম্বনেইল নামান', cover_),
        btn('📋 পোস্টের ক্যাপশন কপি', function () {
          var done = function () { msg('ক্যাপশন কপি হয়েছে'); }, fail = function () { window.prompt('কপি করুন', post()); };
          if (navigator.clipboard) navigator.clipboard.writeText(post()).then(done, fail); else fail();
        }),
        btn('🗑️ নতুন রিল শুরু', function () {
          if (!window.confirm('লেখা, ভিডিও, ছবি ও ভয়েস মুছে নতুন শুরু করবেন?')) return;
          pause(); media = []; voice = null; S.texts = ['']; S.at = []; S.source = S.who = S.role = S.place = S.ticker = ''; pos = 0; tab = 'text'; saveDraft(); panel(); still();
        })]));
  }
}
function cover_() {
  pause(); cv.width = W; cv.height = H;
  render(Math.min(pos, content() - 0.05), true, true);
  var back = function () { cv.width = 540; cv.height = 960; still(); };
  cv.toBlob(function (blob) {
    if (blob) { var a = el('a', { href: URL.createObjectURL(blob), download: 'reel-thumbnail.png' }); document.body.appendChild(a); a.click(); a.remove(); }
    back();
  }, 'image/png');
}
function startOf(index) {
  var s = starts(), n = S.texts.slice(0, index).filter(function (t) { return t.trim(); }).length;
  n = Math.min(n, s.at.length - 1);
  return Math.min(duration() - 0.05, s.at[n] + 0.05);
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
  '#rl .rl-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#rl h4{margin:16px 0 4px;font-size:15px}#rl input[type=password]{width:100%;font:inherit;font-size:16px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px}#rl .rl-clip{border:1px solid #e2e8f0;border-radius:12px;padding:4px 10px 10px;margin:10px 0}#rl .rl-at{margin-top:-4px}' +
  '#rl .rl-designs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#rl .rl-designs button{min-height:54px}#rl .rl-designs .on{outline:3px solid #38bdf8}' +
  '#rl .rl-play{display:flex;gap:8px;align-items:center;width:100%;max-width:420px}#rl .rl-play input{flex:1;min-width:0}#rl-msg{font-weight:600;color:#be123c!important;text-align:center}#rl-result video{width:100%;max-height:320px;background:#000;border-radius:10px}' +
  '#rl-busy{position:absolute;top:0;left:0;right:0;bottom:0;background:rgba(15,23,42,.6);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:30px;gap:10px;z-index:3;color:#fff;text-align:center}#rl-busy b{font-size:40px}' +
  'body.reel-on{overflow:hidden}body.reel-on #ncp-chatbot,body.reel-on #ncp-install,body.reel-on .app-nav{display:none!important}' +
  '@media(max-width:800px){#rl .rl-body{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}#rl canvas{height:42vh}#rl .rl-stage{padding:6px}#rl .rl-side{border-left:0;border-top:1px solid #e2e8f0}}';

function build() {
  document.head.appendChild(el('style', { text: CSS }));
  cv = el('canvas', { width: '540', height: '960' }); ctx = cv.getContext('2d');
  var seek = el('input', { type: 'range', id: 'rl-seek', min: '0', max: '1000', value: '0', 'aria-label': 'সময়', oninput: function () { pause(); pos = this.value / 1000 * duration(); still(); } });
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
  var link = $('rl-font'), ready = Promise.resolve();
  if (!link) {
    link = el('link', { id: 'rl-font', rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Noto+Serif+Bengali:wght@600;700&family=Baloo+Da+2:wght@600;700&family=Anek+Bangla:wght@600;700&family=Tiro+Bangla&family=Galada&display=swap' });
    fontsReady = new Promise(function (ok) { link.onload = link.onerror = ok; setTimeout(ok, 4000); });
    document.head.appendChild(link);
  }
  ready = fontsReady || ready;
  return ready.then(function () {
    return Promise.all([600, 700].map(function (w) {
      return Promise.all(['Hind Siliguri', S.font].map(function (f) { return document.fonts.load(w + ' 60px "' + f + '"', 'অআকখ Ag').catch(function () {}); }));
    }));
  });
}
var fontsReady = null;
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
function route() {
  var m = location.hash.match(/^#\/reel(\/video)?$/);
  if (!m) return close();
  if (m[1]) tab = 'media';
  open();
}

/* হোম পেজের রিল সেকশন */
var HOME_CSS = '#rl-home{display:flex;gap:20px;align-items:center;margin:16px 0;padding:20px;border-radius:20px;background:linear-gradient(135deg,#0f172a,#7a0a16);color:#fff;overflow:hidden}' +
  '#rl-home .rl-info{flex:1;min-width:0}#rl-home h2{font-size:26px;line-height:1.3;color:#fff;margin:0}#rl-home p{margin:6px 0 14px;opacity:.85}' +
  '#rl-home .rl-cta{display:flex;flex-wrap:wrap;gap:10px}#rl-home a{padding:11px 18px;border-radius:999px;font-weight:700;text-decoration:none;color:#fff;border:1px solid rgba(255,255,255,.5)}#rl-home a.main{background:#e11d48;border-color:#e11d48}' +
  '#rl-home .rl-phones{display:flex;gap:10px}#rl-home .rl-phone{width:92px;aspect-ratio:9/16;border-radius:12px;border:3px solid rgba(255,255,255,.85);display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:5px;padding:10px 7px;background:linear-gradient(#64748b,#7a0a16 75%)}' +
  '#rl-home .rl-phone:nth-child(2){background:linear-gradient(#64748b,#0d1b33 75%)}#rl-home .rl-phone b{font-size:10px;background:#e11d48;border-radius:3px;padding:1px 6px}#rl-home .rl-phone i{display:block;width:90%;height:5px;border-radius:3px;background:#fff}#rl-home .rl-phone i:last-child{width:60%;background:#ffd166}' +
  '@media(max-width:700px){#rl-home{padding:16px}#rl-home h2{font-size:21px}#rl-home .rl-phones{display:none}}';
function section() {
  var home = $('home');
  if (!home || $('rl-home')) return;
  document.head.appendChild(el('style', { text: HOME_CSS }));
  function phone() { return el('div', { 'class': 'rl-phone' }, [el('b', { text: 'ব্রেকিং' }), el('i'), el('i')]); }
  var box = el('section', { id: 'rl-home', 'aria-label': 'নিউজ রিল মেকার' }, [
    el('div', { 'class': 'rl-info' }, [
      el('h2', { text: '🎬 খবর থেকে রিল ভিডিও বানান' }),
      el('p', { text: 'খবরের লিংক বা ভিডিও দিন, Facebook, YouTube Shorts ও TikTok-এর মাপে রিল নামান।' }),
      el('div', { 'class': 'rl-cta' }, [el('a', { 'class': 'main', href: '#/reel', text: 'রিল বানান →' }), el('a', { href: '#/reel/video', text: '📹 ভিডিও খবর থেকে' })])
    ]),
    el('div', { 'class': 'rl-phones', 'aria-hidden': 'true' }, [phone(), phone()])
  ]);
  var hero = home.querySelector('.hx');          /* বড় ব্যানারের ঠিক নিচে */
  if (hero) hero.parentNode.insertBefore(box, hero.nextSibling);
  else home.insertBefore(box, home.firstChild);
}

/* হোম পেজে ঢোকার বোতাম */
function links() {
  var quick = document.querySelector('.quick');
  if (quick && !quick.querySelector('[href="#/reel"]')) {
    var a = el('a', { href: '#/reel', text: '🎬 রিল ভিডিও ' }, [el('em', { text: 'নতুন' })]);
    quick.insertBefore(a, quick.firstChild);
    quick.insertBefore(el('a', { href: '#/reel/video', text: '📹 ভিডিও খবর থেকে রিল' }), a.nextSibling);
  }
}
window.addEventListener('hashchange', route);
links(); section(); route();
})();
