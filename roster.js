window.CAPSULE_CONFIG = {
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzfczFJ5LY4ipWoE8lUXCtL7RRSr9kHYNwAjKT_iolJdZG5ECho0ypnud2LmJyG1ZVFtg/exec',

  // נתיבים מדויקים — כשמוסיפים תמונה אמיתית משנים שורה אחת (בלי ניסיונות fallback = בלי 404)
  BG_PORTRAIT: 'assets/bg/vice-bg-portrait.svg',
  BG_LANDSCAPE: 'assets/bg/vice-bg-landscape.svg',
  SILHOUETTE: 'assets/brand/silhouette.svg',

  HUD_LABEL: 'Vice Capsule · 24.12.26',

  // 22MB וידאו ≈ 29.3MB אחרי Base64, מתחת לתקרת השרת (30MB)
  MAX_VIDEO_MB: 22,
  MAX_IMAGE_DIM: 1600,
  IMAGE_QUALITY: 0.82,

  VERIFY_TIMEOUT_MS: 12000,
  STATUS_TIMEOUT_MS: 10000,
  UPLOAD_TIMEOUT_IMAGE_MS: 45000,
  UPLOAD_TIMEOUT_VIDEO_MS: 150000
};

// { id, name, aliases, photo, accent }
// photo נשאר '' עד שקיים קובץ אמיתי ב-assets/platoon/ (WebP/PNG שקוף, ~1000px גובה, רגליים בתחתית)
window.PLATOON_ROSTER = [
  { id: 'shitrit', name: 'שטרית', aliases: ['shitrit'], photo: '', accent: '#ff3d8b' },
  { id: 'turgeman', name: 'תורגמן', aliases: ['turgeman', 'תורג\'מן'], photo: '', accent: '#ffb347' },
  { id: 'david_maor', name: 'דוד מאור', aliases: ['david', 'maor', 'דוד', 'מאור'], photo: '', accent: '#9b5cff' },
  { id: 'esko', name: 'אסקו', aliases: ['esko', 'esco'], photo: '', accent: '#2ee6d6' },
  { id: 'farber', name: 'פרבר', aliases: ['farber'], photo: '', accent: '#ff3d8b' },
  { id: 'kobi', name: 'קובי', aliases: ['kobi'], photo: '', accent: '#ffb347' }
];

// משפטי השראה לכפתור הקובייה
window.MESSAGE_PROMPTS = [
  'איפה אתה רואה את עצמך ואת המחלקה בדצמבר 2041?',
  'מה ההימור הכי מטורף שלך על אחד מהחבר׳ה בעוד 15 שנה?',
  'פאדיחה אחת מהעבר או מהערב הזה שאסור לשכוח.',
  'מסר לעצמך של גיל 45: מה הכי חשוב שלא תשכח?',
  'מי לדעתך יהיה הראשון להירדם הערב ומי יסגור את הלילה?',
  'דבר אחד שאתה רוצה להגיד לכל הפלוגה כשנפתח את זה ב-2041.'
];

window.LOADING_PHRASES = [
  'מצפין ראיות ל-2041...',
  'מבריח את הקובץ מעל וייס סיטי...',
  'משחד את השרת כדי לשמור 15 שנה...',
  'מנקה טביעות אצבע...',
  'נועל בכספת של הפלוגה...'
];
