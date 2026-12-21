window.CAPSULE_CONFIG = {
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzfczFJ5LY4ipWoE8lUXCtL7RRSr9kHYNwAjKT_iolJdZG5ECho0ypnud2LmJyG1ZVFtg/exec',
  // אופציונלי: הדבק כאן hash SHA-256 של הסיסמה באותיות גדולות (הפקודה למטה)
  // כדי לתפוס טעות הקלדה עוד במסך הכניסה. כל עוד ריק, האימות קורה רק ב-Code.gs.
  PASSCODE_HASH: '',
  MAX_VIDEO_MB: 18,
  MAX_IMAGE_DIM: 1600,
  IMAGE_QUALITY: 0.82,
  STAGE_CYCLE_MS: 6800,
  STAGE_STAGGER_MS: 850,
  UPLOAD_TIMEOUT_IMAGE_MS: 30000,
  UPLOAD_TIMEOUT_VIDEO_MS: 65000
};

// הוסף/ערוך כאן את כל המחלקה — אותם קבצים שקופים (PNG/WebP) מהפוסטר
window.PLATOON_ROSTER = [
  { id: 'shitrit', name: 'שטרית', aliases: ['shitrit'], photo: 'assets/platoon/shitrit.webp', accent: '#ff2e93' },
  { id: 'turgeman', name: 'תורגמן', aliases: ['turgeman', 'תורג\'מן'], photo: 'assets/platoon/1000426004.png', accent: '#ffbe3b' },
  { id: 'david_maor', name: 'דוד מאור', aliases: ['david', 'maor', 'דוד', 'מאור'], photo: 'assets/platoon/1000426007.png', accent: '#a855f7' },
  { id: 'esko', name: 'אסקו', aliases: ['esko', 'esco'], photo: 'assets/platoon/1000426019.png', accent: '#00f0ff' },
  { id: 'farber', name: 'פרבר', aliases: ['farber'], photo: 'assets/platoon/1000426022.png', accent: '#ff2e93' },
  { id: 'kobi', name: 'קובי', aliases: ['kobi'], photo: 'assets/platoon/1000426023.png', accent: '#ffbe3b' }
];

// משפטי השראה לכפתור 🎲 "תן לי רעיון"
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