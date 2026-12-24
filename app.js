(() => {
  'use strict';

  const CFG = window.CAPSULE_CONFIG || {};
  const ROSTER = Array.isArray(window.PLATOON_ROSTER) ? window.PLATOON_ROSTER : [];
  const PROMPTS = Array.isArray(window.MESSAGE_PROMPTS) ? window.MESSAGE_PROMPTS : [];
  const PHRASES = Array.isArray(window.LOADING_PHRASES) && window.LOADING_PHRASES.length
    ? window.LOADING_PHRASES : ['נועל בכספת...'];
  const CLOSERS = Array.isArray(window.PASSED_CLOSERS) && window.PASSED_CLOSERS.length
    ? window.PASSED_CLOSERS : ['נתראה בדצמבר 2041.'];

  const STORE_KEYS = {
    PASS: 'vice_capsule_pass_2026',
    NAME: 'vice_capsule_name_2026',
    IDS: 'vice_capsule_ids_2026',
    MUTED: 'vice_capsule_muted_2026',
    INFLIGHT: 'vice_capsule_inflight_2026'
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
    NEED_CONTENT: 'צרף תמונה או סרטון, או כתוב משהו.',
    NEED_PREPARING: 'רגע, מכין את התמונה.',
    DRAFT_FAIL: 'הקובץ לא נשמר בטלפון. רענון עלול לאבד אותו. לחצו שוב כדי לשלוח מהזיכרון.',
    DRAFT_WARN: 'במצב הזה רענון עלול לאבד את הקובץ.',
    REATTACH: 'הקובץ לא נשמר. צרפו אותו שוב, האנשים והמסר נשארו.',
    TOO_MANY: 'אפשר לצרף עד 30 קבצים.',
    TOO_MANY_VIDEOS: 'אפשר לצרף עד 4 סרטונים.',
    BATCH_BIG: 'הקפסולה יכולה לקבל עד 100MB.',
    BATCH_WAIT: 'הכספת עוד לא מוכנה לכמה קבצים. נסו שוב בעוד רגע.',
    SKIPPED: 'חלק מהקבצים לא נוספו.',
    DUP_FILE: 'הקובץ הזה כבר מצורף.',
    DISCARD: 'השליחה לא הסתיימה. להתחיל מחדש? קבצים שכבר נשמרו יישארו בכספת.',
    CAM_DENIED: 'אין גישה למצלמה. אפשר לבחור מהגלריה, או לפתוח ב-Safari או Chrome.',
    CAM_NONE: 'המצלמה לא זמינה כאן. בחרו מהגלריה, או פתחו ב-Safari או Chrome.',
    CAM_RECORD: 'ההקלטה נכשלה. נסו שוב או בחרו סרטון מהגלריה.',
    PARTIAL: 'נשמרו חלק מהקבצים. נסו שוב כדי להשלים.',
    REPLACE_VIDEO: 'אפשר להחליף את הסרטון החמישי רק בתמונה, או לבטל את השליחה.'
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
    nameRow: $('nameRow'),
    nameInput: $('nameInput'),
    nameDropdown: $('nameDropdown'),
    mediaTiles: $('mediaTiles'),
    photoInput: $('photoInput'),
    videoInput: $('videoInput'),
    galleryInput: $('galleryInput'),
    preview: $('preview'),
    previewCount: $('previewCount'),
    mediaStrip: $('mediaStrip'),
    discardBatchBtn: $('discardBatchBtn'),
    undoBar: $('undoBar'),
    undoBtn: $('undoBtn'),
    enlargeLayer: $('enlargeLayer'),
    enlargeClose: $('enlargeClose'),
    enlargeHost: $('enlargeHost'),
    bootCheck: $('bootCheck'),
    diceBtn: $('diceBtn'),
    messageInput: $('messageInput'),
    formMsg: $('formMsg'),
    submitBar: $('submitBar'),
    submitBtn: $('submitBtn'),
    stepper: $('stepper'),
    stepSegs: $('stepSegs'),
    stepCount: $('stepCount'),
    senderLine: $('senderLine'),
    stepLive: $('stepLive'),
    stepReview: $('stepReview'),
    reviewCard: $('reviewCard'),
    stepBack: $('stepBack'),
    stepNext: $('stepNext'),
    stepHint: $('stepHint'),
    inlineNext: Array.from(document.querySelectorAll('.inline-next')),

    loadingScreen: $('loadingScreen'),
    loadingArt: $('loadingArt'),
    gateArt: $('gateArt'),
    gateHeroA: $('gateHeroA'),
    gateHeroB: $('gateHeroB'),
    loadingHeroA: $('loadingHeroA'),
    loadingHeroB: $('loadingHeroB'),
    loadingMark: $('loadingMark'),
    loadingFill: $('loadingFill'),
    loadingPct: $('loadingPct'),
    loadingStatus: $('loadingStatus'),
    loadingTipText: $('loadingTipText'),
    loadingKeep: $('loadingKeep'),

    passedScreen: $('passedScreen'),
    passedHeroBox: $('passedHeroBox'),
    passedHero: $('passedHero'),
    passedStars: $('passedStars'),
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

  /* ================= Art settings + GTA-style crossfade ================= */
  function artConfig(raw, defaults) {
    const out = {};
    Object.keys(defaults).forEach((key) => {
      const [def, lo, hi] = defaults[key];
      if (typeof def === 'boolean') {
        out[key] = raw && typeof raw[key] === 'boolean' ? raw[key] : def;
        return;
      }
      const v = raw && Number(raw[key]);
      out[key] = Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def;
    });
    return out;
  }

  const GATE_ART = artConfig(CFG.GATE_ART, {
    SIZE: [1, 0.3, 3],
    LIFT_PX: [0, -400, 400],
    HEADROOM_PCT: [10, 0, 40],
    PANEL_OVERLAP_PCT: [18, 0, 60],
    MIN_SCALE: [0.6, 0.2, 3],
    MAX_SCALE: [1.05, 0.2, 3],
    FADE_MS: [800, 100, 3000],
    HOLD_MS: [4200, 500, 20000],
    DRIFT_X_PCT: [3, 0, 10],
    DRIFT_Y_PCT: [1.5, 0, 10],
    ZOOM: [0.045, 0, 0.1],
    DRIFT_IN_REDUCED_MOTION: [true]
  });

  const LOADING_ART = artConfig(CFG.LOADING_ART, {
    FADE_MS: [800, 100, 3000],
    HOLD_MS: [4200, 500, 20000],
    DRIFT_X_PCT: [3, 0, 10],
    DRIFT_Y_PCT: [1.5, 0, 10],
    ZOOM: [0.045, 0, 0.1],
    DRIFT_IN_REDUCED_MOTION: [true]
  });

  // Fades are not motion: they run at full length under reduced motion; only the drift can be switched off.
  const artDrifts = (cfg) => !reduceMotion.matches || cfg.DRIFT_IN_REDUCED_MOTION;
  const XFADE_DIP = 0.05;
  const easeInOut = (k) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, k)));

  // Opacity of the outgoing layer while the incoming one (stacked on top) is at easeInOut(k).
  // Where the two overlap, coverage stays at 1 - XFADE_DIP·sin(πk) ≥ 95%, so the frame never empties.
  function fadeOutOf(k) {
    if (k <= 0) return 1;
    if (k >= 1) return 0;
    const rest = 1 - easeInOut(k);
    const v = 1 - (XFADE_DIP * Math.sin(Math.PI * k)) / rest;
    return v < 0 ? 0 : v;
  }

  /* ================= ArtLoop: two <img> crossfading + drifting inside a fixed box (Web Animations) ================= */
  // The drift keyframes run 30% past the planned life, so a late swap (busy main thread) never freezes the art.
  const ART_OVERRUN = 1.3;
  const ART_BASE_SCALE = 1.02;
  const XFADE_STEPS = 20;
  const sampleFade = (fn) => Array.from({ length: XFADE_STEPS + 1 }, (_, i) => ({
    offset: i / XFADE_STEPS,
    opacity: Number(fn(i / XFADE_STEPS).toFixed(4))
  }));
  const ART_IN_FRAMES = sampleFade(easeInOut);
  const ART_OUT_FRAMES = sampleFade(fadeOutOf);

  // Translate and scale both grow linearly from scale ≥ 1 at offset 0, so covering the box at
  // the overrun end (scale ≥ 1 + 2·offset) covers it at every moment in between.
  function artBaseScale(cfg) {
    const reach = Math.max(cfg.DRIFT_X_PCT / 100, cfg.DRIFT_Y_PCT / 100);
    return Math.max(ART_BASE_SCALE, 1 + 2 * reach * ART_OVERRUN - cfg.ZOOM * ART_OVERRUN);
  }

  // opt: { a, b, config, order(current) → members, refill?, waitMs?, onFirst?, instantFirst?, place? }
  // refill: re-shuffle order() whenever the list runs out (and never repeat the art on screen);
  // waitMs: retry while order() is still empty; onFirst: called when the first art starts to fade in;
  // instantFirst() → true at prepare(): the first art appears at full opacity (it starts under an opaque overlay);
  // place(img) → { s, y }: per-art start scale and vertical offset (fraction of the box), raised as
  // needed so the art still covers the box for the whole drift.
  function ArtLoop(opt) {
    const { a, b } = opt;
    const cfg = opt.config;
    // Our own handles: a finished forward-filled animation inside a hidden box can drop out of
    // getAnimations() while its end value still applies, so reset cancels by reference.
    const anims = new WeakMap();
    let token = 0;
    let timer = null;
    let list = [];
    let index = 0;
    let front = null;
    let shown = null;
    let firstPending = false;
    let instant = false;
    let side = Math.random() < 0.5 ? 1 : -1;

    function animate(img, frames, opts) {
      const anim = img.animate(frames, opts);
      const held = anims.get(img) || [];
      held.push(anim);
      anims.set(img, held);
    }

    function reset(img) {
      if (!img) return;
      (anims.get(img) || []).forEach((anim) => anim.cancel());
      anims.delete(img);
      if (typeof img.getAnimations === 'function') img.getAnimations().forEach((anim) => anim.cancel());
      img.style.opacity = '';
      img.style.zIndex = '';
    }

    // The end opacity lives inline and the fade has no fill, so fades never replace each other.
    function fade(img, frames, ms) {
      img.style.opacity = String(frames[frames.length - 1].opacity);
      if (typeof img.animate === 'function') animate(img, frames, { duration: ms, easing: 'linear' });
    }

    // Linear drift from the first frame of the fade-in, starting centred and moving one way.
    const pos = (x, y, s) => `translate3d(${(x * 100).toFixed(3)}%, ${(y * 100).toFixed(3)}%, 0) scale(${s.toFixed(4)})`;

    function drift(img) {
      if (typeof img.animate !== 'function') return;
      const p = opt.place ? opt.place(img) : null;
      if (!artDrifts(cfg)) {
        if (p) animate(img, [{ transform: pos(0, p.y, p.s) }, { transform: pos(0, p.y, p.s) }], { duration: 1, fill: 'forwards' });
        return;
      }
      side = -side;
      const life = cfg.FADE_MS * 2 + cfg.HOLD_MS;
      const dx = cfg.DRIFT_X_PCT / 100;
      const dy = cfg.DRIFT_Y_PCT / 100;
      const grow = cfg.ZOOM * ART_OVERRUN;
      let s0 = artBaseScale(cfg);
      let y0 = 0;
      if (p) {
        y0 = p.y;
        const reach = Math.max(dx * ART_OVERRUN, Math.abs(y0 + dy * ART_OVERRUN));
        s0 = Math.max(p.s, 1 + 2 * Math.abs(y0), 1 + 2 * reach - grow);
      }
      animate(img, [
        { transform: pos(0, y0, s0) },
        { transform: pos(side * dx * ART_OVERRUN, y0 + dy * ART_OVERRUN, s0 + grow) }
      ], { duration: life * ART_OVERRUN, easing: 'linear', fill: 'forwards' });
    }

    async function show(member, tok) {
      const incoming = front === a ? b : a;
      const outgoing = front;
      reset(incoming);
      incoming.src = member.photo;
      try {
        if (typeof incoming.decode === 'function') await incoming.decode();
      } catch {
        return false;
      }
      if (tok !== token) return false;
      const ms = cfg.FADE_MS;
      incoming.style.zIndex = '2';
      drift(incoming);
      if (firstPending && instant) incoming.style.opacity = '1';
      else fade(incoming, ART_IN_FRAMES, ms);
      if (outgoing && outgoing !== incoming) {
        outgoing.style.zIndex = '1';
        fade(outgoing, ART_OUT_FRAMES, ms);
      }
      front = incoming;
      shown = member;
      if (firstPending) {
        firstPending = false;
        if (opt.onFirst) opt.onFirst(member);
      }
      return true;
    }

    function schedule(tok) {
      clearTimeout(timer);
      if (list.length < 2 && !opt.refill) return;
      timer = setTimeout(async () => {
        if (tok !== token) return;
        if (opt.refill && index + 1 >= list.length) {
          list = opt.order(shown);
          index = -1;
        }
        for (let tries = 0; tries < list.length; tries++) {
          index = (index + 1) % list.length;
          if (opt.refill && list[index] === shown) continue;
          const ok = await show(list[index], tok);
          if (tok !== token) return;
          if (ok) break;
        }
        schedule(tok);
      }, cfg.FADE_MS + cfg.HOLD_MS);
    }

    async function run(tok) {
      for (let k = 0; k < list.length; k++) {
        index = k;
        const ok = await show(list[k], tok);
        if (tok !== token) return;
        if (ok) break;
      }
      schedule(tok);
    }

    function stop() {
      token += 1;
      clearTimeout(timer);
      timer = null;
    }

    function clear() {
      front = null;
      shown = null;
      reset(a);
      reset(b);
      a.removeAttribute('src');
      b.removeAttribute('src');
    }

    // New order, both images cleared; returns how many members can be shown.
    function prepare() {
      stop();
      list = opt.order(null);
      index = 0;
      clear();
      firstPending = true;
      instant = !!(opt.instantFirst && opt.instantFirst());
      return list.length;
    }

    function play() {
      const tok = token;
      if (list.length) { run(tok); return; }
      if (!opt.waitMs) return;
      timer = setTimeout(() => {
        if (tok !== token) return;
        prepare();
        play();
      }, opt.waitMs);
    }

    return {
      prepare,
      play,
      stop,
      clear,
      member: () => shown,
      baseScale: () => (artDrifts(cfg) ? artBaseScale(cfg) : 1)
    };
  }

  /* ================= Stage: one rAF loop, transform + opacity only (app backdrop + name-tap solo) ================= */

  const Stage = (() => {
    const FADE = 1200;
    const HOLD = 5000;
    const OVERLAP = 600;
    const LIFE = FADE * 2 + HOLD;
    const PERIOD = LIFE - OVERLAP;
    const STAGE_IN = 380;
    const FORCE_OUT = 320;
    const STAGE_PAN = 0.04;
    const STAGE_ZOOM = 0.03;
    const ambFade = () => GATE_ART.FADE_MS;
    const ambPeriod = () => ambFade() + GATE_ART.HOLD_MS;

    const bgEl = $('sceneBg');
    const actorEls = Array.from(document.querySelectorAll('#stage .actor'));

    const slots = actorEls.map((el) => ({
      el,
      img: el.querySelector('img'),
      active: false,
      start: 0,
      dir: 1,
      member: null,
      mode: 'normal',
      outAt: null,
      outFrom: 1,
      opacity: 0,
      token: 0,
      panPx: 0,
      dropPx: 0,
      zoom: 0,
      fadeMs: 0,
      life: 1,
      replacedAt: null
    }));

    const lane = { slots: [slots[0], slots[1]], next: 0, lastDir: Math.random() < 0.5 ? 1 : -1 };

    const ready = [];
    let deck = [];
    let deckPos = 0;
    let lastShownId = null;
    let play = 0;
    let last = null;
    let raf = 0;
    let running = false;
    let spawnSeq = 0;
    let nextDue = 500;
    let paused = false;
    // Gate on screen: the gate's own ArtLoop draws, Stage spawns nothing and its loop stops once empty.
    let idle = false;
    let inited = false;
    let avoidId = null;
    let arriveCb = null;

    const easeOut = (k) => 1 - Math.pow(1 - k, 3);
    const easeIn = (k) => k * k;
    const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const laneCount = () => 1;
    const anyActive = () => slots.some((s) => s.active);

    function shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function loadMember(m) {
      if (!m || !m.photo) return;
      const im = new Image();
      im.decoding = 'async';
      im.src = m.photo;
      const p = typeof im.decode === 'function'
        ? im.decode()
        : new Promise((res, rej) => { im.onload = res; im.onerror = rej; });
      p.then(() => { if (!ready.includes(m)) ready.push(m); }).catch(() => {});
    }

    function preload() {
      const withPhoto = shuffle(ROSTER.filter((m) => m && m.photo));
      withPhoto.slice(0, 4).forEach(loadMember);
      const rest = withPhoto.slice(4);
      const later = () => rest.forEach(loadMember);
      setTimeout(() => {
        if (typeof requestIdleCallback === 'function') requestIdleCallback(later, { timeout: 2000 });
        else later();
      }, 3000);
    }

    function prime(member) {
      if (!member || !member.photo) return Promise.resolve(false);
      if (ready.includes(member)) return Promise.resolve(true);
      const im = new Image();
      im.decoding = 'async';
      im.src = member.photo;
      const p = typeof im.decode === 'function'
        ? im.decode()
        : new Promise((res, rej) => { im.onload = res; im.onerror = rej; });
      return p.then(() => {
        if (!ready.includes(member)) ready.push(member);
        return true;
      }).catch(() => false);
    }

    function timing(s) {
      if (s.mode === 'stage') return { fin: STAGE_IN, hold: HOLD, fout: FADE };
      return { fin: s.fadeMs, hold: GATE_ART.HOLD_MS, fout: s.fadeMs };
    }

    // Ambient characters hold until the next one arrives and fades out over them.
    function slotFading(s) {
      if (s.outAt != null) return true;
      if (s.mode !== 'stage') return s.replacedAt != null;
      const tm = timing(s);
      return (play - s.start) >= tm.fin + tm.hold;
    }

    function slotHolding(s) {
      return Boolean(s.active && s.member) && !slotFading(s);
    }

    function fadingIds() {
      const ids = [];
      slots.forEach((s) => {
        if (s.active && s.member && slotFading(s)) ids.push(s.member.id);
      });
      return ids;
    }

    function nextMember() {
      if (!ready.length) return null;
      if (ready.length === 1) {
        lastShownId = ready[0].id;
        return ready[0];
      }
      const blocked = fadingIds();
      if (avoidId) blocked.push(avoidId);
      const holding = slots.filter(slotHolding).map((s) => s.member.id);
      for (let tries = 0; tries < ready.length * 2 + 2; tries++) {
        if (deckPos >= deck.length) {
          deck = shuffle(ready);
          deckPos = 0;
          if (deck.length > 1 && deck[0].id === lastShownId) deck.push(deck.shift());
        }
        const m = deck[deckPos++];
        if (!blocked.includes(m.id) && !holding.includes(m.id)) {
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

    function spawn(member, mode) {
      const slot = lane.slots[lane.next];
      lane.next ^= 1;
      const token = ++spawnSeq;
      slot.token = token;
      lane.lastDir = -lane.lastDir;
      const dir = lane.lastDir;

      slot.img.src = member.photo;
      const go = () => {
        if (slot.token !== token) return;
        const stage = (mode || 'normal') === 'stage';
        slot.member = member;
        slot.dir = dir;
        slot.mode = mode || 'normal';
        slot.start = play;
        slot.outAt = null;
        slot.replacedAt = null;
        slot.fadeMs = ambFade();
        const tm = timing(slot);
        slot.life = tm.fin + tm.hold + tm.fout;
        slot.panPx = (stage ? STAGE_PAN : GATE_ART.DRIFT_X_PCT / 100) * slot.img.offsetWidth;
        slot.dropPx = stage ? 0 : (GATE_ART.DRIFT_Y_PCT / 100) * slot.el.offsetHeight;
        slot.zoom = stage ? STAGE_ZOOM : GATE_ART.ZOOM;
        if (stage) {
          slots.forEach((s) => { s.el.style.zIndex = ''; });
        } else {
          slots.forEach((s) => {
            if (s === slot) return;
            s.el.style.zIndex = '1';
            if (s.active && s.mode !== 'stage' && s.outAt == null && s.replacedAt == null) s.replacedAt = play;
          });
          slot.el.style.zIndex = '2';
          nextDue = play + ambPeriod();
        }
        slot.active = true;
        if (!stage && arriveCb) {
          const cb = arriveCb;
          arriveCb = null;
          cb();
        }
      };
      const p = typeof slot.img.decode === 'function' ? slot.img.decode() : Promise.resolve();
      p.then(go, () => {});
    }

    function updateSlot(s) {
      if (!s.active) return;
      const t = play - s.start;
      const stage = s.mode === 'stage';
      const tm = timing(s);
      const life = s.life;
      let op;
      if (stage) {
        if (t >= life) { hideSlot(s); return; }
        op = clamp01(t / 180);
        const tout = t - tm.fin - tm.hold;
        if (tout > 0) op = 1 - easeIn(clamp01(tout / tm.fout));
      } else {
        op = easeInOut(t / tm.fin);
        if (s.replacedAt != null) {
          const k = (play - s.replacedAt) / s.fadeMs;
          if (k >= 1) { hideSlot(s); return; }
          op = Math.min(op, fadeOutOf(k));
        }
      }
      const ein = easeOut(clamp01(t / tm.fin));
      if (s.outAt != null) {
        const k = clamp01((play - s.outAt) / FORCE_OUT);
        op = Math.min(op, s.outFrom * (1 - k));
        if (k >= 1) { hideSlot(s); return; }
      }

      let x = 0;
      let dy = 0;
      let z = 1;
      if (stage ? !reduceMotion.matches : artDrifts(GATE_ART)) {
        const k = t / life;
        x = s.dir * s.panPx * (k - 0.5);
        dy = s.dropPx * (k - 0.5);
        z = 1 + s.zoom * k;
        if (stage) z += 0.14 * (1 - ein);
      }
      s.opacity = op;
      s.el.style.opacity = op.toFixed(3);
      s.el.style.transform = `translate3d(${x.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${z.toFixed(4)})`;
    }

    function frame(ts) {
      raf = 0;
      if (!running) return;
      if (last == null) last = ts;
      const dt = Math.min(64, ts - last);
      last = ts;
      play += dt;

      if (!bgEl.hidden) {
        if (!reduceMotion.matches) {
          const s = 1 + 0.04 * (1 - Math.cos((play / 40000) * Math.PI));
          bgEl.style.transform = `scale(${s.toFixed(4)})`;
        } else {
          bgEl.style.transform = 'none';
        }
      }

      if (!paused && !idle && play >= nextDue) {
        const m = nextMember();
        if (m) {
          avoidId = null;
          spawn(m, 'normal');
          nextDue = play + ambPeriod();
        } else {
          nextDue = play + 500;
        }
      }
      for (let i = 0; i < slots.length; i++) updateSlot(slots[i]);

      if ((paused || idle) && !anyActive()) {
        stop();
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || !inited) return;
      if ((paused || idle) && !anyActive()) return;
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
      const a = lane.slots[lane.next];
      const b = lane.slots[lane.next ^ 1];
      if (a.active && !b.active) lane.next ^= 1;
      lastShownId = member.id;
      spawn(member, 'stage');
      nextDue = play + PERIOD;
    }

    function pause(on) {
      if (on) {
        paused = true;
        slots.forEach((s) => {
          if (s.active && s.outAt == null) {
            s.outAt = play;
            s.outFrom = s.opacity;
          }
        });
        if (!document.hidden) start();
      } else {
        paused = false;
        nextDue = play + 300;
        if (!document.hidden) start();
      }
    }

    function randomReady() {
      if (!ready.length) return null;
      return ready[Math.floor(Math.random() * ready.length)];
    }

    // Gate shown: no new characters; whatever is on screen stays until clear().
    function hold() {
      idle = true;
      arriveCb = null;
      avoidId = null;
    }

    // Fade out what is on screen (ambient: the crossfade out-curve against the gate's fade-in; solo: FORCE_OUT).
    function clear() {
      slots.forEach((s) => {
        if (!s.active) return;
        if (s.mode === 'stage') {
          if (s.outAt == null) { s.outAt = play; s.outFrom = s.opacity; }
        } else if (s.replacedAt == null) {
          s.replacedAt = play;
        }
      });
      if (!document.hidden) start();
    }

    // Back to the app backdrop: the first character arrives on the next frame; onArrive fires as it starts to fade in.
    function wake(opts) {
      const o = opts || {};
      if (!idle) return;
      idle = false;
      avoidId = o.avoid || null;
      arriveCb = o.onArrive || null;
      nextDue = play;
      if (!document.hidden) start();
    }

    function init() {
      inited = true;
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
      prime,
      pause,
      hold,
      clear,
      wake,
      randomReady,
      readyList: () => ready.slice(),
      isReady: (m) => Boolean(m && ready.includes(m))
    };
  })();

  /* ================= State ================= */
  let pass = store.get(STORE_KEYS.PASS) || '';
  let selectedMembers = [];
  let mediaList = []; // { id, file, kind, type, name, url, origSize, lastModified, status }
  let mediaSeq = 0;
  let localSeq = 0;
  let batchReady = false;
  let batchFrozen = false;
  let savedParts = [];
  let partCountSent = 0;
  let bootHold = true;
  let replaceIndex = -1;
  let undoStash = null;
  let undoTimer = null;
  let uploadId = null;
  let sending = false;
  let sendToken = 0;
  let lastAttempt = null;
  let prevDone = { who: false, media: false, say: false };
  let booted = false;

  const STEPS = ['who', 'media', 'say', 'review'];
  const STEP_TITLES = {
    who: 'מי אתה?',
    media: 'תמונה או סרטון',
    say: 'מסר לעתיד',
    review: 'בדיקה אחרונה'
  };
  let step = 'who';
  let navLock = false;
  let returnTo = null;
  let sendAnyway = false;
  let pendingResume = null;
  let recovering = false;
  let needsRecover = false;
  let holdRecover = false;
  let holdLeft = false;
  let autoResumeBlock = '';
  let resumeTip = false;
  let fileTip = '';
  let livePost = null;
  let heldUploadId = null;
  let heldPayloadSig = '';
  let draftTimer = 0;
  let encodedBody = null;
  let pendingFinish = null;
  let preparing = false;
  let hintActive = false;
  let hintBarT = 0;
  let hintInlineT = 0;
  let navKey = '';

  const currentName = () => (selectedMembers[0] ? selectedMembers[0].name : els.nameInput.value.trim());
  const sortedIds = () => (selectedMembers[0] ? [selectedMembers[0].id] : []);
  const customName = () => (selectedMembers.length ? '' : els.nameInput.value.trim());
  const whoContinue = () => step === 'who' && !selectedMembers.length && Boolean(customName());

  function keepOneRoster(ids) {
    if (!Array.isArray(ids)) return [];
    for (let i = 0; i < ids.length; i++) {
      const member = ROSTER.find((m) => m.id === ids[i]);
      if (member) return [member];
    }
    return [];
  }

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

  const Draft = {
    ok: false,
    db: null,
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise((resolve, reject) => {
        if (!window.indexedDB) { reject(new Error('no idb')); return; }
        const req = indexedDB.open('vice_capsule_draft_2026', 2);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('draft')) db.createObjectStore('draft');
        };
        req.onsuccess = () => { this.db = req.result; resolve(this.db); };
        req.onerror = () => reject(req.error || new Error('idb'));
      });
    },
    tx(mode, fn) {
      return this.open().then((db) => new Promise((resolve, reject) => {
        const tx = db.transaction('draft', mode);
        const store = tx.objectStore('draft');
        const req = fn(store);
        tx.oncomplete = () => resolve(req && req.result);
        tx.onerror = () => reject(tx.error || new Error('idb'));
        tx.onabort = () => reject(tx.error || new Error('idb'));
      }));
    },
    async probe() {
      try {
        await this.tx('readwrite', (s) => s.put({ probe: 1 }, 'probe'));
        await this.tx('readwrite', (s) => s.delete('probe'));
        this.ok = true;
      } catch {
        this.ok = false;
      }
      return this.ok;
    },
    load() {
      if (!this.ok) return Promise.resolve(null);
      return this.tx('readonly', (s) => s.get('current')).then((draft) => migrateDraft(draft)).catch(() => null);
    },
    async save(patch) {
      if (!this.ok) throw new Error('idb');
      const prev = (await this.load()) || {};
      const next = Object.assign({}, prev, patch, { at: Date.now() });
      await this.tx('readwrite', (s) => s.put(next, 'current'));
      return next;
    },
    clear() {
      if (!this.ok) return Promise.resolve();
      return this.tx('readwrite', (s) => s.delete('current')).catch(() => {});
    }
  };

  function migrateDraft(draft) {
    if (!draft) return draft;
    if (Array.isArray(draft.items)) return draft;
    if (draft.blob) {
      draft.items = [{
        name: (draft.meta && draft.meta.name) || 'media',
        type: (draft.meta && draft.meta.type) || draft.blob.type,
        kind: (draft.meta && draft.meta.kind) || (String(draft.blob.type || '').startsWith('video/') ? 'video' : 'image'),
        size: (draft.meta && draft.meta.size) || draft.blob.size,
        blob: draft.blob
      }];
    } else {
      draft.items = [];
    }
    return draft;
  }

  function hasMedia() { return mediaList.length > 0; }
  function firstMedia() { return mediaList[0] || null; }
  function videoCount() { return mediaList.filter((m) => m.kind === 'video').length; }
  function batchBytes() { return mediaList.reduce((n, m) => n + ((m.file && m.file.size) || 0), 0); }
  function newLocalId() { localSeq += 1; return 'loc' + Date.now() + '-' + localSeq; }
  function payloadLocked() { return batchFrozen || savedParts.length > 0; }
  function maxFiles() { return CFG.MAX_FILES || 30; }
  function maxVideos() { return CFG.MAX_VIDEOS || 4; }
  function maxBatchBytes() { return CFG.MAX_BATCH_BYTES || (100 * 1024 * 1024); }

  function draftParts() {
    return (messageTextSafe() ? 'n' : '') + (hasMedia() ? 'm' : '');
  }
  function messageTextSafe() {
    try { return els.messageInput.value.trim(); } catch { return ''; }
  }

  function inflightId() {
    return store.get(STORE_KEYS.INFLIGHT) || '';
  }

  function sendActive() {
    return Boolean(sending || recovering || needsRecover || inflightId());
  }

  function payloadSig() {
    return JSON.stringify({
      ids: sortedIds(),
      custom: customName(),
      message: messageTextSafe(),
      files: mediaList.map((m) => [m.name, m.file ? m.file.size : m.origSize, m.lastModified || 0, m.kind])
    });
  }

  function draftRecord(extra) {
    const ids = sortedIds();
    const active = sendActive();
    return Object.assign({
      memberIds: ids,
      customName: ids.length ? '' : customName(),
      message: messageTextSafe(),
      items: mediaList.map((m) => ({
        id: m.id,
        name: m.name,
        type: m.type,
        kind: m.kind,
        size: m.file ? m.file.size : m.origSize,
        blob: m.file || null,
        lastModified: m.lastModified || 0
      })),
      uploadId: uploadId || (active ? inflightId() : null),
      inFlight: active,
      parts: draftParts(),
      partIndex: 0,
      partCount: mediaList.length,
      savedParts: savedParts.slice()
    }, extra || {});
  }

  function queueDraft() {
    if (!Draft.ok || sending) return;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => { draftTimer = 0; flushDraft(); }, 400);
  }

  function flushDraft(extra) {
    if (!Draft.ok) return Promise.resolve();
    clearTimeout(draftTimer);
    draftTimer = 0;
    return Draft.save(draftRecord(extra)).catch(() => {});
  }

  function persistPeople() {
    if (selectedMembers.length) store.set(STORE_KEYS.IDS, JSON.stringify(sortedIds()));
    else if (customName()) store.set(STORE_KEYS.IDS, JSON.stringify({ custom: customName() }));
    else store.del(STORE_KEYS.IDS);
    store.del(STORE_KEYS.NAME);
  }

  function payloadChanged() {
    if (sending || payloadLocked()) return;
    if (inflightId() && uploadId) {
      flushDraft({ inFlight: true, uploadId: uploadId });
      return;
    }
    uploadId = null;
    sendAnyway = false;
    flushDraft({ uploadId: null, inFlight: false, savedParts: [] });
  }

  function persistLeave() {
    persistPeople();
    if (sendActive() && (uploadId || inflightId())) {
      flushDraft({ inFlight: true, uploadId: uploadId || inflightId() });
      return;
    }
    flushDraft();
  }

  /* ================= HUD: decorative stars ================= */
  function paintHudStars() {
    if (!els.wantedStars) return;
    els.wantedStars.textContent = '';
    for (let i = 0; i < 5; i++) {
      els.wantedStars.appendChild(svgIcon('i-star', 'on'));
    }
  }

  /* ================= Screens ================= */
  function setScreen(name) {
    const app = name === 'app';
    const fromApp = !app && els.body.classList.contains('screen-app');
    els.body.classList.toggle('screen-gate', !app);
    els.body.classList.toggle('screen-app', app);
    els.gateScreen.hidden = app;
    els.appScreen.hidden = !app;
    els.submitBar.hidden = !app;
    if (!app) {
      els.gateBtnLabel.textContent = 'פתח את הכספת';
      if (fromApp) restartAnim(els.gateScreen, 'is-fading-in');
    } else {
      armGuard();
      renderNav({ force: true });
    }
    fitStage();
    if (app) stopGateArt(); else startGateArt();
    if (app) requestAnimationFrame(() => rememberPanelTop());
  }

  const ART_HAIR = 0.071;
  const ART_SHOULDER = 0.65;
  const ART_BUST = 0.78;
  const FRAME_ROOM = GATE_ART.HEADROOM_PCT / 100;
  const FRAME_SHOWN = 1 - GATE_ART.PANEL_OVERLAP_PCT / 100;
  // If the rule needs more than MAX_SCALE: allow 2% more headroom, then 3% less panel overlap.
  const FRAME_TRIES = [
    [FRAME_ROOM, FRAME_SHOWN],
    [FRAME_ROOM + 0.02, FRAME_SHOWN],
    [FRAME_ROOM + 0.02, FRAME_SHOWN + 0.03]
  ];
  /* ---- Gate art: its own ArtLoop while the gate is shown; Stage owns the app backdrop ---- */
  function gateOrder(current) {
    const order = shuffleMembers(Stage.readyList().filter((m) => m && m.photo));
    if (current && order.length > 1 && order[0] === current) order.push(order.shift());
    return order;
  }

  // The canvas scan below is a synchronous full-size decode that lands on the swap and holds every fade,
  // so roster `hair` values skip it; the scan only runs for a photo without one.
  const hairMarks = {};
  ROSTER.forEach((m) => {
    if (m && m.photo && Number.isFinite(m.hair)) hairMarks[m.photo] = m.hair / 100;
  });
  function hairFor(img) {
    if (!img || !img.getAttribute('src')) return ART_HAIR;
    const key = img.getAttribute('src');
    if (hairMarks[key] != null) return hairMarks[key];
    if (!img.complete || !img.naturalWidth) return ART_HAIR;
    try {
      const c = document.createElement('canvas');
      c.width = 75;
      c.height = 100;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, 75, 100);
      const px = ctx.getImageData(0, 0, 75, 100).data;
      let hair = 7;
      hairSearch: for (let y = 0; y < 100; y++) {
        for (let x = 0; x < 75; x++) {
          if (px[(y * 75 + x) * 4 + 3] > 24) { hair = y; break hairSearch; }
        }
      }
      hairMarks[key] = hair / 100;
      return hairMarks[key];
    } catch {
      return ART_HAIR;
    }
  }

  // The box is framed for ART_HAIR; each image starts at its own frame (its measured hair line) inside it.
  function placeGateArt(img) {
    const g = stageGeo;
    const base = frameFor(ART_HAIR);
    const own = frameFor(hairFor(img));
    if (!base || !own) return null;
    const baseH = base.s * g.H;
    const ownH = own.s * g.H;
    const boxH = baseH / gateArt.baseScale();
    return { s: ownH / boxH, y: ((own.y - ownH / 2) - (base.y - baseH / 2)) / boxH };
  }

  const HANDOFF_WAIT_MS = 1500;
  let gateLive = false;
  let gateBoxAnim = null;
  let gateHandoffT = 0;

  const gateArt = ArtLoop({
    a: els.gateHeroA,
    b: els.gateHeroB,
    config: GATE_ART,
    order: gateOrder,
    refill: true,
    waitMs: 300,
    place: placeGateArt,
    instantFirst: () => document.body.classList.contains('has-overlay'),
    onFirst: () => {
      clearTimeout(gateHandoffT);
      Stage.clear();
    }
  });

  // Gate shown: Stage stops spawning and fades its characters out against the gate's first fade-in.
  function startGateArt() {
    if (gateLive || !els.gateArt) return;
    gateLive = true;
    clearTimeout(gateHandoffT);
    if (gateBoxAnim) { gateBoxAnim.cancel(); gateBoxAnim = null; }
    els.gateArt.style.opacity = '';
    gateArt.stop();
    gateArt.clear();
    els.gateArt.hidden = false;
    Stage.hold();
    gateHandoffT = setTimeout(() => Stage.clear(), HANDOFF_WAIT_MS);
    gateArt.prepare();
    gateArt.play();
  }

  // App shown: no new gate characters; Stage's first backdrop character fades in and the gate box fades
  // out over it with the same crossfade curves, then the gate images are cancelled and cleared.
  function stopGateArt() {
    clearTimeout(gateHandoffT);
    if (!gateLive) { Stage.wake(); return; }
    gateLive = false;
    gateArt.stop();
    const box = els.gateArt;
    const onScreen = gateArt.member();
    let fading = false;
    const finish = () => {
      if (gateLive) return;
      gateBoxAnim = null;
      gateArt.clear();
      box.hidden = true;
      box.style.opacity = '';
    };
    const fadeOut = () => {
      if (fading || gateLive) return;
      fading = true;
      clearTimeout(gateHandoffT);
      if (!onScreen || typeof box.animate !== 'function') { finish(); return; }
      box.style.opacity = '0';
      gateBoxAnim = box.animate(ART_OUT_FRAMES, { duration: GATE_ART.FADE_MS, easing: 'linear' });
      gateBoxAnim.onfinish = finish;
    };
    gateHandoffT = setTimeout(fadeOut, HANDOFF_WAIT_MS);
    Stage.wake({ avoid: onScreen && onScreen.id, onArrive: fadeOut });
  }

  let stageGeo = null;

  // Art is composed alike: hair at ~0.07, chin at or above 0.60, shoulders by 0.65, upper chest at 0.78.
  // Returns the art's offset/scale about the bottom centre of a 70svh-tall reference (H), or null off the gate.
  function frameFor(hair) {
    const g = stageGeo;
    if (!g || !g.gate) return null;
    const H = g.H;
    const yFor = (top, s) => top - g.vh + s * (1 - hair) * H;
    let s = 0;
    let top = 0;
    let mode = 'centre';
    for (const [room, cover] of FRAME_TRIES) {
      const hairTarget = g.freeTop + room * g.freeH;
      const fit = (g.gateTop - hairTarget) / (cover * (ART_BUST - hair) * H);
      if (fit <= GATE_ART.MAX_SCALE) {
        s = Math.max(GATE_ART.MIN_SCALE, fit);
        top = hairTarget;
        mode = 'rule';
        break;
      }
    }
    if (mode === 'centre') {
      const block = (ART_SHOULDER - hair) * H;
      s = Math.max(GATE_ART.MIN_SCALE, Math.min(GATE_ART.MAX_SCALE, (g.freeH * 0.9) / block));
      top = g.freeTop + (g.freeH - block * s) / 2;
    }
    s *= GATE_ART.SIZE;
    const y = yFor(top, s) - GATE_ART.LIFT_PX;
    return { y, s, mode };
  }

  // The gate art box (750×1000 local, transform-only): the frame above, shrunk about its centre by the
  // cover scale, so the art drawn at that scale lands exactly on the frame. Side + bottom fades live on
  // the box and never move; the bottom fade ends at the panel top. Re-fit only from fitStage.
  const GATE_BOX_W = 750;
  const GATE_BOX_H = 1000;
  const GATE_GLIDE_MS = 600;
  function fitGateArt(glide) {
    const box = els.gateArt;
    const g = stageGeo;
    const f = frameFor(ART_HAIR);
    if (!box || !f) return;
    const artH = f.s * g.H;
    const k = artH / GATE_BOX_H / gateArt.baseScale();
    const tx = (g.vw - GATE_BOX_W * k) / 2;
    const ty = g.vh + f.y - artH / 2 - (GATE_BOX_H * k) / 2;
    const fade = Math.max(40, (ty + GATE_BOX_H * k - g.gateTop) / k);
    box.style.transition = glide ? `transform ${GATE_GLIDE_MS}ms var(--ease-out)` : 'none';
    box.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${k.toFixed(5)})`;
    box.style.setProperty('--fade-px', `${fade.toFixed(1)}px`);
    box.dataset.frame = f.mode;
  }

  function fitShell() {
    if (!els.body.classList.contains('screen-app')) return;
    const shell = document.querySelector('.shell');
    const hud = document.querySelector('.hud');
    const bar = els.submitBar;
    if (!shell || !hud) return;
    if (els.body.classList.contains('is-typing')) return;
    const hudBottom = hud.getBoundingClientRect().bottom;
    shell.style.paddingTop = `${Math.ceil(hudBottom + 8)}px`;
    const barOn = bar && !bar.hidden && getComputedStyle(bar).display !== 'none' && bar.getBoundingClientRect().height > 0;
    if (barOn) {
      const barTop = bar.getBoundingClientRect().top;
      shell.style.paddingBottom = `${Math.ceil(window.innerHeight - barTop + 8)}px`;
    } else {
      shell.style.paddingBottom = 'calc(16px + var(--safe-bottom))';
    }
    fitCards();
  }

  // Step 1 fits between the bars: if the panel is taller than the room left, the name cards shrink
  // (84px → floor 64px; avatar 52 → 40px, name 13 → 12px via --card-k). Runs on resize and step change only.
  const CARD_MAX = 84;
  const CARD_MIN = 64;
  function fitCards() {
    const chips = els.rosterChips;
    if (!chips || !chips.classList.contains('is-cards') || !els.objWho || els.objWho.hidden) return;
    if (step !== 'who' || els.appScreen.hidden || els.body.classList.contains('is-typing')) return;
    chips.style.removeProperty('--card-h');
    chips.style.removeProperty('--card-k');
    const shell = document.querySelector('.shell');
    const cs = getComputedStyle(shell);
    const room = window.innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const stepsEl = els.objWho.parentElement;
    const need = els.appScreen.getBoundingClientRect().height - stepsEl.getBoundingClientRect().height + els.objWho.offsetHeight;
    const cols = getComputedStyle(chips).gridTemplateColumns.split(' ').length || 1;
    const rows = Math.ceil(chips.children.length / cols);
    const over = need - room;
    if (over <= 0 || !rows) return;
    const h = Math.max(CARD_MIN, Math.floor(CARD_MAX - over / rows));
    chips.style.setProperty('--card-h', `${h}px`);
    chips.style.setProperty('--card-k', ((h - CARD_MIN) / (CARD_MAX - CARD_MIN)).toFixed(3));
  }

  function fitStage() {
    fitShell();
    const hud = document.querySelector('.hud');
    const hudBottom = hud ? hud.getBoundingClientRect().bottom : 0;
    const vh = window.innerHeight;
    const actor = document.querySelector('#stage .actor');
    const H = actor ? actor.offsetHeight : vh * 0.7;
    const gate = els.body.classList.contains('screen-gate') && els.gateScreen && !els.gateScreen.hidden;
    const gateTop = gate ? els.gateScreen.getBoundingClientRect().top : vh;
    const vw = els.gateArt && els.gateArt.parentElement ? els.gateArt.parentElement.clientWidth : window.innerWidth;
    const was = stageGeo;
    stageGeo = { gate, vw, vh, H, freeTop: hudBottom, gateTop, freeH: Math.max(10, gateTop - hudBottom) };
    const same = was && was.gate === gate && was.vw === vw && was.vh === vh && was.H === H &&
      Math.abs(was.gateTop - gateTop) < 0.5 && Math.abs(was.freeTop - hudBottom) < 0.5;
    if (same || !gate) return;
    // Glide only when the gate panel changes height under a character already on screen.
    const glide = Boolean(was && was.gate) && els.body.classList.contains('stage-anim') && !reduceMotion.matches &&
      Boolean(gateArt.member());
    fitGateArt(glide);
  }
  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', () => { stageGeo = null; fitStage(); });
  }

  let panelTop = null;
  let flipBusy = false;
  let flipQueued = false;

  function rememberPanelTop() {
    if (!els.appScreen || els.appScreen.hidden) { panelTop = null; return; }
    panelTop = els.appScreen.getBoundingClientRect().top;
  }

  function flipPanel() {
    if (!els.appScreen || els.appScreen.hidden) { panelTop = null; return; }
    const top = els.appScreen.getBoundingClientRect().top;
    if (panelTop == null) { panelTop = top; return; }
    const dy = panelTop - top;
    panelTop = top;
    if (Math.abs(dy) < 1.5) return;
    if (reduceMotion.matches || els.body.classList.contains('is-typing') || navLock || flipBusy) {
      if (navLock) flipQueued = true;
      return;
    }
    flipBusy = true;
    const panel = els.appScreen;
    panel.style.transition = 'none';
    panel.style.transform = `translateY(${dy}px)`;
    requestAnimationFrame(() => {
      panel.style.transition = 'transform var(--dur-state) var(--ease-out)';
      panel.style.transform = 'none';
      const done = () => {
        panel.style.transition = '';
        panel.style.transform = '';
        flipBusy = false;
        rememberPanelTop();
      };
      panel.addEventListener('transitionend', done, { once: true });
      setTimeout(done, 320);
    });
  }

  function watchLayout() {
    if (typeof ResizeObserver === 'function') {
      const gateObs = new ResizeObserver(() => fitStage());
      gateObs.observe(els.gateScreen);
      const panelObs = new ResizeObserver(() => {
        if (navLock) { flipQueued = true; return; }
        flipPanel();
        fitStage();
      });
      panelObs.observe(els.appScreen);
    }
    const onView = () => fitStage();
    window.addEventListener('resize', onView);
    window.addEventListener('orientationchange', onView);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitStage());
    fitStage();
  }

  function enterApp(animated) {
    const after = () => {
      if (pass && (pendingResume || inflightId() || needsRecover)) {
        pendingResume = null;
        recoverSend('verify');
      }
    };
    if (!animated || reduceMotion.matches) {
      setScreen('app');
      after();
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
      after();
    };
    els.gateScreen.classList.add('slide-out');
    els.gateScreen.addEventListener('animationend', finish, { once: true });
    setTimeout(finish, 450);
  }
  els.appScreen.addEventListener('animationend', (e) => {
    if (e.target === els.appScreen) els.appScreen.classList.remove('slide-in');
  });
  els.gateScreen.addEventListener('animationend', (e) => {
    if (e.target === els.gateScreen) els.gateScreen.classList.remove('is-fading-in');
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
      res = await fetchJson(apiUrl({ action: 'verify', code: code.toUpperCase() }), GET_OPTS, CFG.VERIFY_TIMEOUT_MS || 12000);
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
      if (autoResumeBlock === 'BAD_PASS') autoResumeBlock = '';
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
  const NAME_PH = {
    cards: 'חיפוש או שם אחר…',
    search: 'חיפוש שם...',
    custom: 'כתוב את השם שלך'
  };
  const cardsLayout = () => ROSTER.length > 8;

  function resetNamePlaceholder() {
    els.nameInput.placeholder = cardsLayout() ? NAME_PH.cards : NAME_PH.search;
  }

  function syncNameRow() {
    if (!els.nameRow) return;
    if (cardsLayout()) {
      els.nameRow.hidden = false;
      return;
    }
    const custom = Boolean(currentName() && !selectedMembers.length);
    const typingCustom = els.nameInput.placeholder === NAME_PH.custom;
    els.nameRow.hidden = !(custom || typingCustom);
  }

  const FACE_DEFAULT = { x: 50, y: 42, zoom: 1 };
  // A square crop in a square box has no object-position slack, so the face point is moved with translate.
  function frameFace(img, face) {
    const num = (v, def, lo, hi) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def);
    const f = face || {};
    const x = num(f.x, FACE_DEFAULT.x, 0, 100);
    const y = num(f.y, FACE_DEFAULT.y, 0, 100);
    const zoom = num(f.zoom, FACE_DEFAULT.zoom, 1, 2);
    const plain = x === FACE_DEFAULT.x && y === FACE_DEFAULT.y && zoom === 1;
    img.style.objectPosition = plain ? '' : `${x}% ${y}%`;
    img.style.transformOrigin = plain ? '' : `${x}% ${y}%`;
    img.style.transform = plain ? '' : `translate(${FACE_DEFAULT.x - x}%, ${FACE_DEFAULT.y - y}%) scale(${zoom})`;
  }

  function buildAvatar(member) {
    const wrap = document.createElement('span');
    wrap.className = 'chip-avatar';
    const img = document.createElement('img');
    img.alt = '';
    img.decoding = 'async';
    img.loading = 'lazy';
    img.width = 192;
    img.height = 192;
    img.src = (member && member.avatar) || CFG.SILHOUETTE || '';
    if (member && member.avatar) frameFace(img, member.face);
    img.addEventListener('error', () => {
      if (CFG.SILHOUETTE && !img.src.endsWith(CFG.SILHOUETTE)) {
        frameFace(img, null);
        img.src = CFG.SILHOUETTE;
      }
    }, { once: true });
    wrap.appendChild(img);
    return wrap;
  }

  function renderChips() {
    const cards = cardsLayout();
    els.rosterChips.textContent = '';
    els.rosterChips.classList.toggle('is-cards', cards);
    if (els.objWho) els.objWho.classList.toggle('is-cards', cards);
    ROSTER.forEach((member) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.dataset.id = member.id;
      btn.setAttribute('aria-pressed', 'false');
      btn.appendChild(buildAvatar(member));
      const nm = document.createElement('span');
      nm.className = 'chip-name';
      nm.textContent = member.name;
      btn.appendChild(nm);
      const check = document.createElement('span');
      check.className = 'chip-check';
      check.setAttribute('aria-hidden', 'true');
      check.appendChild(svgIcon('i-check'));
      btn.appendChild(check);
      btn.addEventListener('click', () => pickMember(member, true));
      els.rosterChips.appendChild(btn);
    });

    if (!cards) {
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
        selectedMembers = [];
        els.nameInput.value = '';
        els.nameInput.placeholder = NAME_PH.custom;
        persistPeople();
        highlightChips();
        syncNameRow();
        onNameChanged();
        try { els.nameInput.focus(); } catch {}
      });
      els.rosterChips.appendChild(other);
    }
    resetNamePlaceholder();
    syncNameRow();
  }

  function highlightChips() {
    els.rosterChips.querySelectorAll('.chip[data-id]').forEach((c) => {
      const on = selectedMembers.some((m) => m.id === c.dataset.id);
      c.classList.toggle('is-selected', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function onNameChanged() {
    payloadChanged();
    persistPeople();
    refresh();
  }

  function pickMember(member, withFx) {
    if (sending || !member) return false;
    if (payloadLocked()) { hint(MSG.DISCARD); return false; }
    const same = Boolean(selectedMembers[0] && selectedMembers[0].id === member.id);
    selectedMembers = [member];
    els.nameInput.value = '';
    resetNamePlaceholder();
    els.nameDropdown.hidden = true;
    highlightChips();
    if (same) {
      persistPeople();
      refresh();
    } else {
      onNameChanged();
    }
    syncNameRow();
    if (withFx) {
      feedback('select');
      Stage.prime(member).then((ok) => {
        if (ok && selectedMembers[0] && selectedMembers[0].id === member.id) Stage.takeStage(member);
      });
    }
    if (step === 'who' && !sending && !navLock) onNext();
    return true;
  }

  function renderDropdown(query) {
    const q = (query || '').trim().toLowerCase();
    els.nameDropdown.textContent = '';
    if (!q) { els.nameDropdown.hidden = true; return; }
    const matches = ROSTER.filter((m) =>
      (m.name || '').toLowerCase().includes(q) ||
      (Array.isArray(m.aliases) && m.aliases.some((a) => String(a).toLowerCase().includes(q)))
    );
    if (!matches.length) {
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
        pickMember(m, true);
        try { els.nameInput.blur(); } catch {}
      });
      els.nameDropdown.appendChild(item);
    });
    els.nameDropdown.hidden = false;
  }

  els.nameInput.addEventListener('input', () => {
    const v = els.nameInput.value;
    const exact = findMember(v);
    if (exact && v.trim()) {
      pickMember(exact, true);
      renderDropdown(els.nameInput.value);
      return;
    }
    if (selectedMembers.length) selectedMembers = [];
    highlightChips();
    renderDropdown(v);
    syncNameRow();
    onNameChanged();
  });
  els.nameInput.addEventListener('blur', () => {
    setTimeout(() => { els.nameDropdown.hidden = true; }, 160);
    persistPeople();
    flushDraft();
  });
  els.nameInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    try { els.nameInput.blur(); } catch {}
    onNext();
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

  function normalizeType(type) {
    let t = String(type || '').toLowerCase().trim().split(';')[0].trim();
    return TYPE_ALIASES[t] || t;
  }

  function extFor(type, kind) {
    if (type === 'image/jpeg') return 'jpg';
    if (type === 'video/mp4') return 'mp4';
    if (type === 'video/webm') return 'webm';
    if (type === 'video/quicktime') return 'mov';
    const hit = Object.keys(EXT_MIME).find((k) => EXT_MIME[k] === type);
    return hit || (kind === 'video' ? 'mp4' : 'jpg');
  }

  function withRealName(file, type, kind) {
    const ext = extFor(type, kind);
    const stem = String(file.name || (kind === 'video' ? 'video' : 'photo')).replace(/\.[^.]*$/, '') || (kind === 'video' ? 'video' : 'photo');
    if (file.type === type && String(file.name || '').toLowerCase().endsWith('.' + ext)) return file;
    return new File([file], stem + '.' + ext, { type: type, lastModified: file.lastModified || Date.now() });
  }

  function detectType(file) {
    let type = normalizeType(file.type);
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

  function fmtDur(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '';
    const s = Math.round(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function mediaLabel(m, duration) {
    const size = document.createElement('span');
    size.dir = 'ltr';
    size.textContent = fmtMB(m.file.size);
    const line = document.createElement('span');
    if (m.kind === 'video' && duration) {
      const d = document.createElement('span');
      d.dir = 'ltr';
      d.textContent = fmtDur(duration);
      line.appendChild(d);
      line.appendChild(document.createTextNode(' · '));
    }
    line.appendChild(size);
    return line;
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

  function syncMediaChrome() {
    els.mediaTiles.classList.toggle('is-compact', hasMedia());
    if (els.discardBatchBtn) els.discardBatchBtn.hidden = !payloadLocked();
    const freeze = payloadLocked() || sending;
    const lockTiles = freeze && replaceIndex < 0;
    [els.photoInput, els.videoInput, els.galleryInput].forEach((input) => {
      if (input) input.disabled = lockTiles;
    });
    if (els.mediaTiles) els.mediaTiles.querySelectorAll('.tile').forEach((t) => t.classList.toggle('is-disabled', lockTiles));
    if (els.messageInput) els.messageInput.readOnly = payloadLocked();
  }

  function renderPreview(animate) {
    if (!els.mediaStrip) return;
    els.mediaStrip.textContent = '';
    if (!hasMedia()) {
      els.preview.hidden = true;
      if (els.previewCount) els.previewCount.textContent = '';
      syncMediaChrome();
      return;
    }
    if (els.previewCount) {
      els.previewCount.textContent = mediaList.length === 1
        ? (mediaList[0].kind === 'video' ? 'סרטון מצורף' : 'תמונה מצורפת')
        : `${mediaList.length} קבצים מצורפים`;
    }
    mediaList.forEach((item, idx) => {
      const thumb = document.createElement('div');
      thumb.className = 'media-thumb' + (item.status === 'bad' ? ' is-bad' : '');
      thumb.appendChild(buildMediaNode(item));
      thumb.addEventListener('click', (e) => {
        if (e.target.closest('.attach-remove')) return;
        openEnlarge(item);
      });
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'attach-remove';
      rm.setAttribute('aria-label', 'הסר');
      rm.appendChild(svgIcon('i-x'));
      rm.addEventListener('click', (e) => {
        e.stopPropagation();
        removeMediaAt(idx);
      });
      thumb.appendChild(rm);
      els.mediaStrip.appendChild(thumb);
    });
    els.preview.hidden = false;
    syncMediaChrome();
    if (animate) restartAnim(els.preview, 'is-dropping');
  }

  async function openEnlarge(item) {
    if (!els.enlargeLayer || !item) return;
    els.enlargeHost.textContent = '';
    const node = buildMediaNode(item);
    if (item.kind === 'video') {
      node.controls = true;
      node.muted = false;
      node.playsInline = true;
    }
    els.enlargeHost.appendChild(node);
    await Overlay.show(els.enlargeLayer);
  }

  async function closeEnlarge() {
    if (!els.enlargeLayer) return;
    const v = els.enlargeHost && els.enlargeHost.querySelector('video');
    if (v) try { v.pause(); } catch {}
    els.enlargeHost.textContent = '';
    if (!els.enlargeLayer.hidden) await Overlay.hide(els.enlargeLayer);
  }

  async function appendMedia(m) {
    m.id = m.id || newLocalId();
    m.url = URL.createObjectURL(m.file);
    m.status = 'ready';
    m.lastModified = m.lastModified || (m.file && m.file.lastModified) || 0;
    if (replaceIndex >= 0 && replaceIndex < mediaList.length) {
      const prev = mediaList[replaceIndex];
      if (prev && prev.url) URL.revokeObjectURL(prev.url);
      mediaList[replaceIndex] = m;
      replaceIndex = -1;
    } else {
      mediaList.push(m);
    }
    hideMsg(els.formMsg);
    renderPreview(true);
    feedback('shutter');
    payloadChanged();
    await flushDraft();
    refresh();
  }

  function finalizeUndo() {
    clearTimeout(undoTimer);
    undoTimer = null;
    if (undoStash) {
      if (undoStash.item && undoStash.item.url) URL.revokeObjectURL(undoStash.item.url);
      undoStash = null;
      flushDraft();
    }
    els.undoBar.hidden = true;
  }

  function removeMediaAt(idx) {
    if (sending) return;
    if (payloadLocked() && replaceIndex < 0) {
      hint(MSG.DISCARD);
      return;
    }
    const item = mediaList[idx];
    if (!item) return;
    finalizeUndo();
    undoStash = { item, idx, uploadId, list: mediaList.slice() };
    mediaList.splice(idx, 1);
    if (!payloadLocked()) uploadId = null;
    els.undoBar.hidden = false;
    renderPreview(false);
    undoTimer = setTimeout(finalizeUndo, 4000);
    flushDraft();
    refresh();
  }

  function undoRemove() {
    if (!undoStash || sending) return;
    clearTimeout(undoTimer);
    undoTimer = null;
    mediaList.splice(undoStash.idx, 0, undoStash.item);
    uploadId = undoStash.uploadId;
    undoStash = null;
    els.undoBar.hidden = true;
    renderPreview(true);
    flushDraft();
    refresh();
  }

  function clearMediaHard() {
    finalizeUndo();
    mediaList.forEach((m) => { if (m.url) URL.revokeObjectURL(m.url); });
    mediaList = [];
    savedParts = [];
    batchFrozen = false;
    replaceIndex = -1;
    renderPreview(false);
  }

  els.undoBtn.addEventListener('click', undoRemove);
  if (els.enlargeClose) els.enlargeClose.addEventListener('click', closeEnlarge);
  if (els.enlargeLayer) els.enlargeLayer.addEventListener('click', (e) => { if (e.target === els.enlargeLayer) closeEnlarge(); });

  function rejectMedia(text) {
    showMsg(els.formMsg, text);
    feedback('error');
    punch(els.objMedia);
  }

  function galleryDup(file) {
    return mediaList.some((m) => m.name === (file.name || '') && (m.origSize || (m.file && m.file.size)) === file.size && (m.lastModified || 0) === (file.lastModified || 0) && (file.lastModified || 0) !== 0);
  }

  async function handleFile(file, opts) {
    if (!file || sending) return false;
    const fromGallery = Boolean(opts && opts.gallery);
    if (payloadLocked() && replaceIndex < 0) { hint(MSG.DISCARD); return false; }
    if (replaceIndex < 0 && mediaList.length >= maxFiles()) { rejectMedia(MSG.TOO_MANY); return false; }
    if (fromGallery && galleryDup(file)) { rejectMedia(MSG.DUP_FILE); return false; }

    const seq = ++mediaSeq;
    preparing = true;
    refresh();
    hideMsg(els.formMsg);
    finalizeUndo();
    try {
      const detected = detectType(file);
      const type = detected.type;
      const kind = detected.kind;
      if (!kind) { rejectMedia(MSG.BAD_TYPE); return false; }

      if (kind === 'video') {
        if (replaceIndex >= 0) {
          const current = mediaList[replaceIndex];
          if (current && current.kind !== 'video' && videoCount() >= maxVideos()) {
            rejectMedia(MSG.TOO_MANY_VIDEOS);
            return false;
          }
        } else if (videoCount() >= maxVideos()) {
          rejectMedia(MSG.TOO_MANY_VIDEOS);
          return false;
        }
        if (!ALLOWED.has(type)) { rejectMedia(MSG.BAD_TYPE); return false; }
        if (file.size > maxBytes()) {
          rejectMedia(`הסרטון ארוך מדי (${fmtMB(file.size)}). צלם בערך 10 שניות ונסה שוב.`);
          return false;
        }
        const named = withRealName(file, type, kind);
        const replacingBytes = replaceIndex >= 0 && mediaList[replaceIndex] && mediaList[replaceIndex].file ? mediaList[replaceIndex].file.size : 0;
        if (batchBytes() - replacingBytes + named.size > maxBatchBytes()) { rejectMedia(MSG.BATCH_BIG); return false; }
        await appendMedia({ file: named, kind, type, name: named.name || 'video', origSize: file.size, lastModified: file.lastModified || 0 });
        return true;
      }

      showMsg(els.formMsg, 'מכין את התמונה...', true);
      let out = null;
      try { out = await toJpeg(file, type); } catch { out = null; }
      if (seq !== mediaSeq) return false;
      hideMsg(els.formMsg);

      let m;
      if (out) m = { file: out, kind: 'image', type: 'image/jpeg', name: out.name, origSize: file.size, lastModified: file.lastModified || 0 };
      else if (ALLOWED.has(type)) {
        const named = withRealName(file, type, 'image');
        m = { file: named, kind: 'image', type, name: named.name || 'photo', origSize: file.size, lastModified: file.lastModified || 0 };
      } else { rejectMedia(MSG.BAD_TYPE); return false; }

      if (m.file.size > maxBytes()) { rejectMedia(`הקובץ גדול מדי (${fmtMB(m.file.size)}). נסה תמונה אחרת.`); return false; }
      const replacingBytes = replaceIndex >= 0 && mediaList[replaceIndex] && mediaList[replaceIndex].file ? mediaList[replaceIndex].file.size : 0;
      if (batchBytes() - replacingBytes + m.file.size > maxBatchBytes()) { rejectMedia(MSG.BATCH_BIG); return false; }
      await appendMedia(m);
      return true;
    } finally {
      if (seq === mediaSeq) { preparing = false; refresh(); }
    }
  }

  let ingestChain = Promise.resolve();
  function enqueueFiles(fileList, gallery) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    ingestChain = ingestChain.then(async () => {
      let skipped = 0;
      const total = files.length;
      for (let i = 0; i < files.length; i++) {
        if (total > 1) showMsg(els.formMsg, `מכין ${i + 1} מתוך ${total}`, true);
        const before = mediaList.length;
        const ok = await handleFile(files[i], { gallery: gallery });
        if (!ok && mediaList.length === before && replaceIndex < 0) skipped++;
        if (replaceIndex >= 0) break;
      }
      if (skipped > 0 && total > 1) rejectMedia(`${MSG.SKIPPED} ${skipped}`);
      else if (skipped === 0) hideMsg(els.formMsg);
    }).catch(() => {});
  }

  [els.photoInput, els.videoInput].forEach((input) => {
    if (!input) return;
    input.addEventListener('change', () => {
      const copy = input.files ? Array.from(input.files) : [];
      input.value = '';
      if (copy.length) enqueueFiles(copy, false);
    });
  });
  if (els.galleryInput) {
    els.galleryInput.addEventListener('change', () => {
      const list = els.galleryInput.files;
      const copy = list ? Array.from(list) : [];
      els.galleryInput.value = '';
      if (copy.length) enqueueFiles(copy, true);
    });
  }

  /* ================= Message + dice ================= */
  els.messageInput.addEventListener('input', () => {
    if (payloadLocked()) {
      flushDraft();
      return;
    }
    payloadChanged();
    queueDraft();
    refresh();
  });
  els.messageInput.addEventListener('blur', () => { flushDraft(); });

  els.diceBtn.addEventListener('click', () => {
    if (!PROMPTS.length) return;
    els.messageInput.placeholder = promptBag.next();
    restartAnim(els.messageInput, 'micro-shake');
  });

  /* ================= Steps ================= */
  function stepEl(name) {
    return { who: els.objWho, media: els.objMedia, say: els.objSay, review: els.stepReview }[name];
  }

  function stepIndex(name) { return STEPS.indexOf(name); }

  function prevStep() {
    const i = stepIndex(step);
    return i > 0 ? STEPS[i - 1] : 'who';
  }

  function nextStep() {
    const i = stepIndex(step);
    return i < STEPS.length - 1 ? STEPS[i + 1] : step;
  }

  function messageText() { return els.messageInput.value.trim(); }

  function canLeave(name) {
    if (name === 'who') return Boolean(currentName());
    if (name === 'media') return !preparing;
    if (name === 'say') return hasMedia() || Boolean(messageText());
    return true;
  }

  function canReach(target) {
    const stop = stepIndex(target);
    for (let i = 0; i < stop; i++) {
      if (!canLeave(STEPS[i])) return false;
    }
    return true;
  }

  function firstFailing(target) {
    const stop = stepIndex(target);
    for (let i = 0; i < stop; i++) {
      if (!canLeave(STEPS[i])) return STEPS[i];
    }
    return null;
  }

  function hintFor(name) {
    if (name === 'who') return MSG.NEED_NAME;
    if (name === 'media' && preparing) return MSG.NEED_PREPARING;
    return MSG.NEED_CONTENT;
  }

  function clearAutoAdvance() {}

  function clearHints() {
    if (hintBarT) { clearTimeout(hintBarT); hintBarT = 0; }
    if (hintInlineT) { clearTimeout(hintInlineT); hintInlineT = 0; }
    hintActive = false;
    if (els.stepHint) els.stepHint.hidden = true;
  }

  function armGuard() {
    try {
      if (history.state && history.state.guard === true) return;
      history.replaceState({ root: true }, '');
      history.pushState({ guard: true }, '');
    } catch {}
  }

  function showStepEl(el) {
    el.hidden = false;
    el.removeAttribute('inert');
  }

  function hideStepEl(el) {
    el.hidden = true;
    el.setAttribute('inert', '');
    el.classList.remove('is-animating', 'step-in-fwd', 'step-out-fwd', 'step-in-back', 'step-out-back');
  }

  function applyStep(name) {
    if (!STEPS.includes(name)) name = 'who';
    STEPS.forEach((s) => {
      const el = stepEl(s);
      if (s === name) showStepEl(el);
      else hideStepEl(el);
    });
    step = name;
    renderStepper();
    renderNav({ force: true });
    renderReview();
  }

  function goStep(name, opts) {
    const user = Boolean(opts && opts.user);
    if (sending) return;
    if (!STEPS.includes(name) || name === step) return;
    if (user && navLock) return;

    if (pendingFinish) pendingFinish();

    clearAutoAdvance();
    clearHints();
    if (step === 'media') finalizeUndo();
    if (step === 'review') els.reviewCard.textContent = '';
    if (name === 'review') returnTo = null;
    if (!sending) hideMsg(els.formMsg);
    if (name !== 'who') armGuard();
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch {}

    const from = step;
    const toEl = stepEl(name);
    const fromEl = stepEl(from);
    const stepsEl = toEl.parentElement;
    const forward = stepIndex(name) > stepIndex(from);
    window.scrollTo(0, 0);

    const oldH = stepsEl.offsetHeight;
    showStepEl(toEl);
    step = name;
    renderStepper();
    renderNav({ force: true });
    renderReview();

    const title = toEl.querySelector('h2');
    try { if (title) title.focus({ preventScroll: true }); } catch {}
    const n = stepIndex(name) + 1;
    els.stepLive.textContent = `שלב ${n} מתוך 4: ${STEP_TITLES[name]}`;

    const clearHeight = () => {
      stepsEl.style.height = '';
      stepsEl.style.overflow = '';
      stepsEl.style.transition = '';
      stepsEl.style.willChange = '';
    };
    const settle = () => {
      navLock = false;
      pendingFinish = null;
      flipQueued = false;
      rememberPanelTop();
    };

    navLock = true;

    if (reduceMotion.matches || (opts && opts.instant)) {
      hideStepEl(fromEl);
      const finishInstant = () => {
        toEl.classList.remove('is-animating', 'step-in-fwd', 'step-out-fwd', 'step-in-back', 'step-out-back');
        settle();
      };
      pendingFinish = finishInstant;
      setTimeout(() => { if (pendingFinish === finishInstant) finishInstant(); }, 160);
      return;
    }

    const newH = toEl.offsetHeight;
    if (Math.abs(newH - oldH) > 1) {
      stepsEl.style.height = `${oldH}px`;
      stepsEl.style.overflow = 'clip';
      void stepsEl.offsetHeight;
      stepsEl.style.transition = 'height var(--dur-step) var(--ease-out)';
      stepsEl.style.height = `${newH}px`;
    }

    const inCls = forward ? 'step-in-fwd' : 'step-in-back';
    const outCls = forward ? 'step-out-fwd' : 'step-out-back';
    toEl.classList.add('is-animating', inCls);
    fromEl.hidden = false;
    fromEl.classList.add('is-animating', outCls);
    revealStep(toEl);

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      toEl.removeEventListener('animationend', onEnd);
      hideStepEl(fromEl);
      toEl.classList.remove('is-animating', inCls, outCls);
      clearHeight();
      settle();
    };
    const onEnd = (e) => { if (e.target === toEl) finish(); };
    pendingFinish = finish;
    toEl.addEventListener('animationend', onEnd);
    setTimeout(() => { if (pendingFinish === finish) finish(); }, 420);
  }

  let revealTimer = 0;
  function revealStep(el) {
    if (reduceMotion.matches) return;
    clearTimeout(revealTimer);
    document.querySelectorAll('.reveal-item').forEach((c) => {
      c.classList.remove('reveal-item');
      c.style.removeProperty('--i');
    });
    const items = Array.from(el.children)
      .filter((c) => !c.hidden && getComputedStyle(c).display !== 'none')
      .slice(0, 6);
    items.forEach((c, i) => {
      c.style.setProperty('--i', String(i));
      c.classList.add('reveal-item');
    });
    revealTimer = setTimeout(() => {
      items.forEach((c) => {
        c.classList.remove('reveal-item');
        c.style.removeProperty('--i');
      });
    }, 60 + 6 * 30 + 300);
  }

  let stepperKey = '';
  let stepperIdx = -1;
  function renderStepper() {
    const i = stepIndex(step);
    const moved = i !== stepperIdx;
    els.stepCount.textContent = `שלב ${i + 1} מתוך 4`;
    const taps = STEPS.map((name, idx) => idx !== i && canReach(name) && !sending);
    const key = `${i}|${taps.join(',')}`;
    const nodes = Array.from(els.stepSegs.children);
    if (key !== stepperKey || nodes.length !== STEPS.length) {
      const was = nodes.map((n) => n.classList.contains('is-filled'));
      const fresh = nodes.length !== STEPS.length;
      els.stepSegs.textContent = '';
      STEPS.forEach((name, idx) => {
        const tap = taps[idx];
        const node = document.createElement(tap ? 'button' : 'span');
        const startFilled = fresh ? idx <= i : was[idx];
        node.className = 'step-seg' + (startFilled ? ' is-filled' : '');
        if (tap) {
          node.type = 'button';
          node.setAttribute('aria-label', `עבור לשלב ${idx + 1}: ${STEP_TITLES[name]}`);
          node.addEventListener('click', () => goStep(name, { user: true }));
        }
        if (idx === i) node.setAttribute('aria-current', 'step');
        const fill = document.createElement('span');
        fill.className = 'step-seg-fill';
        node.appendChild(fill);
        els.stepSegs.appendChild(node);
      });
      if (!fresh) void els.stepSegs.offsetWidth;
      if (!fresh && stepperIdx !== i && !reduceMotion.matches) {
        const cur = els.stepSegs.children[i];
        if (cur) cur.classList.add('is-pulse');
      }
      stepperKey = key;
    }
    Array.from(els.stepSegs.children).forEach((node, idx) => {
      node.classList.toggle('is-filled', idx <= i);
    });
    stepperIdx = i;

    const who = currentName();
    // Step 1 never shows the line (picking a card must not resize the panel); later steps keep its slot even when empty.
    els.appScreen.classList.toggle('is-who', step === 'who');
    els.senderLine.textContent = '';
    els.senderLine.hidden = step === 'who';
    els.senderLine.classList.toggle('is-empty', !who);
    const label = document.createElement('span');
    label.className = 'sender-name';
    label.append('שולח: ');
    if (!who) label.append('—');
    else if (selectedMembers[0]) {
      const bdi = document.createElement('bdi');
      bdi.textContent = selectedMembers[0].name;
      label.appendChild(bdi);
    } else {
      const bdi = document.createElement('bdi');
      bdi.textContent = who;
      label.appendChild(bdi);
    }
    els.senderLine.append(label);
    if (who && step !== 'who') {
      const sep = document.createElement('span');
      sep.className = 'sender-sep';
      sep.textContent = '·';
      const swap = document.createElement('button');
      swap.type = 'button';
      swap.className = 'link-btn';
      swap.textContent = 'החלף';
      swap.disabled = sending;
      swap.addEventListener('click', () => goStep('who'));
      els.senderLine.append(sep, swap);
    }
    if (moved) fitCards();
  }

  function nextLabel() {
    if (returnTo) return 'חזרה לסיכום';
    if (step === 'who') return 'המשך';
    if (step === 'media') {
      if (preparing) return 'מכין…';
      return hasMedia() ? 'המשך' : 'דלג · רק מסר';
    }
    if (step === 'say') return (hasMedia() && !messageText()) ? 'דלג' : 'המשך לסיכום';
    return 'המשך';
  }

  function nextBlocked() {
    if (preparing && step === 'media') return true;
    if (returnTo) return !canReach('review');
    return !canLeave(step);
  }

  function renderNav(opts) {
    const force = Boolean(opts && opts.force);
    const mediaOn = hasMedia();
    const hasText = Boolean(messageText());
    const state = sending ? 'sending' : 'idle';
    const customGo = whoContinue();
    const key = `${step}|${state}|${mediaOn}|${hasText}|${returnTo}|${preparing}|${customGo}|${currentName()}|${mediaList.length}`;
    if (!force && key === navKey) return;
    navKey = key;

    const onReview = step === 'review';
    const hideWhoBar = step === 'who' && !customGo;
    els.stepBack.hidden = step === 'who';
    els.stepNext.hidden = onReview || (step === 'who' && !customGo);
    els.submitBtn.hidden = !onReview;
    if (els.body.classList.contains('screen-app')) {
      els.submitBar.hidden = hideWhoBar;
      const shell = document.querySelector('.shell');
      if (shell) shell.classList.toggle('who-no-bar', hideWhoBar);
    }
    els.inlineNext.forEach((btn) => {
      const whoBtn = Boolean(btn.closest('[data-step="who"]'));
      btn.hidden = onReview || (whoBtn && !customGo);
    });
    if (els.body.classList.contains('screen-app') && !els.body.classList.contains('is-typing')) fitShell();

    const label = nextLabel();
    const blocked = nextBlocked();
    const nextLabelEl = els.stepNext.querySelector('.step-next-label');
    if (nextLabelEl) nextLabelEl.textContent = label;
    els.stepNext.classList.toggle('is-blocked', blocked);
    els.stepNext.setAttribute('aria-disabled', blocked ? 'true' : 'false');

    if (!hintActive) {
      els.inlineNext.forEach((btn) => {
        const lab = btn.querySelector('.inline-next-label');
        if (lab) lab.textContent = label;
      });
    }
    els.inlineNext.forEach((btn) => {
      btn.classList.toggle('is-blocked', blocked);
      btn.setAttribute('aria-disabled', blocked ? 'true' : 'false');
    });

    const submitLabel = els.submitBtn.querySelector('.submit-label');
    submitLabel.textContent = '';
    els.submitBtn.classList.toggle('is-sending', sending);
    els.submitBtn.classList.toggle('is-blocked', false);
    els.submitBtn.setAttribute('aria-disabled', sending ? 'true' : 'false');
    if (sending) {
      const he = document.createElement('span');
      he.textContent = 'נועל…';
      submitLabel.appendChild(he);
      const pct = document.createElement('span');
      pct.className = 'pct';
      pct.setAttribute('dir', 'ltr');
      const shown = Progress.held ? 1 : Progress.value;
      pct.textContent = `${Math.round(shown * 100)}%`;
      submitLabel.appendChild(pct);
      Progress.paint(shown);
    } else {
      submitLabel.appendChild(svgIcon('i-lock'));
      const he = document.createElement('span');
      he.textContent = sendAnyway ? 'שלח בכל זאת' : 'נעל בקפסולה';
      submitLabel.appendChild(he);
      const fill = els.submitBtn.querySelector('.submit-fill');
      if (fill) fill.style.transform = 'scaleX(0)';
    }
  }

  function renderSubmit() {
    renderNav({ force: true });
    renderStepper();
  }

  function onNext() {
    if (sending || navLock || bootHold) return;
    persistPeople();
    if (!canLeave(step)) { hint(hintFor(step)); return; }
    if (returnTo) {
      if (canReach('review')) { goStep('review', { user: true }); return; }
      const fail = firstFailing('review');
      hint(hintFor(fail || step));
      return;
    }
    goStep(nextStep(), { user: true });
  }

  function renderReview() {
    if (step !== 'review') return;
    els.reviewCard.textContent = '';

    const addRow = (kicker, value, go, thumb) => {
      const row = document.createElement('div');
      row.className = 'review-row';
      if (thumb) row.appendChild(thumb);
      const copy = document.createElement('div');
      copy.className = 'review-copy';
      const k = document.createElement('span');
      k.className = 'review-kicker';
      k.textContent = kicker;
      const v = document.createElement('span');
      v.className = 'review-val';
      v.textContent = value;
      copy.appendChild(k);
      copy.appendChild(v);
      row.appendChild(copy);
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'link-btn';
      edit.textContent = 'ערוך';
      edit.disabled = sending;
      edit.addEventListener('click', () => {
        returnTo = 'review';
        goStep(go);
      });
      row.appendChild(edit);
      els.reviewCard.appendChild(row);
    };

    addRow('שם', currentName() || '—', 'who');
    if (!Draft.ok || sendAnyway) {
      const warn = document.createElement('p');
      warn.className = 'draft-warn';
      warn.textContent = MSG.DRAFT_WARN;
      els.reviewCard.appendChild(warn);
    }

    let thumb = null;
    let mediaVal = 'אין מדיה · הוסף';
    if (hasMedia()) {
      thumb = document.createElement('div');
      thumb.className = 'review-thumb media-strip';
      mediaList.forEach((item) => {
        const node = buildMediaNode(item);
        if (item.kind === 'video') {
          node.muted = true;
          node.playsInline = true;
          node.setAttribute('playsinline', '');
          node.preload = 'metadata';
        }
        thumb.appendChild(node);
      });
      mediaVal = mediaList.length === 1
        ? (mediaList[0].kind === 'video' ? 'סרטון מצורף' : 'תמונה מצורפת')
        : `${mediaList.length} קבצים מצורפים`;
    }
    addRow('מדיה', mediaVal, 'media', thumb);

    const msg = messageText();
    addRow('מסר', msg || 'בלי מסר · הוסף', 'say');
    const lastVal = els.reviewCard.querySelector('.review-row:last-child .review-val');
    if (lastVal && msg) lastVal.classList.add('is-clamp');
  }

  function hint(text) {
    feedback('error');
    const typing = els.body.classList.contains('is-typing');
    if (typing) {
      hintActive = true;
      const host = stepEl(step);
      const btn = host && host.querySelector('.inline-next');
      if (btn && !btn.hidden) {
        const lab = btn.querySelector('.inline-next-label');
        if (lab) lab.textContent = text;
        punch(btn);
      } else {
        punch(els.nameInput);
        showMsg(els.formMsg, text);
      }
      if (hintInlineT) clearTimeout(hintInlineT);
      hintInlineT = setTimeout(() => {
        hintInlineT = 0;
        hintActive = false;
        if (els.stepHint) els.stepHint.hidden = true;
        renderNav({ force: true });
      }, 2500);
      return;
    }
    if (els.submitBar.hidden || (els.stepNext.hidden && els.submitBtn.hidden)) {
      punch(step === 'who' ? els.nameInput : els.formMsg);
      showMsg(els.formMsg, text);
      return;
    }
    punch(els.stepNext.hidden ? els.submitBtn : els.stepNext);
    els.stepHint.textContent = text;
    els.stepHint.hidden = false;
    if (hintBarT) clearTimeout(hintBarT);
    hintBarT = setTimeout(() => {
      hintBarT = 0;
      els.stepHint.hidden = true;
    }, 2500);
  }

  function refresh() {
    const done = {
      who: Boolean(currentName()),
      media: hasMedia(),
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
    renderNav();
    renderStepper();
  }

  /* ================= Progress (staged) ================= */
  const Progress = {
    value: 0,
    timer: null,
    held: false,
    loadingOn() {
      return Boolean(els.loadingScreen && !els.loadingScreen.hidden);
    },
    shownLoading() {
      const n = parseInt(String((els.loadingPct && els.loadingPct.textContent) || '0'), 10);
      return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) / 100 : 0;
    },
    paint(v) {
      let shown = Math.max(0, Math.min(1, Number(v) || 0));
      // Once complete() has painted 100%, loading UI stays at 100% until the next
      // send reset after loading is gone. While loading is visible, never decrease.
      if (this.held) shown = 1;
      else if (this.loadingOn()) shown = Math.max(shown, this.value, this.shownLoading());
      const fill = els.submitBtn.querySelector('.submit-fill');
      if (fill) fill.style.transform = `scaleX(${shown.toFixed(3)})`;
      const pct = els.submitBtn.querySelector('.pct');
      if (pct) pct.textContent = `${Math.round(shown * 100)}%`;
      if (els.loadingFill) els.loadingFill.style.transform = `scaleX(${shown.toFixed(3)})`;
      if (els.loadingPct) els.loadingPct.textContent = `${Math.round(shown * 100)}%`;
    },
    set(v) {
      this.value = Math.max(this.value, Math.min(0.99, v));
      this.paint(this.value);
    },
    reset() {
      if (this.loadingOn()) return;
      clearInterval(this.timer);
      this.timer = null;
      this.held = false;
      this.value = 0;
      this.paint(0);
    },
    savedFloor() {
      const total = (messageTextSafe() ? 1 : 0) + mediaList.length;
      if (!total || !savedParts.length) return 0;
      return 0.30 + 0.65 * (savedParts.length / total);
    },
    seedSaved() {
      this.set(this.savedFloor());
    },
    encoding(ratio) { this.set(Math.max(this.savedFloor(), 0.3 * ratio)); },
    startUpload(bytes) {
      clearInterval(this.timer);
      const t0 = performance.now();
      const base = Math.max(this.value, this.savedFloor());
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
    },
    complete() {
      clearInterval(this.timer);
      this.timer = null;
      this.value = 1;
      this.held = true;
      this.paint(1);
    }
  };

  /* ================= Form lock + wake lock + unload guard ================= */
  function lockForm(on) {
    els.capsuleForm.setAttribute('aria-busy', on ? 'true' : 'false');
    [els.nameInput, els.messageInput, els.photoInput, els.videoInput, els.galleryInput,
      els.discardBatchBtn,
      els.diceBtn, els.undoBtn, els.stepBack, els.stepNext].forEach((el) => {
      if (el) el.disabled = on;
    });
    els.inlineNext.forEach((btn) => { btn.disabled = on; });
    els.rosterChips.querySelectorAll('.chip').forEach((c) => { c.disabled = on; });
    els.mediaTiles.querySelectorAll('.tile').forEach((t) => t.classList.toggle('is-disabled', on));
    if (els.stepSegs) els.stepSegs.querySelectorAll('button').forEach((b) => { b.disabled = on; });
    if (els.reviewCard) els.reviewCard.querySelectorAll('button').forEach((b) => { b.disabled = on; });
    if (els.senderLine) els.senderLine.querySelectorAll('button').forEach((b) => { b.disabled = on; });
    clearAutoAdvance();
    if (on) clearHints();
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
    if (sending || preparing) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
  window.addEventListener('pagehide', persistLeave);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      persistLeave();
      if (livePost) livePost.pauseTimer();
      if (holdRecover) holdLeft = true;
      return;
    }
    onPageVisible('visible');
  });
  window.addEventListener('pageshow', (e) => {
    if (document.hidden) return;
    onPageVisible(e.persisted ? 'pageshow' : 'boot');
  });
  window.addEventListener('online', () => {
    if (!document.hidden) onPageVisible('online');
  });

  function onPageVisible(reason) {
    if (livePost) {
      sleep(2000).then(() => {
        if (livePost && !livePost.done) livePost.armTimer();
      });
    }
    if (sending) {
      if (els.loadingScreen && !els.loadingScreen.hidden) Wake.acquire();
      return;
    }
    if (holdRecover && !holdLeft) return;
    if (holdLeft) {
      holdRecover = false;
      holdLeft = false;
    }
    recoverSend(reason);
  }

  let phraseTimer = null;
  function paintTip(text) {
    if (!els.loadingTipText) return;
    els.loadingTipText.classList.remove('is-swap');
    void els.loadingTipText.offsetWidth;
    els.loadingTipText.textContent = text;
    els.loadingTipText.classList.add('is-swap');
  }
  function paintStatus(text) {
    if (!els.loadingStatus) return;
    els.loadingStatus.textContent = text || '';
  }
  function refreshLoadingStatus() {
    if (fileTip) paintStatus(fileTip);
    else if (resumeTip) paintStatus('ממשיכים לשמור...');
    else paintStatus('');
  }
  function setFileTip(text) {
    fileTip = text || '';
    if (fileTip) paintStatus(fileTip);
  }
  function startPhrases() {
    refreshLoadingStatus();
    if (phraseTimer) return;
    if (els.loadingTipText) els.loadingTipText.textContent = phraseBag.next();
    phraseTimer = setInterval(() => {
      paintTip(phraseBag.next());
    }, 2800);
  }
  function stopPhrases() {
    clearInterval(phraseTimer);
    phraseTimer = null;
    fileTip = '';
    resumeTip = false;
    paintStatus('');
  }

  function waitFrames(n) {
    return new Promise((resolve) => {
      const step = () => { if (n <= 0) resolve(); else { n -= 1; requestAnimationFrame(step); } };
      requestAnimationFrame(step);
    });
  }

  function shuffleMembers(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function makeBag(list, fallback) {
    const src = Array.isArray(list) ? list.slice() : [];
    let bag = [];
    let i = 0;
    let last = '';
    function refill() {
      bag = shuffleMembers(src);
      i = 0;
      if (bag.length > 1 && bag[0] === last) {
        const j = 1 + Math.floor(Math.random() * (bag.length - 1));
        const swap = bag[0];
        bag[0] = bag[j];
        bag[j] = swap;
      }
    }
    return {
      next() {
        if (!src.length) return fallback;
        if (i >= bag.length) refill();
        last = bag[i];
        return bag[i++];
      }
    };
  }

  const phraseBag = makeBag(PHRASES, 'נועל בכספת...');
  const promptBag = makeBag(PROMPTS, '');
  const closerBag = makeBag(CLOSERS, 'נתראה בדצמבר 2041.');

  // Loading art: the shared ArtLoop over LOADING_ART; shuffled order, sender never first.
  const loadArt = ArtLoop({
    a: els.loadingHeroA,
    b: els.loadingHeroB,
    config: LOADING_ART,
    order: () => loadingOrder()
  });

  const recentFirst = [];
  function loadingOrder() {
    const tagged = new Set(selectedMembers.map((m) => m.id));
    const order = shuffleMembers(Stage.readyList().filter((m) => m && m.photo));
    const free = (m) => !recentFirst.includes(m.id) && !tagged.has(m.id);
    let pick = order.findIndex(free);
    if (pick < 0) pick = order.findIndex((m) => !tagged.has(m.id));
    if (pick > 0) [order[0], order[pick]] = [order[pick], order[0]];
    if (order.length) {
      recentFirst.unshift(order[0].id);
      recentFirst.length = Math.min(recentFirst.length, 2);
    }
    return order;
  }

  const OVERLAYS = () => [els.loadingScreen, els.passedScreen, els.outcomeScreen, els.enlargeLayer, els.bootCheck];
  function openOverlay() {
    return OVERLAYS().find((el) => el && !el.hidden) || null;
  }

  const Overlay = (() => {
    const tokens = new WeakMap();
    function bump(el) {
      const t = (tokens.get(el) || 0) + 1;
      tokens.set(el, t);
      return t;
    }
    function fade(el, to, ms) {
      const t = bump(el);
      const dur = reduceMotion.matches ? 150 : ms;
      return new Promise((resolve) => {
        el.style.willChange = 'opacity';
        el.style.transition = 'none';
        if (to === 1) {
          el.hidden = false;
          el.style.opacity = '0';
        }
        void el.offsetWidth;
        el.style.transition = `opacity ${dur}ms var(--ease-out)`;
        el.style.opacity = String(to);
        let ended = false;
        const end = () => {
          if (ended) return;
          ended = true;
          el.removeEventListener('transitionend', onEnd);
          if (tokens.get(el) !== t) { resolve(false); return; }
          el.style.transition = '';
          el.style.willChange = '';
          el.style.opacity = '';
          if (to === 0) el.hidden = true;
          resolve(true);
        };
        const onEnd = (e) => { if (e.target === el && e.propertyName === 'opacity') end(); };
        el.addEventListener('transitionend', onEnd);
        setTimeout(end, dur + 80);
      });
    }
    function others(el) {
      return OVERLAYS().some((o) => o && o !== el && !o.hidden);
    }
    return {
      async show(el) {
        if (!el.hidden && !el.style.opacity) { bump(el); els.body.classList.add('has-overlay'); return true; }
        const ok = await fade(el, 1, 320);
        if (ok) els.body.classList.add('has-overlay');
        return ok;
      },
      async hide(el) {
        if (el.hidden) return true;
        if (!others(el)) {
          els.body.classList.remove('has-overlay');
          if (!els.appScreen.hidden) restartAnim(els.appScreen, 'slide-in');
        }
        return fade(el, 0, 240);
      },
      async swap(a, b) {
        b.style.zIndex = '65';
        const ok = await fade(b, 1, 320);
        b.style.zIndex = '';
        if (ok && a && a !== b) {
          bump(a);
          a.hidden = true;
          a.style.opacity = '';
          a.style.transition = '';
          a.style.willChange = '';
        }
        if (ok) els.body.classList.add('has-overlay');
        return ok;
      },
      now(el) {
        bump(el);
        el.hidden = true;
        el.style.opacity = '';
        el.style.transition = '';
        el.style.willChange = '';
        el.style.zIndex = '';
      }
    };
  })();

  function resetLoadingContent() {
    loadArt.stop();
    const stack = els.loadingScreen.querySelector('.loading-stack');
    if (stack) stack.classList.remove('is-leaving');
  }

  async function fadeLoadingContent() {
    const stack = els.loadingScreen.querySelector('.loading-stack');
    if (!stack || els.loadingScreen.hidden) return;
    stack.classList.add('is-leaving');
    await sleep(reduceMotion.matches ? 1 : 200);
  }

  function showLoading() {
    resetLoadingContent();
    if (loadArt.prepare()) {
      els.loadingArt.hidden = false;
      els.loadingMark.hidden = true;
      loadArt.play();
    } else {
      els.loadingArt.hidden = true;
      els.loadingMark.hidden = false;
    }
    const cur = openOverlay();
    if (cur && cur !== els.loadingScreen) return Overlay.swap(cur, els.loadingScreen).then((ok) => {
      if (ok) cur.classList.remove('is-entering');
      return ok;
    });
    return Overlay.show(els.loadingScreen);
  }

  async function presentOverlay(el) {
    el.classList.remove('is-entering');
    const cur = openOverlay();
    let ok;
    if (cur && cur !== el) {
      if (cur === els.loadingScreen) await fadeLoadingContent();
      ok = await Overlay.swap(cur, el);
      if (ok) {
        cur.classList.remove('is-entering');
        if (cur === els.loadingScreen) resetLoadingContent();
      }
    } else {
      ok = await Overlay.show(el);
    }
    if (ok) {
      void el.offsetWidth;
      el.classList.add('is-entering');
    }
    return ok;
  }

  async function closeOverlays(route) {
    const cur = openOverlay();
    if (route) route();
    if (cur) {
      await Overlay.hide(cur);
      cur.classList.remove('is-entering');
    }
    resetLoadingContent();
    els.outcomeThumb.textContent = '';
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

  const jitter = (ms) => Math.round(ms * (0.75 + Math.random() * 0.5));

  function statusUrl(a) {
    return apiUrl({
      action: 'status',
      id: a.id,
      code: pass,
      note: a.hasNote ? '1' : '0',
      media: a.hasMedia ? '1' : '0'
    });
  }

  async function readStatus(a) {
    try {
      return await fetchJson(statusUrl(a), GET_OPTS, CFG.STATUS_TIMEOUT_MS || 10000);
    } catch {
      return null;
    }
  }

  function haveTokens(have) {
    return String(have || '').split(',').map((s) => s.trim()).filter(Boolean);
  }

  async function waitSaved(a, dup) {
    const st = await readStatus(a);
    if (st && st.ok === true && st.code === 'SAVED') return { type: 'passed', dup: Boolean(dup) };
    if (st && (st.code === 'BAD_PASS' || st.code === 'LOCKED')) return { type: 'code', code: st.code };
    if (st && st.have) applyHave(st.have);
    Progress.verifying();
    return pollStatus(a);
  }

  function missingResumeIndex(have, wantNote, count) {
    const tokens = haveTokens(have);
    if (wantNote && tokens.indexOf('n') < 0) return 0;
    for (let i = 0; i < count; i++) {
      if (tokens.indexOf('m' + i) < 0) return i;
    }
    return -1;
  }

  function haveComplete(have, wantNote, count) {
    return missingResumeIndex(have, wantNote, count) < 0 && (count > 0 || wantNote);
  }

  async function probeBatch() {
    try {
      const res = await fetchJson(apiUrl({}), GET_OPTS, CFG.STATUS_TIMEOUT_MS || 10000);
      batchReady = Boolean(res && res.batch);
    } catch {
      batchReady = false;
    }
    if (els.galleryInput) els.galleryInput.setAttribute('multiple', '');
    return batchReady;
  }

  async function encodeBody(a) {
    if (encodedBody) return encodedBody;
    const part = a.part || a.media || null;
    const small = {
      passcode: pass,
      uploadId: a.id,
      senderName: a.name,
      message: a.partIndex > 0 ? '' : a.message,
      memberIds: Array.isArray(a.memberIds) ? a.memberIds.slice(0, 1) : [],
      customName: a.customName || ''
    };
    if (a.useBatch) {
      small.wantNote = a.hasNote ? 1 : 0;
      small.partCount = a.mediaList ? a.mediaList.length : 0;
      if (small.partCount > 0) small.partIndex = a.partIndex || 0;
    }
    if (part && part.file) {
      small.fileName = part.name;
      small.mimeType = part.type;
      let b64 = await readBase64(part.file, (r) => Progress.encoding(r));
      encodedBody = JSON.stringify(small).slice(0, -1) + ',"fileData":"' + b64 + '"}';
      b64 = null;
    } else {
      encodedBody = JSON.stringify(small);
    }
    return encodedBody;
  }

  function fetchUploadJson(url, opts, timeoutMs) {
    return new Promise((resolve, reject) => {
      const ctrl = new AbortController();
      let remaining = timeoutMs;
      let armedAt = 0;
      let timer = 0;
      const post = {
        done: false,
        pauseTimer() {
          if (!timer) return;
          clearTimeout(timer);
          timer = 0;
          remaining = Math.max(1000, remaining - (Date.now() - armedAt));
        },
        armTimer() {
          if (post.done || document.hidden) return;
          armedAt = Date.now();
          clearTimeout(timer);
          timer = setTimeout(() => ctrl.abort(), remaining);
        }
      };
      livePost = post;
      post.armTimer();
      fetch(url, Object.assign({}, opts, { signal: ctrl.signal }))
        .then((res) => res.json())
        .then((data) => { post.done = true; resolve(data); })
        .catch((err) => { post.done = true; reject(err); })
        .finally(() => {
          clearTimeout(timer);
          if (livePost === post) livePost = null;
        });
    });
  }

  async function postOnce(a) {
    const body = await encodeBody(a);
    const part = a.part || a.media;
    const timeout = part && part.kind === 'video'
      ? (CFG.UPLOAD_TIMEOUT_VIDEO_MS || 150000)
      : (CFG.UPLOAD_TIMEOUT_IMAGE_MS || 45000);
    Progress.startUpload(part && part.file ? part.file.size : 0);
    try {
      return await fetchUploadJson(apiUrl({ code: pass }), {
        method: 'POST',
        body,
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'follow'
      }, timeout);
    } catch {
      return null;
    }
  }

  async function postUpload(a) {
    const waits = [3000, 6000, 10000, 15000];
    let timedOut = false;
    for (let i = 0; i <= waits.length; i++) {
      const res = await postOnce(a);
      if (res && res.ok === true) {
        if (res.have) applyHave(res.have);
        if (a.useBatch) {
          if (haveComplete(res.have, a.hasNote, (a.mediaList || []).length)) {
            return waitSaved(a, Boolean(res.dup));
          }
          return { type: 'part', have: res.have };
        }
        return waitSaved(a, Boolean(res.dup));
      }
      if (res && res.code && res.code !== 'PENDING' && res.code !== 'SLOW_DOWN') {
        return { type: 'code', code: res.code };
      }
      if (!res) timedOut = true;
      if (document.hidden) await waitUntilVisible();

      const st = await readStatus(a);
      if (st && st.ok === true && st.code === 'SAVED') return { type: 'passed' };
      if (st && (st.code === 'BAD_PASS' || st.code === 'LOCKED')) return { type: 'code', code: st.code };
      if (st && st.code === 'PENDING') {
        Progress.verifying();
        return pollStatus(a);
      }
      if (st && st.have) applyHave(st.have);
      if (i === waits.length) break;
      await sleep(jitter(waits[i]));
    }
    Progress.verifying();
    const polled = await pollStatus(a);
    if (polled.type === 'failed' && timedOut) return { type: 'saving' };
    return polled;
  }

  function waitUntilVisible() {
    if (!document.hidden) return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => {
        if (document.hidden) return;
        document.removeEventListener('visibilitychange', done);
        resolve();
      };
      document.addEventListener('visibilitychange', done);
    });
  }

  function nextMissingBlob(a, have) {
    const list = (a && a.mediaList) || mediaList;
    const count = list.length;
    if (!count) return -1;
    const next = missingResumeIndex(have || savedParts.join(','), a && a.hasNote, count);
    if (next < 0) return -1;
    return list[next] && list[next].file ? -1 : next;
  }

  function softFail(o) {
    if (!o) return true;
    if (o.type === 'failed' || o.type === 'defer') return true;
    if (o.type === 'code' && (o.code === 'SERVER' || o.code === 'SLOW_DOWN')) return true;
    return false;
  }

  async function resumeSend(a) {
    await probeBatch();
    a.useBatch = batchReady;
    if ((a.mediaList || []).length > 1 && !batchReady) return { type: 'failed', reason: 'BATCH' };
    Progress.seedSaved();
    if (document.hidden) await waitUntilVisible();
    let st = await readStatus(a);
    if (!st) {
      if (document.hidden) return { type: 'defer' };
      return { type: 'failed', reason: 'NETWORK' };
    }
    if (st.code === 'SLOW_DOWN') {
      await sleep(jitter(4000));
      st = await readStatus(a);
    }
    if (st && (st.code === 'BAD_PASS' || st.code === 'LOCKED')) return { type: 'code', code: st.code };
    if (st && st.ok === true && st.code === 'SAVED') return { type: 'passed' };
    if (st && st.code === 'PENDING') return pollStatus(a);
    if (st && st.have) applyHave(st.have);
    const miss = nextMissingBlob(a, (st && st.have) || savedParts.join(','));
    if (miss >= 0) return { type: 'reattach', missing: miss };
    if (a.useBatch) return sendBatch(a, st);
    return postUpload(a);
  }

  // Confirms by uploadId: only SAVED counts as MISSION PASSED
  async function pollStatus(a) {
    const delays = [3000];
    let waited = 3000;
    while (waited < 150000) {
      const d = 5000 + Math.floor(Math.random() * 3000);
      delays.push(d);
      waited += d;
    }
    let unknown = 0;
    let netFail = 0;
    let sawPending = false;

    for (const d of delays) {
      await sleep(jitter(d));
      if (document.hidden) await waitUntilVisible();
      const res = await readStatus(a);
      if (!res) {
        if (document.hidden) return { type: 'defer' };
        netFail++;
        if (!navigator.onLine || netFail >= 3) return { type: 'failed', reason: 'NETWORK' };
        continue;
      }
      netFail = 0;
      if (typeof res !== 'object') { unknown++; continue; }
      if (res.ok !== true) {
        if (res.code === 'BAD_PASS' || res.code === 'LOCKED') return { type: 'code', code: res.code };
        if (res.code === 'SLOW_DOWN') { await sleep(jitter(5000)); continue; }
        continue;
      }
      if (res.code === 'SAVED') return { type: 'passed' };
      if (res.code === 'PENDING') { sawPending = true; unknown = 0; continue; }
      if (res.have) {
        applyHave(res.have);
        if (a.useBatch && haveComplete(res.have, a.hasNote, (a.mediaList || []).length)) continue;
        return { type: 'resume', have: res.have };
      }
      unknown++;
      if (unknown >= 2 && !sawPending) return { type: 'failed', reason: 'UNKNOWN' };
    }
    if (document.hidden) return { type: 'defer' };
    return sawPending ? { type: 'saving' } : { type: 'failed', reason: 'UNKNOWN' };
  }

  async function runSend(task, attempt, opts) {
    const owned = Boolean(opts && opts.owned);
    if (!owned) {
      if (sending) return;
      sending = true;
    }
    const token = ++sendToken;
    const resume = Boolean(opts && opts.resume);
    resumeTip = resume;
    if (resume) {
      Progress.seedSaved();
    } else {
      Progress.reset();
    }
    startPhrases();
    const shown = showLoading();
    lockForm(true);
    Stage.pause(true);
    renderSubmit();
    feedback('lock');
    Wake.acquire();
    const tagged = (attempt && attempt.members) || selectedMembers;
    tagged.forEach((sender) => {
      if (sender && sender.photo && !Stage.isReady(sender)) Stage.prime(sender);
    });
    await shown;
    await waitFrames(2);

    const shownAt = performance.now();
    let outcome;
    try {
      outcome = await task();
    } catch {
      outcome = { type: 'failed', reason: 'NETWORK' };
    }
    let wave = resume ? 1 : 0;
    while (softFail(outcome) && wave < 3) {
      if (document.hidden) {
        outcome = { type: 'defer' };
        break;
      }
      wave += 1;
      try {
        outcome = await resumeSend(attempt);
      } catch {
        outcome = { type: 'failed', reason: 'NETWORK' };
      }
    }
    if (document.hidden && (softFail(outcome) || (outcome && outcome.type === 'saving') || (outcome && outcome.type === 'defer'))) {
      needsRecover = true;
      sending = false;
      encodedBody = null;
      return;
    }
    const left = 1200 - (performance.now() - shownAt);
    if (left > 0) await sleep(left);
    if (outcome && outcome.type === 'passed') {
      Progress.complete();
      await sleep(reduceMotion.matches ? 250 : 260 + 250);
    }
    sending = false;
    encodedBody = null;
    Wake.release();
    lockForm(false);
    Stage.pause(false);
    if (token !== sendToken) {
      stopPhrases();
      hideOverlaysNow();
      return;
    }
    await handleOutcome(outcome || { type: 'failed', reason: 'NETWORK' }, attempt);
    stopPhrases();
    renderSubmit();
  }

  async function recoverSend(reason, force) {
    if (!pass) return;
    if (document.hidden) return;
    if (sending) {
      if (els.loadingScreen && els.loadingScreen.hidden) showLoading();
      lockForm(true);
      Wake.acquire();
      return;
    }
    if (recovering) return;
    if (!force && holdRecover && !holdLeft) return;
    if (!force && autoResumeBlock) return;
    const id = uploadId || inflightId();
    if (!id && !needsRecover) return;
    recovering = true;
    holdRecover = false;
    holdLeft = false;
    needsRecover = false;
    try {
      if (!lastAttempt || (!mediaList.length && !messageTextSafe())) {
        const draft = await Draft.load().catch(() => null);
        if (draft) await applyRestoredDraft(draft, false, true);
      }
      if (!uploadId && id) uploadId = id;
      const attempt = lastAttempt || buildAttempt();
      attempt.id = uploadId || id;
      attempt.mediaList = mediaList.slice();
      attempt.media = firstMedia();
      attempt.hasMedia = hasMedia();
      attempt.hasNote = Boolean(messageTextSafe());
      attempt.message = messageTextSafe();
      lastAttempt = attempt;
      lockForm(true);
      Progress.seedSaved();
      await runSend(() => resumeSend(attempt), attempt, { resume: true });
    } finally {
      recovering = false;
    }
  }

  function blocked(kind) {
    goStep(kind === 'name' ? 'who' : 'media');
    hint(kind === 'name' ? MSG.NEED_NAME : MSG.NEED_CONTENT);
  }

  function buildAttempt() {
    const name = currentName();
    const message = els.messageInput.value.trim();
    return {
      id: uploadId,
      name,
      message,
      media: firstMedia(),
      mediaList: mediaList.slice(),
      memberIds: sortedIds(),
      customName: customName(),
      hasNote: Boolean(message),
      hasMedia: hasMedia(),
      useBatch: batchReady,
      members: selectedMembers.slice()
    };
  }

  function missingLocalFile(a) {
    const list = (a && a.mediaList) || mediaList;
    if (!list.length) return Boolean(a && a.hasMedia);
    return list.some((m) => !(m && m.file));
  }

  function applyHave(have) {
    savedParts = haveTokens(have);
    if (savedParts.length) batchFrozen = true;
    flushDraft({ savedParts: savedParts.slice(), inFlight: true, uploadId: uploadId });
    Progress.seedSaved();
    syncMediaChrome();
  }

  async function sendBatch(a, knownStatus) {
    const count = (a.mediaList || []).length;
    let have = (knownStatus && knownStatus.have) || savedParts.join(',');
    if (knownStatus && knownStatus.code === 'SAVED') return { type: 'passed' };
    for (;;) {
      const next = count === 0 ? (haveTokens(have).indexOf('n') < 0 ? 0 : -1) : missingResumeIndex(have, a.hasNote, count);
      if (next < 0) {
        const done = await waitSaved(a);
        if (done.type === 'resume') {
          have = done.have || savedParts.join(',');
          continue;
        }
        return done;
      }
      a.partIndex = count === 0 ? 0 : next;
      a.part = count === 0 ? null : a.mediaList[next];
      if (count > 0 && !(a.part && a.part.file)) return { type: 'reattach', missing: next };
      encodedBody = null;
      setFileTip(count ? `קובץ ${next + 1} מתוך ${count}` : 'נועל את המסר');
      flushDraft({ inFlight: true, uploadId: a.id, partIndex: a.partIndex, partCount: count });
      const result = await postUpload(a);
      if (result.type === 'passed') return result;
      if (result.type === 'part' || result.type === 'resume') {
        encodedBody = null;
        have = result.have || savedParts.join(',');
        continue;
      }
      if (result.type === 'code' && (result.code === 'TOO_BIG' || result.code === 'BAD_TYPE' || result.code === 'BAD_REQUEST')) {
        result.partIndex = next;
      }
      return result;
    }
  }

  async function submitUpload() {
    if (sending) return;
    const name = currentName();
    const message = els.messageInput.value.trim();
    if (!name) { blocked('name'); return; }
    if (!hasMedia() && !message) { blocked('content'); return; }
    if (!pass) { setScreen('gate'); return; }
    if (mediaList.length > maxFiles()) { hint(MSG.TOO_MANY); return; }
    if (batchBytes() > maxBatchBytes()) { hint(MSG.BATCH_BIG); return; }
    if (videoCount() > maxVideos()) { hint(MSG.TOO_MANY_VIDEOS); return; }

    sending = true;
    renderSubmit();
    finalizeUndo();
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch {}
    if (!uploadId) uploadId = heldUploadId || newUploadId();
    store.set(STORE_KEYS.INFLIGHT, uploadId);
    persistPeople();
    holdRecover = false;
    autoResumeBlock = '';

    const attempt = buildAttempt();
    lastAttempt = attempt;

    runSend(async () => {
      const settled = await settleOldId(attempt);
      if (settled) return settled;
      attempt.id = uploadId;
      store.set(STORE_KEYS.INFLIGHT, uploadId);
      if (!sendAnyway) {
        try {
          if (!Draft.ok) throw new Error('idb');
          await Draft.save(draftRecord({ inFlight: true, uploadId: uploadId }));
        } catch {
          return { type: 'draftfail' };
        }
      } else {
        flushDraft({ inFlight: true, uploadId: uploadId });
      }
      await probeBatch();
      attempt.useBatch = batchReady;
      if ((attempt.mediaList || []).length > 1 && !batchReady) return { type: 'failed', reason: 'BATCH' };
      return attempt.useBatch ? sendBatch(attempt) : postUpload(attempt);
    }, attempt, { owned: true });
  }

  async function settleOldId(attempt) {
    const oldId = heldUploadId || uploadId;
    if (!oldId) {
      uploadId = newUploadId();
      return null;
    }
    if (savedParts.length || !heldPayloadSig || payloadSig() === heldPayloadSig) {
      uploadId = oldId;
      heldUploadId = null;
      heldPayloadSig = '';
      return null;
    }
    const probe = Object.assign({}, attempt, { id: oldId });
    const st = await readStatus(probe);
    if (!st) {
      uploadId = oldId;
      return { type: 'failed', reason: 'NETWORK' };
    }
    if (st.ok === true && st.code === 'SAVED') {
      uploadId = newUploadId();
      heldUploadId = null;
      heldPayloadSig = '';
      savedParts = [];
      batchFrozen = false;
      return null;
    }
    if (st.code === 'BAD_PASS' || st.code === 'LOCKED') return { type: 'code', code: st.code };
    if (st.code === 'PENDING') {
      uploadId = oldId;
      const done = await pollStatus(probe);
      if (done && done.type === 'passed') {
        uploadId = newUploadId();
        heldUploadId = null;
        heldPayloadSig = '';
        savedParts = [];
        batchFrozen = false;
        return null;
      }
      return done;
    }
    if (st.have && haveTokens(st.have).length) {
      uploadId = oldId;
      applyHave(st.have);
      heldUploadId = null;
      heldPayloadSig = '';
      return resumeSend(Object.assign(attempt, { id: oldId, mediaList: mediaList.slice() }));
    }
    if (st.code === 'UNKNOWN' && !savedParts.length) {
      uploadId = newUploadId();
      heldUploadId = null;
      heldPayloadSig = '';
      return null;
    }
    uploadId = oldId;
    return { type: 'failed', reason: 'NETWORK' };
  }

  function checkAgain() {
    if (sending) return;
    recoverSend('retry', true);
  }

  els.submitBtn.addEventListener('click', submitUpload);
  els.stepNext.addEventListener('click', onNext);
  els.stepBack.addEventListener('click', () => {
    if (sending || navLock) return;
    if (returnTo) returnTo = null;
    goStep(prevStep(), { user: true });
  });
  els.inlineNext.forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => e.preventDefault());
    btn.addEventListener('click', onNext);
  });
  els.capsuleForm.addEventListener('submit', (e) => {
    e.preventDefault();
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch {}
  });

  /* ================= Outcomes ================= */
  function hideOverlaysNow() {
    OVERLAYS().forEach((el) => {
      if (!el) return;
      Overlay.now(el);
      el.classList.remove('is-entering');
    });
    resetLoadingContent();
    els.outcomeThumb.textContent = '';
    els.body.classList.remove('has-overlay');
  }

  async function handleOutcome(o, a) {
    if (o.type === 'passed') { await onPassed(a); return; }
    if (o.type === 'saving') { await showOutcome('saving', MSG.SAVING, a); return; }
    if (o.type === 'draftfail') {
      sendAnyway = true;
      store.del(STORE_KEYS.INFLIGHT);
      autoResumeBlock = 'draftfail';
      await closeOverlays(() => goStep('review', { instant: true }));
      hint(MSG.DRAFT_FAIL);
      return;
    }
    if (o.type === 'defer') {
      needsRecover = true;
      return;
    }
    if (o.type === 'failed' && o.reason === 'BATCH') {
      await showOutcome('failed', MSG.BATCH_WAIT, a);
      return;
    }
    if (o.type === 'reattach') {
      const idx = typeof o.missing === 'number' ? o.missing : mediaList.findIndex((m) => !(m && m.file));
      const name = idx >= 0 && mediaList[idx] ? mediaList[idx].name : 'הקובץ';
      holdRecover = true;
      holdLeft = false;
      replaceIndex = idx;
      await closeOverlays(() => goStep('media', { instant: true }));
      hint(`הקובץ ${name} לא נשמר בטלפון. צרפו אותו שוב. שאר הקבצים נשארו.`);
      return;
    }
    if (o.type === 'code') {
      switch (o.code) {
        case 'BAD_PASS':
          pass = '';
          store.del(STORE_KEYS.PASS);
          autoResumeBlock = 'BAD_PASS';
          els.gateInput.value = '';
          await closeOverlays(() => setScreen('gate'));
          showMsg(els.gateMsg, MSG.PASS_CHANGED);
          feedback('error');
          return;
        case 'LOCKED':
          autoResumeBlock = 'LOCKED';
          await closeOverlays(() => setScreen('gate'));
          showMsg(els.gateMsg, MSG.LOCKED);
          feedback('error');
          return;
        case 'TOO_BIG':
        case 'BAD_TYPE':
        case 'BAD_REQUEST':
          if (o.code !== 'BAD_REQUEST') autoResumeBlock = o.code;
          holdRecover = true;
          holdLeft = false;
          await closeOverlays(() => goStep('media', { instant: true }));
          if (typeof o.partIndex === 'number' && mediaList[o.partIndex]) {
            mediaList[o.partIndex].status = 'bad';
            replaceIndex = o.partIndex;
            renderPreview(false);
          }
          rejectMedia(MSG[o.code] || MSG.BAD_REQUEST);
          return;
        case 'FULL':
          autoResumeBlock = 'FULL';
          holdRecover = true;
          await closeOverlays(() => goStep(savedParts.length ? 'review' : 'media', { instant: true }));
          rejectMedia(savedParts.length
            ? `הכספת התמלאה אחרי ${savedParts.filter((t) => t.charAt(0) === 'm').length} קבצים. נסו שוב מאוחר יותר.`
            : MSG.FULL);
          return;
        case 'EMPTY':
          await closeOverlays(() => goStep('say', { instant: true }));
          showMsg(els.formMsg, MSG.EMPTY);
          feedback('error');
          return;
        case 'SLOW_DOWN':
          await showOutcome('saving', MSG.SAVING, a);
          return;
        default:
          await showOutcome('failed', MSG[o.code] || MSG.SERVER, a);
          return;
      }
    }
    await showOutcome('failed', savedParts.length ? `${MSG.PARTIAL} נשמרו ${savedParts.filter((t) => t.charAt(0) === 'm').length} מתוך ${mediaList.length}. נסו שוב כדי להשלים.` : MSG.NO_NET_SEND, a);
  }

  async function showOutcome(mode, text, a) {
    els.outcomeScreen.dataset.mode = mode;
    els.outcomeTitle.textContent = mode === 'saving' ? 'Still Saving' : 'Mission Failed';
    els.outcomeText.textContent = text;
    els.outcomeActionLabel.textContent = mode === 'saving' ? 'בדוק שוב' : 'נסה שוב';
    els.outcomeThumb.textContent = '';
    if (a && a.media && a.media.url) {
      els.outcomeThumb.appendChild(buildMediaNode(a.media));
      els.outcomeThumb.hidden = false;
    } else {
      els.outcomeThumb.hidden = true;
    }
    await presentOverlay(els.outcomeScreen);
    if (mode === 'failed') feedback('error');
    try { els.outcomeAction.focus({ preventScroll: true }); } catch {}
  }

  els.outcomeAction.addEventListener('click', () => {
    checkAgain();
  });
  async function backToForm() {
    holdRecover = true;
    holdLeft = false;
    heldUploadId = uploadId || inflightId();
    heldPayloadSig = payloadSig();
    await closeOverlays(() => goStep('review', { instant: true }));
  }
  els.outcomeBack.addEventListener('click', backToForm);

  function renderPassedStars() {
    if (!els.passedStars) return;
    els.passedStars.textContent = '';
    for (let i = 0; i < 5; i++) {
      els.passedStars.appendChild(svgIcon('i-star', 'on'));
    }
  }

  async function onPassed(a) {
    clearMediaHard();
    els.messageInput.value = '';
    uploadId = null;
    sendAnyway = false;
    Draft.clear();
    store.del(STORE_KEYS.INFLIGHT);
    savedParts = [];
    batchFrozen = false;
    needsRecover = false;
    holdRecover = false;
    autoResumeBlock = '';
    heldUploadId = null;
    heldPayloadSig = '';
    refresh();

    const files = (a.mediaList && a.mediaList.length) || (a.hasMedia ? 1 : 0);
    const isVideo = Boolean(a.media && a.media.kind === 'video');
    let what;
    let verb;
    if (files > 1 && a.hasNote) {
      what = 'הקבצים וההודעה';
      verb = 'ננעלו';
    } else if (files > 1) {
      what = 'הקבצים';
      verb = 'ננעלו';
    } else if (a.hasMedia && a.hasNote) {
      what = `${isVideo ? 'הסרטון' : 'התמונה'} וההודעה`;
      verb = 'ננעלו';
    } else if (a.hasMedia) {
      what = isVideo ? 'הסרטון' : 'התמונה';
      verb = isVideo ? 'ננעל' : 'ננעלה';
    } else {
      what = 'ההודעה';
      verb = 'ננעלה';
    }
    els.passedSummary.textContent = '';
    const line1 = document.createElement('span');
    line1.className = 'passed-line passed-line-main';
    const names = (a.members && a.members.length) ? a.members.map((m) => m.name) : [a.name];
    names.forEach((n, i) => {
      if (i) line1.append(', ');
      const who = document.createElement('bdi');
      who.textContent = n;
      line1.appendChild(who);
    });
    line1.prepend(`${what} של `);
    line1.append(` ${verb} בקפסולה.`);
    const line2 = document.createElement('span');
    line2.className = 'passed-line';
    line2.textContent = closerBag.next();
    els.passedSummary.append(line1, line2);

    const tagged = (a.members && a.members.length) ? a.members : selectedMembers;
    const member = tagged.find((m) => m && m.photo && Stage.isReady(m)) || null;
    if (member && member.photo && Stage.isReady(member)) {
      els.passedHero.src = member.photo;
      els.passedHeroBox.hidden = false;
      els.passedStars.hidden = true;
      els.passedScreen.classList.remove('no-art');
    } else {
      els.passedHeroBox.hidden = true;
      els.passedHero.removeAttribute('src');
      renderPassedStars();
      els.passedStars.hidden = false;
      els.passedScreen.classList.add('no-art');
    }

    await presentOverlay(els.passedScreen);
    feedback('fanfare');
    try { els.anotherBtn.focus({ preventScroll: true }); } catch {}
  }

  async function goAnother() {
    if (els.passedScreen.hidden) return;
    returnTo = null;
    Draft.clear();
    store.del(STORE_KEYS.INFLIGHT);
    savedParts = [];
    batchFrozen = false;
    await closeOverlays(() => goStep('media', { instant: true }));
  }

  async function goPassPhone() {
    if (els.passedScreen.hidden) return;
    returnTo = null;
    selectedMembers = [];
    els.nameInput.value = '';
    resetNamePlaceholder();
    syncNameRow();
    store.del(STORE_KEYS.NAME);
    store.del(STORE_KEYS.IDS);
    store.del(STORE_KEYS.INFLIGHT);
    Draft.clear();
    clearMediaHard();
    savedParts = [];
    batchFrozen = false;
    highlightChips();
    onNameChanged();
    await closeOverlays(() => goStep('who', { instant: true }));
  }

  els.anotherBtn.addEventListener('click', goAnother);
  els.passPhoneBtn.addEventListener('click', goPassPhone);

  window.addEventListener('popstate', () => {
    clearAutoAdvance();
    if (!els.gateScreen.hidden) return;
    if (sending) { armGuard(); return; }
    if (els.enlargeLayer && !els.enlargeLayer.hidden) {
      closeEnlarge();
      armGuard();
      return;
    }
    if (!els.passedScreen.hidden) {
      goAnother();
      armGuard();
      return;
    }
    if (!els.outcomeScreen.hidden) {
      backToForm();
      armGuard();
      return;
    }
    if (step === 'who') return;
    goStep(prevStep());
    armGuard();
  });

  /* ================= Typing mode (sticky bar vs. keyboard) ================= */
  const TYPING_SEL = '#nameInput, #messageInput';
  let panelFrozen = false;

  function freezePanel() {
    const shell = document.querySelector('.shell');
    const panel = els.appScreen;
    if (!shell || !panel || panel.hidden || panelFrozen) return;
    const panelTop = panel.getBoundingClientRect().top;
    const shellTop = shell.getBoundingClientRect().top;
    const padTop = parseFloat(getComputedStyle(shell).paddingTop) || 0;
    shell.style.justifyContent = 'flex-start';
    panel.style.marginTop = `${Math.max(0, panelTop - shellTop - padTop)}px`;
    panel.style.marginBottom = '0';
    panelFrozen = true;
  }

  function unfreezePanel() {
    const shell = document.querySelector('.shell');
    const panel = els.appScreen;
    if (!panelFrozen) return;
    rememberPanelTop();
    if (shell) shell.style.justifyContent = '';
    if (panel) {
      panel.style.marginTop = '';
      panel.style.marginBottom = '';
    }
    panelFrozen = false;
    flipPanel();
  }

  document.addEventListener('focusin', (e) => {
    if (e.target.matches && e.target.matches(TYPING_SEL)) {
      freezePanel();
      els.body.classList.add('is-typing');
    }
  });
  document.addEventListener('focusout', (e) => {
    if (!(e.target.matches && e.target.matches(TYPING_SEL))) return;
    setTimeout(() => {
      const a = document.activeElement;
      if (!(a && a.matches && a.matches(TYPING_SEL))) {
        els.body.classList.remove('is-typing');
        unfreezePanel();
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

  function restorePeople() {
    let raw = store.get(STORE_KEYS.IDS);
    if (!raw) {
      const savedName = store.get(STORE_KEYS.NAME);
      if (!savedName) return false;
      const member = findMember(savedName);
      if (member) store.set(STORE_KEYS.IDS, JSON.stringify([member.id]));
      else store.set(STORE_KEYS.IDS, JSON.stringify({ custom: savedName }));
      store.del(STORE_KEYS.NAME);
      raw = store.get(STORE_KEYS.IDS);
    }
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        selectedMembers = keepOneRoster(parsed);
        els.nameInput.value = '';
        persistPeople();
      } else if (parsed && parsed.custom) {
        selectedMembers = [];
        els.nameInput.value = String(parsed.custom);
      }
    } catch {}
    highlightChips();
    return Boolean(currentName());
  }

  function blobToFile(blob, meta) {
    if (!(blob instanceof Blob)) return null;
    if (blob instanceof File) return blob;
    return new File([blob], (meta && meta.name) || 'media', { type: (meta && meta.type) || blob.type });
  }

  function restoreMedia(draft) {
    clearMediaHard();
    const items = (draft && Array.isArray(draft.items) && draft.items.length)
      ? draft.items
      : (draft && draft.blob ? [{ blob: draft.blob, name: draft.meta && draft.meta.name, type: draft.meta && draft.meta.type, kind: draft.meta && draft.meta.kind, size: draft.meta && draft.meta.size }] : []);
    const missing = [];
    items.forEach((item, idx) => {
      const file = blobToFile(item.blob, item);
      if (!file) {
        missing.push(item.name || `קובץ ${idx + 1}`);
        mediaList.push({
          id: item.id || newLocalId(),
          file: null,
          kind: item.kind || 'image',
          type: item.type || '',
          name: item.name || 'media',
          url: '',
          origSize: item.size || 0,
          status: 'missing'
        });
        return;
      }
      mediaList.push({
        id: item.id || newLocalId(),
        file,
        kind: item.kind || (String(file.type).startsWith('video/') ? 'video' : 'image'),
        type: item.type || file.type,
        name: item.name || file.name,
        origSize: item.size || file.size,
        lastModified: item.lastModified || file.lastModified || 0,
        url: URL.createObjectURL(file),
        status: 'ready'
      });
    });
    if (draft && Array.isArray(draft.savedParts)) savedParts = draft.savedParts.slice();
    if (savedParts.length) batchFrozen = true;
    renderPreview(false);
    if (missing.length && !sendActive()) hint(`חסר ${missing.join(', ')}. שאר הקבצים נשארו.`);
  }

  function applyDraftPeople(draft) {
    if (!draft) return;
    if (Array.isArray(draft.memberIds) && draft.memberIds.length) {
      selectedMembers = keepOneRoster(draft.memberIds);
      els.nameInput.value = '';
    } else if (draft.customName) {
      selectedMembers = [];
      els.nameInput.value = draft.customName;
    }
    highlightChips();
  }

  function attemptFromDraft(draft) {
    return {
      id: draft.uploadId,
      name: currentName(),
      message: draft.message || '',
      media: firstMedia(),
      mediaList: mediaList.slice(),
      memberIds: sortedIds(),
      customName: customName() || draft.customName || '',
      hasNote: String(draft.parts || '').indexOf('n') >= 0 || Boolean(draft.message),
      hasMedia: String(draft.parts || '').indexOf('m') >= 0 || mediaList.length > 0,
      useBatch: batchReady,
      members: selectedMembers.slice()
    };
  }

  function clearInflight() {
    store.del(STORE_KEYS.INFLIGHT);
  }

  function discardBatch() {
    if (!payloadLocked()) return;
    if (!window.confirm(MSG.DISCARD)) return;
    uploadId = null;
    savedParts = [];
    batchFrozen = false;
    replaceIndex = -1;
    clearInflight();
    autoResumeBlock = 'discard';
    needsRecover = false;
    holdRecover = false;
    heldUploadId = null;
    heldPayloadSig = '';
    flushDraft({ uploadId: null, inFlight: false, savedParts: [] });
    syncMediaChrome();
    refresh();
  }

  if (els.discardBatchBtn) els.discardBatchBtn.addEventListener('click', discardBatch);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeEnlarge();
  });

  /* ================= Boot ================= */
  els.hudLabel.textContent = CFG.HUD_LABEL || 'Vice Capsule';
  store.del('vice_capsule_count_2026');
  paintHudStars();
  renderChips();
  restorePeople();

  refresh();
  applyStep('who');
  booted = true;
  setScreen(pass ? 'app' : 'gate');
  lockForm(true);
  const inflightBoot = Boolean(pass && store.get(STORE_KEYS.INFLIGHT));
  if (inflightBoot) {
    if (els.loadingScreen) els.loadingScreen.hidden = false;
    showLoading();
    resumeTip = true;
    startPhrases();
  } else if (els.bootCheck && pass) Overlay.show(els.bootCheck);
  watchLayout();
  requestAnimationFrame(() => document.body.classList.add('stage-anim'));
  checkOrientation();
  Stage.init();
  syncNameRow();
  probeBatch();

  function finishBoot(stepName) {
    bootHold = false;
    lockForm(false);
    if (els.bootCheck && !els.bootCheck.hidden) Overlay.hide(els.bootCheck);
    applyStep(stepName);
    refresh();
    syncNameRow();
    renderPreview(false);
    syncMediaChrome();
  }

  const draftWait = Draft.probe().then(() => Draft.load());
  const timeoutMs = 1600;
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; }, timeoutMs);

  draftWait.then(async (draft) => {
    clearTimeout(timer);
    await applyRestoredDraft(draft);
  }).catch(() => {
    finishBoot(currentName() ? 'media' : 'who');
  });

  setTimeout(async () => {
    if (!bootHold) return;
    if (store.get(STORE_KEYS.INFLIGHT) && pass) {
      if (els.loadingScreen) els.loadingScreen.hidden = false;
      showLoading();
      const draft = await draftWait.catch(() => null);
      await applyRestoredDraft(draft);
      return;
    }
    if (!timedOut) return;
    finishBoot(currentName() ? 'media' : 'who');
    draftWait.then((draft) => {
      if (!bootHold && draft) applyRestoredDraft(draft, true);
    }).catch(() => {});
  }, timeoutMs + 20);

  async function applyRestoredDraft(draft, late, fromRecover) {
    if (late && !bootHold) {
      // Guest already saw a step; apply once only if they have not started editing.
    }
    if (!draft) {
      if (!Draft.ok) sendAnyway = true;
      if (!fromRecover && inflightId() && pass) {
        if (els.bootCheck && !els.bootCheck.hidden) Overlay.hide(els.bootCheck);
        bootHold = false;
        lockForm(true);
        recoverSend('boot');
        return;
      }
      if (bootHold) finishBoot(currentName() ? 'media' : 'who');
      return;
    }
    applyDraftPeople(draft);
    if (draft.message) els.messageInput.value = draft.message;
    restoreMedia(draft);
    if (draft.uploadId) uploadId = draft.uploadId;
    else if (inflightId()) uploadId = inflightId();
    persistPeople();
    const inflight = Boolean((draft.inFlight && draft.uploadId) || inflightId());
    flushDraft(inflight ? { inFlight: true, uploadId: uploadId || inflightId() } : undefined);
    refresh();
    syncNameRow();
    probeBatch();
    if (savedParts.length) Progress.seedSaved();

    if (inflight) {
      const attempt = attemptFromDraft(draft);
      attempt.id = uploadId || inflightId();
      lastAttempt = attempt;
      if (bootHold) {
        bootHold = false;
        lockForm(true);
        if (els.bootCheck && !els.bootCheck.hidden) Overlay.hide(els.bootCheck);
      }
      if (!pass) {
        pendingResume = attempt;
        return;
      }
      if (fromRecover) return;
      if (late && !sending) {
        showLoading();
        lockForm(true);
      }
      recoverSend(late ? 'boot' : 'boot');
      return;
    }
    const stepName = (hasMedia() || draft.message) ? 'review' : (currentName() ? 'media' : 'who');
    if (bootHold) finishBoot(stepName);
    else applyStep(stepName);
  }
})();
