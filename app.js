(() => {
  'use strict';

  const CFG = window.CAPSULE_CONFIG || {};
  const ROSTER = Array.isArray(window.PLATOON_ROSTER) ? window.PLATOON_ROSTER : [];
  const PROMPTS = Array.isArray(window.MESSAGE_PROMPTS) ? window.MESSAGE_PROMPTS : [];
  const LOADING_PHRASES = Array.isArray(window.LOADING_PHRASES) ? window.LOADING_PHRASES : ['מעלה...'];

  const STORE_KEYS = {
    PASS: 'vice_capsule_pass_2026',
    NAME: 'vice_capsule_name_2026',
    MUTED: 'vice_capsule_muted_2026',
    COUNT: 'vice_capsule_count_2026'
  };

  // גישה בטוחה ל-localStorage (שלא יקרוס במצב גלישה פרטית)
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, String(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };

  const $ = (id) => document.getElementById(id);

  // אלמנטים
  const els = {
    audioToggleBtn: $('audioToggleBtn'),
    userChipBtn: $('userChipBtn'),
    userChipText: $('userChipText'),
    uploadCountBadge: $('uploadCountBadge'),

    gateScreen: $('gateScreen'),
    gateForm: $('gateForm'),
    gatePassInput: $('gatePassInput'),
    gateError: $('gateError'),

    appScreen: $('appScreen'),
    capsuleForm: $('capsuleForm'),
    rosterChips: $('rosterChips'),
    senderNameInput: $('senderNameInput'),
    nameDropdown: $('nameDropdown'),

    mediaPhotoInput: $('mediaPhotoInput'),
    mediaVideoInput: $('mediaVideoInput'),
    mediaGalleryInput: $('mediaGalleryInput'),
    mediaPreview: $('mediaPreview'),
    mediaPreviewBody: $('mediaPreviewBody'),
    mediaMetaText: $('mediaMetaText'),
    mediaWarnText: $('mediaWarnText'),
    clearMediaBtn: $('clearMediaBtn'),

    promptIdeaBtn: $('promptIdeaBtn'),
    promptHint: $('promptHint'),
    messageInput: $('messageInput'),

    formError: $('formError'),
    retryBanner: $('retryBanner'),
    retryBtn: $('retryBtn'),
    submitBtn: $('submitBtn'),
    logoutPassBtn: $('logoutPassBtn'),

    loadingOverlay: $('loadingOverlay'),
    loadingPhrase: $('loadingPhrase'),

    missionScreen: $('missionScreen'),
    fxCanvas: $('fxCanvas'),
    missionPortrait: $('missionPortrait'),
    missionSummary: $('missionSummary'),
    sendAnotherBtn: $('sendAnotherBtn'),
    switchUserBtn: $('switchUserBtn'),

    slots: [$('slot-0'), $('slot-1'), $('slot-2')]
  };

  // מצב
  let activePasscode = store.get(STORE_KEYS.PASS) || '';
  let selectedMember = null;
  let currentFile = null; // הקובץ שיישלח בפועל (אחרי דחיסה לתמונה)
  let previewObjectUrl = null;
  let isUploading = false;
  let isMuted = store.get(STORE_KEYS.MUTED) === '1';
  let uploadCount = Number(store.get(STORE_KEYS.COUNT) || 0);
  let lastPromptIdx = -1;
  let loadingTimer = null;
  let audioCtx = null;
  let spotlightTimer = null;

  /* ======= מנוע סאונד קליל (Web Audio API – 0KB קבצים) ======= */
  function ensureAudio() {
    if (isMuted) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playTone(freq, startOffset, duration, type = 'triangle', gainPeak = 0.09) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  function sfxTap() {
    playTone(540, 0, 0.07, 'sine', 0.05);
  }

  function sfxError() {
    playTone(170, 0, 0.14, 'sawtooth', 0.06);
    playTone(135, 0.12, 0.18, 'sawtooth', 0.05);
  }

  function sfxMissionPassed() {
    // אקורד רטרו-סינט Vice City דרמטי
    playTone(261.63, 0.00, 0.48, 'triangle', 0.09); // C4
    playTone(329.63, 0.09, 0.50, 'triangle', 0.08); // E4
    playTone(392.00, 0.18, 0.55, 'triangle', 0.08); // G4
    playTone(523.25, 0.28, 0.85, 'sawtooth', 0.055); // C5
    playTone(659.25, 0.36, 0.90, 'triangle', 0.07); // E5
  }

  function vibe(pattern) {
    try { navigator.vibrate?.(pattern); } catch {}
  }

  function updateAudioIcon() {
    els.audioToggleBtn.textContent = isMuted ? '🔇' : '🔊';
  }
  updateAudioIcon();

  els.audioToggleBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    store.set(STORE_KEYS.MUTED, isMuted ? '1' : '0');
    updateAudioIcon();
    if (!isMuted) sfxTap();
  });

  /* ======= Hash SHA-256 לבדיקת הקלדה אופציונלית במסך השער ======= */
  async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const hashBuf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  /* ======= מנוע רקע: 3 דמויות שקופות מתחלפות כמו GTA ======= */
  let stageDeck = [];
  let stageCursor = 0;
  let stageInterval = null;
  const loadedCache = new Map();

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function nextThreeMembers() {
    if (ROSTER.length === 0) return [];
    const pick = [];
    while (pick.length < Math.min(3, ROSTER.length)) {
      if (stageCursor >= stageDeck.length) {
        stageDeck = shuffle(ROSTER);
        stageCursor = 0;
      }
      const candidate = stageDeck[stageCursor++];
      if (!pick.some((p) => p.id === candidate.id)) {
        pick.push(candidate);
      }
    }
    return pick;
  }

  function preloadMember(member) {
    if (!member || !member.photo || loadedCache.has(member.photo)) return;
    const im = new Image();
    im.onload = () => loadedCache.set(member.photo, true);
    im.onerror = () => loadedCache.set(member.photo, false);
    im.src = member.photo;
  }

  function applySlot(slotEl, member) {
    if (!slotEl || !member) return;
    slotEl.classList.remove('is-visible', 'is-missing');
    slotEl.style.setProperty('--slot-glow', member.accent || '#ff2e93');
    const img = slotEl.querySelector('img');
    const label = slotEl.querySelector('.slot-label');
    label.textContent = member.name || '';
    slotEl.dataset.memberId = member.id || '';

    // החלפת src רק אחרי שה-fade-out הסתיים
    setTimeout(() => {
      img.onload = () => {
        slotEl.classList.remove('is-missing');
        img.style.animation = 'none';
        void img.offsetWidth; // אתחול אנימציית Ken Burns
        img.style.animation = '';
        slotEl.classList.add('is-visible');
      };
      img.onerror = () => {
        slotEl.classList.add('is-missing');
      };
      img.src = member.photo || '';
    }, 520);
  }

  function cycleStage() {
    if (ROSTER.length === 0 || document.hidden || !els.missionScreen.hidden) return;
    const trio = nextThreeMembers();
    trio.forEach((member, idx) => {
      const slot = els.slots[idx];
      if (!slot) return;
      setTimeout(() => applySlot(slot, member), idx * (CFG.STAGE_STAGGER_MS || 850));
    });
    // טעינה מקדימה לשלישייה הבאה
    if (stageCursor >= stageDeck.length) {
      stageDeck = shuffle(ROSTER);
      stageCursor = 0;
    }
    stageDeck.slice(stageCursor, stageCursor + 3).forEach(preloadMember);
  }

  function spotlightMember(member) {
    if (!member) return;
    clearTimeout(spotlightTimer);
    // נציג את הדמות שנבחרה במשבצת המרכזית (hero)
    const hero = els.slots[0];
    applySlot(hero, member);
    hero.classList.add('is-spotlit');
    els.slots[1].classList.add('is-dimmed');
    els.slots[2].classList.add('is-dimmed');
    spotlightTimer = setTimeout(() => {
      hero.classList.remove('is-spotlit');
      els.slots[1].classList.remove('is-dimmed');
      els.slots[2].classList.remove('is-dimmed');
    }, 3400);
  }

  if (ROSTER.length > 0) {
    stageDeck = shuffle(ROSTER);
    stageDeck.slice(0, 6).forEach(preloadMember);
    cycleStage();
    stageInterval = setInterval(cycleStage, CFG.STAGE_CYCLE_MS || 6800);
  }

  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('paused', document.hidden);
  });

  /* ======= תצוגת HUD וניווט מסכים ======= */
  function updateHud() {
    const savedName = store.get(STORE_KEYS.NAME) || '';
    if (activePasscode && savedName) {
      els.userChipText.textContent = `${savedName} • החלף`;
      els.userChipBtn.hidden = false;
    } else {
      els.userChipBtn.hidden = true;
    }
    if (uploadCount > 0) {
      els.uploadCountBadge.textContent = uploadCount === 1 ? 'נעילה 1 הערב' : `${uploadCount} נעילות הערב`;
      els.uploadCountBadge.hidden = false;
    } else {
      els.uploadCountBadge.hidden = true;
    }
  }

  function showGate() {
    els.gateScreen.hidden = false;
    els.appScreen.hidden = true;
    updateHud();
  }

  function showApp() {
    els.gateScreen.hidden = true;
    els.appScreen.hidden = false;
    updateHud();
  }

  /* ======= מסך 1: שער הסיסמה ======= */
  els.gateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    ensureAudio();
    const raw = (els.gatePassInput.value || '').trim().toUpperCase();
    if (raw.length < 3) {
      els.gateError.textContent = 'הקלד את סיסמת הערב שעל השלט.';
      els.gateError.hidden = false;
      sfxError();
      vibe([60, 40, 60]);
      return;
    }

    if (CFG.PASSCODE_HASH && CFG.PASSCODE_HASH.length === 64 && window.crypto?.subtle) {
      const enteredHash = await sha256Hex(raw);
      if (enteredHash !== CFG.PASSCODE_HASH.toLowerCase()) {
        els.gateError.textContent = 'הסיסמה לא נכונה – הצץ שוב בשלט ליד הברקוד.';
        els.gateError.hidden = false;
        sfxError();
        vibe([80, 40, 80]);
        return;
      }
    }

    els.gateError.hidden = true;
    activePasscode = raw;
    store.set(STORE_KEYS.PASS, raw);
    sfxTap();
    vibe(40);
    showApp();
  });

  els.logoutPassBtn.addEventListener('click', () => {
    activePasscode = '';
    store.del(STORE_KEYS.PASS);
    els.gatePassInput.value = '';
    showGate();
  });

  /* ======= צ'יפים ו-Autocomplete של שמות ======= */
  function findMemberByName(text) {
    const q = (text || '').trim().toLowerCase();
    if (!q) return null;
    return ROSTER.find((m) =>
      m.name.toLowerCase() === q ||
      (Array.isArray(m.aliases) && m.aliases.some((a) => a.toLowerCase() === q))
    ) || null;
  }

  function buildAvatarNode(member, sizeClass = 'chip-avatar') {
    const wrap = document.createElement('div');
    wrap.className = sizeClass;
    wrap.style.setProperty('--chip-accent', member.accent || '#ff2e93');
    const initials = (member.name || '?').trim().charAt(0);
    const fallbackSpan = document.createElement('span');
    fallbackSpan.textContent = initials;

    if (member.photo) {
      const img = document.createElement('img');
      img.src = member.photo;
      img.alt = member.name;
      img.loading = 'lazy';
      img.onerror = () => {
        img.remove();
        wrap.appendChild(fallbackSpan);
      };
      wrap.appendChild(img);
    } else {
      wrap.appendChild(fallbackSpan);
    }
    return wrap;
  }

  function renderChips() {
    els.rosterChips.innerHTML = '';
    ROSTER.forEach((member) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'roster-chip';
      btn.dataset.id = member.id;
      btn.style.setProperty('--chip-accent', member.accent || '#00f0ff');
      btn.appendChild(buildAvatarNode(member));

      const nm = document.createElement('span');
      nm.className = 'chip-name';
      nm.textContent = member.name;
      btn.appendChild(nm);

      btn.addEventListener('click', () => {
        selectMember(member, true);
      });
      els.rosterChips.appendChild(btn);
    });
  }

  function highlightSelectedChip() {
    const chips = els.rosterChips.querySelectorAll('.roster-chip');
    chips.forEach((c) => {
      c.classList.toggle('is-selected', Boolean(selectedMember && c.dataset.id === selectedMember.id));
    });
  }

  function selectMember(member, withFx = false) {
    selectedMember = member;
    els.senderNameInput.value = member.name;
    els.nameDropdown.hidden = true;
    store.set(STORE_KEYS.NAME, member.name);
    highlightSelectedChip();
    updateHud();
    if (withFx) {
      ensureAudio();
      sfxTap();
      vibe(25);
      spotlightMember(member);
    }
  }

  function renderDropdown(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) {
      els.nameDropdown.hidden = true;
      return;
    }
    const matches = ROSTER.filter((m) =>
      m.name.toLowerCase().includes(q) ||
      (Array.isArray(m.aliases) && m.aliases.some((a) => a.toLowerCase().includes(q)))
    );
    if (matches.length === 0) {
      els.nameDropdown.hidden = true;
      return;
    }
    els.nameDropdown.innerHTML = '';
    matches.forEach((m) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'dropdown-item';
      item.textContent = m.name;
      item.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        selectMember(m, true);
      });
      els.nameDropdown.appendChild(item);
    });
    els.nameDropdown.hidden = false;
  }

  els.senderNameInput.addEventListener('input', () => {
    const val = els.senderNameInput.value;
    selectedMember = findMemberByName(val);
    highlightSelectedChip();
    renderDropdown(val);
  });

  els.senderNameInput.addEventListener('blur', () => {
    setTimeout(() => { els.nameDropdown.hidden = true; }, 160);
  });

  function switchUser() {
    selectedMember = null;
    els.senderNameInput.value = '';
    store.del(STORE_KEYS.NAME);
    highlightSelectedChip();
    updateHud();
    els.missionScreen.hidden = true;
    els.appScreen.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => els.senderNameInput.focus(), 200);
  }

  els.userChipBtn.addEventListener('click', switchUser);
  els.switchUserBtn.addEventListener('click', switchUser);

  renderChips();

  // שחזור שם קודם אם קיים
  const prevName = store.get(STORE_KEYS.NAME);
  if (prevName) {
    els.senderNameInput.value = prevName;
    selectedMember = findMemberByName(prevName);
    highlightSelectedChip();
  }

  /* ======= דחיסת תמונות ב-Canvas + טיפול במדיה ======= */
  function fmtMB(bytes) {
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  }

  function showFormError(msg) {
    els.formError.textContent = msg;
    els.formError.hidden = false;
  }

  function clearFormError() {
    els.formError.hidden = true;
    els.retryBanner.hidden = true;
  }

  function revokePreviewUrl() {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
  }

  function clearMedia() {
    currentFile = null;
    revokePreviewUrl();
    els.mediaPhotoInput.value = '';
    els.mediaVideoInput.value = '';
    els.mediaGalleryInput.value = '';
    els.mediaPreviewBody.innerHTML = '';
    els.mediaMetaText.textContent = '';
    els.mediaWarnText.hidden = true;
    els.mediaPreview.hidden = true;
  }

  els.clearMediaBtn.addEventListener('click', () => {
    clearMedia();
    sfxTap();
  });

  async function compressImage(file) {
    const maxDim = CFG.MAX_IMAGE_DIM || 1600;
    const quality = CFG.IMAGE_QUALITY || 0.82;
    let source = null;
    let width = 0;
    let height = 0;

    try {
      if (typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
        source = bitmap;
        width = bitmap.width;
        height = bitmap.height;
      } else {
        throw new Error('no-bitmap');
      }
    } catch {
      // Fallback דרך Image
      const url = URL.createObjectURL(file);
      try {
        const img = await new Promise((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = reject;
          el.src = url;
        });
        source = img;
        width = img.naturalWidth || img.width;
        height = img.naturalHeight || img.height;
      } finally {
        URL.revokeObjectURL(url);
      }
    }

    if (!width || !height) return file;

    const scale = Math.min(1, maxDim / Math.max(width, height));
    const targetW = Math.round(width * scale);
    const targetH = Math.round(height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(source, 0, 0, targetW, targetH);

    if (typeof source.close === 'function') source.close();

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob || blob.size >= file.size) return file;

    const cleanBase = (file.name || 'photo').replace(/\.[^.]+$/, '');
    return new File([blob], `${cleanBase}.jpg`, { type: 'image/jpeg' });
  }

  async function handleFileSelected(file) {
    if (!file) return;
    clearFormError();
    ensureAudio();

    const maxBytes = (CFG.MAX_VIDEO_MB || 18) * 1024 * 1024;
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      showFormError('אפשר להעלות רק תמונה או סרטון.');
      sfxError();
      return;
    }

    if (isVideo) {
      if (file.size > maxBytes) {
        showFormError(`הסרטון גדול מדי (${fmtMB(file.size)}). מומלץ סרטון קצר עד ${CFG.MAX_VIDEO_MB || 18}MB.`);
        sfxError();
        vibe([70, 40, 70]);
        return;
      }
      currentFile = file;
      revokePreviewUrl();
      previewObjectUrl = URL.createObjectURL(file);

      els.mediaPreviewBody.innerHTML = '';
      const vid = document.createElement('video');
      vid.src = previewObjectUrl;
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      vid.onloadedmetadata = () => {
        if (vid.duration > 22) {
          els.mediaWarnText.textContent = `טיפ: אורך ${Math.round(vid.duration)} שנ׳ – סרטונים קצרים עולים מהר יותר`;
          els.mediaWarnText.hidden = false;
        } else {
          els.mediaWarnText.hidden = true;
        }
      };
      els.mediaPreviewBody.appendChild(vid);
      els.mediaMetaText.textContent = `וידאו • ${fmtMB(file.size)}`;
      els.mediaPreview.hidden = false;
      sfxTap();
      return;
    }

    // תמונה: דחיסה אוטומטית מהירה בצד הלקוח
    const originalSize = file.size;
    els.mediaMetaText.textContent = 'מכווץ תמונה להעלאה מהירה...';
    els.mediaWarnText.hidden = true;
    els.mediaPreview.hidden = false;

    let finalFile = file;
    try {
      finalFile = await compressImage(file);
    } catch {
      finalFile = file;
    }

    if (finalFile.size > maxBytes) {
      clearMedia();
      showFormError(`הקובץ גדול מדי (${fmtMB(finalFile.size)}). נסה תמונה אחרת.`);
      sfxError();
      return;
    }

    currentFile = finalFile;
    revokePreviewUrl();
    previewObjectUrl = URL.createObjectURL(finalFile);

    els.mediaPreviewBody.innerHTML = '';
    const img = document.createElement('img');
    img.src = previewObjectUrl;
    els.mediaPreviewBody.appendChild(img);
    els.mediaMetaText.textContent = finalFile.size < originalSize
      ? `תמונה מוכנה • ${fmtMB(originalSize)} → ${fmtMB(finalFile.size)}`
      : `תמונה מוכנה • ${fmtMB(finalFile.size)}`;
    els.mediaPreview.hidden = false;
    sfxTap();
  }

  [els.mediaPhotoInput, els.mediaVideoInput, els.mediaGalleryInput].forEach((input) => {
    input.addEventListener('change', () => {
      const f = input.files && input.files[0];
      if (f) handleFileSelected(f);
      // איפוס מאפשר לבחור שוב את אותו קובץ אחרי הסרה
      input.value = '';
    });
  });

  /* ======= קוביית רעיונות להודעה ======= */
  els.promptIdeaBtn.addEventListener('click', () => {
    if (PROMPTS.length === 0) return;
    let idx = Math.floor(Math.random() * PROMPTS.length);
    if (PROMPTS.length > 1 && idx === lastPromptIdx) {
      idx = (idx + 1) % PROMPTS.length;
    }
    lastPromptIdx = idx;
    els.promptHint.textContent = `💡 רעיון: ${PROMPTS[idx]}`;
    els.promptHint.hidden = false;
    els.messageInput.placeholder = PROMPTS[idx];
    ensureAudio();
    sfxTap();
    vibe(20);
  });

  /* ======= המרה ל-Base64 + העלאה עם Timeout ======= */
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function startLoadingOverlay() {
    let i = 0;
    els.loadingPhrase.textContent = LOADING_PHRASES[0];
    els.loadingOverlay.hidden = false;
    clearInterval(loadingTimer);
    loadingTimer = setInterval(() => {
      i = (i + 1) % LOADING_PHRASES.length;
      els.loadingPhrase.textContent = LOADING_PHRASES[i];
    }, 1700);
  }

  function stopLoadingOverlay() {
    clearInterval(loadingTimer);
    els.loadingOverlay.hidden = true;
  }

  window.addEventListener('beforeunload', (e) => {
    if (isUploading) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  /* ======= אפקט קונפטי/חלקיקי ניאון ב-MISSION PASSED ======= */
  function fireNeonConfetti() {
    const canvas = els.fxCanvas;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#ff2e93', '#00f0ff', '#ffbe3b', '#a855f7', '#ffffff'];
    const parts = Array.from({ length: 42 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      return {
        x: W / 2,
        y: H * 0.44,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 5 + Math.random() * 7,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      };
    });

    const start = performance.now();
    function frame(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, W, H);
      parts.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.rot += p.vrot;
        p.life = Math.max(0, 1 - elapsed / 3100);
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      if (elapsed < 3100) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, W, H);
      }
    }
    requestAnimationFrame(frame);
  }

  function showMissionPassed(senderName, hadMedia, isVideo, hadMsg) {
    const items = [];
    if (hadMedia) items.push(isVideo ? 'הסרטון' : 'התמונה');
    if (hadMsg) items.push('ההודעה');
    const what = items.join(' ו') || 'הזיכרון';

    els.missionSummary.textContent = `${what} של ${senderName} ננעלו בהצלחה בקפסולת הזמן. נתראה בדצמבר 2041!`;

    const portraitImg = els.missionPortrait.querySelector('img');
    const member = selectedMember || findMemberByName(senderName);
    if (member && member.photo) {
      portraitImg.onerror = () => { els.missionPortrait.hidden = true; };
      portraitImg.src = member.photo;
      els.missionPortrait.hidden = false;
    } else {
      els.missionPortrait.hidden = true;
    }

    els.missionScreen.hidden = false;
    els.missionScreen.classList.remove('is-shaking');
    void els.missionScreen.offsetWidth;
    els.missionScreen.classList.add('is-shaking');

    sfxMissionPassed();
    vibe([80, 40, 120, 40, 200]);
    fireNeonConfetti();

    uploadCount += 1;
    store.set(STORE_KEYS.COUNT, uploadCount);
    updateHud();
  }

  els.sendAnotherBtn.addEventListener('click', () => {
    sfxTap();
    els.missionScreen.hidden = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ======= שליחה ======= */
  async function submitUpload() {
    if (isUploading) return;
    clearFormError();
    ensureAudio();

    const senderName = (els.senderNameInput.value || '').trim();
    const message = (els.messageInput.value || '').trim();

    if (!senderName) {
      showFormError('בחר את השם שלך למעלה או הקלד שם.');
      els.senderNameInput.focus();
      sfxError();
      vibe([60, 40, 60]);
      return;
    }

    if (!message && !currentFile) {
      showFormError('צרף תמונה / סרטון או כתוב מסר קצר לעתיד.');
      sfxError();
      vibe([60, 40, 60]);
      return;
    }

    if (!activePasscode) {
      showGate();
      return;
    }

    isUploading = true;
    els.submitBtn.disabled = true;
    startLoadingOverlay();

    const isVideo = Boolean(currentFile && currentFile.type.startsWith('video/'));
    const timeoutMs = isVideo ? (CFG.UPLOAD_TIMEOUT_VIDEO_MS || 65000) : (CFG.UPLOAD_TIMEOUT_IMAGE_MS || 30000);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const payload = {
        senderName,
        passcode: activePasscode,
        message
      };

      if (currentFile) {
        payload.fileName = currentFile.name || (isVideo ? 'video.mp4' : 'photo.jpg');
        payload.mimeType = currentFile.type || 'application/octet-stream';
        payload.fileData = await fileToBase64(currentFile);
      }

      // Google Apps Script עם mode: 'no-cors' (לעקוף CORS מ-GitHub Pages)
      await fetch(CFG.SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timer);
      store.set(STORE_KEYS.NAME, senderName);

      const hadMedia = Boolean(currentFile);
      const hadMsg = Boolean(message);

      // ניקוי ההודעה והמדיה בלבד – משאירים שם וסיסמה לשליחה נוספת
      els.messageInput.value = '';
      els.promptHint.hidden = true;
      clearMedia();

      stopLoadingOverlay();
      showMissionPassed(senderName, hadMedia, isVideo, hadMsg);
    } catch (err) {
      clearTimeout(timer);
      stopLoadingOverlay();
      sfxError();
      vibe([90, 40, 90]);
      els.retryBanner.hidden = false;
    } finally {
      isUploading = false;
      els.submitBtn.disabled = false;
    }
  }

  els.capsuleForm.addEventListener('submit', (e) => {
    e.preventDefault();
    submitUpload();
  });

  els.retryBtn.addEventListener('click', () => {
    submitUpload();
  });

  /* ======= אתחול ======= */
  if (activePasscode) {
    showApp();
  } else {
    showGate();
  }
})();