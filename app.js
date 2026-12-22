(() => {
  'use strict';

  const CFG = window.CAPSULE_CONFIG || {};
  const ROSTER = Array.isArray(window.PLATOON_ROSTER) ? window.PLATOON_ROSTER : [];
  const PROMPTS = Array.isArray(window.MESSAGE_PROMPTS) ? window.MESSAGE_PROMPTS : [];
  const PHRASES = Array.isArray(window.LOADING_PHRASES) && window.LOADING_PHRASES.length
    ? window.LOADING_PHRASES : ['נועל בכספת...'];

  const STORE_KEYS = {
    PASS: 'vice_capsule_pass_2026',
    NAME: 'vice_capsule_name_2026',
    MUTED: 'vice_capsule_muted_2026',
    COUNT: 'vice_capsule_count_2026'
  };

  // localStorage עלול לזרוק במצב גלישה פרטית
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, String(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };

  const $ = (id) => document.getElementById(id);
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const MSG = {
    BAD_PASS: 'הקוד לא נכון. הצץ שוב בשלט.',
    PASS_CHANGED: 'הקוד של הערב השתנה. הקלד אותו שוב מהשלט.',
    LOCKED: 'הקפסולה נעולה כרגע.',
    TOO_BIG: 'הקובץ גדול מדי. צלם סרטון של בערך 10 שניות.',
    BAD_TYPE: 'אפשר להעלות רק תמונה או סרטון.',
    SLOW_DOWN: 'עומס רגעי על הכספת. נסה שוב בעוד כמה שניות.',
    EMPTY: 'צרף תמונה או סרטון, או כתוב משהו.',
    SERVER: 'תקלה בשרת. הקובץ וההודעה עדיין שמורים פה.',
    FULL: 'הכספת מלאה להלילה. אפשר עדיין לשלוח הודעה בלי קובץ.',
    BAD_REQUEST: 'משהו השתבש בשליחה. נסה שוב.',
    NO_NET_GATE: 'אין חיבור. בדוק את ה-Wi-Fi ונסה שוב.',
    NO_NET_SEND: 'החיבור נפל. הקובץ וההודעה עדיין שמורים פה.',
    SAVING: 'השרת עדיין שומר את הקובץ. חכה רגע ובדוק שוב.',
    CODE_SHORT: 'הקלד את הקוד שעל השלט.',
    NEED_NAME: 'קודם בחר את השם שלך.',
    NEED_CONTENT: 'צרף תמונה או סרטון, או כתוב משהו.'
  };

  const els = {
    body: document.body,
    hudLabel: $('hudLabel'),
    wantedStars: $('wantedStars'),
    muteBtn: $('muteBtn'),

    gateScreen: $('gateScreen'),
    gateForm: $('gateForm'),
    gateInput: $('gateInput'),
    gateMsg: $('gateMsg'),
    gateBtn: $('gateBtn'),
    gateBtnLabel: $('gateBtnLabel'),
    bustedFlash: $('bustedFlash'),

    appScreen: $('appScreen'),
    capsuleForm: $('capsuleForm'),
    objWho: $('objWho'),
    objMedia: $('objMedia'),
    objSay: $('objSay'),
    rosterChips: $('rosterChips'),
    nameInput: $('nameInput'),
    nameDropdown: $('nameDropdown'),
    mediaTiles: $('mediaTiles'),
    photoInput: $('photoInput'),
    videoInput: $('videoInput'),
    galleryInput: $('galleryInput'),
    preview: $('preview'),
    previewMedia: $('previewMedia'),
    previewText: $('previewText'),
    removeMediaBtn: $('removeMediaBtn'),
    undoBar: $('undoBar'),
    undoBtn: $('undoBtn'),
    diceBtn: $('diceBtn'),
    messageInput: $('messageInput'),
    formMsg: $('formMsg'),
    inlineSubmit: $('inlineSubmit'),
    submitBar: $('submitBar'),
    submitBtn: $('submitBtn'),

    passedScreen: $('passedScreen'),
    passedHero: $('passedHero'),
    passedSummary: $('passedSummary'),
    anotherBtn: $('anotherBtn'),
    passPhoneBtn: $('passPhoneBtn'),

    outcomeScreen: $('outcomeScreen'),
    outcomeTitle: $('outcomeTitle'),
    outcomeText: $('outcomeText'),
    outcomeThumb: $('outcomeThumb'),
    outcomeAction: $('outcomeAction'),
    outcomeActionLabel: $('outcomeActionLabel'),
    outcomeBack: $('outcomeBack'),

    rotateLayer: $('rotateLayer'),
    sceneFlash: $('sceneFlash')
  };

  function restartAnim(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function svgIcon(id, extraClass) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'icon' + (extraClass ? ' ' + extraClass : ''));
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }

  function fmtMB(bytes) {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  }

  /* ================= Sound (Web Audio, synthesized) ================= */
  const Sound = (() => {
    let ctx = null;
    let master = null;
    let noiseBuf = null;
    let muted = store.get(STORE_KEYS.MUTED) === '1';

    function unlock() {
      if (ctx) {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        return;
      }
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try {
        ctx = new Ctx();
        master = ctx.createGain();
        master.gain.value = 0.5;
        master.connect(ctx.destination);
        const silent = ctx.createBufferSource();
        silent.buffer = ctx.createBuffer(1, 1, 22050);
        silent.connect(ctx.destination);
        silent.start(0);
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      } catch {
        ctx = null;
      }
    }

    function tone(freq, at, dur, opts = {}) {
      const { type = 'sine', peak = 0.2, to = null, dest = master } = opts;
      const t = ctx.currentTime + at;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    }

    function noise(at, dur, opts = {}) {
      const { peak = 0.2, hp = 1200 } = opts;
      if (!noiseBuf) {
        noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
        const ch = noiseBuf.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      }
      const t = ctx.currentTime + at;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = hp;
      const g = ctx.createGain();
      g.gain.setValueAtTime(peak, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(master);
      src.start(t);
      src.stop(t + dur + 0.05);
    }

    const sets = {
      tap() { tone(620, 0, 0.05, { peak: 0.1 }); },
      select() {
        tone(740, 0, 0.07, { type: 'triangle', peak: 0.14 });
        tone(988, 0.05, 0.09, { type: 'triangle', peak: 0.12 });
      },
      shutter() {
        noise(0, 0.035, { peak: 0.32, hp: 2600 });
        noise(0.075, 0.055, { peak: 0.24, hp: 1700 });
      },
      tick() {
        tone(1320, 0, 0.05, { peak: 0.1 });
        tone(1760, 0.05, 0.08, { peak: 0.09 });
      },
      lock() {
        noise(0, 0.03, { peak: 0.28, hp: 3200 });
        tone(190, 0.07, 0.24, { type: 'square', peak: 0.08, to: 70 });
        noise(0.09, 0.07, { peak: 0.18, hp: 400 });
      },
      error() {
        tone(150, 0, 0.17, { type: 'sawtooth', peak: 0.12 });
        tone(116, 0.16, 0.24, { type: 'sawtooth', peak: 0.1 });
      },
      fanfare() {
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2400;
        lp.connect(master);
        const hit = (at, notes, dur, peak) => notes.forEach((f) => {
          tone(f, at, dur, { type: 'sawtooth', peak, dest: lp });
          tone(f * 1.004, at, dur, { type: 'triangle', peak: peak * 0.7, dest: lp });
        });
        hit(0.0, [261.63, 329.63, 392.0], 0.17, 0.06);
        hit(0.2, [261.63, 329.63, 392.0], 0.17, 0.06);
        hit(0.42, [349.23, 440.0, 523.25], 0.2, 0.06);
        hit(0.66, [392.0, 493.88, 587.33], 0.2, 0.06);
        hit(0.9, [523.25, 659.25, 783.99], 1.3, 0.07);
        tone(130.81, 0.9, 1.3, { type: 'triangle', peak: 0.12 });
      }
    };

    function play(name) {
      if (muted) return;
      unlock();
      if (!ctx || !master) return;
      try { if (sets[name]) sets[name](); } catch {}
    }

    return {
      unlock,
      play,
      isMuted: () => muted,
      setMuted(v) {
        muted = Boolean(v);
        store.set(STORE_KEYS.MUTED, muted ? '1' : '0');
      }
    };
  })();

  /* ================= Haptics + feedback ================= */
  const HAPTIC = {
    tap: 8,
    select: 14,
    shutter: [12, 40, 12],
    tick: 12,
    lock: [18, 50, 70],
    error: [70, 50, 90],
    fanfare: [60, 40, 60, 40, 180]
  };

  function feedback(name) {
    Sound.play(name);
    try { if (navigator.vibrate) navigator.vibrate(HAPTIC[name] || 0); } catch {}
  }

  // iPhone has no vibration API: visual punch instead
  function punch(el) { restartAnim(el, 'micro-shake'); }
  function flashScene() { restartAnim(els.sceneFlash, 'is-flashing'); }

  ['pointerdown', 'touchend', 'keydown'].forEach((evt) => {
    document.addEventListener(evt, Sound.unlock, { passive: true });
  });

  /* ================= Press state system ================= */
  const PRESSABLE = '.btn, .chip, .tile, .icon-btn, .dropdown-item';
  let pressedEl = null;

  document.addEventListener('pointerdown', (e) => {
    const t = e.target.closest(PRESSABLE);
    if (!t || t.disabled || t.classList.contains('is-disabled')) return;
    pressedEl = t;
    t.classList.add('is-pressed');
  }, { passive: true });

  const releasePress = () => {
    if (pressedEl) pressedEl.classList.remove('is-pressed');
    pressedEl = null;
  };
  document.addEventListener('pointerup', releasePress, { passive: true });
  document.addEventListener('pointercancel', releasePress, { passive: true });
  window.addEventListener('blur', releasePress);

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-sfx]');
    if (t && !t.disabled) feedback(t.dataset.sfx);
  });

  /* ================= Mute ================= */
  function renderMute() {
    const m = Sound.isMuted();
    els.body.classList.toggle('is-muted', m);
    els.muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false');
    els.muteBtn.setAttribute('aria-label', m ? 'הפעל סאונד' : 'השתק סאונד');
  }
  els.muteBtn.addEventListener('click', () => {
    Sound.setMuted(!Sound.isMuted());
    renderMute();
    if (!Sound.isMuted()) feedback('tap');
  });
  renderMute();

  /* ================= Stage: one rAF loop, transform + opacity only ================= */
  const Stage = (() => {
    const FADE = 1200;
    const HOLD = 5000;
    const OVERLAP = 600;
    const LIFE = FADE * 2 + HOLD;
    const PERIOD = LIFE - OVERLAP;
    const STAGE_IN = 380;
    const FORCE_OUT = 320;

    const desktopMQ = window.matchMedia('(min-width: 900px)');
    const bgEl = $('sceneBg');
    const actorEls = Array.from(document.querySelectorAll('#stage .actor'));
    const tagEls = [$('tag0'), $('tag1')];

    const slots = actorEls.map((el) => ({
      el,
      img: el.querySelector('img'),
      active: false,
      start: 0,
      side: 'left',
      dir: 1,
      member: null,
      mode: 'normal',
      outAt: null,
      outFrom: 1,
      opacity: 0,
      token: 0
    }));

    const lanes = [
      { slots: [slots[0], slots[1]], next: 0, due: 500, side: 'right', lastSide: 'left', lastDir: 1, tagSlot: null, tagOp: -1 },
      { slots: [slots[2], slots[3]], next: 0, due: 500 + PERIOD / 2, side: 'left', lastSide: 'right', lastDir: -1, tagSlot: null, tagOp: -1 }
    ];

    const ready = [];
    let deck = [];
    let deckPos = 0;
    let lastShownId = null;
    let play = 0;
    let last = null;
    let raf = 0;
    let running = false;
    let spawnSeq = 0;

    const easeOut = (k) => 1 - Math.pow(1 - k, 3);
    const easeIn = (k) => k * k;
    const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const laneCount = () => (desktopMQ.matches ? 2 : 1);

    function shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function preload() {
      ROSTER.forEach((m) => {
        if (!m || !m.photo) return;
        const im = new Image();
        im.decoding = 'async';
        im.src = m.photo;
        const p = typeof im.decode === 'function'
          ? im.decode()
          : new Promise((res, rej) => { im.onload = res; im.onerror = rej; });
        p.then(() => { if (!ready.includes(m)) ready.push(m); }).catch(() => {});
      });
    }

    function nextMember() {
      if (!ready.length) return null;
      const visible = slots.filter((s) => s.active && s.outAt == null).map((s) => s.member && s.member.id);
      for (let tries = 0; tries < ready.length * 2 + 2; tries++) {
        if (deckPos >= deck.length) {
          deck = shuffle(ready);
          deckPos = 0;
          if (deck.length > 1 && deck[0].id === lastShownId) deck.push(deck.shift());
        }
        const m = deck[deckPos++];
        if (!visible.includes(m.id) || (ready.length === 1 && laneCount() === 1)) {
          lastShownId = m.id;
          return m;
        }
      }
      return null;
    }

    function hideSlot(s) {
      s.active = false;
      s.opacity = 0;
      s.el.style.opacity = '0';
    }

    function spawn(lane, member, mode) {
      const slot = lane.slots[lane.next];
      lane.next ^= 1;
      const token = ++spawnSeq;
      slot.token = token;
      const side = laneCount() === 2
        ? lane.side
        : (lane.lastSide = lane.lastSide === 'left' ? 'right' : 'left');
      lane.lastDir = -lane.lastDir;
      const dir = lane.lastDir;

      slot.img.src = member.photo;
      const go = () => {
        if (slot.token !== token) return;
        slot.member = member;
        slot.side = side;
        slot.dir = dir;
        slot.mode = mode || 'normal';
        slot.start = play;
        slot.outAt = null;
        slot.active = true;
        slot.el.dataset.side = side;
        lane.tagSlot = slot;
        const tagIdx = lanes.indexOf(lane);
        const tag = tagEls[tagIdx];
        if (tag) {
          tag.dataset.side = side;
          tag.querySelector('.tag-name').textContent = member.name || '';
          tag.style.setProperty('--tag-accent', member.accent || '#ff3d8b');
        }
      };
      const p = typeof slot.img.decode === 'function' ? slot.img.decode() : Promise.resolve();
      p.then(go, () => {});
    }

    function updateSlot(s) {
      if (!s.active) return;
      const t = play - s.start;
      const stage = s.mode === 'stage';
      const fin = stage ? STAGE_IN : FADE;
      const life = fin + HOLD + FADE;
      if (t >= life) { hideSlot(s); return; }

      const ein = easeOut(clamp01(t / fin));
      let op = stage ? clamp01(t / 180) : clamp01(t / fin);
      const tout = t - fin - HOLD;
      if (tout > 0) op = 1 - easeIn(clamp01(tout / FADE));
      if (s.outAt != null) {
        const k = clamp01((play - s.outAt) / FORCE_OUT);
        op = Math.min(op, s.outFrom * (1 - k));
        if (k >= 1) { hideSlot(s); return; }
      }

      let x = 0;
      let y = 0;
      let sc = 1.02;
      if (!reduceMotion.matches) {
        const drift = t / life;
        const sideSign = s.side === 'left' ? -1 : 1;
        x = (stage ? 0 : sideSign * 4 * (1 - ein)) + s.dir * 2.2 * drift + (tout > 0 ? s.dir * 0.8 * clamp01(tout / FADE) : 0);
        y = -1.1 * drift;
        sc = stage ? 1.16 - 0.14 * ein : 1.06 - 0.04 * ein;
      }
      s.opacity = op;
      s.el.style.opacity = op.toFixed(3);
      s.el.style.transform = `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0) scale(${sc.toFixed(4)})`;
    }

    function updateTag(lane, i) {
      const tag = tagEls[i];
      if (!tag) return;
      const s = lane.tagSlot;
      let op = 0;
      if (s && s.active && i < laneCount()) {
        op = Math.min(clamp01((play - s.start - 500) / 500), s.opacity);
      }
      const rounded = Math.round(op * 100) / 100;
      if (rounded !== lane.tagOp) {
        lane.tagOp = rounded;
        tag.style.opacity = String(rounded);
      }
    }

    function frame(ts) {
      raf = 0;
      if (!running) return;
      if (last == null) last = ts;
      const dt = Math.min(64, ts - last);
      last = ts;
      play += dt;

      if (!reduceMotion.matches) {
        const s = 1 + 0.04 * (1 - Math.cos((play / 40000) * Math.PI));
        bgEl.style.transform = `scale(${s.toFixed(4)})`;
      } else {
        bgEl.style.transform = 'none';
      }

      const n = laneCount();
      for (let i = 0; i < n; i++) {
        const lane = lanes[i];
        if (play >= lane.due) {
          lane.due = play + PERIOD;
          const m = nextMember();
          if (m) spawn(lane, m, 'normal');
        }
      }
      for (let i = 0; i < slots.length; i++) updateSlot(slots[i]);
      for (let i = 0; i < lanes.length; i++) updateTag(lanes[i], i);

      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      running = true;
      last = null;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function pickBackdrop() {
      const portrait = window.innerHeight >= window.innerWidth;
      const src = portrait ? CFG.BG_PORTRAIT : CFG.BG_LANDSCAPE;
      if (!src) { bgEl.hidden = true; return; }
      if (bgEl.dataset.src !== src) {
        bgEl.dataset.src = src;
        bgEl.src = src;
      }
    }

    function takeStage(member) {
      flashScene();
      if (!member || !ready.includes(member)) return;
      slots.forEach((s) => {
        if (s.active && s.outAt == null) {
          s.outAt = play;
          s.outFrom = s.opacity;
        }
      });
      const lane = lanes[0];
      const a = lane.slots[lane.next];
      const b = lane.slots[lane.next ^ 1];
      if (a.active && !b.active) lane.next ^= 1;
      lastShownId = member.id;
      spawn(lane, member, 'stage');
      lanes[0].due = play + PERIOD;
      lanes[1].due = play + PERIOD * 1.5;
    }

    function init() {
      pickBackdrop();
      preload();
      let resizeQueued = false;
      window.addEventListener('resize', () => {
        if (resizeQueued) return;
        resizeQueued = true;
        requestAnimationFrame(() => { resizeQueued = false; pickBackdrop(); });
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop(); else start();
      });
      if (!document.hidden) start();
    }

    return {
      init,
      takeStage,
      isReady: (m) => Boolean(m && ready.includes(m))
    };
  })();

  /* ================= State ================= */
  let pass = store.get(STORE_KEYS.PASS) || '';
  let selectedMember = null;
  let media = null; // { file, kind, type, name, url, origSize }
  let mediaSeq = 0;
  let undoStash = null;
  let undoTimer = null;
  let uploadId = null;
  let sending = false;
  let sendToken = 0;
  let lastAttempt = null;
  let uploadCount = Number(store.get(STORE_KEYS.COUNT) || 0) || 0;
  let lastPromptIdx = -1;
  let prevDone = { who: false, media: false, say: false };
  let booted = false;

  const currentName = () => (selectedMember ? selectedMember.name : els.nameInput.value.trim());

  function findMember(text) {
    const q = (text || '').trim().toLowerCase();
    if (!q) return null;
    return ROSTER.find((m) =>
      (m.name || '').toLowerCase() === q ||
      (Array.isArray(m.aliases) && m.aliases.some((a) => String(a).toLowerCase() === q))
    ) || null;
  }

  function newUploadId() {
    try {
      if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    } catch {}
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }

  /* ================= HUD: wanted stars ================= */
  function renderStars(isNew) {
    const n = Math.min(uploadCount, 5);
    els.wantedStars.textContent = '';
    for (let i = 0; i < 5; i++) {
      const cls = (i < n ? 'on' : '') + (isNew && i === n - 1 ? ' is-new' : '');
      els.wantedStars.appendChild(svgIcon('i-star', cls.trim()));
    }
    els.wantedStars.setAttribute('aria-label', `${uploadCount} העלאות הערב`);
  }

  /* ================= Screens ================= */
  function setScreen(name) {
    const app = name === 'app';
    els.body.classList.toggle('screen-gate', !app);
    els.body.classList.toggle('screen-app', app);
    els.gateScreen.hidden = app;
    els.appScreen.hidden = !app;
    els.submitBar.hidden = !app;
    if (!app) {
      els.gateBtnLabel.textContent = 'פתח את הכספת';
    }
  }

  function enterApp(animated) {
    if (!animated || reduceMotion.matches) {
      setScreen('app');
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      els.gateScreen.classList.remove('slide-out');
      setScreen('app');
      window.scrollTo(0, 0);
      restartAnim(els.appScreen, 'slide-in');
    };
    els.gateScreen.classList.add('slide-out');
    els.gateScreen.addEventListener('animationend', finish, { once: true });
    setTimeout(finish, 450);
  }
  els.appScreen.addEventListener('animationend', (e) => {
    if (e.target === els.appScreen) els.appScreen.classList.remove('slide-in');
  });

  function showMsg(el, text, info) {
    el.textContent = text;
    el.classList.toggle('is-info', Boolean(info));
    el.hidden = false;
  }
  function hideMsg(el) { el.hidden = true; }

  /* ================= Network helpers ================= */
  async function fetchJson(url, opts, timeoutMs) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, Object.assign({}, opts, { signal: ctrl.signal }));
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  function apiUrl(params) {
    return CFG.SCRIPT_URL + '?' + new URLSearchParams(params).toString();
  }

  const GET_OPTS = { method: 'GET', credentials: 'omit', cache: 'no-store', redirect: 'follow' };

  /* ================= Gate ================= */
  let gateBusy = false;

  function busted() {
    feedback('error');
    els.bustedFlash.hidden = false;
    restartAnim(els.bustedFlash, 'busted');
    restartAnim(els.gateScreen, 'is-shaking');
    els.gateInput.value = '';
    showMsg(els.gateMsg, MSG.BAD_PASS);
    try { els.gateInput.focus(); } catch {}
  }
  els.bustedFlash.addEventListener('animationend', () => { els.bustedFlash.hidden = true; });
  els.gateScreen.addEventListener('animationend', (e) => {
    if (e.animationName === 'shake') els.gateScreen.classList.remove('is-shaking');
  });

  els.gateInput.addEventListener('input', () => hideMsg(els.gateMsg));

  els.gateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (gateBusy) return;
    const code = els.gateInput.value.trim();
    if (code.length < 3) {
      feedback('error');
      restartAnim(els.gateScreen, 'is-shaking');
      showMsg(els.gateMsg, MSG.CODE_SHORT);
      return;
    }

    gateBusy = true;
    els.gateBtn.disabled = true;
    els.gateBtnLabel.textContent = 'בודק...';
    hideMsg(els.gateMsg);

    let res = null;
    try {
      res = await fetchJson(apiUrl({ action: 'verify', code }), GET_OPTS, CFG.VERIFY_TIMEOUT_MS || 12000);
    } catch {
      res = null;
    }

    gateBusy = false;
    els.gateBtn.disabled = false;
    els.gateBtnLabel.textContent = 'פתח את הכספת';

    if (!res || typeof res !== 'object') {
      feedback('error');
      showMsg(els.gateMsg, MSG.NO_NET_GATE);
      return;
    }
    if (res.ok === true && res.code === 'OK') {
      pass = code.toUpperCase();
      store.set(STORE_KEYS.PASS, pass);
      feedback('lock');
      flashScene();
      try { els.gateInput.blur(); } catch {}
      enterApp(true);
      return;
    }
    if (res.code === 'BAD_PASS') {
      busted();
      return;
    }
    feedback('error');
    showMsg(els.gateMsg, MSG[res.code] || MSG.SERVER);
  });

  /* ================= Name: chips + search ================= */
  function buildAvatar(member) {
    const wrap = document.createElement('span');
    wrap.className = 'chip-avatar';
    const img = document.createElement('img');
    img.alt = '';
    img.decoding = 'async';
    img.loading = 'lazy';
    img.src = (member && member.photo) || CFG.SILHOUETTE || '';
    img.addEventListener('error', () => {
      if (CFG.SILHOUETTE && !img.src.endsWith(CFG.SILHOUETTE)) img.src = CFG.SILHOUETTE;
    }, { once: true });
    wrap.appendChild(img);
    return wrap;
  }

  function renderChips() {
    els.rosterChips.textContent = '';
    ROSTER.forEach((member) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.dataset.id = member.id;
      btn.style.setProperty('--chip-accent', member.accent || '#ff3d8b');
      btn.appendChild(buildAvatar(member));
      const nm = document.createElement('span');
      nm.className = 'chip-name';
      nm.textContent = member.name;
      btn.appendChild(nm);
      btn.addEventListener('click', () => selectMember(member, true, btn));
      els.rosterChips.appendChild(btn);
    });

    const other = document.createElement('button');
    other.type = 'button';
    other.className = 'chip chip-other';
    const av = document.createElement('span');
    av.className = 'chip-avatar';
    av.appendChild(svgIcon('i-user-plus'));
    other.appendChild(av);
    const lbl = document.createElement('span');
    lbl.className = 'chip-name';
    lbl.textContent = 'מישהו אחר';
    other.appendChild(lbl);
    other.addEventListener('click', () => {
      feedback('select');
      selectedMember = null;
      els.nameInput.value = '';
      els.nameInput.placeholder = 'כתוב את השם שלך';
      highlightChips();
      onNameChanged();
      try { els.nameInput.focus(); } catch {}
    });
    els.rosterChips.appendChild(other);
  }

  function highlightChips() {
    els.rosterChips.querySelectorAll('.chip[data-id]').forEach((c) => {
      const on = Boolean(selectedMember && c.dataset.id === selectedMember.id);
      c.classList.toggle('is-selected', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function onNameChanged() {
    if (!sending) uploadId = null;
    refresh();
  }

  function selectMember(member, withFx, chipEl) {
    if (sending) return;
    selectedMember = member;
    els.nameInput.value = member.name;
    els.nameDropdown.hidden = true;
    store.set(STORE_KEYS.NAME, member.name);
    highlightChips();
    onNameChanged();
    if (withFx) {
      feedback('select');
      const chip = chipEl || els.rosterChips.querySelector(`.chip[data-id="${CSS.escape(member.id)}"]`);
      if (chip) restartAnim(chip, 'is-sweeping');
      Stage.takeStage(member);
    }
  }

  function renderDropdown(query) {
    const q = (query || '').trim().toLowerCase();
    els.nameDropdown.textContent = '';
    if (!q) { els.nameDropdown.hidden = true; return; }
    const matches = ROSTER.filter((m) =>
      (m.name || '').toLowerCase().includes(q) ||
      (Array.isArray(m.aliases) && m.aliases.some((a) => String(a).toLowerCase().includes(q)))
    );
    if (!matches.length || (matches.length === 1 && selectedMember === matches[0])) {
      els.nameDropdown.hidden = true;
      return;
    }
    matches.forEach((m) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'dropdown-item';
      item.textContent = m.name;
      item.addEventListener('pointerdown', (e) => e.preventDefault());
      item.addEventListener('click', () => {
        selectMember(m, true);
        try { els.nameInput.blur(); } catch {}
      });
      els.nameDropdown.appendChild(item);
    });
    els.nameDropdown.hidden = false;
  }

  els.nameInput.addEventListener('input', () => {
    const v = els.nameInput.value;
    selectedMember = findMember(v);
    highlightChips();
    renderDropdown(v);
    onNameChanged();
  });
  els.nameInput.addEventListener('blur', () => {
    setTimeout(() => { els.nameDropdown.hidden = true; }, 160);
    const n = currentName();
    if (n) store.set(STORE_KEYS.NAME, n);
  });

  /* ================= Media ================= */
  const EXT_MIME = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
    heic: 'image/heic', heif: 'image/heif', gif: 'image/gif',
    mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', qt: 'video/quicktime',
    webm: 'video/webm', '3gp': 'video/3gpp', mkv: 'video/x-matroska'
  };
  const ALLOWED = new Set([
    'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/gif',
    'video/mp4', 'video/quicktime', 'video/webm', 'video/3gpp', 'video/x-matroska'
  ]);
  const TYPE_ALIASES = { 'image/jpg': 'image/jpeg', 'video/x-m4v': 'video/mp4', 'video/3gp': 'video/3gpp' };

  function detectType(file) {
    let type = String(file.type || '').toLowerCase();
    type = TYPE_ALIASES[type] || type;
    if (!type || type === 'application/octet-stream') {
      const m = String(file.name || '').toLowerCase().match(/\.([a-z0-9]{2,5})$/);
      type = (m && EXT_MIME[m[1]]) || '';
    }
    const kind = type.startsWith('video/') ? 'video' : type.startsWith('image/') ? 'image' : null;
    return { type, kind };
  }

  const maxBytes = () => (CFG.MAX_VIDEO_MB || 22) * 1024 * 1024;

  async function decodeImage(file) {
    if (typeof createImageBitmap === 'function') {
      try {
        const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
        return { source: bmp, w: bmp.width, h: bmp.height, close: () => bmp.close && bmp.close() };
      } catch {}
    }
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = url;
      });
      return { source: img, w: img.naturalWidth, h: img.naturalHeight, close: () => {} };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // Returns a JPEG File, or null when the original should be kept / cannot be decoded
  async function toJpeg(file, type) {
    if (type === 'image/gif') return null;
    let dec;
    try { dec = await decodeImage(file); } catch { return null; }
    if (!dec || !dec.w || !dec.h) return null;
    const maxDim = CFG.MAX_IMAGE_DIM || 1600;
    const scale = Math.min(1, maxDim / Math.max(dec.w, dec.h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(dec.w * scale);
    canvas.height = Math.round(dec.h * scale);
    canvas.getContext('2d').drawImage(dec.source, 0, 0, canvas.width, canvas.height);
    dec.close();
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', CFG.IMAGE_QUALITY || 0.82));
    canvas.width = 0;
    canvas.height = 0;
    if (!blob) return null;
    const mustConvert = !ALLOWED.has(type) || type === 'image/heic' || type === 'image/heif';
    if (!mustConvert && blob.size >= file.size) return null;
    const stem = String(file.name || 'photo').replace(/\.[^.]*$/, '') || 'photo';
    return new File([blob], `${stem}.jpg`, { type: 'image/jpeg' });
  }

  function mediaLabel(m) {
    const kind = m.kind === 'video' ? 'סרטון' : 'תמונה';
    if (m.origSize && m.file.size < m.origSize) return `${kind} מוכנה · ${fmtMB(m.origSize)} → ${fmtMB(m.file.size)}`;
    return `${kind} מוכן${m.kind === 'video' ? '' : 'ה'} · ${fmtMB(m.file.size)}`;
  }

  function buildMediaNode(m) {
    if (m.kind === 'video') {
      const v = document.createElement('video');
      v.src = m.url;
      v.muted = true;
      v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.preload = 'metadata';
      return v;
    }
    const img = document.createElement('img');
    img.alt = '';
    img.src = m.url;
    img.addEventListener('error', () => {
      const ph = document.createElement('div');
      ph.className = 'preview-placeholder';
      ph.appendChild(svgIcon('i-camera', 'icon-lg'));
      img.replaceWith(ph);
    }, { once: true });
    return img;
  }

  function renderPreview(animate) {
    els.previewMedia.textContent = '';
    if (!media) { els.preview.hidden = true; return; }
    const node = buildMediaNode(media);
    if (media.kind === 'video') {
      node.addEventListener('loadedmetadata', () => {
        if (node.duration > 20) els.previewText.textContent = `${mediaLabel(media)} · ארוך, עדיף 10 שנ׳`;
      }, { once: true });
    }
    els.previewMedia.appendChild(node);
    els.previewText.textContent = mediaLabel(media);
    els.preview.hidden = false;
    if (animate) restartAnim(els.preview, 'is-dropping');
  }

  function setMedia(m) {
    if (media && media.url) URL.revokeObjectURL(media.url);
    m.url = URL.createObjectURL(m.file);
    media = m;
    uploadId = null;
    hideMsg(els.formMsg);
    renderPreview(true);
    feedback('shutter');
    refresh();
  }

  function finalizeUndo() {
    clearTimeout(undoTimer);
    undoTimer = null;
    if (undoStash) {
      if (undoStash.media && undoStash.media.url) URL.revokeObjectURL(undoStash.media.url);
      undoStash = null;
    }
    els.undoBar.hidden = true;
  }

  function removeMedia() {
    if (!media || sending) return;
    finalizeUndo();
    undoStash = { media, uploadId };
    media = null;
    uploadId = null;
    els.previewMedia.textContent = '';
    els.preview.hidden = true;
    els.undoBar.hidden = false;
    undoTimer = setTimeout(finalizeUndo, 4000);
    refresh();
  }

  function undoRemove() {
    if (!undoStash || sending) return;
    clearTimeout(undoTimer);
    undoTimer = null;
    media = undoStash.media;
    uploadId = undoStash.uploadId;
    undoStash = null;
    els.undoBar.hidden = true;
    renderPreview(true);
    refresh();
  }

  function clearMediaHard() {
    finalizeUndo();
    if (media && media.url) URL.revokeObjectURL(media.url);
    media = null;
    els.previewMedia.textContent = '';
    els.preview.hidden = true;
  }

  els.removeMediaBtn.addEventListener('click', removeMedia);
  els.undoBtn.addEventListener('click', undoRemove);

  function rejectMedia(text) {
    showMsg(els.formMsg, text);
    feedback('error');
    punch(els.objMedia);
  }

  async function handleFile(file) {
    if (!file || sending) return;
    const seq = ++mediaSeq;
    hideMsg(els.formMsg);
    finalizeUndo();

    const { type, kind } = detectType(file);
    if (!kind) { rejectMedia(MSG.BAD_TYPE); return; }

    if (kind === 'video') {
      if (!ALLOWED.has(type)) { rejectMedia(MSG.BAD_TYPE); return; }
      if (file.size > maxBytes()) {
        rejectMedia(`הסרטון ארוך מדי (${fmtMB(file.size)}). צלם בערך 10 שניות ונסה שוב.`);
        return;
      }
      setMedia({ file, kind, type, name: file.name || 'video', origSize: file.size });
      return;
    }

    showMsg(els.formMsg, 'מכין את התמונה...', true);
    let out = null;
    try { out = await toJpeg(file, type); } catch { out = null; }
    if (seq !== mediaSeq) return;
    hideMsg(els.formMsg);

    let m;
    if (out) m = { file: out, kind: 'image', type: 'image/jpeg', name: out.name, origSize: file.size };
    else if (ALLOWED.has(type)) m = { file, kind: 'image', type, name: file.name || 'photo', origSize: file.size };
    else { rejectMedia(MSG.BAD_TYPE); return; }

    if (m.file.size > maxBytes()) { rejectMedia(`הקובץ גדול מדי (${fmtMB(m.file.size)}). נסה תמונה אחרת.`); return; }
    setMedia(m);
  }

  [els.photoInput, els.videoInput, els.galleryInput].forEach((input) => {
    input.addEventListener('change', () => {
      const f = input.files && input.files[0];
      input.value = '';
      if (f) handleFile(f);
    });
  });

  /* ================= Message + dice ================= */
  els.messageInput.addEventListener('input', () => {
    if (!sending) uploadId = null;
    refresh();
  });

  els.diceBtn.addEventListener('click', () => {
    if (!PROMPTS.length) return;
    let idx = Math.floor(Math.random() * PROMPTS.length);
    if (PROMPTS.length > 1 && idx === lastPromptIdx) idx = (idx + 1) % PROMPTS.length;
    lastPromptIdx = idx;
    els.messageInput.placeholder = PROMPTS[idx];
    restartAnim(els.messageInput, 'micro-shake');
  });

  /* ================= Objectives + submit button ================= */
  let submitState = '';

  function buildSubmitLabel(state) {
    const frag = document.createDocumentFragment();
    if (state === 'ready') {
      frag.appendChild(svgIcon('i-lock'));
      const en = document.createElement('span');
      en.className = 'en';
      en.setAttribute('dir', 'ltr');
      en.textContent = 'LOCK IT IN';
      frag.appendChild(en);
    } else if (state === 'sending') {
      const en = document.createElement('span');
      en.className = 'en';
      en.setAttribute('dir', 'ltr');
      en.textContent = 'LOCKING…';
      frag.appendChild(en);
      const pct = document.createElement('span');
      pct.className = 'pct';
      pct.setAttribute('dir', 'ltr');
      pct.textContent = '0%';
      frag.appendChild(pct);
    } else {
      const he = document.createElement('span');
      he.textContent = state === 'need-name' ? 'בחר את השם שלך' : 'צרף ראיה או כתוב משהו';
      frag.appendChild(he);
    }
    return frag;
  }

  function renderSubmit() {
    const hasContent = Boolean(media) || Boolean(els.messageInput.value.trim());
    const state = sending ? 'sending' : !currentName() ? 'need-name' : !hasContent ? 'need-content' : 'ready';
    if (state === submitState) return;
    submitState = state;
    [els.submitBtn, els.inlineSubmit].forEach((btn) => {
      btn.classList.toggle('is-blocked', state === 'need-name' || state === 'need-content');
      btn.classList.toggle('is-sending', state === 'sending');
      btn.setAttribute('aria-disabled', state === 'ready' ? 'false' : 'true');
      const label = btn.querySelector('.submit-label');
      label.textContent = '';
      label.appendChild(buildSubmitLabel(state));
    });
    if (state !== 'sending') Progress.paint(0);
  }

  function refresh() {
    const done = {
      who: Boolean(currentName()),
      media: Boolean(media),
      say: Boolean(els.messageInput.value.trim())
    };
    const map = { who: els.objWho, media: els.objMedia, say: els.objSay };
    let ticked = false;
    Object.keys(map).forEach((k) => {
      map[k].classList.toggle('is-done', done[k]);
      if (booted && done[k] && !prevDone[k]) ticked = true;
    });
    prevDone = done;
    if (ticked) setTimeout(() => feedback('tick'), 160);
    renderSubmit();
  }

  /* ================= Progress (staged) ================= */
  const Progress = {
    value: 0,
    timer: null,
    paint(v) {
      [els.submitBtn, els.inlineSubmit].forEach((btn) => {
        btn.querySelector('.submit-fill').style.transform = `scaleX(${v.toFixed(3)})`;
        const pct = btn.querySelector('.pct');
        if (pct) pct.textContent = `${Math.round(v * 100)}%`;
      });
    },
    set(v) {
      this.value = Math.max(this.value, Math.min(0.99, v));
      this.paint(this.value);
    },
    reset() {
      clearInterval(this.timer);
      this.timer = null;
      this.value = 0;
      this.paint(0);
    },
    encoding(ratio) { this.set(0.3 * ratio); },
    startUpload(bytes) {
      clearInterval(this.timer);
      const t0 = performance.now();
      const base = this.value;
      // ~250KB/s on party Wi-Fi, Base64 adds about a third
      const expected = 2.5 + (bytes * 1.37) / (250 * 1024);
      this.timer = setInterval(() => {
        const el = (performance.now() - t0) / 1000;
        const k = 1 - Math.exp((-el / expected) * 1.4);
        this.set(base + (0.95 - base) * k);
      }, 200);
    },
    verifying() {
      clearInterval(this.timer);
      this.timer = null;
      this.set(0.96);
    }
  };

  /* ================= Form lock + wake lock + unload guard ================= */
  function lockForm(on) {
    els.capsuleForm.setAttribute('aria-busy', on ? 'true' : 'false');
    [els.nameInput, els.messageInput, els.photoInput, els.videoInput, els.galleryInput,
      els.diceBtn, els.removeMediaBtn, els.undoBtn].forEach((el) => { el.disabled = on; });
    els.rosterChips.querySelectorAll('.chip').forEach((c) => { c.disabled = on; });
    els.mediaTiles.querySelectorAll('.tile').forEach((t) => t.classList.toggle('is-disabled', on));
  }

  const Wake = {
    sentinel: null,
    want: false,
    async acquire() {
      this.want = true;
      if (this.sentinel || !('wakeLock' in navigator) || document.hidden) return;
      try {
        this.sentinel = await navigator.wakeLock.request('screen');
        this.sentinel.addEventListener('release', () => { this.sentinel = null; });
        if (!this.want) this.release();
      } catch {
        this.sentinel = null;
      }
    },
    release() {
      this.want = false;
      const s = this.sentinel;
      this.sentinel = null;
      if (s) s.release().catch(() => {});
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Wake.want) Wake.acquire();
  });

  window.addEventListener('beforeunload', (e) => {
    if (sending) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  let phraseTimer = null;
  function startPhrases() {
    let i = 0;
    showMsg(els.formMsg, PHRASES[0], true);
    clearInterval(phraseTimer);
    phraseTimer = setInterval(() => {
      i = (i + 1) % PHRASES.length;
      els.formMsg.textContent = PHRASES[i];
    }, 1800);
  }
  function stopPhrases() {
    clearInterval(phraseTimer);
    phraseTimer = null;
    hideMsg(els.formMsg);
  }

  /* ================= Upload ================= */
  function readBase64(file, onProgress) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
      reader.onload = () => {
        const s = String(reader.result || '');
        const comma = s.indexOf(',');
        resolve(comma >= 0 ? s.slice(comma + 1) : s);
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  async function postUpload(a) {
    const small = {
      passcode: pass,
      uploadId: a.id,
      senderName: a.name,
      message: a.message
    };
    let body;
    if (a.media) {
      small.fileName = a.media.name;
      small.mimeType = a.media.type;
      let b64 = await readBase64(a.media.file, (r) => Progress.encoding(r));
      // String join instead of JSON.stringify on the big Base64 string (memory on older iPhones)
      body = JSON.stringify(small).slice(0, -1) + ',"fileData":"' + b64 + '"}';
      b64 = null;
    } else {
      body = JSON.stringify(small);
    }

    Progress.startUpload(a.media ? a.media.file.size : 0);
    const timeout = a.media && a.media.kind === 'video'
      ? (CFG.UPLOAD_TIMEOUT_VIDEO_MS || 150000)
      : (CFG.UPLOAD_TIMEOUT_IMAGE_MS || 45000);

    let res = null;
    try {
      res = await fetchJson(apiUrl({ code: pass }), {
        method: 'POST',
        body,
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'follow'
      }, timeout);
    } catch {
      res = null;
    }
    body = null;

    if (res && res.ok === true) return { type: 'passed', dup: Boolean(res.dup) };
    if (res && res.code && res.code !== 'PENDING') return { type: 'code', code: res.code };
    if (!res && !navigator.onLine) return { type: 'failed', reason: 'NETWORK' };

    Progress.verifying();
    return pollStatus(a);
  }

  // Confirms by uploadId: only SAVED counts as MISSION PASSED
  async function pollStatus(a) {
    const delays = [2000, 2000, 2000, 2000, 4000, 4000, 4000, 4000, 4000];
    let unknown = 0;
    let netFail = 0;
    let sawPending = false;

    for (const d of delays) {
      await sleep(d);
      let res;
      try {
        res = await fetchJson(apiUrl({
          action: 'status',
          id: a.id,
          code: pass,
          note: a.hasNote ? '1' : '0',
          media: a.hasMedia ? '1' : '0'
        }), GET_OPTS, CFG.STATUS_TIMEOUT_MS || 10000);
      } catch {
        netFail++;
        if (!navigator.onLine || netFail >= 2) return { type: 'failed', reason: 'NETWORK' };
        continue;
      }
      netFail = 0;
      if (!res || typeof res !== 'object') { unknown++; continue; }
      if (res.ok !== true) {
        if (res.code === 'BAD_PASS' || res.code === 'LOCKED') return { type: 'code', code: res.code };
        continue;
      }
      if (res.code === 'SAVED') return { type: 'passed' };
      if (res.code === 'PENDING') { sawPending = true; unknown = 0; continue; }
      unknown++;
      if (unknown >= 2 && !sawPending) return { type: 'failed', reason: 'UNKNOWN' };
    }
    return sawPending ? { type: 'saving' } : { type: 'failed', reason: 'UNKNOWN' };
  }

  async function runSend(task, attempt) {
    if (sending) return;
    sending = true;
    const token = ++sendToken;
    hideOverlays();
    lockForm(true);
    Progress.reset();
    renderSubmit();
    feedback('lock');
    flashScene();
    Wake.acquire();
    startPhrases();

    let outcome;
    try {
      outcome = await task();
    } catch {
      outcome = { type: 'failed', reason: 'NETWORK' };
    } finally {
      sending = false;
      Wake.release();
      stopPhrases();
      lockForm(false);
    }
    if (token !== sendToken) return;
    Progress.reset();
    renderSubmit();
    handleOutcome(outcome, attempt);
  }

  function blocked(kind) {
    feedback('error');
    const target = kind === 'name' ? els.objWho : els.objMedia;
    showMsg(els.formMsg, kind === 'name' ? MSG.NEED_NAME : MSG.NEED_CONTENT);
    target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
    punch(target);
  }

  function submitUpload() {
    if (sending) return;
    const name = currentName();
    const message = els.messageInput.value.trim();
    if (!name) { blocked('name'); return; }
    if (!media && !message) { blocked('content'); return; }
    if (!pass) { setScreen('gate'); return; }

    finalizeUndo();
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch {}
    if (!uploadId) uploadId = newUploadId();
    store.set(STORE_KEYS.NAME, name);

    const attempt = {
      id: uploadId,
      name,
      message,
      media,
      hasNote: Boolean(message),
      hasMedia: Boolean(media),
      member: selectedMember || findMember(name)
    };
    lastAttempt = attempt;
    runSend(() => postUpload(attempt), attempt);
  }

  function checkAgain() {
    const a = lastAttempt;
    if (!a || sending) return;
    runSend(() => { Progress.verifying(); return pollStatus(a); }, a);
  }

  els.submitBtn.addEventListener('click', submitUpload);
  els.inlineSubmit.addEventListener('pointerdown', (e) => e.preventDefault());
  els.inlineSubmit.addEventListener('click', submitUpload);
  els.capsuleForm.addEventListener('submit', (e) => {
    e.preventDefault();
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch {}
  });

  /* ================= Outcomes ================= */
  function hideOverlays() {
    els.passedScreen.hidden = true;
    els.outcomeScreen.hidden = true;
    els.outcomeThumb.textContent = '';
    els.body.classList.remove('has-overlay', 'cinema');
  }

  function handleOutcome(o, a) {
    if (o.type === 'passed') { onPassed(a); return; }
    if (o.type === 'saving') { showOutcome('saving', MSG.SAVING, a); return; }
    if (o.type === 'code') {
      switch (o.code) {
        case 'BAD_PASS':
          pass = '';
          store.del(STORE_KEYS.PASS);
          els.gateInput.value = '';
          setScreen('gate');
          showMsg(els.gateMsg, MSG.PASS_CHANGED);
          feedback('error');
          return;
        case 'LOCKED':
          setScreen('gate');
          showMsg(els.gateMsg, MSG.LOCKED);
          feedback('error');
          return;
        case 'TOO_BIG':
        case 'BAD_TYPE':
        case 'EMPTY':
        case 'FULL':
          rejectMedia(MSG[o.code]);
          return;
        default:
          showOutcome('failed', MSG[o.code] || MSG.SERVER, a);
          return;
      }
    }
    showOutcome('failed', MSG.NO_NET_SEND, a);
  }

  function showOutcome(mode, text, a) {
    els.outcomeScreen.dataset.mode = mode;
    els.outcomeTitle.textContent = mode === 'saving' ? 'STILL SAVING' : 'MISSION FAILED';
    els.outcomeText.textContent = text;
    els.outcomeActionLabel.textContent = mode === 'saving' ? 'בדוק שוב' : 'נסה שוב';
    els.outcomeThumb.textContent = '';
    if (a && a.media && a.media.url && media === a.media) {
      els.outcomeThumb.appendChild(buildMediaNode(a.media));
      els.outcomeThumb.hidden = false;
    } else {
      els.outcomeThumb.hidden = true;
    }
    els.body.classList.add('has-overlay');
    els.outcomeScreen.hidden = false;
    if (mode === 'failed') feedback('error');
    try { els.outcomeAction.focus({ preventScroll: true }); } catch {}
  }

  els.outcomeAction.addEventListener('click', () => {
    if (els.outcomeScreen.dataset.mode === 'saving') checkAgain();
    else submitUpload();
  });
  els.outcomeBack.addEventListener('click', hideOverlays);

  function onPassed(a) {
    uploadCount += 1;
    store.set(STORE_KEYS.COUNT, uploadCount);
    renderStars(true);

    clearMediaHard();
    els.messageInput.value = '';
    uploadId = null;
    refresh();

    const isVideo = Boolean(a.media && a.media.kind === 'video');
    let what;
    let verb;
    if (a.hasMedia && a.hasNote) {
      what = `${isVideo ? 'הסרטון' : 'התמונה'} וההודעה`;
      verb = 'ננעלו';
    } else if (a.hasMedia) {
      what = isVideo ? 'הסרטון' : 'התמונה';
      verb = isVideo ? 'ננעל' : 'ננעלה';
    } else {
      what = 'ההודעה';
      verb = 'ננעלה';
    }
    els.passedSummary.textContent = `${what} של ${a.name} ${verb} בקפסולה. נתראה בדצמבר 2041.`;

    const member = a.member;
    if (member && Stage.isReady(member)) {
      els.passedHero.src = member.photo;
      els.passedHero.hidden = false;
    } else {
      els.passedHero.hidden = true;
      els.passedHero.removeAttribute('src');
    }

    els.body.classList.add('has-overlay', 'cinema');
    els.passedScreen.hidden = false;
    flashScene();
    feedback('fanfare');
    try { els.anotherBtn.focus({ preventScroll: true }); } catch {}
  }

  els.anotherBtn.addEventListener('click', () => {
    hideOverlays();
    window.scrollTo(0, 0);
  });

  els.passPhoneBtn.addEventListener('click', () => {
    hideOverlays();
    selectedMember = null;
    els.nameInput.value = '';
    els.nameInput.placeholder = 'חיפוש שם...';
    store.del(STORE_KEYS.NAME);
    uploadCount = 0;
    store.set(STORE_KEYS.COUNT, 0);
    renderStars(false);
    highlightChips();
    onNameChanged();
    window.scrollTo(0, 0);
  });

  /* ================= Typing mode (sticky bar vs. keyboard) ================= */
  const TYPING_SEL = '#nameInput, #messageInput';
  document.addEventListener('focusin', (e) => {
    if (e.target.matches && e.target.matches(TYPING_SEL)) els.body.classList.add('is-typing');
  });
  document.addEventListener('focusout', (e) => {
    if (!(e.target.matches && e.target.matches(TYPING_SEL))) return;
    setTimeout(() => {
      const a = document.activeElement;
      if (!(a && a.matches && a.matches(TYPING_SEL))) {
        els.body.classList.remove('is-typing');
        checkOrientation();
      }
    }, 80);
  });

  /* ================= Rotate layer (JS, not CSS orientation) ================= */
  const coarse = window.matchMedia('(pointer: coarse)');
  function checkOrientation() {
    const small = Math.min(window.screen.width || 0, window.screen.height || 0) < 700;
    if (!coarse.matches || !small) { els.rotateLayer.hidden = true; return; }
    const a = document.activeElement;
    if (a && a.matches && a.matches('input, textarea')) return;
    const type = window.screen.orientation && window.screen.orientation.type;
    const landscape = type ? type.startsWith('landscape') : window.innerWidth > window.innerHeight;
    els.rotateLayer.hidden = !landscape;
  }
  if (window.screen.orientation && window.screen.orientation.addEventListener) {
    window.screen.orientation.addEventListener('change', checkOrientation);
  }
  window.addEventListener('resize', checkOrientation);

  /* ================= Boot ================= */
  els.hudLabel.textContent = CFG.HUD_LABEL || 'VICE CAPSULE';
  renderStars(false);
  renderChips();

  const savedName = store.get(STORE_KEYS.NAME);
  if (savedName) {
    selectedMember = findMember(savedName);
    els.nameInput.value = selectedMember ? selectedMember.name : savedName;
    highlightChips();
  }

  refresh();
  booted = true;
  setScreen(pass ? 'app' : 'gate');
  checkOrientation();
  Stage.init();
})();
